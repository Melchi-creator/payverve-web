import { call, forbidden, pick, readJson, relay, sameOrigin } from "@/lib/server/backend";

export async function PUT(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const body = pick(await readJson(request), ["transaction_pin", "webhook_url", "mode"]);
  if ("transaction_pin" in body) body.transaction_pin = String(body.transaction_pin);
  // "live" (default) or "test": which of the shop's key sets this changes.
  if (body.mode !== "test") delete body.mode;
  return relay(await call("/merchants/me/webhook", { method: "PUT", auth: true, body }));
}
