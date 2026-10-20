"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function DeniedMessage() {
  const params = useSearchParams();
  const area = params.get("area") === "empresa" ? "empresa" : "candidato";
  const conta = params.get("conta") === "empresa" ? "empresa" : "candidato";
  const areaText =
    area === "empresa"
      ? "A área da empresa só abre para uma conta de empresa."
      : "A busca de vagas e as candidaturas só abrem para uma conta de candidato.";
  const contaLabel = conta === "empresa" ? "empresa" : "candidato";
  const href = conta === "empresa" ? "/empresa" : "/vagas";
  const hrefLabel =
    conta === "empresa" ? "Ir para a área da empresa" : "Ir para as vagas";

  return (
    <>
      <h1 className="text-3xl font-bold">Esta área é de outra conta</h1>
      <p className="mt-3 text-muted-foreground">
        Você entrou como {contaLabel}. {areaText}
      </p>
      <Link
        href={href}
        className={cn(buttonVariants(), "mt-6 h-11 w-fit px-5")}
      >
        {hrefLabel}
      </Link>
    </>
  );
}

export default function AccessDeniedPage() {
  return (
    <main id="conteudo" className="mx-auto w-full max-w-xl px-4 py-10">
      <Suspense
        fallback={
          <h1 className="text-3xl font-bold">Esta área é de outra conta</h1>
        }
      >
        <DeniedMessage />
      </Suspense>
    </main>
  );
}
