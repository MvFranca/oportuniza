import { LibrasPlaceholder } from "@/components/a11y/libras-placeholder";
import { CandidateForm } from "@/components/forms/candidate-form";

export default function CandidateRegisterPage() {
  return (
    <main id="conteudo" className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Criar conta de candidato</h1>
      <p className="mt-2 text-muted-foreground">
        Informe suas necessidades de acessibilidade. Elas alimentam o matching
        e os filtros da busca de vagas.
      </p>
      <div className="mt-8 grid gap-6">
        <LibrasPlaceholder title="Como criar seu cadastro no OPORTUNIZA" />
        <CandidateForm />
      </div>
    </main>
  );
}
