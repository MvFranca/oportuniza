import { proxyToApi } from "@/lib/api-proxy";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.text();
  return proxyToApi(
    `/candidaturas/${encodeURIComponent(id)}/status`,
    { method: "PATCH", body },
    { requireSession: true },
  );
}
