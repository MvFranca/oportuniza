import { NextResponse } from "next/server";

import { readSessionCookie } from "@/lib/auth-server";

export async function GET() {
  const token = await readSessionCookie();
  if (!token) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  try {
    const upstream = await fetch(
      `${process.env.API_URL ?? "http://localhost:3001"}/auth/me`,
      {
        headers: { cookie: `oportuniza_session=${encodeURIComponent(token)}` },
        cache: "no-store",
      },
    );
    const data = (await upstream.json().catch(() => ({}))) as {
      user?: unknown;
    };
    if (!upstream.ok || !data.user) {
      return NextResponse.json({ user: null }, { status: 401 });
    }
    return NextResponse.json({ user: data.user });
  } catch {
    return NextResponse.json({ user: null }, { status: 401 });
  }
}
