import { NextResponse } from "next/server";
import { forbidden, sameOrigin } from "@/lib/server/backend";
import { clearStaffSession } from "@/lib/server/staff";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  await clearStaffSession();
  return NextResponse.json({ code: 200, message: "signed out" });
}
