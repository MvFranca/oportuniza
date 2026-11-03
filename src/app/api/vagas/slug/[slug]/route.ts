import { proxyToApi } from "@/lib/api-proxy";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  return proxyToApi(`/vagas/slug/${encodeURIComponent(slug)}`);
}
