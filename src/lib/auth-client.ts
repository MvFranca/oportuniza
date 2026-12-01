import type { SessionUser } from "@/lib/session";

async function postJson(path: string, body: unknown) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as {
    message?: string | string[];
    user?: SessionUser;
  };

  if (!response.ok || !data.user) {
    throw new Error(messageOf(data.message) || "Não foi possível concluir o acesso.");
  }

  return data.user;
}

async function patchJson(path: string, body: unknown) {
  const response = await fetch(path, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as {
    message?: string | string[];
    user?: SessionUser;
  };

  if (!response.ok || !data.user) {
    throw new Error(
      messageOf(data.message) || "Não foi possível atualizar o perfil.",
    );
  }

  return data.user;
}

function messageOf(message: string | string[] | undefined) {
  if (Array.isArray(message)) {
    return message.join(" ");
  }
  return message;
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

export function updateCandidate(body: unknown) {
  return patchJson("/api/auth/candidato", body);
}

export function updateCompany(body: unknown) {
  return patchJson("/api/auth/empresa", body);
}

export async function deleteAccount() {
  const response = await fetch("/api/auth/conta", { method: "DELETE" });
  const data = (await response.json().catch(() => ({}))) as {
    message?: string | string[];
    ok?: boolean;
  };
  if (!response.ok) {
    throw new Error(
      messageOf(data.message) || "Não foi possível excluir a conta.",
    );
  }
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
