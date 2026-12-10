import { call, forbidden, pick, readJson, relay, sameOrigin } from "@/lib/server/backend";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const body = pick(await readJson(request), ["transaction_pin"]);
  if ("transaction_pin" in body) body.transaction_pin = String(body.transaction_pin);
  return relay(await call("/merchants/me/webhook-secret", { method: "POST", auth: true, body }));
}
