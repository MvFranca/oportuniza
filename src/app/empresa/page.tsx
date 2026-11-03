"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { FormCard } from "@/components/forms/form-card";
import { PublishJobForm } from "@/components/forms/publish-job-form";
import { CriteriaList } from "@/components/jobs/compatibility-badge";
import { ProfileHero } from "@/components/profile/profile-hero";
import { useAppData } from "@/components/providers/app-data-provider";
import { useSession } from "@/components/providers/session-provider";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listMyJobs } from "@/lib/jobs-client";
import { getCriterionLabel } from "@/lib/workplace-accessibility";
import { cn } from "@/lib/utils";
import {
  APPLICATION_STATUS_LABELS,
  JOB_FIELD_AREA_LABELS,
  type ApplicationStatus,
  type Job,
  type JobFieldAreaId,
} from "@/types/domain";

const STATUS_OPTIONS: ApplicationStatus[] = [
  "recebida",
  "em-analise",
  "entrevista",
  "recusada",
  "contratada",
];

export default function CompanyAreaPage() {
  const { user, ready: sessionReady } = useSession();
  const { currentCompany, applications, updateApplicationStatus } =
    useAppData();
  const [companyJobs, setCompanyJobs] = useState<Job[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsError, setJobsError] = useState<string | null>(null);

  const refreshJobs = useCallback(async () => {
    setLoadingJobs(true);
    setJobsError(null);
    try {
      setCompanyJobs(await listMyJobs());
    } catch (error) {
      setJobsError(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar as vagas.",
      );
      setCompanyJobs([]);
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  useEffect(() => {
    if (sessionReady && user?.role === "empresa") {
      void refreshJobs();
    }
  }, [refreshJobs, sessionReady, user?.role]);

  if (!sessionReady) {
    return (
      <main id="conteudo" className="mx-auto w-full max-w-3xl px-4 py-10">
        <div
          className="animate-pulse space-y-4"
          aria-live="polite"
          role="status"
        >
          <span className="sr-only">Carregando área da empresa…</span>
          <div className="h-9 w-64 rounded-md bg-muted" />
          <div className="h-4 w-80 rounded-md bg-muted" />
          <div className="h-32 rounded-2xl bg-muted" />
        </div>
      </main>
    );
  }

  if (!currentCompany && user?.role !== "empresa") {
    return (
      <main id="conteudo" className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight">Área da empresa</h1>
        <p className="mt-2 text-muted-foreground">
          Cadastre sua empresa para publicar vagas inclusivas.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/cadastro/empresa"
            className={cn(buttonVariants(), "h-11 px-4")}
          >
            Cadastrar empresa
          </Link>
        </div>
      </main>
    );
  }

  const companyName = currentCompany?.name ?? user?.name ?? "Empresa";
  const companyPlace = currentCompany
    ? `${currentCompany.city}, ${currentCompany.state}`
    : null;
  const accessibilityOffered = currentCompany?.accessibilityOffered ?? [];
  const companyApplications = applications.filter((application) =>
    companyJobs.some((job) => job.id === application.jobId),
  );
  const defaultLocation = companyPlace ?? "";

  return (
    <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
      <ProfileHero
        title={companyName}
        subtitle={companyPlace}
        about={
          currentCompany?.about ??
          "Publique e edite vagas com as adaptações oferecidas e acompanhe as candidaturas."
        }
        seed={currentCompany?.id ?? user?.id}
      />

      <section className="mt-10 grid gap-3">
        <h2 className="text-2xl font-bold tracking-tight">
          Adaptações já oferecidas pela empresa
        </h2>
        <p className="text-muted-foreground">
          Esses itens aparecem em todos os anúncios de {companyName}.
        </p>
        <CriteriaList labels={accessibilityOffered.map(getCriterionLabel)} />
      </section>

      <section className="mt-10 grid gap-4">
        <h2 className="text-2xl font-bold tracking-tight">Vagas publicadas</h2>
        {loadingJobs ? (
          <div
            className="animate-pulse space-y-3 rounded-2xl border border-border bg-card p-4"
            aria-live="polite"
            role="status"
          >
            <span className="sr-only">Carregando vagas…</span>
            <div className="h-10 rounded-md bg-muted" />
            <div className="h-10 rounded-md bg-muted" />
            <div className="h-10 rounded-md bg-muted" />
          </div>
        ) : jobsError ? (
          <p
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {jobsError}
          </p>
        ) : companyJobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center sm:text-left">
            <p className="text-lg font-semibold">Nenhuma vaga publicada ainda</p>
            <p className="mt-2 text-muted-foreground">
              Use o formulário abaixo para publicar a primeira vaga inclusiva.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
            <Table>
              <caption className="sr-only">
                Vagas publicadas pela empresa, com área, local e ações
              </caption>
              <TableHeader>
                <TableRow>
                  <TableHead>Cargo</TableHead>
                  <TableHead className="hidden sm:table-cell">Área</TableHead>
                  <TableHead>Local</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companyJobs.map((job) => (
                  <TableRow key={job.id}>
                    <TableCell className="font-medium">{job.title}</TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {JOB_FIELD_AREA_LABELS[job.fieldArea as JobFieldAreaId] ??
                        job.fieldArea}
                    </TableCell>
                    <TableCell>{job.location}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <Link
                          href={`/empresa/vagas/${job.id}`}
                          className="font-medium text-primary underline underline-offset-4"
                        >
                          Editar
                        </Link>
                        <Link
                          href={`/vagas/${job.slug}`}
                          className="font-medium text-foreground underline underline-offset-4"
                        >
                          Ver anúncio
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <section className="mt-10 grid gap-4">
        <h2 className="text-2xl font-bold tracking-tight">
          Candidatos inscritos
        </h2>
        {companyApplications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-8">
            <p className="text-muted-foreground">
              Ainda não há candidaturas nas vagas desta empresa.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
            <Table>
              <caption className="sr-only">
                Candidaturas recebidas nas vagas da empresa, com contato e
                status
              </caption>
              <TableHeader>
                <TableRow>
                  <TableHead>Candidato</TableHead>
                  <TableHead>Vaga</TableHead>
                  <TableHead className="hidden md:table-cell">Contato</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companyApplications.map((application) => {
                  const job = companyJobs.find(
                    (item) => item.id === application.jobId,
                  );

                  return (
                    <TableRow key={application.id}>
                      <TableCell>
                        <div className="flex items-start gap-3">
                          <Avatar
                            name={application.candidateName}
                            seed={application.email}
                            size="sm"
                            decorative
                          />
                          <div className="min-w-0">
                            <p className="font-medium">
                              {application.candidateName}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {application.presentation || "Sem apresentação"}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{job?.title}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <p>{application.email}</p>
                        <p>{application.phone}</p>
                      </TableCell>
                      <TableCell>
                        <label
                          className="sr-only"
                          htmlFor={`status-${application.id}`}
                        >
                          Status da candidatura de {application.candidateName}
                        </label>
                        <select
                          id={`status-${application.id}`}
                          className="h-10 max-w-full rounded-lg border border-input bg-white px-2 text-sm focus-visible:ring-3 focus-visible:ring-ring/50 high-contrast:bg-black high-contrast:text-white"
                          value={application.status}
                          onChange={(event) =>
                            updateApplicationStatus(
                              application.id,
                              event.target.value as ApplicationStatus,
                            )
                          }
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {APPLICATION_STATUS_LABELS[status]}
                            </option>
                          ))}
                        </select>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <section className="mt-12 grid max-w-3xl gap-4">
        <h2 className="text-2xl font-bold tracking-tight">Publicar nova vaga</h2>
        <p className="text-muted-foreground">
          Os critérios da vaga e as adaptações já cadastradas da empresa ficam
          visíveis no anúncio.
        </p>
        <FormCard>
          <PublishJobForm
            defaultLocation={defaultLocation}
            onSaved={() => {
              void refreshJobs();
            }}
          />
        </FormCard>
      </section>
    </main>
  );
}
