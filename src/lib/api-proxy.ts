import { NextResponse } from "next/server";

import { readSessionCookie } from "@/lib/auth-server";

function apiUrl() {
  return process.env.API_URL ?? "http://localhost:3001";
}

export async function proxyToApi(
  path: string,
  init: RequestInit = {},
  options: { requireSession?: boolean } = {},
) {
  const token = await readSessionCookie();
  if (options.requireSession && !token) {
    return NextResponse.json(
      { message: "Entre para continuar." },
      { status: 401 },
    );
  }

  const headers = new Headers(init.headers);
  if (token) {
    headers.set("cookie", `oportuniza_session=${encodeURIComponent(token)}`);
  }
  if (init.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  try {
    const upstream = await fetch(`${apiUrl()}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json(
      {
        message:
          "A API não respondeu. Confira se o banco e o backend estão no ar.",
      },
      { status: 503 },
    );
  }
}
