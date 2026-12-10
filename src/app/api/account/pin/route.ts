import { NextResponse } from "next/server";
import { call, currentUserId, forbidden, readJson, relay, sameOrigin } from "@/lib/server/backend";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const id = await currentUserId();
  if (!id) return NextResponse.json({ code: 401, message: "Please sign in again." }, { status: 401 });

  const pin = String((await readJson(request)).transaction_pin ?? "");
  // Flask reads the pin as a number and then insists on four digits, so a
  // leading zero is lost and the pin refused. Say so here, plainly.
  if (!/^[1-9]\d{3}$/.test(pin)) {
    return NextResponse.json(
      { code: 400, message: "Use 4 digits that don't start with 0." },
      { status: 400 },
    );
  }
  return relay(await call(`/users/${encodeURIComponent(id)}/create-transaction-pin`, {
    method: "POST", auth: true, body: { transaction_pin: Number(pin) },
  }));
}
