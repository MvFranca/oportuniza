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
import { registerCandidate } from "@/lib/auth-client";
import { collectFormErrors, focusFormErrorSummary } from "@/lib/form-a11y";
import {
  ACCESSIBILITY_CRITERIA,
  type AccessibilityCriterionId,
} from "@/types/domain";

const schema = z.object({
  name: z.string().trim().min(3, "Informe o nome completo."),
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."),
  phone: z.string().trim().min(8, "Informe um telefone com DDD."),
  city: z.string().trim().min(2, "Informe a cidade."),
  about: z.string().trim().min(10, "Conte um pouco sobre você."),
  needs: z
    .array(z.string())
    .min(1, "Selecione ao menos uma necessidade de acessibilidade."),
  consent: z.boolean().refine((value) => value, {
    message: "É preciso autorizar o uso dos dados para criar a conta.",
  }),
});

type FormValues = z.infer<typeof schema>;

const FIRST_NEED_ID = `need-${ACCESSIBILITY_CRITERIA[0].id}`;

const FIELDS = [
  { name: "name", id: "candidato-nome", label: "Nome completo" },
  { name: "email", id: "candidato-email", label: "E-mail" },
  { name: "password", id: "candidato-senha", label: "Senha" },
  { name: "phone", id: "candidato-telefone", label: "Telefone" },
  { name: "city", id: "candidato-cidade", label: "Cidade" },
  { name: "about", id: "candidato-sobre", label: "Sobre você" },
  {
    name: "needs",
    id: FIRST_NEED_ID,
    label: "Necessidades de acessibilidade",
  },
  {
    name: "consent",
    id: "candidato-consentimento",
    label: "Autorização de uso dos dados",
  },
] as const;

export function CandidateForm() {
  const router = useRouter();
  const { saveCandidate } = useAppData();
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
      phone: "",
      city: "",
      about: "",
      needs: [],
      consent: false,
    },
  });

  const formErrors = collectFormErrors(errors, [...FIELDS]);

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      await registerCandidate({
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone,
        city: values.city,
        about: values.about,
        needs: values.needs,
        consent: true,
      });
      await refresh();
      saveCandidate({
        name: values.name,
        email: values.email,
        phone: values.phone,
        city: values.city,
        about: values.about,
        needs: values.needs as AccessibilityCriterionId[],
      });
      router.push("/vagas");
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
            aria-describedby={describedByIds(
              "candidato-nome",
              false,
              Boolean(errors.name),
            )}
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
            aria-describedby={describedByIds(
              "candidato-email",
              false,
              Boolean(errors.email),
            )}
            {...register("email")}
          />
        </Field>
        <Field
          id="candidato-senha"
          label="Senha"
          hint="No mínimo 8 caracteres."
          error={errors.password?.message}
          required
        >
          <Input
            id="candidato-senha"
            type="password"
            className="h-11"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={describedByIds(
              "candidato-senha",
              true,
              Boolean(errors.password),
            )}
            {...register("password")}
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
              aria-describedby={describedByIds(
                "candidato-telefone",
                false,
                Boolean(errors.phone),
              )}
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
              aria-describedby={describedByIds(
                "candidato-cidade",
                false,
                Boolean(errors.city),
              )}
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
            Marque os critérios que uma vaga precisa oferecer para ser
            compatível com o seu perfil.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {ACCESSIBILITY_CRITERIA.map((criterion) => (
              <li key={criterion.id}>
                <label
                  htmlFor={`need-${criterion.id}`}
                  className="flex h-full items-start gap-3 rounded-lg p-2 hover:bg-muted"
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
              </li>
            ))}
          </ul>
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

        <label
          htmlFor="candidato-consentimento"
          className="flex items-start gap-3 rounded-lg p-2"
        >
          <input
            id="candidato-consentimento"
            type="checkbox"
            className="mt-1 size-4 accent-primary focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={
              errors.consent ? "candidato-consentimento-error" : undefined
            }
            {...register("consent")}
          />
          <span>
            <span className="block font-medium">
              Autorizo o uso dos meus dados para a conta e para a busca de
              vagas.
            </span>
            <span className="block text-sm text-muted-foreground">
              Nome, contato e necessidades de acessibilidade ficam associados à
              sua conta.
            </span>
          </span>
        </label>
        {errors.consent ? (
          <p
            id="candidato-consentimento-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {errors.consent.message}
          </p>
        ) : null}

        <SubmitButton disabled={isSubmitting}>Criar conta</SubmitButton>
      </form>
    </FormCard>
  );
}
