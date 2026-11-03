import { proxyToApi } from "@/lib/api-proxy";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  return proxyToApi(`/vagas?${searchParams.toString()}`);
}

export async function POST(request: Request) {
  const body = await request.text();
  return proxyToApi(
    "/vagas",
    { method: "POST", body },
    { requireSession: true },
  );
}
