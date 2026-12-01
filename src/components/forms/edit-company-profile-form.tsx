"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { describedByIds, Field, SubmitButton } from "@/components/forms/field";
import { FormCard } from "@/components/forms/form-card";
import { FormErrorSummary } from "@/components/forms/form-error-summary";
import { useSession } from "@/components/providers/session-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { deleteAccount, updateCompany } from "@/lib/auth-client";
import { collectFormErrors, focusFormErrorSummary } from "@/lib/form-a11y";
import {
  ACCESSIBILITY_CRITERIA,
  type AccessibilityCriterionId,
} from "@/types/domain";

const schema = z.object({
  name: z.string().trim().min(3, "Informe o nome da empresa."),
  city: z.string().trim().min(2, "Informe a cidade."),
  state: z.string().trim().min(2, "Informe a UF.").max(2, "Use a sigla da UF."),
  about: z
    .string()
    .trim()
    .min(16, "Descreva as adaptações que a empresa já oferece."),
  accessibilityOffered: z
    .array(z.string())
    .min(1, "Selecione ao menos uma adaptação oferecida."),
  password: z
    .string()
    .optional()
    .refine((value) => !value || value.length >= 8, {
      message: "A senha precisa ter pelo menos 8 caracteres.",
    }),
});

type FormValues = z.infer<typeof schema>;

const FIRST_CRIT_ID = `edit-empresa-crit-${ACCESSIBILITY_CRITERIA[0].id}`;

const FIELDS = [
  { name: "name", id: "edit-empresa-nome", label: "Nome da empresa" },
  { name: "city", id: "edit-empresa-cidade", label: "Cidade" },
  { name: "state", id: "edit-empresa-uf", label: "UF" },
  { name: "about", id: "edit-empresa-sobre", label: "Adaptações já oferecidas" },
  {
    name: "accessibilityOffered",
    id: FIRST_CRIT_ID,
    label: "Critérios de acessibilidade",
  },
  { name: "password", id: "edit-empresa-senha", label: "Nova senha" },
] as const;

export function EditCompanyProfileForm() {
  const { user, refresh, logout } = useSession();
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name ?? "",
      city: user?.city ?? "",
      state: user?.state ?? "",
      about: user?.about ?? "",
      accessibilityOffered:
        (user?.accessibilityOffered as AccessibilityCriterionId[]) ?? [],
      password: "",
    },
  });

  const formErrors = collectFormErrors(errors, [...FIELDS]);

  async function onSubmit(values: FormValues) {
    setFormError(null);
    setSuccessMessage(null);
    try {
      await updateCompany({
        name: values.name,
        city: values.city,
        state: values.state.toUpperCase(),
        about: values.about,
        accessibilityOffered: values.accessibilityOffered,
        ...(values.password ? { password: values.password } : {}),
      });
      await refresh();
      setSuccessMessage("Perfil da empresa atualizado.");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar o perfil.",
      );
    }
  }

  async function onDeleteAccount() {
    const confirmed = window.confirm(
      "Excluir a conta da empresa remove também as vagas e candidaturas vinculadas. Continuar?",
    );
    if (!confirmed) return;
    setDeleting(true);
    setFormError(null);
    try {
      await deleteAccount();
      await logout();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Não foi possível excluir a conta.",
      );
      setDeleting(false);
    }
  }

  return (
    <div className="grid gap-6">
      <FormCard>
        <form
          onSubmit={handleSubmit(onSubmit, () => {
            requestAnimationFrame(() => focusFormErrorSummary());
          })}
          className="grid gap-5"
          noValidate
        >
          <div>
            <h3 className="text-lg font-semibold">Editar perfil da empresa</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              E-mail da conta: {user?.email}. A senha só muda se você preencher
              o campo abaixo.
            </p>
          </div>

          {isSubmitted ? <FormErrorSummary errors={formErrors} /> : null}
          {formError ? (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          ) : null}
          {successMessage ? (
            <p role="status" className="text-sm text-emerald-700">
              {successMessage}
            </p>
          ) : null}

          <Field
            id="edit-empresa-nome"
            label="Nome da empresa"
            error={errors.name?.message}
            required
          >
            <Input
              id="edit-empresa-nome"
              className="h-11"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={describedByIds(
                "edit-empresa-nome",
                false,
                Boolean(errors.name),
              )}
              {...register("name")}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="edit-empresa-cidade"
              label="Cidade"
              error={errors.city?.message}
              required
            >
              <Input
                id="edit-empresa-cidade"
                className="h-11"
                aria-invalid={Boolean(errors.city)}
                {...register("city")}
              />
            </Field>
            <Field
              id="edit-empresa-uf"
              label="UF"
              error={errors.state?.message}
              required
            >
              <Input
                id="edit-empresa-uf"
                className="h-11 uppercase"
                maxLength={2}
                aria-invalid={Boolean(errors.state)}
                {...register("state")}
              />
            </Field>
          </div>

          <Field
            id="edit-empresa-sobre"
            label="Adaptações já oferecidas"
            error={errors.about?.message}
            required
          >
            <Textarea
              id="edit-empresa-sobre"
              rows={4}
              aria-invalid={Boolean(errors.about)}
              {...register("about")}
            />
          </Field>

          <fieldset className="grid gap-2">
            <legend className="text-sm font-medium">
              Critérios de acessibilidade
            </legend>
            {ACCESSIBILITY_CRITERIA.map((criterion) => (
              <label
                key={criterion.id}
                htmlFor={`edit-empresa-crit-${criterion.id}`}
                className="flex items-start gap-3 text-sm"
              >
                <input
                  id={`edit-empresa-crit-${criterion.id}`}
                  type="checkbox"
                  value={criterion.id}
                  className="mt-1 size-4 rounded border-input accent-primary"
                  {...register("accessibilityOffered")}
                />
                <span>
                  <span className="font-medium">{criterion.label}</span>
                  <span className="block text-muted-foreground">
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

          <Field
            id="edit-empresa-senha"
            label="Nova senha (opcional)"
            hint="Deixe em branco para manter a senha atual."
            error={errors.password?.message}
          >
            <Input
              id="edit-empresa-senha"
              type="password"
              autoComplete="new-password"
              className="h-11"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
          </Field>

          <SubmitButton disabled={isSubmitting || deleting}>
            Salvar alterações
          </SubmitButton>
        </form>
      </FormCard>

      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
        <h3 className="text-lg font-semibold text-destructive">Excluir conta</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Remove a empresa, as vagas publicadas e as candidaturas recebidas.
        </p>
        <Button
          type="button"
          variant="destructive"
          className="mt-4 h-11"
          disabled={deleting || isSubmitting}
          onClick={() => {
            void onDeleteAccount();
          }}
        >
          {deleting ? "Excluindo…" : "Excluir conta da empresa"}
        </Button>
      </div>
    </div>
  );
}
