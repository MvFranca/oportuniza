import { proxyToApi } from "@/lib/api-proxy";

export async function PATCH(request: Request) {
  const body = await request.text();
  return proxyToApi(
    "/auth/empresa",
    { method: "PATCH", body },
    { requireSession: true },
  );
}
