import { forbidden, pick, readJson, sameOrigin } from "@/lib/server/backend";
import { badId, relayStaff, staffCall, validId } from "@/lib/server/staff";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return forbidden();
  const { id } = await params;
  if (!validId(id)) return badId();
  const body = pick(await readJson(request), ["confirm_account_number", "reason"]);
  return relayStaff(await staffCall(`/admin/customers/${id}/bank-account/recreate`, { method: "POST", body }));
}
