import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main id="conteudo" className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-3xl font-bold">Página não encontrada</h1>
      <p className="mt-2 text-muted-foreground">
        O endereço que você acessou não existe ou foi movido.
      </p>
      <Link href="/" className={cn(buttonVariants(), "mt-6 inline-flex h-11 px-4")}>
        Voltar ao início
      </Link>
    </main>
  );
}
