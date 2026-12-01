import type { Application, ApplicationStatus } from "@/types/domain";

export interface ApplicationPayload {
  jobId: string;
  candidateName?: string;
  phone?: string;
  presentation?: string;
}

export interface ApplicationRecord extends Application {
  candidateId?: string | null;
  job?: {
    id: string;
    slug: string;
    title: string;
    companyId: string;
    companyName: string | null;
  };
}

async function parseJson<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => ({}))) as T & {
    message?: string | string[];
  };
  if (!response.ok) {
    const message = Array.isArray(data.message)
      ? data.message.join(" ")
      : data.message;
    throw new Error(message || "Não foi possível concluir a operação.");
  }
  return data;
}

export async function createApplication(
  payload: ApplicationPayload,
): Promise<ApplicationRecord> {
  const response = await fetch("/api/candidaturas", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<ApplicationRecord>(response);
}

export async function listMyApplications(): Promise<ApplicationRecord[]> {
  const response = await fetch("/api/candidaturas/minhas");
  const data = await parseJson<{ items: ApplicationRecord[] }>(response);
  return data.items;
}

export async function listCompanyApplications(): Promise<ApplicationRecord[]> {
  const response = await fetch("/api/candidaturas/empresa");
  const data = await parseJson<{ items: ApplicationRecord[] }>(response);
  return data.items;
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus,
): Promise<ApplicationRecord> {
  const response = await fetch(
    `/api/candidaturas/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    },
  );
  return parseJson<ApplicationRecord>(response);
}
