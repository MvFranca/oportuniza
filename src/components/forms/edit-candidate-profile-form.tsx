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
import { deleteAccount, updateCandidate } from "@/lib/auth-client";
import { collectFormErrors, focusFormErrorSummary } from "@/lib/form-a11y";
import {
  ACCESSIBILITY_CRITERIA,
  type AccessibilityCriterionId,
} from "@/types/domain";

const schema = z.object({
  name: z.string().trim().min(3, "Informe o nome completo."),
  phone: z.string().trim().min(8, "Informe um telefone com DDD."),
  city: z.string().trim().min(2, "Informe a cidade."),
  about: z.string().trim().min(10, "Conte um pouco sobre você."),
  needs: z
    .array(z.string())
    .min(1, "Selecione ao menos uma necessidade de acessibilidade."),
  password: z
    .string()
    .optional()
    .refine((value) => !value || value.length >= 8, {
      message: "A senha precisa ter pelo menos 8 caracteres.",
    }),
});

type FormValues = z.infer<typeof schema>;

const FIRST_NEED_ID = `edit-need-${ACCESSIBILITY_CRITERIA[0].id}`;

const FIELDS = [
  { name: "name", id: "edit-candidato-nome", label: "Nome completo" },
  { name: "phone", id: "edit-candidato-telefone", label: "Telefone" },
  { name: "city", id: "edit-candidato-cidade", label: "Cidade" },
  { name: "about", id: "edit-candidato-sobre", label: "Sobre você" },
  {
    name: "needs",
    id: FIRST_NEED_ID,
    label: "Necessidades de acessibilidade",
  },
  { name: "password", id: "edit-candidato-senha", label: "Nova senha" },
] as const;

export function EditCandidateProfileForm() {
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
      phone: user?.phone ?? "",
      city: user?.city ?? "",
      about: user?.about ?? "",
      needs: (user?.needs as AccessibilityCriterionId[]) ?? [],
      password: "",
    },
  });

  const formErrors = collectFormErrors(errors, [...FIELDS]);

  async function onSubmit(values: FormValues) {
    setFormError(null);
    setSuccessMessage(null);
    try {
      await updateCandidate({
        name: values.name,
        phone: values.phone,
        city: values.city,
        about: values.about,
        needs: values.needs,
        ...(values.password ? { password: values.password } : {}),
      });
      await refresh();
      setSuccessMessage("Perfil atualizado.");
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
      "Excluir sua conta remove o acesso ao OPORTUNIZA. Candidaturas enviadas permanecem sem vínculo de conta. Continuar?",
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
            <h3 className="text-lg font-semibold">Editar perfil</h3>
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
            id="edit-candidato-nome"
            label="Nome completo"
            error={errors.name?.message}
            required
          >
            <Input
              id="edit-candidato-nome"
              className="h-11"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={describedByIds(
                "edit-candidato-nome",
                false,
                Boolean(errors.name),
              )}
              {...register("name")}
            />
          </Field>

          <Field
            id="edit-candidato-telefone"
            label="Telefone"
            error={errors.phone?.message}
            required
          >
            <Input
              id="edit-candidato-telefone"
              type="tel"
              className="h-11"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
            />
          </Field>

          <Field
            id="edit-candidato-cidade"
            label="Cidade"
            error={errors.city?.message}
            required
          >
            <Input
              id="edit-candidato-cidade"
              className="h-11"
              aria-invalid={Boolean(errors.city)}
              {...register("city")}
            />
          </Field>

          <Field
            id="edit-candidato-sobre"
            label="Sobre você"
            error={errors.about?.message}
            required
          >
            <Textarea
              id="edit-candidato-sobre"
              rows={4}
              aria-invalid={Boolean(errors.about)}
              {...register("about")}
            />
          </Field>

          <fieldset className="grid gap-2">
            <legend className="text-sm font-medium">
              Necessidades de acessibilidade
            </legend>
            {ACCESSIBILITY_CRITERIA.map((criterion) => (
              <label
                key={criterion.id}
                htmlFor={`edit-need-${criterion.id}`}
                className="flex items-start gap-3 text-sm"
              >
                <input
                  id={`edit-need-${criterion.id}`}
                  type="checkbox"
                  value={criterion.id}
                  className="mt-1 size-4 rounded border-input accent-primary"
                  {...register("needs")}
                />
                <span>
                  <span className="font-medium">{criterion.label}</span>
                  <span className="block text-muted-foreground">
                    {criterion.description}
                  </span>
                </span>
              </label>
            ))}
            {errors.needs ? (
              <p role="alert" className="text-sm text-destructive">
                {errors.needs.message}
              </p>
            ) : null}
          </fieldset>

          <Field
            id="edit-candidato-senha"
            label="Nova senha (opcional)"
            hint="Deixe em branco para manter a senha atual."
            error={errors.password?.message}
          >
            <Input
              id="edit-candidato-senha"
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
          Esta ação é permanente. Você precisará criar uma nova conta para
          voltar a usar o OPORTUNIZA.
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
          {deleting ? "Excluindo…" : "Excluir minha conta"}
        </Button>
      </div>
    </div>
  );
}
