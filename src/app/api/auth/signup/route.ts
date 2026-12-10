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
  if (result.status === 504 || result.status === 503) {
    // Flask may have created the account before the answer was lost, and a
    // second try would then be refused as "email already has an account".
    return NextResponse.json(
      {
        code: result.status,
        message:
          "We didn't hear back from Payverve, but your account may have been created. " +
          "Check your email for a code, or sign in with the email and password you just chose. " +
          "If neither works, try signing up again in a minute.",
      },
      { status: result.status },
    );
  }
  return relay(result);
}
