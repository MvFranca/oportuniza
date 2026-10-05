import {
  ACCESSIBILITY_CRITERIA,
  type AccessibilityCriterionId,
  type Job,
} from "@/types/domain";

export const LOCAL_ACCESSIBILITY_CRITERIA = [
  "acessibilidade-fisica",
  "transporte-adaptado",
] as const satisfies readonly AccessibilityCriterionId[];

export type WorkplaceAccessibilityStatus =
  | "remoto"
  | "acessivel"
  | "nao-informado";

export interface WorkplaceAccessibility {
  status: WorkplaceAccessibilityStatus;
  label: string;
  description: string;
}

export function getCriterionLabel(id: AccessibilityCriterionId) {
  return (
    ACCESSIBILITY_CRITERIA.find((criterion) => criterion.id === id)?.label ?? id
  );
}

export function getWorkplaceAccessibility(job: Job): WorkplaceAccessibility {
  if (job.modality === "remoto") {
    return {
      status: "remoto",
      label: "Trabalho remoto — sem deslocamento até um local físico",
      description:
        "Esta vaga é remota. Você não precisa se deslocar até um escritório.",
    };
  }

  if (job.criteria.includes("acessibilidade-fisica")) {
    return {
      status: "acessivel",
      label: "Local com acessibilidade física informada",
      description:
        "A empresa informa rampas, elevadores, banheiros adaptados ou circulação livre neste local.",
    };
  }

  return {
    status: "nao-informado",
    label: "Local sem acessibilidade física informada",
    description:
      "O anúncio ainda não confirma se o local tem rampas, elevadores ou banheiros adaptados.",
  };
}

export function splitJobCriteria(criteria: AccessibilityCriterionId[]) {
  const localIds = new Set<AccessibilityCriterionId>(
    LOCAL_ACCESSIBILITY_CRITERIA,
  );
  const local = criteria.filter((id) => localIds.has(id));
  const other = criteria.filter((id) => !localIds.has(id));

  return { local, other };
}
