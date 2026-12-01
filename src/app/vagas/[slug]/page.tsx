"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Building2Icon, MapPinIcon } from "lucide-react";

import { LibrasPlayer } from "@/components/a11y/libras-player";
import { ApplicationForm } from "@/components/forms/application-form";
import { FormCard } from "@/components/forms/form-card";
import { CriteriaList } from "@/components/jobs/compatibility-badge";
import { WorkplaceAccessibilityStatus } from "@/components/jobs/workplace-accessibility-status";
import { ProfileHero } from "@/components/profile/profile-hero";
import { useSession } from "@/components/providers/session-provider";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { getJobBySlug } from "@/lib/jobs-client";
import { calculateCompatibility } from "@/lib/matching";
import { cn } from "@/lib/utils";
import {
  getCriterionLabel,
  getWorkplaceAccessibility,
  splitJobCriteria,
} from "@/lib/workplace-accessibility";
import {
  ACCESSIBILITY_CRITERIA,
  CONTRACT_LABELS,
  JOB_FIELD_AREA_LABELS,
  MODALITY_LABELS,
  type AccessibilityCriterionId,
  type Job,
  type JobFieldAreaId,
} from "@/types/domain";

export default function JobDetailPage() {
  const params = useParams<{ slug: string }>();
  const { user } = useSession();
  const isCompanyViewer = user?.role === "empresa";
  const candidateNeeds =
    (user?.needs as AccessibilityCriterionId[] | undefined) ?? [];
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    getJobBySlug(params.slug)
      .then((next) => {
        if (active) {
          setJob(next);
        }
      })
      .catch(() => {
        if (active) {
          setJob(null);
          setNotFound(true);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [params.slug]);

  if (loading) {
    return (
      <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
        <div
          className="animate-pulse grid gap-8 lg:grid-cols-[1.4fr_0.8fr]"
          aria-live="polite"
          role="status"
        >
          <span className="sr-only">Carregando vaga…</span>
          <div className="grid gap-6">
            <div className="h-4 w-40 rounded-md bg-muted" />
            <div className="h-10 w-3/4 rounded-md bg-muted" />
            <div className="flex flex-wrap gap-2">
              <div className="h-7 w-24 rounded-full bg-muted" />
              <div className="h-7 w-28 rounded-full bg-muted" />
              <div className="h-7 w-20 rounded-full bg-muted" />
            </div>
            <div className="h-20 w-full rounded-md bg-muted" />
            <div className="h-40 w-full rounded-2xl bg-muted" />
          </div>
          <div className="grid gap-4 self-start">
            <div className="h-32 rounded-2xl bg-muted" />
            <div className="h-48 rounded-2xl bg-muted" />
          </div>
        </div>
      </main>
    );
  }

  if (notFound || !job) {
    return (
      <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
        <h1 className="text-3xl font-bold tracking-tight">
          Vaga não encontrada
        </h1>
        <p className="mt-2 text-muted-foreground">
          Esta vaga pode ter sido removida ou o endereço está incorreto.
        </p>
        <Link
          href="/vagas"
          className="mt-6 inline-block font-medium text-primary underline underline-offset-4"
        >
          Voltar para a busca de vagas
        </Link>
      </main>
    );
  }

  const company = job.company;
  const score = calculateCompatibility(job.criteria, candidateNeeds);
  const workplace = getWorkplaceAccessibility(job);
  const { local, other } = splitJobCriteria(job.criteria);
  const companyAdaptationLabels = (company?.accessibilityOffered ?? []).map(
    getCriterionLabel,
  );
  const areaLabel =
    JOB_FIELD_AREA_LABELS[job.fieldArea as JobFieldAreaId] ?? job.fieldArea;

  return (
    <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
      <Link
        href="/vagas"
        className="font-medium text-primary underline underline-offset-4"
      >
        Voltar para a busca de vagas
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.4fr_0.8fr] lg:items-start">
        <article className="grid gap-0">
          <header className="grid gap-4 pb-8">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {job.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Building2Icon aria-hidden="true" className="size-4" />
                {company?.name}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPinIcon aria-hidden="true" className="size-4" />
                {job.location}
              </span>
              <span className="font-semibold text-foreground">{job.salary}</span>
            </div>
            <ul className="flex flex-wrap gap-2" aria-label="Dados da vaga">
              <li className="rounded-full border border-border bg-card px-3 py-1 text-sm font-medium shadow-sm">
                {areaLabel}
              </li>
              <li className="rounded-full border border-border bg-card px-3 py-1 text-sm font-medium shadow-sm">
                {MODALITY_LABELS[job.modality]}
              </li>
              <li className="rounded-full border border-border bg-card px-3 py-1 text-sm font-medium shadow-sm">
                {CONTRACT_LABELS[job.contractType]}
              </li>
            </ul>
            <p className="max-w-prose text-lg leading-relaxed">{job.summary}</p>
          </header>

          <section className="grid gap-3 border-t border-border pt-8">
            <h2 className="text-2xl font-bold tracking-tight">
              Acessibilidade do local
            </h2>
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

          <section className="mt-8 grid gap-3 border-t border-border pt-8">
            <h2 className="text-2xl font-bold tracking-tight">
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

          <section className="mt-8 grid gap-3 border-t border-border pt-8">
            <h2 className="text-2xl font-bold tracking-tight">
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

          <section className="mt-8 grid gap-3 border-t border-border pt-8">
            <h2 className="text-2xl font-bold tracking-tight">Atividades</h2>
            <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">
              {job.activities.map((activity) => (
                <li key={activity}>{activity}</li>
              ))}
            </ul>
          </section>

          <section className="mt-8 grid gap-3 border-t border-border pt-8">
            <h2 className="text-2xl font-bold tracking-tight">Requisitos</h2>
            <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">
              {job.requirements.map((requirement) => (
                <li key={requirement}>{requirement}</li>
              ))}
            </ul>
          </section>

          <section className="mt-8 grid gap-4 border-t border-border pt-8">
            <h2 className="text-2xl font-bold tracking-tight">Sobre a empresa</h2>
            {company ? (
              <ProfileHero
                title={company.name}
                subtitle={`${company.city}, ${company.state}`}
                about={company.about}
                seed={company.id}
                headingLevel="h3"
                avatarSize="lg"
              />
            ) : (
              <p className="max-w-prose leading-relaxed text-muted-foreground">
                Informações da empresa indisponíveis.
              </p>
            )}
          </section>
        </article>

        <aside className="grid gap-6 self-start lg:sticky lg:top-24">
          {isCompanyViewer ? (
            <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h2 className="text-lg font-semibold tracking-tight">
                Visualização da empresa
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Você está vendo o anúncio como empresa. A candidatura fica
                disponível apenas para contas de candidato.
              </p>
              {job.companyId === user?.id ? (
                <Link
                  href={`/empresa/vagas/${job.id}`}
                  className={cn(
                    buttonVariants(),
                    "mt-4 inline-flex h-11 px-4",
                  )}
                >
                  Editar esta vaga
                </Link>
              ) : (
                <Link
                  href="/empresa"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "mt-4 inline-flex h-11 px-4",
                  )}
                >
                  Ir para a área da empresa
                </Link>
              )}
            </section>
          ) : (
            <>
              <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <Avatar
                    name={user?.name ?? "Candidato"}
                    seed={user?.id}
                    size="md"
                    decorative
                  />
                  <div className="min-w-0">
                    <p className="text-sm text-muted-foreground">Seu perfil</p>
                    <p className="truncate font-semibold">
                      {user?.name ?? "Candidato"}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                  Compatibilidade com esta vaga
                </p>
                <p className="mt-1 text-4xl font-bold tracking-tight">
                  {score}%
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Necessidades:{" "}
                  {candidateNeeds.length === 0
                    ? "nenhuma informada"
                    : candidateNeeds
                        .map(
                          (id) =>
                            ACCESSIBILITY_CRITERIA.find(
                              (item) => item.id === id,
                            )?.label,
                        )
                        .join(", ")}
                  .
                </p>
              </section>

              <LibrasPlayer videoId="candidatura" />

              <section className="grid gap-4">
                <h2 className="text-2xl font-bold tracking-tight">
                  Candidatar-se
                </h2>
                <FormCard>
                  <ApplicationForm job={job} />
                </FormCard>
              </section>
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
