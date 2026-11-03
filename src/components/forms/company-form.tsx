"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { describedByIds, Field, SubmitButton } from "@/components/forms/field";
import { FormCard } from "@/components/forms/form-card";
import { FormErrorSummary } from "@/components/forms/form-error-summary";
import { useAppData } from "@/components/providers/app-data-provider";
import { useSession } from "@/components/providers/session-provider";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { registerCompany } from "@/lib/auth-client";
import { collectFormErrors, focusFormErrorSummary } from "@/lib/form-a11y";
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

const FIRST_CRIT_ID = `empresa-crit-${ACCESSIBILITY_CRITERIA[0].id}`;

const FIELDS = [
  { name: "name", id: "empresa-nome", label: "Nome da empresa" },
  { name: "email", id: "empresa-email", label: "E-mail institucional" },
  { name: "password", id: "empresa-senha", label: "Senha" },
  { name: "city", id: "empresa-cidade", label: "Cidade" },
  { name: "state", id: "empresa-uf", label: "UF" },
  { name: "about", id: "empresa-sobre", label: "Adaptações já oferecidas" },
  {
    name: "accessibilityOffered",
    id: FIRST_CRIT_ID,
    label: "Critérios de acessibilidade",
  },
  {
    name: "consent",
    id: "empresa-consentimento",
    label: "Autorização de uso dos dados",
  },
] as const;

export function CompanyForm() {
  const router = useRouter();
  const { saveCompany } = useAppData();
  const { refresh } = useSession();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitted },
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

  const formErrors = collectFormErrors(errors, [...FIELDS]);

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
      <form
        onSubmit={handleSubmit(onSubmit, () => {
          requestAnimationFrame(() => focusFormErrorSummary());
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
          id="empresa-nome"
          label="Nome da empresa"
          error={errors.name?.message}
          required
        >
          <Input
            id="empresa-nome"
            className="h-11"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedByIds(
              "empresa-nome",
              false,
              Boolean(errors.name),
            )}
            {...register("name")}
          />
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
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedByIds(
              "empresa-email",
              false,
              Boolean(errors.email),
            )}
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
            aria-describedby={describedByIds(
              "empresa-senha",
              true,
              Boolean(errors.password),
            )}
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
            <Input
              id="empresa-cidade"
              className="h-11"
              aria-invalid={Boolean(errors.city)}
              aria-describedby={describedByIds(
                "empresa-cidade",
                false,
                Boolean(errors.city),
              )}
              {...register("city")}
            />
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
              aria-invalid={Boolean(errors.state)}
              aria-describedby={describedByIds(
                "empresa-uf",
                false,
                Boolean(errors.state),
              )}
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
          <Textarea
            id="empresa-sobre"
            rows={4}
            aria-invalid={Boolean(errors.about)}
            aria-describedby={describedByIds(
              "empresa-sobre",
              true,
              Boolean(errors.about),
            )}
            {...register("about")}
          />
        </Field>

        <fieldset className="grid gap-3 rounded-xl border border-border p-4">
          <legend className="px-1 text-base font-medium">
            Critérios de acessibilidade
          </legend>
          <p id="empresa-crit-hint" className="text-sm text-muted-foreground">
            Marque as adaptações que a empresa já oferece. Elas serão divulgadas
            em todos os anúncios.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {ACCESSIBILITY_CRITERIA.map((criterion) => (
              <li key={criterion.id}>
                <label
                  htmlFor={`empresa-crit-${criterion.id}`}
                  className="flex h-full items-start gap-3 rounded-lg p-2 hover:bg-muted"
                >
                  <input
                    id={`empresa-crit-${criterion.id}`}
                    type="checkbox"
                    value={criterion.id}
                    className="mt-1 size-4 accent-primary focus-visible:ring-3 focus-visible:ring-ring/50"
                    aria-invalid={Boolean(errors.accessibilityOffered)}
                    aria-describedby={`empresa-crit-desc-${criterion.id}`}
                    {...register("accessibilityOffered")}
                  />
                  <span>
                    <span className="block font-medium">{criterion.label}</span>
                    <span
                      id={`empresa-crit-desc-${criterion.id}`}
                      className="block text-sm text-muted-foreground"
                    >
                      {criterion.description}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          {errors.accessibilityOffered ? (
            <p
              id="empresa-crit-error"
              role="alert"
              className="text-sm text-destructive"
            >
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
            aria-describedby={
              errors.consent ? "empresa-consentimento-error" : undefined
            }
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
          <p
            id="empresa-consentimento-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {errors.consent.message}
          </p>
        ) : null}

        <SubmitButton disabled={isSubmitting}>Cadastrar empresa</SubmitButton>
      </form>
    </FormCard>
  );
}
