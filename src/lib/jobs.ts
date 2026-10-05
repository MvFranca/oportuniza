import { jobMatchesAllCriteria, sortJobsByCompatibility } from "@/lib/matching";
import type {
  AccessibilityCriterionId,
  Company,
  Job,
  WorkModality,
} from "@/types/domain";

export interface JobFilters {
  query?: string;
  modality?: WorkModality | "todas";
  criteria?: AccessibilityCriterionId[];
  sortByMatch?: boolean;
}

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function filterJobs(
  jobs: Job[],
  filters: JobFilters,
  candidateNeeds: AccessibilityCriterionId[] = [],
  companies: Company[] = [],
): Job[] {
  const query = filters.query?.trim().toLowerCase() ?? "";
  const criteria = filters.criteria ?? [];

  let result = jobs.filter((job) => {
    const companyName =
      companies
        .find((company) => company.id === job.companyId)
        ?.name.toLowerCase() ?? "";
    const matchesQuery =
      query.length === 0 ||
      job.title.toLowerCase().includes(query) ||
      job.location.toLowerCase().includes(query) ||
      job.summary.toLowerCase().includes(query) ||
      companyName.includes(query);

    const matchesModality =
      !filters.modality ||
      filters.modality === "todas" ||
      job.modality === filters.modality;

    const matchesCriteria =
      criteria.length === 0 || jobMatchesAllCriteria(job, criteria);

    return matchesQuery && matchesModality && matchesCriteria;
  });

  if (filters.sortByMatch !== false) {
    result = sortJobsByCompatibility(result, candidateNeeds);
  }

  return result;
}

export function getJobBySlug(jobs: Job[], slug: string): Job | undefined {
  return jobs.find((job) => job.slug === slug);
}
