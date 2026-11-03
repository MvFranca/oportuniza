"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2Icon } from "lucide-react";

import { describedByIds, Field, SubmitButton } from "@/components/forms/field";
import { FormErrorSummary } from "@/components/forms/form-error-summary";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { collectFormErrors, focusFormErrorSummary } from "@/lib/form-a11y";
import { createJob, updateJob } from "@/lib/jobs-client";
import {
  ACCESSIBILITY_CRITERIA,
  JOB_FIELD_AREAS,
  type AccessibilityCriterionId,
  type ContractType,
  type Job,
  type JobFieldAreaId,
  type WorkModality,
} from "@/types/domain";

const schema = z.object({
  title: z.string().trim().min(3, "Informe o cargo da vaga."),
  fieldArea: z.enum([
    "tecnologia",
    "administrativo",
    "atendimento",
    "educacao",
    "saude",
    "operacoes",
    "outro",
  ]),
  location: z.string().trim().min(2, "Informe o local."),
  modality: z.enum(["presencial", "hibrido", "remoto"]),
  contractType: z.enum(["clt", "estagio", "pj"]),
  salary: z.string().trim().min(3, "Informe a faixa salarial ou a bolsa."),
  summary: z.string().trim().min(16, "Descreva a vaga de forma objetiva."),
  activities: z.string().trim().min(8, "Liste ao menos uma atividade."),
  requirements: z.string().trim().min(8, "Liste ao menos um requisito."),
  criteria: z
    .array(z.string())
    .min(1, "Informe os critérios de acessibilidade atendidos."),
});

type FormValues = z.infer<typeof schema>;

const FIRST_CRIT_ID = `vaga-crit-${ACCESSIBILITY_CRITERIA[0].id}`;

const FIELDS = [
  { name: "title", id: "vaga-titulo", label: "Cargo" },
  { name: "fieldArea", id: "vaga-area", label: "Área de atuação" },
  { name: "location", id: "vaga-local", label: "Local" },
  { name: "salary", id: "vaga-salario", label: "Faixa salarial" },
  { name: "summary", id: "vaga-resumo", label: "Resumo da vaga" },
  { name: "activities", id: "vaga-atividades", label: "Atividades" },
  { name: "requirements", id: "vaga-requisitos", label: "Requisitos" },
  {
    name: "criteria",
    id: FIRST_CRIT_ID,
    label: "Critérios de acessibilidade atendidos",
  },
] as const;

const selectClassName =
  "h-11 w-full rounded-lg border border-input bg-white px-2.5 text-base focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 high-contrast:bg-black high-contrast:text-white md:text-sm";

interface PublishJobFormProps {
  job?: Job;
  defaultLocation?: string;
  onSaved?: (job: Job) => void;
}

