import { proxyAuth } from "@/lib/auth-server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  return proxyAuth("/auth/candidatos", body);
}
