"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { FormCard } from "@/components/forms/form-card";
import { PublishJobForm } from "@/components/forms/publish-job-form";
import { buttonVariants } from "@/components/ui/button";
import { listMyJobs } from "@/lib/jobs-client";
import { cn } from "@/lib/utils";
import type { Job } from "@/types/domain";

export default function EditJobPage() {
  const params = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listMyJobs()
      .then((jobs) => {
        if (!active) {
          return;
        }
        const found = jobs.find((item) => item.id === params.id) ?? null;
        setJob(found);
        if (!found) {
          setError("Vaga não encontrada nesta conta.");
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Não foi possível carregar a vaga.",
          );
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
  }, [params.id]);

  return (
    <main id="conteudo" className="mx-auto w-full max-w-3xl px-4 py-10">
      <Link
        href="/empresa"
        className={cn(
          buttonVariants({ variant: "link" }),
          "h-auto px-0 font-medium",
        )}
      >
        Voltar para a área da empresa
      </Link>
      <header className="mt-4 grid gap-2 border-b border-border pb-8">
        <h1 className="text-3xl font-bold tracking-tight">Editar vaga</h1>
        <p className="text-muted-foreground">
          Atualize os dados e os critérios de acessibilidade. A exclusão fica
          para um ciclo posterior.
        </p>
      </header>

      {loading ? (
        <div
          className="mt-8 animate-pulse space-y-4"
          aria-live="polite"
          role="status"
        >
          <span className="sr-only">Carregando vaga…</span>
          <div className="h-11 rounded-lg bg-muted" />
          <div className="h-11 rounded-lg bg-muted" />
          <div className="h-28 rounded-lg bg-muted" />
          <div className="h-40 rounded-2xl bg-muted" />
        </div>
      ) : error || !job ? (
        <p
          role="alert"
          className="mt-8 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {error ?? "Vaga não encontrada."}
        </p>
      ) : (
        <div className="mt-8">
          <FormCard>
            <PublishJobForm job={job} />
          </FormCard>
        </div>
      )}
    </main>
  );
}
