import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { call, COOKIE, forbidden, pick, readJson, relay, sameOrigin } from "@/lib/server/backend";

const USER_FIELDS = [
  "first_name", "last_name", "username", "email_address", "mobile_number",
  "password", "gender", "date_of_birth", "referral_code",
] as const;

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const body = await readJson(request);

  const businessName = String(body.business_name ?? "").trim();
  if (businessName.length < 2) {
    return NextResponse.json(
      { code: 400, message: "Enter your business name." },
      { status: 400 },
    );
  }

  const payload = pick(body, USER_FIELDS);
  if (!payload.referral_code) delete payload.referral_code;

  const result = await call("/users", { method: "POST", body: payload });

  if (result.status === 200 || result.status === 201) {
    // The shop is registered once the owner is signed in (Flask needs their
    // session for that), so hold the name until then. It is not a secret.
    (await cookies()).set(COOKIE.pendingBusiness, businessName.slice(0, 120), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
  return relay(result);
}
