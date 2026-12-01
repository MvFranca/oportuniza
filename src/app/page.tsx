"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2Icon,
  FilterIcon,
  HandHelpingIcon,
  PercentIcon,
  ScaleIcon,
  SearchIcon,
  UserRoundIcon,
} from "lucide-react";

import { useSession } from "@/components/providers/session-provider";
import { buttonVariants } from "@/components/ui/button";
import { searchJobs } from "@/lib/jobs-client";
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
      "Cadastro e candidatura têm textos curtos traduzíveis pelo VLibras no botão flutuante.",
    icon: HandHelpingIcon,
  },
];

export default function HomePage() {
  const { user } = useSession();
  const [jobCount, setJobCount] = useState<number | null>(null);
  const [companyCount, setCompanyCount] = useState<number | null>(null);
  const vagasHref =
    user?.role === "candidato" || user?.role === "empresa"
      ? "/vagas"
      : "/entrar?destino=/vagas";
  const empresaHref =
    user?.role === "empresa" ? "/empresa" : "/entrar?destino=/empresa";
  const candidatoHref = user ? "/vagas" : "/cadastro/candidato";

  useEffect(() => {
    let active = true;
    searchJobs({ page: 1, pageSize: 50 })
      .then((result) => {
        if (!active) return;
        setJobCount(result.total);
        const companies = new Set(
          result.items.map((job) => job.companyId).filter(Boolean),
        );
        setCompanyCount(companies.size);
      })
      .catch(() => {
        if (!active) return;
        setJobCount(null);
        setCompanyCount(null);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
      <section
        aria-labelledby="inicio-titulo"
        className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary to-primary-deep text-primary-foreground"
      >
        <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.4fr_0.8fr] lg:items-center">
          <div className="grid gap-5">
            <p className="w-fit rounded-full bg-black/15 px-3 py-1 text-sm">
              Inclusão de pessoas com deficiência no mercado de trabalho
            </p>
            <h1
              id="inicio-titulo"
              className="max-w-xl text-4xl font-bold tracking-tight sm:text-5xl"
            >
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
                href={vagasHref}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "hero-focus h-11 bg-card px-5 text-foreground transition-none hover:bg-card/90",
                )}
              >
                <SearchIcon aria-hidden="true" />
                Buscar vagas
              </Link>
              <Link
                href={empresaHref}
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
                Vagas anunciadas
              </dt>
              <dd className="text-4xl font-bold">
                {jobCount === null ? "—" : jobCount}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-primary-foreground/80">
                Empresas na listagem atual
              </dt>
              <dd className="text-4xl font-bold">
                {companyCount === null ? "—" : companyCount}
              </dd>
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

      <section aria-labelledby="problema-titulo" className="mt-14 grid gap-4">
        <div className="flex items-start gap-3">
          <span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ScaleIcon aria-hidden="true" />
          </span>
          <div className="grid gap-2">
            <h2 id="problema-titulo" className="text-2xl font-bold">
              O problema que atacamos
            </h2>
            <p className="max-w-3xl text-muted-foreground">
              A Lei de Cotas exige contratação de pessoas com deficiência, mas
              a maioria dos anúncios não deixa claro quais adaptações existem no
              posto de trabalho. Candidatos gastam tempo em processos
              incompatíveis; empresas perdem talentos por falta de informação
              objetiva no anúncio.
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="audiencias-titulo"
        className="mt-12 grid gap-6"
      >
        <h2 id="audiencias-titulo" className="text-2xl font-bold">
          Para quem é o OPORTUNIZA
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          <article className="grid gap-3 rounded-2xl border border-border bg-card p-6">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <UserRoundIcon aria-hidden="true" />
            </span>
            <h3 className="text-lg font-semibold">Para candidatos</h3>
            <p className="text-muted-foreground">
              Monte um perfil com suas necessidades de acessibilidade, filtre
              vagas por critérios reais, veja o percentual de compatibilidade e
              candidate-se com formulário acessível e apoio em Libras.
            </p>
            <Link
              href={candidatoHref}
              className={cn(buttonVariants({ variant: "outline" }), "w-fit")}
            >
              Criar perfil de candidato
            </Link>
          </article>
          <article className="grid gap-3 rounded-2xl border border-border bg-card p-6">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Building2Icon aria-hidden="true" />
            </span>
            <h3 className="text-lg font-semibold">Para empresas</h3>
            <p className="text-muted-foreground">
              Publique o que a empresa já oferece — rampa, Libras, jornada
              flexível, ferramentas assistivas — e atraia candidatos alinhados
              ao posto, com mais transparência no cumprimento da inclusão.
            </p>
            <Link
              href="/cadastro/empresa"
              className={cn(buttonVariants({ variant: "outline" }), "w-fit")}
            >
              Cadastrar empresa
            </Link>
          </article>
        </div>
      </section>

      <section aria-labelledby="matching-titulo" className="mt-12 grid gap-4">
        <h2 id="matching-titulo" className="text-2xl font-bold">
          Como o matching funciona
        </h2>
        <p className="max-w-3xl text-muted-foreground">
          Candidatos e empresas usam a mesma lista de{" "}
          {ACCESSIBILITY_CRITERIA.length} critérios de acessibilidade. O
          percentual de compatibilidade mostra quanto a vaga cobre das
          necessidades informadas no perfil — sem esconder lacunas e sem
          prometer o que o anúncio não declara.
        </p>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ACCESSIBILITY_CRITERIA.map((criterion) => (
            <li
              key={criterion.id}
              className="rounded-xl border border-border bg-white px-4 py-3 text-sm high-contrast:bg-black"
            >
              <span className="font-medium">{criterion.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="como-funciona-titulo"
        className="mt-12 grid gap-6"
      >
        <h2 id="como-funciona-titulo" className="text-2xl font-bold">
          Como a plataforma funciona
        </h2>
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
    </main>
  );
}
