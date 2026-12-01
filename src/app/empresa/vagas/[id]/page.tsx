"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { FormCard } from "@/components/forms/form-card";
import { PublishJobForm } from "@/components/forms/publish-job-form";
import { Button, buttonVariants } from "@/components/ui/button";
import { deleteJob, listMyJobs } from "@/lib/jobs-client";
import { cn } from "@/lib/utils";
import type { Job } from "@/types/domain";

export default function EditJobPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  async function handleDelete() {
    if (!job) return;
    const confirmed = window.confirm(
      `Excluir a vaga “${job.title}”? As candidaturas desta vaga também serão removidas.`,
    );
    if (!confirmed) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteJob(job.id);
      router.replace("/empresa");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível excluir a vaga.",
      );
      setDeleting(false);
    }
  }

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
          Atualize os dados e os critérios de acessibilidade, ou exclua a vaga.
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
        <div className="mt-8 grid gap-6">
          <FormCard>
            <PublishJobForm job={job} />
          </FormCard>
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
            <h2 className="text-lg font-semibold text-destructive">
              Excluir vaga
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Remove o anúncio e as candidaturas vinculadas a ele.
            </p>
            <Button
              type="button"
              variant="destructive"
              className="mt-4 h-11"
              disabled={deleting}
              onClick={() => {
                void handleDelete();
              }}
            >
              {deleting ? "Excluindo…" : "Excluir esta vaga"}
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}
