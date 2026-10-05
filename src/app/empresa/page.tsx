"use client";

import Link from "next/link";

import { PublishJobForm } from "@/components/forms/publish-job-form";
import { CriteriaList } from "@/components/jobs/compatibility-badge";
import { useAppData } from "@/components/providers/app-data-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCriterionLabel } from "@/lib/workplace-accessibility";
import { cn } from "@/lib/utils";
import {
  APPLICATION_STATUS_LABELS,
  type ApplicationStatus,
} from "@/types/domain";

const STATUS_OPTIONS: ApplicationStatus[] = [
  "recebida",
  "em-analise",
  "entrevista",
  "recusada",
  "contratada",
];

export default function CompanyAreaPage() {
  const {
    currentCompany,
    jobs,
    applications,
    updateApplicationStatus,
    signInDemoCompany,
  } = useAppData();

  if (!currentCompany) {
    return (
      <main id="conteudo" className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">Área da empresa</h1>
        <p className="mt-2 text-muted-foreground">
          Cadastre sua empresa para publicar vagas inclusivas ou entre com o
          perfil de demonstração da Vale Tech Sistemas.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button type="button" className="h-11 px-4" onClick={signInDemoCompany}>
            Entrar como Vale Tech
          </Button>
          <Link
            href="/cadastro/empresa"
            className={cn(buttonVariants({ variant: "outline" }), "h-11 px-4")}
          >
            Cadastrar empresa
          </Link>
        </div>
      </main>
    );
  }

  const companyJobs = jobs.filter((job) => job.companyId === currentCompany.id);
  const companyApplications = applications.filter((application) =>
    companyJobs.some((job) => job.id === application.jobId),
  );

  return (
    <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Área da empresa</h1>
      <p className="mt-2 text-muted-foreground">
        {currentCompany.name} — publique vagas informando as adaptações
        oferecidas e acompanhe as pessoas candidatas. Tudo o que for marcado
        aqui fica público no anúncio, para a pessoa candidata ver antes de se
        candidatar.
      </p>

      <section className="mt-8 grid gap-3">
        <h2 className="text-2xl font-bold">
          Adaptações já oferecidas pela empresa
        </h2>
        <p className="text-muted-foreground">
          Esses itens aparecem em todos os anúncios de {currentCompany.name}.
        </p>
        <CriteriaList
          labels={currentCompany.accessibilityOffered.map(getCriterionLabel)}
        />
      </section>

      <section className="mt-8 grid gap-3">
        <h2 className="text-2xl font-bold">Vagas publicadas</h2>
        {companyJobs.length === 0 ? (
          <p>Nenhuma vaga publicada ainda.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cargo</TableHead>
                  <TableHead>Modalidade</TableHead>
                  <TableHead>Candidaturas</TableHead>
                  <TableHead>Anúncio</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companyJobs.map((job) => (
                  <TableRow key={job.id}>
                    <TableCell className="font-medium">{job.title}</TableCell>
                    <TableCell>{job.location}</TableCell>
                    <TableCell>
                      {
                        applications.filter(
                          (application) => application.jobId === job.id,
                        ).length
                      }
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/vagas/${job.slug}`}
                        className="underline underline-offset-4"
                      >
                        Ver vaga
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <section className="mt-10 grid gap-3">
        <h2 className="text-2xl font-bold">Candidatos inscritos</h2>
        {companyApplications.length === 0 ? (
          <p>Ainda não há candidaturas nas vagas desta empresa.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Candidato</TableHead>
                  <TableHead>Vaga</TableHead>
                  <TableHead>Contato</TableHead>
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
                        <p className="font-medium">
                          {application.candidateName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {application.presentation || "Sem apresentação"}
                        </p>
                      </TableCell>
                      <TableCell>{job?.title}</TableCell>
                      <TableCell>
                        <p>{application.email}</p>
                        <p>{application.phone}</p>
                      </TableCell>
                      <TableCell>
                        <label className="sr-only" htmlFor={`status-${application.id}`}>
                          Status da candidatura de {application.candidateName}
                        </label>
                        <select
                          id={`status-${application.id}`}
                          className="h-10 rounded-lg border border-input bg-transparent px-2 text-sm focus-visible:ring-3 focus-visible:ring-ring/50"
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

      <section className="mt-10 grid max-w-3xl gap-4">
        <h2 className="text-2xl font-bold">Publicar nova vaga</h2>
        <p className="text-muted-foreground">
          Os critérios da vaga e as adaptações já cadastradas da empresa ficam
          visíveis no anúncio, para que candidatos saibam o que já é oferecido
          antes de se candidatar.
        </p>
        <PublishJobForm />
      </section>
    </main>
  );
}
