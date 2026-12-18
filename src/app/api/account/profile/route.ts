import { NextResponse } from "next/server";
import { call, currentUserId, forbidden, pick, readJson, relay, sameOrigin } from "@/lib/server/backend";

const fail = (message: string) => NextResponse.json({ code: 400, message }, { status: 400 });

/**
 * Correct the identity the BVN check compares: names, date of birth, gender.
 * Only these fields are forwarded, so this route can't change the email or
 * username. Flask refuses changes once the BVN is verified.
 */
export async function PUT(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const id = await currentUserId();
  if (!id) return NextResponse.json({ code: 401, message: "Please sign in again." }, { status: 401 });

  const body = pick(await readJson(request), ["first_name", "middle_name", "last_name", "gender", "date_of_birth"]);
  for (const key of ["first_name", "last_name"] as const) {
    if (key in body && !String(body[key] ?? "").trim()) {
      return fail(`${key === "first_name" ? "First" : "Last"} name can't be empty.`);
    }
  }
  if ("date_of_birth" in body && !/^\d{4}-\d{2}-\d{2}$/.test(String(body.date_of_birth))) {
    return fail("Enter your date of birth.");
  }
  if ("gender" in body && !["male", "female"].includes(String(body.gender).toLowerCase())) {
    return fail("Choose a gender.");
  }

  return relay(await call(`/users/${encodeURIComponent(id)}`, { method: "PUT", auth: true, body }));
}
