import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { SESSION_COOKIE } from "@/lib/session";

const WEEK_IN_SECONDS = 60 * 60 * 24 * 7;

function apiUrl() {
  return process.env.API_URL ?? "http://localhost:3001";
}

export async function proxyAuth(path: string, body: unknown) {
  let upstream: Response;
  try {
    upstream = await fetch(`${apiUrl()}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    return NextResponse.json(
      {
        message:
          "A API não respondeu. Confira se o banco e o backend estão no ar.",
      },
      { status: 503 },
    );
  }

  const data = (await upstream.json().catch(() => ({}))) as {
    message?: string | string[];
    token?: string;
    user?: unknown;
  };

  if (!upstream.ok || !data.token || !data.user) {
    const message = Array.isArray(data.message)
      ? data.message.join(" ")
      : data.message;
    return NextResponse.json(
      { message: message || "Não foi possível concluir o acesso." },
      { status: upstream.ok ? 502 : upstream.status },
    );
  }

  const response = NextResponse.json({ user: data.user });
  response.cookies.set(SESSION_COOKIE, data.token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: WEEK_IN_SECONDS,
  });
  return response;
}

export async function readSessionCookie() {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}
