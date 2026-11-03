"use client";

import { useEffect, useRef } from "react";

import type { FormFieldError } from "@/lib/form-a11y";

interface FormErrorSummaryProps {
  errors: FormFieldError[];
}

export function FormErrorSummary({ errors }: FormErrorSummaryProps) {
  const summaryRef = useRef<HTMLDivElement>(null);

  const errorKey = errors.map((error) => `${error.id}:${error.message}`).join("|");

  useEffect(() => {
    if (!errorKey) {
      return;
    }

    const timer = window.setTimeout(() => {
      const node = summaryRef.current;
      if (!node) {
        return;
      }

      node.scrollIntoView({ block: "center", behavior: "auto" });
      node.focus({ preventScroll: true });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [errorKey]);

  if (errors.length === 0) {
    return null;
  }

  const heading =
    errors.length === 1
      ? "Há 1 erro no formulário"
      : `Há ${errors.length} erros no formulário`;

  return (
    <div
      ref={summaryRef}
      id="form-error-summary"
      tabIndex={-1}
      role="alert"
      aria-live="assertive"
      className="rounded-xl border border-destructive/40 bg-destructive/5 p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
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
