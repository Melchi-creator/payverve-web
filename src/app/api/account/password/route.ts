import { NextResponse } from "next/server";
import { call, currentUserId, forbidden, pick, readJson, relay, sameOrigin } from "@/lib/server/backend";

const fail = (message: string) => NextResponse.json({ code: 400, message }, { status: 400 });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const id = await currentUserId();
  if (!id) return NextResponse.json({ code: 401, message: "Please sign in again." }, { status: 401 });

  const body = pick(await readJson(request), ["old_password", "password"]);
  if (!body.old_password || !body.password) return fail("Enter your current password and a new one.");

  const result = await call(`/users/${encodeURIComponent(id)}/change-password`, {
    method: "POST", auth: true, body,
  });

  if (result.status === 200) {
    return NextResponse.json({ code: 200, message: "Your password has been changed." });
  }
  const said = String(result.json.message ?? "").toLowerCase();
  if (said.includes("old password is incorrect")) return fail("Your current password is incorrect.");
  // Flask's wording here talks about an "auth pin"; it means the password.
  if (said.includes("cannot be the same")) return fail("Choose a new password that's different from your current one.");
  return relay(result);
}
