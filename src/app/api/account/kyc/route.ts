import { NextResponse } from "next/server";
import { call, currentUserId, forbidden, pick, readJson, relay, sameOrigin } from "@/lib/server/backend";

export async function PUT(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const id = await currentUserId();
  if (!id) return NextResponse.json({ code: 401, message: "Please sign in again." }, { status: 401 });

  const body = pick(await readJson(request), ["bvn", "nin", "address"]);
  for (const key of ["bvn", "nin"] as const) {
    if (key in body && !/^\d{11}$/.test(String(body[key]))) {
      return NextResponse.json(
        { code: 400, message: `${key.toUpperCase()} must be 11 digits.` },
        { status: 400 },
      );
    }
  }
  return relay(await call(`/kycs/${encodeURIComponent(id)}`, { method: "PUT", auth: true, body }));
}
