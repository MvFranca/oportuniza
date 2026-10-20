"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Field, SubmitButton } from "@/components/forms/field";
import { FormCard } from "@/components/forms/form-card";
import { useAppData } from "@/components/providers/app-data-provider";
import { useSession } from "@/components/providers/session-provider";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { registerCompany } from "@/lib/auth-client";
import {
  ACCESSIBILITY_CRITERIA,
  type AccessibilityCriterionId,
} from "@/types/domain";

const schema = z.object({
  name: z.string().trim().min(3, "Informe o nome da empresa."),
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."),
  city: z.string().trim().min(2, "Informe a cidade."),
  state: z.string().trim().min(2, "Informe a UF.").max(2, "Use a sigla da UF."),
  about: z
    .string()
    .trim()
    .min(16, "Descreva as adaptações que a empresa já oferece."),
  accessibilityOffered: z
    .array(z.string())
    .min(1, "Selecione ao menos uma adaptação oferecida."),
  consent: z.boolean().refine((value) => value, {
    message: "É preciso autorizar o uso dos dados para criar a conta.",
  }),
});

type FormValues = z.infer<typeof schema>;

export function CompanyForm() {
  const router = useRouter();
  const { saveCompany } = useAppData();
  const { refresh } = useSession();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      city: "",
      state: "AL",
      about: "",
      accessibilityOffered: [],
      consent: false,
    },
  });

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      await registerCompany({
        ...values,
        state: values.state.toUpperCase(),
        consent: true,
      });
      await refresh();
      saveCompany({
        name: values.name,
        email: values.email,
        city: values.city,
        state: values.state.toUpperCase(),
        about: values.about,
        accessibilityOffered:
          values.accessibilityOffered as AccessibilityCriterionId[],
      });
      router.push("/empresa");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Não foi possível criar a conta.",
      );
    }
  }

  return (
    <FormCard>
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-5" noValidate>
        {formError ? (
          <p role="alert" className="text-sm text-destructive">
            {formError}
          </p>
        ) : null}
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
        <Field
          id="empresa-senha"
          label="Senha"
          hint="No mínimo 8 caracteres."
          error={errors.password?.message}
          required
        >
          <Input
            id="empresa-senha"
            type="password"
            className="h-11"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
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

        <label
          htmlFor="empresa-consentimento"
          className="flex items-start gap-3 rounded-lg p-2"
        >
          <input
            id="empresa-consentimento"
            type="checkbox"
            className="mt-1 size-4 accent-primary focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-invalid={Boolean(errors.consent)}
            {...register("consent")}
          />
          <span>
            <span className="block font-medium">
              Autorizo o uso dos dados da empresa para publicar vagas.
            </span>
            <span className="block text-sm text-muted-foreground">
              Nome, contato e adaptações oferecidas ficam associados à conta.
            </span>
          </span>
        </label>
        {errors.consent ? (
          <p role="alert" className="text-sm text-destructive">
            {errors.consent.message}
          </p>
        ) : null}

        <SubmitButton disabled={isSubmitting}>Cadastrar empresa</SubmitButton>
      </form>
    </FormCard>
  );
}
