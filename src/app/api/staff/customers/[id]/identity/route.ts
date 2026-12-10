import { forbidden, pick, readJson, sameOrigin } from "@/lib/server/backend";
import { badId, relayStaff, staffCall, validId } from "@/lib/server/staff";

const FIELDS = ["first_name", "middle_name", "last_name", "date_of_birth", "gender", "nin", "reason"] as const;

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return forbidden();
  const { id } = await params;
  if (!validId(id)) return badId();
  const body = pick(await readJson(request), FIELDS);
  return relayStaff(await staffCall(`/admin/customers/${id}/identity`, { method: "PUT", body }));
}
