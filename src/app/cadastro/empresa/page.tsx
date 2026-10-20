import Link from "next/link";

import { LibrasPlaceholder } from "@/components/a11y/libras-placeholder";
import { CompanyForm } from "@/components/forms/company-form";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function CompanyRegisterPage() {
  return (
    <main id="conteudo" className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Cadastrar empresa</h1>
      <p className="mt-2 text-muted-foreground">
        Detalhe as adaptações que a organização já oferece. Essas informações
        ficam visíveis aos candidatos e nas vagas publicadas.
      </p>
      <p className="mt-3">
        Já tem conta?{" "}
        <Link
          href="/entrar?destino=/empresa"
          className={cn(buttonVariants({ variant: "link" }), "h-auto px-0")}
        >
          Entrar
        </Link>
      </p>
      <div className="mt-8 grid gap-6">
        <LibrasPlaceholder title="Como publicar uma vaga inclusiva" />
        <CompanyForm />
      </div>
    </main>
  );
}
