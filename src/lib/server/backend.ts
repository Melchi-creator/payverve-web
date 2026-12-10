import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

/**
 * The one place this app talks to the Payverve Flask API.
 *
 * The browser never sees an access or refresh token: both live in httpOnly
 * cookies set by our own route handlers, and every call to Flask is made from
 * here, server to server. That is the main reason this app is Next.js and not
 * a browser-only React app.
 */

export const COOKIE = {
  access: "pv_at",
  refresh: "pv_rt",
  user: "pv_uid",
  pendingBusiness: "pv_pending_business",
} as const;

const API_URL = (process.env.PAYVERVE_API_URL ?? "").replace(/\/+$/, "");
const SECURE = process.env.NODE_ENV === "production";

/** How long our cookies live. Flask decides real expiry; these only bound it. */
const ACCESS_MAX_AGE = Number(process.env.PAYVERVE_ACCESS_TTL ?? 3600);
const REFRESH_MAX_AGE = Number(process.env.PAYVERVE_REFRESH_TTL ?? 86400);

/** Shape every Flask handler answers with. */
export type Envelope<T = unknown> = {
  code: number;
  status_message?: string;
  message?: string | string[] | Record<string, unknown>;
  data?: T;
};

type CallOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  /** Send the signed-in user's access token, refreshing it once on 401. */
  auth?: boolean;
  query?: Record<string, string | undefined>;
};

// Render puts an idle API to sleep, and waking it can take most of a minute.
// A shorter limit reported a sleeping server as a connection problem.
const TIMEOUT_MS = 75_000;

function url(path: string, query?: CallOptions["query"]) {
  if (!API_URL) {
    throw new Error("PAYVERVE_API_URL is not set");
  }
  const u = new URL(API_URL + path);
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== "") u.searchParams.set(k, v);
  }
  return u;
}

async function raw<T>(path: string, opts: CallOptions, token?: string) {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(url(path, opts.query), {
      method: opts.method ?? "GET",
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      return {
        status: 504,
        json: {
          code: 504,
          status_message: "gateway timeout",
          message: "Payverve is taking longer than usual to respond. Please try again in a minute.",
        } as Envelope<T>,
      };
    }
    return {
      status: 503,
      json: {
        code: 503,
        status_message: "service unavailable",
        message: "We couldn't reach Payverve. Check your connection and try again.",
      } as Envelope<T>,
    };
  }

  let json: Envelope<T>;
  try {
    json = (await res.json()) as Envelope<T>;
  } catch {
    json = { code: res.status, message: "Unexpected response from Payverve." };
  }
  return { status: res.status, json };
}

export async function setSession(tokens: {
  access_token: string;
  refresh_token: string;
  id?: string;
}) {
  const jar = await cookies();
  const base = { httpOnly: true, secure: SECURE, sameSite: "lax" as const, path: "/" };
  jar.set(COOKIE.access, tokens.access_token, { ...base, maxAge: ACCESS_MAX_AGE });
  jar.set(COOKIE.refresh, tokens.refresh_token, { ...base, maxAge: REFRESH_MAX_AGE });
  if (tokens.id) jar.set(COOKIE.user, tokens.id, { ...base, maxAge: REFRESH_MAX_AGE });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE.access);
  jar.delete(COOKIE.refresh);
  jar.delete(COOKIE.user);
}

/** Trade the refresh token for a new pair. Returns the new access token. */
async function refresh(): Promise<string | null> {
  const jar = await cookies();
  const rt = jar.get(COOKIE.refresh)?.value;
  if (!rt) return null;

  const { status, json } = await raw<{ access_token: string; refresh_token: string }>(
    "/user-refresh-token",
    { method: "POST", body: { refresh_token: rt } },
  );
  if (status !== 200 || !json.data?.access_token) {
    await clearSession();
    return null;
  }
  await setSession(json.data);
  return json.data.access_token;
}

/** Call Flask. With `auth`, a 401 triggers one refresh and one retry. */
export async function call<T = unknown>(path: string, opts: CallOptions = {}) {
  if (!opts.auth) return raw<T>(path, opts);

  const jar = await cookies();
  let token = jar.get(COOKIE.access)?.value ?? (await refresh());
  if (!token) return unauthenticated<T>();

  let result = await raw<T>(path, opts, token);
  if (result.status === 401) {
    token = await refresh();
    if (!token) return unauthenticated<T>();
    result = await raw<T>(path, opts, token);
  }
  return result;
}

function unauthenticated<T>() {
  return {
    status: 401,
    json: {
      code: 401,
      status_message: "unauthorised",
      message: "Your session has ended. Please sign in again.",
    } as Envelope<T>,
  };
}

/** Call Flask with a token the caller already holds (the staff session). */
export async function callWithToken<T = unknown>(token: string, path: string, opts: CallOptions = {}) {
  return raw<T>(path, opts, token);
}

/** The signed-in user's id, which some Flask routes still take in the path. */
export async function currentUserId() {
  return (await cookies()).get(COOKIE.user)?.value ?? null;
}

/** Pass Flask's answer straight back to the browser. */
export function relay<T>(result: { status: number; json: Envelope<T> }) {
  return NextResponse.json(result.json, { status: result.status });
}

/**
 * Refuse a state-changing request that did not come from our own pages.
 * SameSite=Lax already stops most cross-site posts carrying our cookies; this
 * closes the rest.
 */
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

export function forbidden() {
  return NextResponse.json(
    { code: 403, status_message: "forbidden", message: "Request refused." },
    { status: 403 },
  );
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Copy only the named fields: the browser never decides what reaches Flask. */
export function pick(body: Record<string, unknown>, keys: readonly string[]) {
  const out: Record<string, unknown> = {};
  for (const k of keys) if (k in body) out[k] = body[k];
  return out;
}
