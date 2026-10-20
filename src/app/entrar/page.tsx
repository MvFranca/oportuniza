import { Suspense } from "react";

import { LoginForm } from "@/components/forms/login-form";

export default function LoginPage() {
  return (
    <main id="conteudo" className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-3xl font-bold">Entrar</h1>
      <p className="mt-2 text-muted-foreground">
        Use o e-mail e a senha da sua conta para buscar vagas ou publicar
        anúncios.
      </p>
      <div className="mt-8">
        <Suspense fallback={<p>Carregando o formulário…</p>}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
