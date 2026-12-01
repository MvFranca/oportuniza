import { proxyToApi } from "@/lib/api-proxy";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.text();
  return proxyToApi(
    `/vagas/${encodeURIComponent(id)}`,
    { method: "PATCH", body },
    { requireSession: true },
  );
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return proxyToApi(
    `/vagas/${encodeURIComponent(id)}`,
    { method: "DELETE" },
    { requireSession: true },
  );
}
