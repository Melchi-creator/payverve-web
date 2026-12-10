import { NextResponse } from "next/server";
import { call, currentUserId, forbidden, readJson, relay, sameOrigin } from "@/lib/server/backend";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const id = await currentUserId();
  if (!id) return NextResponse.json({ code: 401, message: "Please sign in again." }, { status: 401 });

  const pin = String((await readJson(request)).transaction_pin ?? "");
  if (!/^\d{4}$/.test(pin)) {
    return NextResponse.json(
      { code: 400, message: "Use exactly 4 digits." },
      { status: 400 },
    );
  }
  return relay(await call(`/users/${encodeURIComponent(id)}/create-transaction-pin`, {
    // Sent as text: a number would drop a leading zero (0123 -> 123).
    method: "POST", auth: true, body: { transaction_pin: pin },
  }));
}
