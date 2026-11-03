"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";

import {
  companies as seedCompanies,
  demoCandidate,
  DEMO_COMPANY_ID,
  jobs as seedJobs,
  seedApplications,
} from "@/lib/mock-data";
import { slugify } from "@/lib/jobs";
import { useLocalStorage } from "@/lib/use-local-storage";
import type {
  AccessibilityCriterionId,
  Application,
  CandidateProfile,
  Company,
  ContractType,
  Job,
  WorkModality,
} from "@/types/domain";

export interface PublishJobInput {
  title: string;
  location: string;
  modality: WorkModality;
  contractType: ContractType;
  salary: string;
  summary: string;
  criteria: AccessibilityCriterionId[];
  activities: string;
  requirements: string;
}

export interface CandidateRegisterInput {
  id?: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  about: string;
  needs: AccessibilityCriterionId[];
}

export interface CompanyRegisterInput {
  id?: string;
  name: string;
  city: string;
  state: string;
  email: string;
  about: string;
  accessibilityOffered: AccessibilityCriterionId[];
}

export interface ApplicationInput {
  jobId: string;
  candidateName: string;
  email: string;
  phone: string;
  presentation: string;
}

type AppDataState = {
  ready: boolean;
  jobs: Job[];
  companies: Company[];
  applications: Application[];
  candidate: CandidateProfile;
  currentCompany: Company | null;
  applyToJob: (input: ApplicationInput) => Application;
  publishJob: (input: PublishJobInput) => Job;
  saveCandidate: (input: CandidateRegisterInput) => CandidateProfile;
  saveCompany: (input: CompanyRegisterInput) => Company;
  signInDemoCompany: () => void;
  updateApplicationStatus: (
    applicationId: string,
    status: Application["status"],
  ) => void;
};

const AppDataContext = createContext<AppDataState | null>(null);

const EMPTY_JOBS: Job[] = [];
const EMPTY_COMPANIES: Company[] = [];

function splitLines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [extraJobs, setExtraJobs] = useLocalStorage<Job[]>(
    "extra-jobs",
    EMPTY_JOBS,
  );
  const [extraCompanies, setExtraCompanies] = useLocalStorage<Company[]>(
    "extra-companies",
    EMPTY_COMPANIES,
  );
  const [applications, setApplications] = useLocalStorage<Application[]>(
    "applications",
    seedApplications,
  );
  const [candidate, setCandidate] = useLocalStorage<CandidateProfile>(
    "candidate",
    demoCandidate,
  );
  const [currentCompanyId, setCurrentCompanyId] = useLocalStorage<
    string | null
  >("current-company-id", DEMO_COMPANY_ID);

  const companies = useMemo(
    () => [...seedCompanies, ...extraCompanies],
    [extraCompanies],
  );

  const jobs = useMemo(() => [...seedJobs, ...extraJobs], [extraJobs]);

  const currentCompany = useMemo(
    () => companies.find((company) => company.id === currentCompanyId) ?? null,
    [companies, currentCompanyId],
  );

  const applyToJob = useCallback(
    (input: ApplicationInput) => {
      const application: Application = {
        id: crypto.randomUUID(),
        jobId: input.jobId,
        candidateName: input.candidateName,
        email: input.email,
        phone: input.phone,
        presentation: input.presentation,
        status: "recebida",
        createdAt: new Date().toISOString(),
      };

      setApplications((current) => [application, ...current]);
      return application;
    },
    [setApplications],
  );

  const publishJob = useCallback(
    (input: PublishJobInput) => {
      const company = companies.find((item) => item.id === currentCompanyId);

      if (!company) {
        throw new Error("Nenhuma empresa autenticada para publicar a vaga.");
      }

      const baseSlug = slugify(input.title) || "vaga";
      const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;
      const job: Job = {
        id: crypto.randomUUID(),
        slug,
        title: input.title,
        companyId: company.id,
        location: input.location,
        modality: input.modality,
        contractType: input.contractType,
        salary: input.salary,
        summary: input.summary,
        criteria: input.criteria,
        activities: splitLines(input.activities),
        requirements: splitLines(input.requirements),
        createdAt: new Date().toISOString().slice(0, 10),
      };

      setExtraJobs((current) => [job, ...current]);
      return job;
    },
    [companies, currentCompanyId, setExtraJobs],
  );

  const saveCandidate = useCallback(
    (input: CandidateRegisterInput) => {
      const nextCandidate: CandidateProfile = {
        id: input.id ?? "candidato-atual",
        name: input.name,
        email: input.email,
        phone: input.phone,
        city: input.city,
        about: input.about,
        needs: input.needs,
      };
      setCandidate(nextCandidate);
      return nextCandidate;
    },
    [setCandidate],
  );

  const saveCompany = useCallback(
    (input: CompanyRegisterInput) => {
      const company: Company = {
        id:
          input.id ??
          `empresa-${slugify(input.name) || crypto.randomUUID().slice(0, 8)}`,
        name: input.name,
        email: input.email,
        city: input.city,
        state: input.state,
        about: input.about,
        accessibilityOffered: input.accessibilityOffered,
      };
      setExtraCompanies((current) => [
        company,
        ...current.filter((item) => item.id !== company.id),
      ]);
      setCurrentCompanyId(company.id);
      return company;
    },
    [setCurrentCompanyId, setExtraCompanies],
  );

  const signInDemoCompany = useCallback(() => {
    setCurrentCompanyId(DEMO_COMPANY_ID);
  }, [setCurrentCompanyId]);

  const updateApplicationStatus = useCallback(
    (applicationId: string, status: Application["status"]) => {
      setApplications((current) =>
        current.map((application) =>
          application.id === applicationId
            ? { ...application, status }
            : application,
        ),
      );
    },
    [setApplications],
  );

  const value = useMemo(
    () => ({
      ready: true,
      jobs,
      companies,
      applications,
      candidate,
      currentCompany,
      applyToJob,
      publishJob,
      saveCandidate,
      saveCompany,
      signInDemoCompany,
      updateApplicationStatus,
    }),
    [
      applications,
      applyToJob,
      candidate,
      companies,
      currentCompany,
      jobs,
      publishJob,
      saveCandidate,
      saveCompany,
      signInDemoCompany,
      updateApplicationStatus,
    ],
  );

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppDataContext);

  if (!context) {
    throw new Error("useAppData deve ser usado dentro de AppDataProvider.");
  }

  return context;
}
