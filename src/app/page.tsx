"use client";

import Link from "next/link";
import {
  FilterIcon,
  HandHelpingIcon,
  PercentIcon,
  SearchIcon,
} from "lucide-react";

import { JobCard } from "@/components/jobs/job-card";
import { useAppData } from "@/components/providers/app-data-provider";
import { buttonVariants } from "@/components/ui/button";
import { sortJobsByCompatibility } from "@/lib/matching";
import { cn } from "@/lib/utils";
import { ACCESSIBILITY_CRITERIA } from "@/types/domain";

const FEATURES = [
  {
    title: "Filtros de acessibilidade",
    description:
      "Busque vagas por adaptação física, jornada flexível, ferramentas assistivas, intérprete de Libras e mais.",
    icon: FilterIcon,
  },
  {
    title: "Matching por perfil",
    description:
      "Informe suas necessidades no cadastro e veja o percentual de compatibilidade de cada vaga.",
    icon: PercentIcon,
  },
  {
    title: "Instruções em Libras",
    description:
      "Cadastro e candidatura contam com vídeos explicativos com interpretação em Libras.",
    icon: HandHelpingIcon,
  },
];

export default function HomePage() {
  const { jobs, companies, candidate } = useAppData();
  const recommended = sortJobsByCompatibility(jobs, candidate.needs).slice(
    0,
    3,
  );

  return (
    <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary to-primary-deep text-primary-foreground">
        <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.4fr_0.8fr] lg:items-center">
          <div className="grid gap-5">
            <p className="w-fit rounded-full bg-black/15 px-3 py-1 text-sm">
              Inclusão de pessoas com deficiência no mercado de trabalho
            </p>
            <h1 className="max-w-xl text-4xl font-bold tracking-tight sm:text-5xl">
              Vagas que informam, desde o anúncio, quais adaptações a empresa
              oferece.
            </h1>
            <p className="max-w-xl text-lg text-primary-foreground/90">
              O OPORTUNIZA conecta candidatos com deficiência a empresas
              inclusivas, com busca por critérios de acessibilidade, candidatura
              acessível e explicações em Libras.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/vagas"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "hero-focus h-11 bg-card px-5 text-foreground transition-none hover:bg-card/90",
                )}
              >
                <SearchIcon />
                Buscar vagas
              </Link>
              <Link
                href="/cadastro/empresa"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "hero-focus h-11 border-primary-foreground/40 bg-transparent px-5 text-primary-foreground transition-none hover:bg-black/10",
                )}
              >
                Sou empresa e quero publicar
              </Link>
            </div>
          </div>
          <dl className="grid gap-5 rounded-3xl bg-black/10 p-6">
            <div>
              <dt className="text-sm text-primary-foreground/80">
                Vagas publicadas no protótipo
              </dt>
              <dd className="text-4xl font-bold">{jobs.length}</dd>
            </div>
            <div>
              <dt className="text-sm text-primary-foreground/80">
                Empresas inclusivas cadastradas
              </dt>
              <dd className="text-4xl font-bold">{companies.length}</dd>
            </div>
            <div>
              <dt className="text-sm text-primary-foreground/80">
                Critérios de acessibilidade mapeados
              </dt>
              <dd className="text-4xl font-bold">
                {ACCESSIBILITY_CRITERIA.length}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="mt-12 grid gap-6">
        <h2 className="text-2xl font-bold">Como a plataforma funciona</h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <li
              key={feature.title}
              className="grid gap-3 rounded-2xl border border-border bg-card p-5"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <feature.icon aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 grid gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">Vagas recomendadas para você</h2>
            <p className="text-muted-foreground">
              Baseado no perfil de demonstração de {candidate.name}.
            </p>
          </div>
          <Link
            href="/vagas"
            className={cn(buttonVariants({ variant: "ghost" }))}
          >
            Ver todas as vagas
          </Link>
        </div>
        <div className="grid gap-4">
          {recommended.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              company={companies.find(
                (company) => company.id === job.companyId,
              )}
              candidateNeeds={candidate.needs}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
