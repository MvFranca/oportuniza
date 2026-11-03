export const ACCESSIBILITY_CRITERIA = [
  {
    id: "acessibilidade-fisica",
    label: "Acessibilidade física",
    description:
      "Rampas, elevadores, banheiros adaptados e circulação livre.",
  },
  {
    id: "jornada-flexivel",
    label: "Jornada flexível",
    description: "Horários ajustáveis para consultas e tratamentos.",
  },
  {
    id: "ferramentas-assistivas",
    label: "Ferramentas assistivas",
    description:
      "Equipamentos e softwares assistivos fornecidos pela empresa.",
  },
  {
    id: "interprete-libras",
    label: "Intérprete de Libras",
    description: "Comunicação em Libras no dia a dia e em reuniões.",
  },
  {
    id: "trabalho-remoto",
    label: "Trabalho remoto",
    description: "Atuação total ou parcialmente a distância.",
  },
  {
    id: "leitor-de-tela",
    label: "Sistemas compatíveis com leitor de tela",
    description: "Ferramentas internas testadas com leitores de tela.",
  },
  {
    id: "transporte-adaptado",
    label: "Transporte adaptado",
    description: "Auxílio ou transporte acessível para deslocamento.",
  },
  {
    id: "capacitacao-inclusiva",
    label: "Capacitação inclusiva",
    description: "Treinamento da equipe sobre inclusão e convivência.",
  },
] as const;

export type AccessibilityCriterionId =
  (typeof ACCESSIBILITY_CRITERIA)[number]["id"];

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

export const JOB_FIELD_AREA_LABELS: Record<JobFieldAreaId, string> = {
  tecnologia: "Tecnologia",
  administrativo: "Administrativo",
  atendimento: "Atendimento",
  educacao: "Educação",
  saude: "Saúde",
  operacoes: "Operações",
  outro: "Outro",
};

export type WorkModality = "presencial" | "hibrido" | "remoto";
export type ContractType = "clt" | "estagio" | "pj";
export type ApplicationStatus =
  | "recebida"
  | "em-analise"
  | "entrevista"
  | "recusada"
  | "contratada";

export interface Company {
  id: string;
  name: string;
  city: string;
  state: string;
  about: string;
  email: string;
  accessibilityOffered: AccessibilityCriterionId[];
}

export interface Job {
  id: string;
  slug: string;
  title: string;
  companyId: string;
  fieldArea: JobFieldAreaId;
  location: string;
  modality: WorkModality;
  contractType: ContractType;
  salary: string;
  summary: string;
  criteria: AccessibilityCriterionId[];
  activities: string[];
  requirements: string[];
  createdAt: string;
  company?: Company;
}

export interface CandidateProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  about: string;
  needs: AccessibilityCriterionId[];
}

export interface Application {
  id: string;
  jobId: string;
  candidateName: string;
  email: string;
  phone: string;
  presentation: string;
  status: ApplicationStatus;
  createdAt: string;
}

export const MODALITY_LABELS: Record<WorkModality, string> = {
  presencial: "Presencial",
  hibrido: "Híbrido",
  remoto: "Remoto",
};

export const CONTRACT_LABELS: Record<ContractType, string> = {
  clt: "CLT",
  estagio: "Estágio",
  pj: "PJ",
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  recebida: "Recebida",
  "em-analise": "Em análise",
  entrevista: "Entrevista",
  recusada: "Recusada",
  contratada: "Contratada",
};
