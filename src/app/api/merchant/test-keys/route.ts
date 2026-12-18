import { call, forbidden, pick, readJson, relay, sameOrigin } from "@/lib/server/backend";

/** Issue (or replace) the shop's test keys and test webhook secret. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const body = pick(await readJson(request), ["transaction_pin"]);
  if ("transaction_pin" in body) body.transaction_pin = String(body.transaction_pin);
  return relay(await call("/merchants/me/test-keys", { method: "POST", auth: true, body }));
}
