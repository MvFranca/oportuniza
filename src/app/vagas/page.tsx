"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { XIcon } from "lucide-react";

import { JobCard } from "@/components/jobs/job-card";
import { useAppData } from "@/components/providers/app-data-provider";
import { useSession } from "@/components/providers/session-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { searchJobs } from "@/lib/jobs-client";
import { sortJobsByCompatibility } from "@/lib/matching";
import {
  ACCESSIBILITY_CRITERIA,
  JOB_FIELD_AREAS,
  JOB_FIELD_AREA_LABELS,
  type AccessibilityCriterionId,
  type Job,
  type JobFieldAreaId,
  type WorkModality,
} from "@/types/domain";

const PAGE_SIZE = 6;

export default function JobsPage() {
  const { candidate } = useAppData();
  const { user } = useSession();
  const isCompanyViewer = user?.role === "empresa";
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [fieldArea, setFieldArea] = useState<JobFieldAreaId | "">("");
  const [modality, setModality] = useState<WorkModality | "todas">("todas");
  const [criteria, setCriteria] = useState<AccessibilityCriterionId[]>([]);
  const [sortByMatch, setSortByMatch] = useState(true);
  const [page, setPage] = useState(1);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await searchJobs({
        q: query,
        location,
        fieldArea,
        modality,
        criteria,
        page,
        pageSize: PAGE_SIZE,
      });
      const items =
        sortByMatch && !isCompanyViewer
          ? sortJobsByCompatibility(result.items, candidate.needs)
          : result.items;
      setJobs(items);
      setTotal(result.total);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar as vagas.",
      );
      setJobs([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [
    candidate.needs,
    criteria,
    fieldArea,
    isCompanyViewer,
    location,
    modality,
    page,
    query,
    sortByMatch,
  ]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  function toggleCriterion(id: AccessibilityCriterionId) {
    setPage(1);
    setCriteria((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function clearFilters() {
    setQuery("");
    setLocation("");
    setFieldArea("");
    setModality("todas");
    setCriteria([]);
    setSortByMatch(true);
    setPage(1);
  }

  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = [];
    if (query.trim()) {
      chips.push({
        key: "q",
        label: `Busca: ${query.trim()}`,
        clear: () => {
          setPage(1);
          setQuery("");
        },
      });
    }
    if (location.trim()) {
      chips.push({
        key: "location",
        label: `Local: ${location.trim()}`,
        clear: () => {
          setPage(1);
          setLocation("");
        },
      });
    }
    if (fieldArea) {
      chips.push({
        key: "area",
        label: JOB_FIELD_AREA_LABELS[fieldArea],
        clear: () => {
          setPage(1);
          setFieldArea("");
        },
      });
    }
    if (modality !== "todas") {
      chips.push({
        key: "modality",
        label:
          modality === "presencial"
            ? "Presencial"
            : modality === "hibrido"
              ? "Híbrido"
              : "Remoto",
        clear: () => {
          setPage(1);
          setModality("todas");
        },
      });
    }
    for (const id of criteria) {
      const label =
        ACCESSIBILITY_CRITERIA.find((item) => item.id === id)?.label ?? id;
      chips.push({
        key: `crit-${id}`,
        label,
        clear: () => {
          setPage(1);
          setCriteria((current) => current.filter((item) => item !== id));
        },
      });
    }
    return chips;
  }, [criteria, fieldArea, location, modality, query]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasActiveFilters = activeChips.length > 0;

  return (
    <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Buscar vagas</h1>
          <p className="max-w-xl text-muted-foreground">
            Filtre por área, local e adaptações de acessibilidade.
          </p>
        </div>
        <p
          className="text-sm font-medium text-muted-foreground sm:text-right"
          aria-live="polite"
        >
          {loading
            ? "Carregando…"
            : `${total} ${total === 1 ? "vaga" : "vagas"}`}
        </p>
      </div>

      <form
        className="mt-8 grid gap-8 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          void loadJobs();
        }}
        role="search"
        aria-label="Filtros de vagas"
      >
        <div className="grid gap-4">
          <h2 className="text-base font-semibold">O que você procura</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="busca" className="text-base">
                Cargo ou empresa
              </Label>
              <Input
                id="busca"
                value={query}
                onChange={(event) => {
                  setPage(1);
                  setQuery(event.target.value);
                }}
                className="h-11"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="localidade" className="text-base">
                Localidade
              </Label>
              <Input
                id="localidade"
                value={location}
                onChange={(event) => {
                  setPage(1);
                  setLocation(event.target.value);
                }}
                className="h-11"
                placeholder="Ex.: Arapiraca"
              />
            </div>
          </div>
          <fieldset className="grid max-w-md gap-2">
            <legend className="text-base font-medium">Área de atuação</legend>
            <select
              id="area-atuacao"
              className="h-11 w-full rounded-lg border border-input bg-white px-2.5 text-base focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 high-contrast:bg-black high-contrast:text-white md:text-sm"
              value={fieldArea}
              onChange={(event) => {
                setPage(1);
                setFieldArea(event.target.value as JobFieldAreaId | "");
              }}
              aria-label="Área de atuação"
            >
              <option value="">Todas as áreas</option>
              {JOB_FIELD_AREAS.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.label}
                </option>
              ))}
            </select>
          </fieldset>
        </div>

        <div className="grid gap-6 border-t border-border pt-8">
          <h2 className="text-base font-semibold">Como e com quais adaptações</h2>
          <fieldset className="grid gap-2">
            <legend className="text-base font-medium">Modalidade</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["todas", "Todas"],
                  ["presencial", "Presencial"],
                  ["hibrido", "Híbrido"],
                  ["remoto", "Remoto"],
                ] as const
              ).map(([value, label]) => (
                <label
                  key={value}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-sm"
                >
                  <input
                    type="radio"
                    name="modalidade"
                    value={value}
                    checked={modality === value}
                    onChange={() => {
                      setPage(1);
                      setModality(value);
                    }}
                    className="accent-primary focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="grid gap-3">
            <legend className="text-base font-medium">
              Critérios de acessibilidade
            </legend>
            <p className="text-sm text-muted-foreground">
              Mostra apenas vagas que oferecem todos os itens marcados.
            </p>
            <ul className="grid gap-3 sm:grid-cols-2">
              {ACCESSIBILITY_CRITERIA.map((criterion) => (
                <li key={criterion.id}>
                  <label
                    htmlFor={`filtro-${criterion.id}`}
                    className="flex h-full items-start gap-3 rounded-xl border border-border bg-background p-3"
                  >
                    <input
                      id={`filtro-${criterion.id}`}
                      type="checkbox"
                      checked={criteria.includes(criterion.id)}
                      onChange={() => toggleCriterion(criterion.id)}
                      className="mt-1 size-4 accent-primary focus-visible:ring-3 focus-visible:ring-ring/50"
                      aria-describedby={`filtro-desc-${criterion.id}`}
                    />
                    <span>
                      <span className="block font-medium">
                        {criterion.label}
                      </span>
                      <span
                        id={`filtro-desc-${criterion.id}`}
                        className="block text-sm text-muted-foreground"
                      >
                        {criterion.description}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          {isCompanyViewer ? (
            <p className="text-sm text-muted-foreground">
              Visualização da empresa: os anúncios aparecem sem score de
              compatibilidade de candidato.
            </p>
          ) : (
            <label htmlFor="ordenar-match" className="flex items-center gap-2">
              <input
                id="ordenar-match"
                type="checkbox"
                checked={sortByMatch}
                onChange={(event) => setSortByMatch(event.target.checked)}
                className="size-4 accent-primary focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              Ordenar pela compatibilidade com o meu perfil
            </label>
          )}
          <Button type="button" variant="outline" onClick={clearFilters}>
            Limpar filtros
          </Button>
        </div>
      </form>

      {hasActiveFilters ? (
        <ul
          className="mt-4 flex flex-wrap gap-2"
          aria-label="Filtros ativos"
        >
          {activeChips.map((chip) => (
            <li key={chip.key}>
              <button
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium shadow-sm transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {chip.label}
                <XIcon aria-hidden="true" className="size-3.5" />
                <span className="sr-only">Remover filtro {chip.label}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-6 grid gap-4">
        {loading ? (
          <>
            <JobCardSkeleton />
            <JobCardSkeleton />
            <JobCardSkeleton />
          </>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <p className="text-lg font-semibold">
              Nenhuma vaga com esses filtros
            </p>
            <p className="mt-2 text-muted-foreground">
              Amplie a busca ou limpe os filtros ativos.
            </p>
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                className="mt-6"
                onClick={clearFilters}
              >
                Limpar filtros
              </Button>
            ) : null}
          </div>
        ) : (
          jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              company={job.company}
              candidateNeeds={candidate.needs}
              showCompatibility={!isCompanyViewer}
            />
          ))
        )}
      </div>

      {totalPages > 1 ? (
        <nav
          className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm"
          aria-label="Paginação das vagas"
        >
          <Button
            type="button"
            variant="outline"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Página anterior
          </Button>
          <p className="text-sm font-medium">
            Página {page} de {totalPages}
          </p>
          <Button
            type="button"
            variant="outline"
            disabled={page >= totalPages || loading}
            onClick={() =>
              setPage((current) => Math.min(totalPages, current + 1))
            }
          >
            Próxima página
          </Button>
        </nav>
      ) : null}
    </main>
  );
}

function JobCardSkeleton() {
  return (
    <div
      className="animate-pulse rounded-2xl border border-border bg-card p-6 shadow-sm"
      aria-hidden="true"
    >
      <div className="flex justify-between gap-3">
        <div className="h-6 w-2/3 rounded-md bg-muted" />
        <div className="h-6 w-14 rounded-full bg-muted" />
      </div>
      <div className="mt-4 h-4 w-1/2 rounded-md bg-muted" />
      <div className="mt-6 space-y-2">
        <div className="h-4 w-full rounded-md bg-muted" />
        <div className="h-4 w-5/6 rounded-md bg-muted" />
      </div>
      <div className="mt-6 flex gap-2">
        <div className="h-6 w-20 rounded-full bg-muted" />
        <div className="h-6 w-24 rounded-full bg-muted" />
      </div>
    </div>
  );
}
