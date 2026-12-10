import { NextResponse } from "next/server";
import { call, forbidden, pick, readJson, relay, sameOrigin } from "@/lib/server/backend";

const fail = (status: number, message: string) => NextResponse.json({ code: status, message }, { status });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  // The email ties the code to one account, so Flask can cancel a reset after
  // a few wrong guesses instead of searching every account for the code.
  const body = pick(await readJson(request), ["email_address", "verification_code", "password"]);
  if (typeof body.email_address === "string") body.email_address = body.email_address.trim();

  const result = await call("/user-verify-password-reset", { method: "POST", body });
  if (result.status === 200) {
    return NextResponse.json({ code: 200, message: "Your password has been changed." });
  }

  const said = String(result.json.message ?? "").toLowerCase();
  if (said.includes("too many")) {
    return fail(400, "Too many incorrect codes, so this one has been cancelled. Request a new code below.");
  }
  if (result.status === 403 && said.includes("expired")) {
    return fail(400, "This code has expired. Request a new one below.");
  }
  if (said.includes("has been verified")) {
    return fail(400, "This code has already been used. Request a new one below.");
  }
  // A wrong code, a code for no pending reset and a malformed code all come
  // back differently from Flask; one message keeps them indistinguishable.
  if (result.status === 404 || said.includes("does not match") || said.includes("6 digits")) {
    return fail(400, "That code is wrong or has expired. Check the latest email, or request a new code.");
  }
  if (result.status === 403) {
    return fail(403, "We couldn't reset the password for this account. Contact help@payverve.com.");
  }
  // Anything else from Flask (for example its own password rules) is shown as is.
  return relay(result);
}
