import "server-only";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { callWithToken, type Envelope } from "./backend";

/**
 * The staff session, kept apart from the business owner's.
 *
 * Staff sign in with Flask's /admin-login. Their token goes in its own
 * httpOnly cookie, so signing in as staff never replaces or reuses an owner's
 * session in the same browser. There is deliberately no refresh: a staff
 * session ends after the access token's lifetime and they sign in again.
 */
export const STAFF_COOKIE = { access: "pv_staff_at", name: "pv_staff_name" } as const;

const SECURE = process.env.NODE_ENV === "production";
const ACCESS_MAX_AGE = Number(process.env.PAYVERVE_ACCESS_TTL ?? 3600);

/** The given_name claim, for the header only. Never trusted for access. */
function nameFrom(token: string) {
  try {
    const part = token.split(".")[1] ?? "";
    const json = JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as { given_name?: string };
    return typeof json.given_name === "string" ? json.given_name.slice(0, 60) : "";
  } catch {
    return "";
  }
}

export async function setStaffSession(accessToken: string) {
  const jar = await cookies();
  const base = { httpOnly: true, secure: SECURE, sameSite: "strict" as const, path: "/", maxAge: ACCESS_MAX_AGE };
  jar.set(STAFF_COOKIE.access, accessToken, base);
  jar.set(STAFF_COOKIE.name, nameFrom(accessToken), base);
}

export async function clearStaffSession() {
  const jar = await cookies();
  jar.delete(STAFF_COOKIE.access);
  jar.delete(STAFF_COOKIE.name);
}

export async function staffName() {
  return (await cookies()).get(STAFF_COOKIE.name)?.value ?? "";
}

type Opts = Parameters<typeof callWithToken>[2];

/** Call Flask as the signed-in staff member. 401 ends the staff session. */
export async function staffCall<T = unknown>(path: string, opts: Opts = {}) {
  const token = (await cookies()).get(STAFF_COOKIE.access)?.value;
  if (!token) return ended<T>();
  const result = await callWithToken<T>(token, path, opts);
  if (result.status === 401 || result.status === 403) {
    await clearStaffSession();
    return ended<T>();
  }
  return result;
}

function ended<T>() {
  return {
    status: 401,
    json: { code: 401, message: "Your staff session has ended. Please sign in again." } as Envelope<T>,
  };
}

/** Flask answers a non-admin with 404 so the routes stay hidden; say so plainly. */
export function relayStaff<T>(result: { status: number; json: Envelope<T> }) {
  return NextResponse.json(result.json, { status: result.status });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Only a well-formed id is ever put into a Flask path. */
export function validId(id: string) {
  return UUID.test(id);
}

export function badId() {
  return NextResponse.json({ code: 404, message: "No customer was found." }, { status: 404 });
}
