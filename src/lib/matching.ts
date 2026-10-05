import type { AccessibilityCriterionId, Job } from "@/types/domain";

export function calculateCompatibility(
  jobCriteria: AccessibilityCriterionId[],
  candidateNeeds: AccessibilityCriterionId[],
): number {
  if (candidateNeeds.length === 0) {
    return 0;
  }

  const matched = candidateNeeds.filter((need) =>
    jobCriteria.includes(need),
  ).length;

  return Math.round((matched / candidateNeeds.length) * 100);
}

export function sortJobsByCompatibility(
  jobs: Job[],
  candidateNeeds: AccessibilityCriterionId[],
): Job[] {
  return [...jobs].sort((left, right) => {
    const scoreDiff =
      calculateCompatibility(right.criteria, candidateNeeds) -
      calculateCompatibility(left.criteria, candidateNeeds);

    if (scoreDiff !== 0) {
      return scoreDiff;
    }

    return left.title.localeCompare(right.title, "pt-BR");
  });
}

export function jobMatchesAllCriteria(
  job: Job,
  requiredCriteria: AccessibilityCriterionId[],
): boolean {
  return requiredCriteria.every((criterion) =>
    job.criteria.includes(criterion),
  );
}
