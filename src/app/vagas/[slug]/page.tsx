"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Building2Icon, MapPinIcon } from "lucide-react";

import { LibrasPlaceholder } from "@/components/a11y/libras-placeholder";
import { ApplicationForm } from "@/components/forms/application-form";
import { CriteriaList } from "@/components/jobs/compatibility-badge";
import { WorkplaceAccessibilityStatus } from "@/components/jobs/workplace-accessibility-status";
import { useAppData } from "@/components/providers/app-data-provider";
import { calculateCompatibility } from "@/lib/matching";
import { getJobBySlug } from "@/lib/jobs";
import {
  getCriterionLabel,
  getWorkplaceAccessibility,
  splitJobCriteria,
} from "@/lib/workplace-accessibility";
import {
  ACCESSIBILITY_CRITERIA,
  CONTRACT_LABELS,
  MODALITY_LABELS,
} from "@/types/domain";

export default function JobDetailPage() {
  const params = useParams<{ slug: string }>();
  const { jobs, companies, candidate, ready } = useAppData();
  const job = getJobBySlug(jobs, params.slug);
  const company = job
    ? companies.find((item) => item.id === job.companyId)
    : undefined;

  if (!ready) {
    return (
      <main id="conteudo" className="mx-auto max-w-6xl px-4 py-10">
        <p>Carregando vaga...</p>
      </main>
    );
  }

  if (!job) {
    return (
      <main id="conteudo" className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl font-bold">Vaga não encontrada</h1>
        <p className="mt-2 text-muted-foreground">
          Esta vaga pode ter sido removida ou o endereço está incorreto.
        </p>
        <Link href="/vagas" className="mt-4 inline-block underline">
          Voltar para a busca de vagas
        </Link>
      </main>
    );
  }

  const score = calculateCompatibility(job.criteria, candidate.needs);
  const workplace = getWorkplaceAccessibility(job);
  const { local, other } = splitJobCriteria(job.criteria);
  const companyAdaptationLabels = (company?.accessibilityOffered ?? []).map(
    getCriterionLabel,
  );

  return (
    <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
      <Link href="/vagas" className="text-primary underline underline-offset-4">
        Voltar para a busca de vagas
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
        <article className="grid gap-8">
          <header className="grid gap-3">
            <h1 className="text-3xl font-bold">{job.title}</h1>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
              <span className="inline-flex items-center gap-1 text-foreground">
                <Building2Icon aria-hidden="true" className="size-4" />
                {company?.name}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPinIcon aria-hidden="true" className="size-4" />
                {job.location}
              </span>
              <span>{MODALITY_LABELS[job.modality]}</span>
              <span>{CONTRACT_LABELS[job.contractType]}</span>
              <span className="font-semibold text-foreground">{job.salary}</span>
            </p>
            <p className="text-lg">{job.summary}</p>
          </header>

          <section className="grid gap-3">
            <h2 className="text-2xl font-bold">Acessibilidade do local</h2>
            <p className="text-muted-foreground">
              Confira se o local de trabalho é acessível antes de se candidatar.
            </p>
            <WorkplaceAccessibilityStatus workplace={workplace} />
            {local.length > 0 ? (
              <CriteriaList labels={local.map(getCriterionLabel)} />
            ) : workplace.status !== "remoto" ? (
              <p className="text-sm text-muted-foreground">
                Esta vaga ainda não detalha rampas, elevadores, banheiros
                adaptados ou transporte acessível.
              </p>
            ) : null}
          </section>

          <section className="grid gap-3">
            <h2 className="text-2xl font-bold">
              Outras adaptações desta vaga
            </h2>
            {other.length > 0 ? (
              <CriteriaList labels={other.map(getCriterionLabel)} />
            ) : (
              <p className="text-muted-foreground">
                Nenhuma outra adaptação específica foi informada nesta vaga.
              </p>
            )}
          </section>

          <section className="grid gap-3">
            <h2 className="text-2xl font-bold">
              Adaptações que a empresa já oferece
            </h2>
            <p className="text-muted-foreground">
              Itens divulgados no cadastro de {company?.name}, visíveis em todos
              os anúncios da empresa.
            </p>
            {companyAdaptationLabels.length > 0 ? (
              <CriteriaList labels={companyAdaptationLabels} />
            ) : (
              <p className="text-muted-foreground">
                A empresa ainda não divulgou adaptações gerais.
              </p>
            )}
          </section>

          <section className="grid gap-3">
            <h2 className="text-2xl font-bold">Atividades</h2>
            <ul className="list-disc space-y-1 pl-5">
              {job.activities.map((activity) => (
                <li key={activity}>{activity}</li>
              ))}
            </ul>
          </section>

          <section className="grid gap-3">
            <h2 className="text-2xl font-bold">Requisitos</h2>
            <ul className="list-disc space-y-1 pl-5">
              {job.requirements.map((requirement) => (
                <li key={requirement}>{requirement}</li>
              ))}
            </ul>
          </section>

          <section className="grid gap-3">
            <h2 className="text-2xl font-bold">Sobre a empresa</h2>
            <p>{company?.about}</p>
          </section>
        </article>

        <aside className="grid gap-6 self-start">
          <section className="rounded-2xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">
              Compatibilidade com o seu perfil
            </p>
            <p className="text-4xl font-bold">{score}%</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Perfil de {candidate.name}:{" "}
              {candidate.needs
                .map(
                  (id) =>
                    ACCESSIBILITY_CRITERIA.find((item) => item.id === id)
                      ?.label,
                )
                .join(", ")}
              .
            </p>
          </section>

          <LibrasPlaceholder title="Como se candidatar a uma vaga" />

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-2xl font-bold">Candidatar-se</h2>
            <div className="mt-4">
              <ApplicationForm job={job} />
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
