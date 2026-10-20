import type { Response } from "express";
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "oportuniza_session";
const WEEK_IN_SECONDS = 60 * 60 * 24 * 7;

export type SessionRole = "candidato" | "empresa";

export interface SessionClaims {
  sub: string;
  role: SessionRole;
  email: string;
  name: string;
}

function secret() {
  const value = process.env.JWT_SECRET ?? "dev-oportuniza-jwt-secret";
  return new TextEncoder().encode(value);
}

export async function signSession(claims: SessionClaims) {
  return new SignJWT({
    role: claims.role,
    email: claims.email,
    name: claims.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setExpirationTime("7d")
    .sign(secret());
}

export async function readSession(token: string) {
  const { payload } = await jwtVerify(token, secret());
  const role = payload.role;
  if (
    typeof payload.sub !== "string" ||
    (role !== "candidato" && role !== "empresa") ||
    typeof payload.email !== "string" ||
    typeof payload.name !== "string"
  ) {
    return null;
  }

  return {
    sub: payload.sub,
    role,
    email: payload.email,
    name: payload.name,
  } satisfies SessionClaims;
}

export function readCookie(header: string | undefined, name: string) {
  if (!header) {
    return null;
  }

  for (const part of header.split(";")) {
    const [rawName, ...rawValue] = part.trim().split("=");
    if (rawName === name) {
      return decodeURIComponent(rawValue.join("="));
    }
  }

  return null;
}

export function attachSession(response: Response, token: string) {
  response.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: WEEK_IN_SECONDS * 1000,
  });
}

export function clearSession(response: Response) {
  response.clearCookie(SESSION_COOKIE, { path: "/" });
}
