import { SignJWT } from "jose";
import type { BrowserContext } from "@playwright/test";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "dev-oportuniza-jwt-secret",
);

export async function signIn(
  context: BrowserContext,
  role: "candidato" | "empresa",
) {
  const token = await new SignJWT({
    role,
    email: `${role}@exemplo.com`,
    name: role === "empresa" ? "Empresa Teste" : "Candidato Teste",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(`${role}-teste`)
    .setExpirationTime("1h")
    .sign(secret);

  await context.addCookies([
    {
      name: "oportuniza_session",
      value: token,
      url: "http://127.0.0.1:3000",
    },
  ]);
}
