import { NextResponse } from "next/server";

import { proxyToApi } from "@/lib/api-proxy";
import { SESSION_COOKIE } from "@/lib/session";

export async function DELETE() {
  const upstream = await proxyToApi(
    "/auth/conta",
    { method: "DELETE" },
    { requireSession: true },
  );

  const data = await upstream.json().catch(() => ({}));
  const response = NextResponse.json(data, { status: upstream.status });
  if (upstream.ok) {
    response.cookies.set(SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }
  return response;
}
