/** Browser-side calls to this app's own /api routes. Never to Flask directly. */

export class ApiError extends Error {
  constructor(public status: number, message: string, public body?: unknown) {
    super(message);
  }
}

type Envelope<T> = { code?: number; message?: unknown; status_message?: string; data?: T };

/** Flask messages come as strings, lists or pydantic error objects. */
export function readableMessage(message: unknown, fallback: string): string {
  if (typeof message === "string" && message.trim()) return capitalise(message);
  if (Array.isArray(message)) {
    const first = message[0] as { msg?: string; loc?: string[] } | string | undefined;
    if (typeof first === "string") return capitalise(first);
    if (first?.msg) return capitalise(first.msg.replace(/^Value error, /, ""));
  }
  if (message && typeof message === "object") {
    const values = Object.values(message as Record<string, unknown>);
    if (values.length) return readableMessage(values[0], fallback);
  }
  return fallback;
}

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export async function api<T = unknown>(
  path: string,
  init: { method?: string; body?: unknown } = {},
): Promise<T> {
  const res = await fetch(path, {
    method: init.method ?? "GET",
    headers: init.body === undefined ? undefined : { "Content-Type": "application/json" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    credentials: "same-origin",
    cache: "no-store",
  });

  let json: Envelope<T> = {};
  try {
    json = await res.json();
  } catch {
    /* empty body */
  }

  if (res.status === 401 && path !== "/api/auth/login" && path !== "/api/staff/login") {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    // Staff and owners sign in on different pages with different sessions.
    const login = path.startsWith("/api/staff/") ? "/staff/login" : "/login";
    // A full navigation on purpose: it drops every piece of client state that
    // belonged to the ended session. Runs outside React, so no router here.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`${login}?next=${next}&expired=1`);
    throw new ApiError(401, "Your session has ended.");
  }

  if (!res.ok) {
    throw new ApiError(res.status, readableMessage(json.message, "Something went wrong. Please try again."), json);
  }
  return json.data as T;
}

export const naira = (value: string | number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 2 })
    .format(Number(value) || 0);

export const dateTime = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso))
    : "—";
