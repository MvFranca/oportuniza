import { SignJWT } from "jose";
import type { BrowserContext } from "@playwright/test";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "dev-oportuniza-jwt-secret",
);

const ACCOUNTS = {
  candidato: {
    sub: "candidato-camila",
    email: "camila.duarte@email.com",
    name: "Camila Duarte",
  },
  empresa: {
    sub: "vale-tech",
    email: "inclusao@valetech.example",
    name: "Vale Tech Sistemas",
  },
} as const;

export async function signIn(
  context: BrowserContext,
  role: "candidato" | "empresa",
) {
  const account = ACCOUNTS[role];
  const token = await new SignJWT({
    role,
    email: account.email,
    name: account.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(account.sub)
    .setExpirationTime("1h")
    .sign(secret);

  const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
  await context.addCookies([
    {
      name: "oportuniza_session",
      value: token,
      url: baseURL,
    },
  ]);
}
