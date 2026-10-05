"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2Icon } from "lucide-react";

import { describedByIds, Field, SubmitButton } from "@/components/forms/field";
import { FormErrorSummary } from "@/components/forms/form-error-summary";
import { useAppData } from "@/components/providers/app-data-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  collectFormErrors,
  focusFirstInvalidField,
} from "@/lib/form-a11y";
import { ACCESSIBILITY_CRITERIA } from "@/types/domain";

const schema = z.object({
  name: z.string().trim().min(3, "Informe o nome completo."),
  email: z.string().trim().email("Informe um e-mail válido."),
  phone: z.string().trim().min(8, "Informe um telefone com DDD."),
  city: z.string().trim().min(2, "Informe a cidade."),
  about: z.string().trim().min(10, "Conte um pouco sobre você."),
  needs: z
    .array(z.string())
    .min(1, "Selecione ao menos uma necessidade de acessibilidade."),
});

type FormValues = z.infer<typeof schema>;

const FIRST_NEED_ID = `need-${ACCESSIBILITY_CRITERIA[0].id}`;

const FIELDS = [
  { name: "name", id: "candidato-nome", label: "Nome completo" },
  { name: "email", id: "candidato-email", label: "E-mail" },
  { name: "phone", id: "candidato-telefone", label: "Telefone" },
  { name: "city", id: "candidato-cidade", label: "Cidade" },
  { name: "about", id: "candidato-sobre", label: "Sobre você" },
  {
    name: "needs",
    id: FIRST_NEED_ID,
    label: "Necessidades de acessibilidade",
  },
] as const;

export function CandidateForm() {
  const { candidate, saveCandidate } = useAppData();
  const [saved, setSaved] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (saved) {
      successRef.current?.focus();
    }
  }, [saved]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: candidate.name,
      email: candidate.email,
      phone: candidate.phone,
      city: candidate.city,
      about: candidate.about,
      needs: candidate.needs,
    },
  });

  const formErrors = collectFormErrors(errors, [...FIELDS]);

  function onSubmit(values: FormValues) {
    saveCandidate({
      ...values,
      needs: values.needs as typeof candidate.needs,
    });
    setSaved(true);
  }

  if (saved) {
    return (
      <Alert
        ref={successRef}
        tabIndex={-1}
        aria-live="polite"
        className="border-emerald-300 bg-emerald-50 p-4 outline-none"
      >
        <CheckCircle2Icon className="text-emerald-700" />
        <AlertTitle>Cadastro atualizado</AlertTitle>
        <AlertDescription>
          Seu perfil de acessibilidade já está valendo na busca e no percentual
          de compatibilidade das vagas.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, (invalid) => {
        const nextErrors = collectFormErrors(invalid, [...FIELDS]);
        requestAnimationFrame(() => focusFirstInvalidField(nextErrors));
      })}
      className="grid gap-5"
      noValidate
    >
      {isSubmitted ? <FormErrorSummary errors={formErrors} /> : null}

      <Field
        id="candidato-nome"
        label="Nome completo"
        error={errors.name?.message}
        required
      >
        <Input
          id="candidato-nome"
          className="h-11"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          {...register("name")}
        />
      </Field>
      <Field
        id="candidato-email"
        label="E-mail"
        error={errors.email?.message}
        required
      >
        <Input
          id="candidato-email"
          type="email"
          className="h-11"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="candidato-telefone"
          label="Telefone"
          error={errors.phone?.message}
          required
        >
          <Input
            id="candidato-telefone"
            type="tel"
            className="h-11"
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
        </Field>
        <Field
          id="candidato-cidade"
          label="Cidade"
          error={errors.city?.message}
          required
        >
          <Input
            id="candidato-cidade"
            className="h-11"
            autoComplete="address-level2"
            aria-invalid={Boolean(errors.city)}
            {...register("city")}
          />
        </Field>
      </div>
      <Field
        id="candidato-sobre"
        label="Sobre você"
        hint="Fale da sua experiência e de como prefere trabalhar."
        error={errors.about?.message}
        required
      >
        <Textarea
          id="candidato-sobre"
          rows={4}
          aria-invalid={Boolean(errors.about)}
          aria-describedby={describedByIds(
            "candidato-sobre",
            true,
            Boolean(errors.about),
          )}
          {...register("about")}
        />
      </Field>

      <fieldset className="grid gap-3 rounded-xl border border-border p-4">
        <legend className="px-1 text-base font-medium">
          Necessidades de acessibilidade
        </legend>
        <p id="needs-hint" className="text-sm text-muted-foreground">
          Marque os critérios que uma vaga precisa oferecer para ser compatível
          com o seu perfil.
        </p>
        {ACCESSIBILITY_CRITERIA.map((criterion) => (
          <label
            key={criterion.id}
            htmlFor={`need-${criterion.id}`}
            className="flex items-start gap-3 rounded-lg p-2 hover:bg-muted"
          >
            <input
              id={`need-${criterion.id}`}
              type="checkbox"
              value={criterion.id}
              className="mt-1 size-4 accent-primary focus-visible:ring-3 focus-visible:ring-ring/50"
              aria-invalid={Boolean(errors.needs)}
              aria-describedby={`need-desc-${criterion.id}`}
              {...register("needs")}
            />
            <span>
              <span className="block font-medium">{criterion.label}</span>
              <span
                id={`need-desc-${criterion.id}`}
                className="block text-sm text-muted-foreground"
              >
                {criterion.description}
              </span>
            </span>
          </label>
        ))}
        {errors.needs ? (
          <p
            id="needs-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {errors.needs.message}
          </p>
        ) : null}
      </fieldset>

      <SubmitButton disabled={isSubmitting}>Salvar meu perfil</SubmitButton>
    </form>
  );
}
