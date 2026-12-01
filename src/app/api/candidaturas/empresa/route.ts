import { proxyToApi } from "@/lib/api-proxy";

export async function GET() {
  return proxyToApi("/candidaturas/empresa", {}, { requireSession: true });
}
