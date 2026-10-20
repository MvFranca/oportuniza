"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { describedByIds, Field, SubmitButton } from "@/components/forms/field";
import { FormCard } from "@/components/forms/form-card";
import { FormErrorSummary } from "@/components/forms/form-error-summary";
import { useSession } from "@/components/providers/session-provider";
import { Input } from "@/components/ui/input";
import { login } from "@/lib/auth-client";
import { collectFormErrors, focusFirstInvalidField } from "@/lib/form-a11y";
import { safeDestino } from "@/lib/session";

const schema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."),
});

type FormValues = z.infer<typeof schema>;

const FIELDS = [
  { name: "email", id: "entrar-email", label: "E-mail" },
  { name: "password", id: "entrar-senha", label: "Senha" },
] as const;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useSession();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });
  const formErrors = collectFormErrors(errors, [...FIELDS]);

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      const user = await login(values);
      await refresh();
      router.push(safeDestino(searchParams.get("destino"), user.role));
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Não foi possível entrar.",
      );
    }
  }

  return (
    <FormCard>
      <form
        onSubmit={handleSubmit(onSubmit, (invalid) => {
          const nextErrors = collectFormErrors(invalid, [...FIELDS]);
          requestAnimationFrame(() => focusFirstInvalidField(nextErrors));
        })}
        className="grid gap-5"
        noValidate
      >
        {isSubmitted ? <FormErrorSummary errors={formErrors} /> : null}
        {formError ? (
          <p role="alert" className="text-sm text-destructive">
            {formError}
          </p>
        ) : null}
        <Field
          id="entrar-email"
          label="E-mail"
          error={errors.email?.message}
          required
        >
          <Input
            id="entrar-email"
            type="email"
            className="h-11"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedByIds(
              "entrar-email",
              false,
              Boolean(errors.email),
            )}
            {...register("email")}
          />
        </Field>
        <Field
          id="entrar-senha"
          label="Senha"
          error={errors.password?.message}
          required
        >
          <Input
            id="entrar-senha"
            type="password"
            className="h-11"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={describedByIds(
              "entrar-senha",
              false,
              Boolean(errors.password),
            )}
            {...register("password")}
          />
        </Field>
        <SubmitButton disabled={isSubmitting}>Entrar</SubmitButton>
        <p className="text-sm text-muted-foreground">
          Ainda não tem conta?{" "}
          <Link
            href="/cadastro/candidato"
            className="font-medium text-foreground underline"
          >
            Criar conta de candidato
          </Link>{" "}
          ou{" "}
          <Link
            href="/cadastro/empresa"
            className="font-medium text-foreground underline"
          >
            cadastrar empresa
          </Link>
          .
        </p>
      </form>
    </FormCard>
  );
}
