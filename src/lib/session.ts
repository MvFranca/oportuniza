import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "oportuniza_session";

export type SessionRole = "candidato" | "empresa";

export interface SessionUser {
  id: string;
  role: SessionRole;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  state?: string;
  about?: string;
  needs?: string[];
  accessibilityOffered?: string[];
}

export function sessionSecret() {
  return new TextEncoder().encode(
    process.env.JWT_SECRET ?? "dev-oportuniza-jwt-secret",
  );
}

export async function verifySessionToken(token: string) {
  const { payload } = await jwtVerify(token, sessionSecret());
  const role = payload.role;
  if (
    typeof payload.sub !== "string" ||
    (role !== "candidato" && role !== "empresa")
  ) {
    return null;
  }

  return { id: payload.sub, role };
}

export async function signDevSession(role: SessionRole, name: string) {
  return new SignJWT({
    role,
    email: `${role}@exemplo.com`,
    name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(`${role}-teste`)
    .setExpirationTime("1h")
    .sign(sessionSecret());
}

export function homeForRole(role: SessionRole) {
  return role === "empresa" ? "/empresa" : "/vagas";
}

export function safeDestino(destino: string | null, role: SessionRole) {
  if (!destino || !destino.startsWith("/") || destino.startsWith("//")) {
    return homeForRole(role);
  }

  if (
    role === "candidato" &&
    (destino === "/vagas" ||
      destino.startsWith("/vagas/") ||
      destino === "/candidaturas" ||
      destino.startsWith("/candidaturas/"))
  ) {
    return destino;
  }

  if (
    role === "empresa" &&
    (destino === "/empresa" ||
      destino.startsWith("/empresa/") ||
      destino === "/vagas" ||
      destino.startsWith("/vagas/"))
  ) {
    return destino;
  }

  return homeForRole(role);
}
