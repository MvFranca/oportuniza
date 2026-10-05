"use client";

import Link from "next/link";

import { useAppData } from "@/components/providers/app-data-provider";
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
import { cn } from "@/lib/utils";
import { APPLICATION_STATUS_LABELS } from "@/types/domain";

export default function ApplicationsPage() {
  const { applications, jobs, companies, candidate } = useAppData();
  const mine = applications.filter(
    (application) => application.email === candidate.email,
  );

  return (
    <main id="conteudo" className="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Minhas candidaturas</h1>
      <p className="mt-2 text-muted-foreground">
        Acompanhe o status das vagas em que {candidate.name} se candidatou.
      </p>

      {mine.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border p-8">
          <p>Você ainda não enviou candidaturas.</p>
          <Link
            href="/vagas"
            className={cn(buttonVariants(), "mt-4 inline-flex h-11 px-4")}
          >
            Buscar vagas
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vaga</TableHead>
                <TableHead>Empresa</TableHead>
                <TableHead>Enviada em</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mine.map((application) => {
                const job = jobs.find((item) => item.id === application.jobId);
                const company = companies.find(
                  (item) => item.id === job?.companyId,
                );

                return (
                  <TableRow key={application.id}>
                    <TableCell>
                      {job ? (
                        <Link
                          href={`/vagas/${job.slug}`}
                          className="font-medium underline underline-offset-4"
                        >
                          {job.title}
                        </Link>
                      ) : (
                        "Vaga indisponível"
                      )}
                    </TableCell>
                    <TableCell>{company?.name ?? "—"}</TableCell>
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
    </main>
  );
}
