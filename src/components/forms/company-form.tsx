"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2Icon } from "lucide-react";

import { Field, SubmitButton } from "@/components/forms/field";
import { useAppData } from "@/components/providers/app-data-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ACCESSIBILITY_CRITERIA,
  type AccessibilityCriterionId,
} from "@/types/domain";

const schema = z.object({
  name: z.string().trim().min(3, "Informe o nome da empresa."),
  email: z.string().trim().email("Informe um e-mail válido."),
  city: z.string().trim().min(2, "Informe a cidade."),
  state: z.string().trim().min(2, "Informe a UF.").max(2, "Use a sigla da UF."),
  about: z
    .string()
    .trim()
    .min(16, "Descreva as adaptações que a empresa já oferece."),
  accessibilityOffered: z
    .array(z.string())
    .min(1, "Selecione ao menos uma adaptação oferecida."),
});

type FormValues = z.infer<typeof schema>;

export function CompanyForm() {
  const { saveCompany } = useAppData();
  const [savedName, setSavedName] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      city: "",
      state: "AL",
      about: "",
      accessibilityOffered: [],
    },
  });

  function onSubmit(values: FormValues) {
    const company = saveCompany({
      ...values,
      state: values.state.toUpperCase(),
      accessibilityOffered:
        values.accessibilityOffered as AccessibilityCriterionId[],
    });
    setSavedName(company.name);
  }

  if (savedName) {
    return (
      <Alert className="border-emerald-300 bg-emerald-50 p-4">
        <CheckCircle2Icon className="text-emerald-700" />
        <AlertTitle>Empresa cadastrada</AlertTitle>
        <AlertDescription>
          {savedName} já pode publicar vagas na área da empresa.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-5" noValidate>
      <Field
        id="empresa-nome"
        label="Nome da empresa"
        error={errors.name?.message}
        required
      >
        <Input id="empresa-nome" className="h-11" {...register("name")} />
      </Field>
      <Field
        id="empresa-email"
        label="E-mail institucional"
        error={errors.email?.message}
        required
      >
        <Input
          id="empresa-email"
          type="email"
          className="h-11"
          autoComplete="email"
          {...register("email")}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-[1fr_6rem]">
        <Field
          id="empresa-cidade"
          label="Cidade"
          error={errors.city?.message}
          required
        >
          <Input id="empresa-cidade" className="h-11" {...register("city")} />
        </Field>
        <Field
          id="empresa-uf"
          label="UF"
          error={errors.state?.message}
          required
        >
          <Input
            id="empresa-uf"
            className="h-11 uppercase"
            maxLength={2}
            {...register("state")}
          />
        </Field>
      </div>
      <Field
        id="empresa-sobre"
        label="Adaptações já oferecidas"
        hint="Explique a acessibilidade física, comunicação e ferramentas disponíveis. Essas informações ficam públicas nos anúncios."
        error={errors.about?.message}
        required
      >
        <Textarea id="empresa-sobre" rows={4} {...register("about")} />
      </Field>

      <fieldset className="grid gap-3 rounded-xl border border-border p-4">
        <legend className="px-1 text-base font-medium">
          Critérios de acessibilidade
        </legend>
        <p className="text-sm text-muted-foreground">
          Marque as adaptações que a empresa já oferece. Elas serão divulgadas
          em todos os anúncios.
        </p>
        {ACCESSIBILITY_CRITERIA.map((criterion) => (
          <label
            key={criterion.id}
            htmlFor={`empresa-crit-${criterion.id}`}
            className="flex items-start gap-3 rounded-lg p-2 hover:bg-muted"
          >
            <input
              id={`empresa-crit-${criterion.id}`}
              type="checkbox"
              value={criterion.id}
              className="mt-1 size-4 accent-primary focus-visible:ring-3 focus-visible:ring-ring/50"
              {...register("accessibilityOffered")}
            />
            <span>
              <span className="block font-medium">{criterion.label}</span>
              <span className="block text-sm text-muted-foreground">
                {criterion.description}
              </span>
            </span>
          </label>
        ))}
        {errors.accessibilityOffered ? (
          <p role="alert" className="text-sm text-destructive">
            {errors.accessibilityOffered.message}
          </p>
        ) : null}
      </fieldset>

      <SubmitButton disabled={isSubmitting}>Cadastrar empresa</SubmitButton>
    </form>
  );
}
