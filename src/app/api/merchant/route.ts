import { cookies } from "next/headers";
import { call, COOKIE, forbidden, pick, readJson, relay, sameOrigin } from "@/lib/server/backend";

export async function GET() {
  return relay(await call("/merchants/me", { auth: true }));
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const body = pick(await readJson(request), ["business_name", "webhook_url"]);
  if (!body.webhook_url) delete body.webhook_url;
  const result = await call("/merchants", { method: "POST", auth: true, body });
  if (result.status === 201) (await cookies()).delete(COOKIE.pendingBusiness);
  return relay(result);
}
