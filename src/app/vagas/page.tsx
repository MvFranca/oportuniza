"use client";

import { useMemo, useState } from "react";

import { JobCard } from "@/components/jobs/job-card";
import { useAppData } from "@/components/providers/app-data-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { filterJobs } from "@/lib/jobs";
import {
  ACCESSIBILITY_CRITERIA,
  type AccessibilityCriterionId,
  type WorkModality,
} from "@/types/domain";

export default function JobsPage() {
  const { jobs, companies, candidate } = useAppData();
  const [query, setQuery] = useState("");
  const [modality, setModality] = useState<WorkModality | "todas">("todas");
  const [criteria, setCriteria] = useState<AccessibilityCriterionId[]>([]);
  const [sortByMatch, setSortByMatch] = useState(true);

  const filtered = useMemo(
    () =>
      filterJobs(
        jobs,
        { query, modality, criteria, sortByMatch },
        candidate.needs,
        companies,
      ),
    [candidate.needs, companies, criteria, jobs, modality, query, sortByMatch],
  );

  function toggleCriterion(id: AccessibilityCriterionId) {
    setCriteria((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function clearFilters() {
    setQuery("");
    setModality("todas");
    setCriteria([]);
    setSortByMatch(true);
  }

  return (
    <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Buscar vagas</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Use os filtros de acessibilidade para ver apenas vagas compatíveis com
        as suas necessidades.
      </p>

      <form
        className="mt-8 grid gap-6"
        onSubmit={(event) => event.preventDefault()}
        role="search"
        aria-label="Filtros de vagas"
      >
        <div className="grid gap-2">
          <Label htmlFor="busca" className="text-base">
            Cargo, empresa ou cidade
          </Label>
          <Input
            id="busca"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-11"
          />
        </div>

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
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-sm"
              >
                <input
                  type="radio"
                  name="modalidade"
                  value={value}
                  checked={modality === value}
                  onChange={() => setModality(value)}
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
          <div className="grid gap-3 md:grid-cols-2">
            {ACCESSIBILITY_CRITERIA.map((criterion) => (
              <label
                key={criterion.id}
                htmlFor={`filtro-${criterion.id}`}
                className="flex items-start gap-3 rounded-xl border border-border bg-card p-3"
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
                  <span className="block font-medium">{criterion.label}</span>
                  <span
                    id={`filtro-desc-${criterion.id}`}
                    className="block text-sm text-muted-foreground"
                  >
                    {criterion.description}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-4">
          <label htmlFor="ordenar-match" className="flex items-center gap-2">
            <input
              id="ordenar-match"
              type="checkbox"
              checked={sortByMatch}
              onChange={(event) => setSortByMatch(event.target.checked)}
              className="size-4 accent-primary focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            Ordenar pela compatibilidade com o meu perfil de acessibilidade
          </label>
          <Button type="button" variant="outline" onClick={clearFilters}>
            Limpar filtros
          </Button>
        </div>
      </form>

      <p className="mt-8 text-sm font-medium" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "vaga encontrada" : "vagas encontradas"}
      </p>

      <div className="mt-4 grid gap-4">
        {filtered.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            company={companies.find((company) => company.id === job.companyId)}
            candidateNeeds={candidate.needs}
          />
        ))}
      </div>
    </main>
  );
}
