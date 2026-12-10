import { call, relay } from "@/lib/server/backend";

/** Whether other banks can pay into the owner's account number. */
export async function GET() {
  return relay(await call("/merchants/me/receiving", { auth: true }));
}
