import { badId, relayStaff, staffCall, validId } from "@/lib/server/staff";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!validId(id)) return badId();
  return relayStaff(await staffCall(`/admin/customers/${id}`));
}
