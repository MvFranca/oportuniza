export const JOB_FIELD_AREAS = [
  { id: "tecnologia", label: "Tecnologia" },
  { id: "administrativo", label: "Administrativo" },
  { id: "atendimento", label: "Atendimento" },
  { id: "educacao", label: "Educação" },
  { id: "saude", label: "Saúde" },
  { id: "operacoes", label: "Operações" },
  { id: "outro", label: "Outro" },
] as const;

export type JobFieldAreaId = (typeof JOB_FIELD_AREAS)[number]["id"];

export const FIELD_AREA_IDS = new Set<string>(
  JOB_FIELD_AREAS.map((area) => area.id),
);
