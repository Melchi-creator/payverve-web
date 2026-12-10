import { call, forbidden, pick, readJson, relay, sameOrigin } from "@/lib/server/backend";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const body = pick(await readJson(request), ["email_address"]);
  return relay(await call("/users/resend-email", { method: "POST", body }));
}
