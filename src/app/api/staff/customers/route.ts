import { relayStaff, staffCall } from "@/lib/server/staff";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  return relayStaff(await staffCall("/admin/customers", { query: { q: q.slice(0, 100) } }));
}
