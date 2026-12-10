import { NextResponse } from "next/server";
import { call, forbidden, pick, readJson, sameOrigin, setSession } from "@/lib/server/backend";

type LoginData = {
  access_token: string;
  refresh_token: string;
  id: string;
  email_verified?: boolean;
};

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const body = pick(await readJson(request), ["email_address", "password"]);
  const { status, json } = await call<LoginData>("/user-login", { method: "POST", body });

  if (status !== 200 || !json.data?.access_token) {
    // Flask answers 404 for an unknown email and 401 for a wrong password.
    // Saying which one tells anyone which emails have accounts.
    if (status === 404 || status === 401) {
      return NextResponse.json(
        { code: 401, message: "Incorrect email or password." },
        { status: 401 },
      );
    }
    return NextResponse.json(json, { status });
  }

  await setSession(json.data);
  // Tokens stay in httpOnly cookies; the page only learns that it worked.
  return NextResponse.json({ code: 200, message: "signed in" });
}