export function PublishJobForm({
  job,
  defaultLocation = "",
  onSaved,
}: PublishJobFormProps) {
  const router = useRouter();
  const [publishedTitle, setPublishedTitle] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const isEdit = Boolean(job);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: job?.title ?? "",
      fieldArea: job?.fieldArea ?? "tecnologia",
      location: job?.location ?? defaultLocation,
      modality: job?.modality ?? "hibrido",
      contractType: job?.contractType ?? "clt",
      salary: job?.salary ?? "",
      summary: job?.summary ?? "",
      activities: job?.activities.join("\n") ?? "",
      requirements: job?.requirements.join("\n") ?? "",
      criteria: job?.criteria ?? [],
    },
  });

  const formErrors = collectFormErrors(errors, [...FIELDS]);

  async function onSubmit(values: FormValues) {
    setFormError(null);
    const payload = {
      ...values,
      fieldArea: values.fieldArea as JobFieldAreaId,
      modality: values.modality as WorkModality,
      contractType: values.contractType as ContractType,
      criteria: values.criteria as AccessibilityCriterionId[],
    };

    try {
      const saved = job
        ? await updateJob(job.id, payload)
        : await createJob(payload);
      setPublishedTitle(saved.title);
      onSaved?.(saved);
      if (!job) {
        reset({
          title: "",
          fieldArea: "tecnologia",
          location: defaultLocation,
          modality: "hibrido",
          contractType: "clt",
          salary: "",
          summary: "",
          activities: "",
          requirements: "",
          criteria: [],
        });
      } else {
        router.refresh();
      }
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar a vaga.",
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, () => {
        requestAnimationFrame(() => focusFormErrorSummary());
      })}
      className="grid gap-5"
      noValidate
    >
      {publishedTitle ? (
        <Alert
          className="border-emerald-300 bg-emerald-50 p-4"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2Icon className="text-emerald-700" />
          <AlertTitle>{isEdit ? "Vaga atualizada" : "Vaga publicada"}</AlertTitle>
          <AlertDescription>
            A vaga {publishedTitle} já aparece na busca. Os critérios desta vaga
            e as adaptações já oferecidas pela empresa ficam visíveis no
            anúncio.
          </AlertDescription>
        </Alert>
      ) : null}

      {isSubmitted ? <FormErrorSummary errors={formErrors} /> : null}
      {formError ? (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      ) : null}

      <Field
        id="vaga-titulo"
        label="Cargo"
        error={errors.title?.message}
        required
      >
        <Input
          id="vaga-titulo"
          className="h-11"
          aria-invalid={Boolean(errors.title)}
          aria-describedby={describedByIds(
            "vaga-titulo",
            false,
            Boolean(errors.title),
          )}
          {...register("title")}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="vaga-area"
          label="Área de atuação"
          error={errors.fieldArea?.message}
          required
        >
          <select
            id="vaga-area"
            className={selectClassName}
            aria-invalid={Boolean(errors.fieldArea)}
            {...register("fieldArea")}
          >
            {JOB_FIELD_AREAS.map((area) => (
              <option key={area.id} value={area.id}>
                {area.label}
              </option>
            ))}
          </select>
        </Field>
        <Field
          id="vaga-local"
          label="Local"
          error={errors.location?.message}
          required
        >
          <Input
            id="vaga-local"
            className="h-11"
            aria-invalid={Boolean(errors.location)}
            aria-describedby={describedByIds(
              "vaga-local",
              false,
              Boolean(errors.location),
            )}
            {...register("location")}
          />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="vaga-modalidade" label="Modalidade" required>
          <select
            id="vaga-modalidade"
            className={selectClassName}
            {...register("modality")}
          >
            <option value="presencial">Presencial</option>
            <option value="hibrido">Híbrido</option>
            <option value="remoto">Remoto</option>
          </select>
        </Field>
        <Field id="vaga-contrato" label="Tipo de contrato" required>
          <select
            id="vaga-contrato"
            className={selectClassName}
            {...register("contractType")}
          >
            <option value="clt">CLT</option>
            <option value="estagio">Estágio</option>
            <option value="pj">PJ</option>
          </select>
        </Field>
      </div>

      <Field
        id="vaga-salario"
        label="Faixa salarial"
        error={errors.salary?.message}
        required
      >
        <Input
          id="vaga-salario"
          className="h-11"
          aria-invalid={Boolean(errors.salary)}
          aria-describedby={describedByIds(
            "vaga-salario",
            false,
            Boolean(errors.salary),
          )}
          {...register("salary")}
        />
      </Field>
      <Field
        id="vaga-resumo"
        label="Resumo da vaga"
        error={errors.summary?.message}
        required
      >
        <Textarea
          id="vaga-resumo"
          rows={3}
          aria-invalid={Boolean(errors.summary)}
          aria-describedby={describedByIds(
            "vaga-resumo",
            false,
            Boolean(errors.summary),
          )}
          {...register("summary")}
        />
      </Field>
      <Field
        id="vaga-atividades"
        label="Atividades"
        hint="Uma atividade por linha."
        error={errors.activities?.message}
        required
      >
        <Textarea
          id="vaga-atividades"
          rows={4}
          aria-invalid={Boolean(errors.activities)}
          aria-describedby={describedByIds(
            "vaga-atividades",
            true,
            Boolean(errors.activities),
          )}
          {...register("activities")}
        />
      </Field>
      <Field
        id="vaga-requisitos"
        label="Requisitos"
        hint="Um requisito por linha."
        error={errors.requirements?.message}
        required
      >
        <Textarea
          id="vaga-requisitos"
          rows={4}
          aria-invalid={Boolean(errors.requirements)}
          aria-describedby={describedByIds(
            "vaga-requisitos",
            true,
            Boolean(errors.requirements),
          )}
          {...register("requirements")}
        />
      </Field>

      <fieldset className="grid gap-3 rounded-xl border border-border p-4">
        <legend className="px-1 text-base font-medium">
          Critérios de acessibilidade atendidos
        </legend>
        <p className="text-sm text-muted-foreground">
          Essas informações ficam visíveis no anúncio, junto com as adaptações
          já cadastradas da empresa, e alimentam o matching.
        </p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {ACCESSIBILITY_CRITERIA.map((criterion) => (
            <li key={criterion.id}>
              <label
                htmlFor={`vaga-crit-${criterion.id}`}
                className="flex h-full items-start gap-3 rounded-lg p-2 hover:bg-muted"
              >
                <input
                  id={`vaga-crit-${criterion.id}`}
                  type="checkbox"
                  value={criterion.id}
                  className="mt-1 size-4 accent-primary focus-visible:ring-3 focus-visible:ring-ring/50"
                  aria-invalid={Boolean(errors.criteria)}
                  aria-describedby={`vaga-crit-desc-${criterion.id}`}
                  {...register("criteria")}
                />
                <span>
                  <span className="block font-medium">{criterion.label}</span>
                  <span
                    id={`vaga-crit-desc-${criterion.id}`}
                    className="block text-sm text-muted-foreground"
                  >
                    {criterion.description}
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        {errors.criteria ? (
          <p id="vaga-crit-error" role="alert" className="text-sm text-destructive">
            {errors.criteria.message}
          </p>
        ) : null}
      </fieldset>

      <SubmitButton disabled={isSubmitting}>
        {isEdit ? "Salvar alterações" : "Publicar vaga"}
      </SubmitButton>
    </form>
  );
}
