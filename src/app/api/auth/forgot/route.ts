import { NextResponse } from "next/server";
import { call, forbidden, pick, readJson, relay, sameOrigin } from "@/lib/server/backend";

// Flask answers 404 for an email with no account and 403 for one that is
// unverified, inactive or deleted. Passing those on would let anyone test
// which emails have PayVerve accounts, so all of them get the same reply.
const SENT = {
  code: 200,
  message: "If that email has a PayVerve account, we've sent it a code.",
};

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const body = pick(await readJson(request), ["email_address"]);
  if (typeof body.email_address === "string") body.email_address = body.email_address.trim();

  const result = await call("/user-password-reset", { method: "POST", body });
  if (result.status === 200 || result.status === 403 || result.status === 404) {
    return NextResponse.json(SENT);
  }
  if (result.status === 400) {
    return NextResponse.json({ code: 400, message: "Enter a valid email address." }, { status: 400 });
  }
  return relay(result);
}
