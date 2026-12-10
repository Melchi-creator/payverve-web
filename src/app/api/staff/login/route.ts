import { NextResponse } from "next/server";
import { call, forbidden, pick, readJson, sameOrigin } from "@/lib/server/backend";
import { setStaffSession } from "@/lib/server/staff";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const body = pick(await readJson(request), ["email_address", "password"]);
  const { status, json } = await call<{ access_token: string }>("/admin-login", { method: "POST", body });

  if (status !== 200 || !json.data?.access_token) {
    // One message for unknown email and wrong password alike.
    if (status === 404 || status === 401) {
      return NextResponse.json({ code: 401, message: "Incorrect email or password." }, { status: 401 });
    }
    return NextResponse.json(json, { status });
  }

  await setStaffSession(json.data.access_token);
  return NextResponse.json({ code: 200, message: "signed in" });
}
