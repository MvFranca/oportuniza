import type { FormFieldError } from "@/lib/form-a11y";

interface FormErrorSummaryProps {
  errors: FormFieldError[];
}

export function FormErrorSummary({ errors }: FormErrorSummaryProps) {
  if (errors.length === 0) {
    return null;
  }

  const heading =
    errors.length === 1
      ? "Há 1 erro no formulário"
      : `Há ${errors.length} erros no formulário`;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="rounded-xl border border-destructive/40 bg-destructive/5 p-4"
    >
      <p className="font-semibold text-destructive">{heading}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Corrija os itens abaixo para enviar.
      </p>
      <ul className="mt-3 grid gap-1">
        {errors.map((error) => (
          <li key={error.id}>
            <a
              href={`#${error.id}`}
              className="text-sm text-destructive underline underline-offset-4"
            >
              {error.label}: {error.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
