import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { call, COOKIE } from "@/lib/server/backend";

export async function GET() {
  const { status, json } = await call<Record<string, unknown>>(
    "/merchants/me/onboarding", { auth: true },
  );
  if (status === 200 && json.data) {
    const pending = (await cookies()).get(COOKIE.pendingBusiness)?.value ?? null;
    json.data.pending_business_name = pending;
  }
  return NextResponse.json(json, { status });
}
