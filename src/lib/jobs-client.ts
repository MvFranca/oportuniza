import type {
  AccessibilityCriterionId,
  ContractType,
  Job,
  JobFieldAreaId,
  WorkModality,
} from "@/types/domain";

export interface JobSearchParams {
  q?: string;
  location?: string;
  fieldArea?: JobFieldAreaId | "";
  modality?: WorkModality | "todas";
  criteria?: AccessibilityCriterionId[];
  page?: number;
  pageSize?: number;
  sort?: "compatibility" | "recent";
}

export interface JobSearchResult {
  items: Job[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PublishJobPayload {
  title: string;
  fieldArea: JobFieldAreaId;
  location: string;
  modality: WorkModality;
  contractType: ContractType;
  salary: string;
  summary: string;
  activities: string;
  requirements: string;
  criteria: AccessibilityCriterionId[];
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

export async function searchJobs(
  params: JobSearchParams = {},
): Promise<JobSearchResult> {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.location) query.set("location", params.location);
  if (params.fieldArea) query.set("fieldArea", params.fieldArea);
  if (params.modality && params.modality !== "todas") {
    query.set("modality", params.modality);
  }
  if (params.criteria?.length) {
    query.set("criteria", params.criteria.join(","));
  }
  query.set("page", String(params.page ?? 1));
  query.set("pageSize", String(params.pageSize ?? 10));
  if (params.sort === "compatibility") {
    query.set("sort", "compatibility");
  }

  const response = await fetch(`/api/vagas?${query.toString()}`);
  return parseJson<JobSearchResult>(response);
}

export async function deleteJob(id: string): Promise<void> {
  const response = await fetch(`/api/vagas/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  await parseJson<{ ok: boolean }>(response);
}

export async function getJobBySlug(slug: string): Promise<Job> {
  const response = await fetch(`/api/vagas/slug/${encodeURIComponent(slug)}`);
  return parseJson<Job>(response);
}

export async function listMyJobs(): Promise<Job[]> {
  const response = await fetch("/api/vagas/minhas");
  const data = await parseJson<{ items: Job[] }>(response);
  return data.items;
}

export async function createJob(payload: PublishJobPayload): Promise<Job> {
  const response = await fetch("/api/vagas", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<Job>(response);
}

export async function updateJob(
  id: string,
  payload: PublishJobPayload,
): Promise<Job> {
  const response = await fetch(`/api/vagas/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseJson<Job>(response);
}
