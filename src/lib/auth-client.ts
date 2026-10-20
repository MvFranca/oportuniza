import type { SessionUser } from "@/lib/session";

async function postJson(path: string, body: unknown) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as {
    message?: string;
    user?: SessionUser;
  };

  if (!response.ok || !data.user) {
    throw new Error(data.message || "Não foi possível concluir o acesso.");
  }

  return data.user;
}

export function registerCandidate(body: unknown) {
  return postJson("/api/auth/candidatos", body);
}

export function registerCompany(body: unknown) {
  return postJson("/api/auth/empresas", body);
}

export function login(body: { email: string; password: string }) {
  return postJson("/api/auth/login", body);
}

export async function logout() {
  await fetch("/api/auth/logout", { method: "POST" });
}

export async function currentUser() {
  const response = await fetch("/api/auth/me");
  if (!response.ok) {
    return null;
  }
  const data = (await response.json()) as { user?: SessionUser | null };
  return data.user ?? null;
}
