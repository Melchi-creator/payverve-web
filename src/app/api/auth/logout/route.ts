import { NextResponse } from "next/server";
import { clearSession, forbidden, sameOrigin } from "@/lib/server/backend";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  await clearSession();
  return NextResponse.json({ code: 200, message: "signed out" });
}
