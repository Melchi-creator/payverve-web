import { NextResponse } from "next/server";
import { call, relay } from "@/lib/server/backend";

type Wallet = {
  fund: number;
  is_active: boolean;
  currency_extras?: { currency_shortcode?: string };
};

/**
 * The owner's naira wallet balance. Only the balance leaves the server: the
 * backend's wallet list also carries wallet and user ids, which the browser
 * has no use for.
 */
export async function GET() {
  const result = await call<Wallet[]>("/wallets", { auth: true });
  // No wallet yet (identity not verified) is a normal state, not an error.
  if (result.status === 404) {
    return NextResponse.json({ code: 200, data: { balance: null, currency: "NGN" } });
  }
  if (result.status !== 200 || !Array.isArray(result.json.data)) return relay(result);

  const ngn = result.json.data.find((w) => (w.currency_extras?.currency_shortcode ?? "").toUpperCase() === "NGN")
    ?? result.json.data[0];
  return NextResponse.json({
    code: 200,
    data: { balance: ngn ? String(ngn.fund) : null, currency: "NGN", is_active: ngn?.is_active ?? false },
  });
}
