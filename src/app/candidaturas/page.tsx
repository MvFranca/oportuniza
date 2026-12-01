"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { EditCandidateProfileForm } from "@/components/forms/edit-candidate-profile-form";
import { ProfileHero } from "@/components/profile/profile-hero";
import { useSession } from "@/components/providers/session-provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  listMyApplications,
  type ApplicationRecord,
} from "@/lib/applications-client";
import { cn } from "@/lib/utils";
import { APPLICATION_STATUS_LABELS } from "@/types/domain";

export default function ApplicationsPage() {
  const { user, ready } = useSession();
  const [items, setItems] = useState<ApplicationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listMyApplications());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar as candidaturas.",
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (ready && user?.role === "candidato") {
      void refresh();
    }
  }, [ready, refresh, user?.role]);

  if (!ready) {
    return (
      <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
        <p role="status">Carregando candidaturas…</p>
      </main>
    );
  }

  return (
    <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
      <ProfileHero
        title={user?.name ?? "Candidato"}
        subtitle={user?.city}
        about={`Acompanhe o status das vagas em que você se candidatou. ${items.length} candidatura${items.length === 1 ? "" : "s"} no total.`}
        seed={user?.id}
      />

      <h2 className="mt-10 text-2xl font-bold tracking-tight">
        Histórico de candidaturas
      </h2>

      {loading ? (
        <p className="mt-4 text-muted-foreground" role="status">
          Carregando…
        </p>
      ) : error ? (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {error}
        </p>
      ) : items.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-card p-8">
          <p>Você ainda não enviou candidaturas.</p>
          <Link
            href="/vagas"
            className={cn(buttonVariants(), "mt-4 inline-flex h-11 px-4")}
          >
            Buscar vagas
          </Link>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <Table>
            <caption className="sr-only">
              Lista das suas candidaturas com vaga, empresa, data e status
            </caption>
            <TableHeader>
              <TableRow>
                <TableHead>Vaga</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>Enviada em</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((application) => {
                const jobTitle = application.job?.title ?? "Vaga";
                const companyName = application.job?.companyName ?? "—";
                const slug = application.job?.slug;

                return (
                  <TableRow key={application.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar name={jobTitle} seed={application.jobId} />
                        {slug ? (
                          <Link
                            href={`/vagas/${slug}`}
                            className="font-medium underline underline-offset-4"
                          >
                            {jobTitle}
                          </Link>
                        ) : (
                          <span className="font-medium">{jobTitle}</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{companyName}</TableCell>
                    <TableCell>
                      {new Date(application.createdAt).toLocaleDateString(
                        "pt-BR",
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {APPLICATION_STATUS_LABELS[application.status]}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <section className="mt-12 grid max-w-3xl gap-4">
        <h2 className="text-2xl font-bold tracking-tight">Sua conta</h2>
        <p className="text-muted-foreground">
          Atualize seus dados e necessidades de acessibilidade ou exclua a
          conta.
        </p>
        {user ? <EditCandidateProfileForm key={user.id} /> : null}
      </section>
    </main>
  );
}
