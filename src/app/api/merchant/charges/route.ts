import { call, relay } from "@/lib/server/backend";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  return relay(await call("/merchants/me/charges", {
    auth: true,
    query: {
      status: params.get("status") ?? undefined,
      page: params.get("page") ?? undefined,
      per_page: params.get("per_page") ?? undefined,
      mode: params.get("mode") === "test" ? "test" : undefined,
    },
  }));
}
