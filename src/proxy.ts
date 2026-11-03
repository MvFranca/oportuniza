import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token
    ? await verifySessionToken(token).catch(() => null)
    : null;
  const { pathname } = request.nextUrl;

  if (!session) {
    const url = request.nextUrl.clone();
    url.pathname = "/entrar";
    url.search = "";
    url.searchParams.set("destino", pathname);
    return NextResponse.redirect(url);
  }

  const candidateOnly =
    pathname === "/candidaturas" || pathname.startsWith("/candidaturas/");
  const companyArea =
    pathname === "/empresa" || pathname.startsWith("/empresa/");

  // Busca e anúncios (/vagas): candidato e empresa. Candidaturas: só candidato.
  if (candidateOnly && session.role !== "candidato") {
    const url = request.nextUrl.clone();
    url.pathname = "/acesso-negado";
    url.search = "";
    url.searchParams.set("area", "candidato");
    url.searchParams.set("conta", session.role);
    return NextResponse.redirect(url);
  }

  if (companyArea && session.role !== "empresa") {
    const url = request.nextUrl.clone();
    url.pathname = "/acesso-negado";
    url.search = "";
    url.searchParams.set("area", "empresa");
    url.searchParams.set("conta", session.role);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/vagas",
    "/vagas/:path*",
    "/candidaturas",
    "/candidaturas/:path*",
    "/empresa",
    "/empresa/:path*",
  ],
};
