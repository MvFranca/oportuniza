"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2Icon } from "lucide-react";

import { describedByIds, Field, SubmitButton } from "@/components/forms/field";
import { FormErrorSummary } from "@/components/forms/form-error-summary";
import { useAppData } from "@/components/providers/app-data-provider";
import { useSession } from "@/components/providers/session-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { collectFormErrors, focusFormErrorSummary } from "@/lib/form-a11y";
import type { Job } from "@/types/domain";

const schema = z.object({
  candidateName: z.string().trim().min(3, "Informe o nome completo."),
  email: z.string().trim().email("Informe um e-mail válido."),
  phone: z.string().trim().optional(),
  presentation: z.string().trim().optional(),
  lgpd: z.boolean().refine((value) => value === true, {
    message: "É necessário autorizar o compartilhamento dos dados.",
  }),
});

type FormValues = z.infer<typeof schema>;

const FIELDS = [
  { name: "candidateName", id: "nome", label: "Nome completo" },
  { name: "email", id: "email", label: "E-mail" },
  { name: "phone", id: "telefone", label: "Telefone ou WhatsApp" },
  { name: "presentation", id: "apresentacao", label: "Apresentação" },
  { name: "lgpd", id: "lgpd", label: "Autorização da LGPD" },
] as const;

interface ApplicationFormProps {
  job: Job;
}

export function ApplicationForm({ job }: ApplicationFormProps) {
  const { applyToJob, candidate, applications } = useAppData();
  const { user } = useSession();
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const isCompanyAccount = user?.role === "empresa";

  const alreadyApplied = useMemo(
    () =>
      applications.some(
        (application) =>
          application.jobId === job.id && application.email === candidate.email,
      ),
    [applications, candidate.email, job.id],
  );

  useEffect(() => {
    if (submittedId) {
      successRef.current?.focus();
    }
  }, [submittedId]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitted },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      candidateName: candidate.name,
      email: candidate.email,
      phone: candidate.phone,
      presentation: "",
      lgpd: false,
    },
  });

  const formErrors = collectFormErrors(errors, [...FIELDS]);

  function onSubmit(values: FormValues) {
    if (isCompanyAccount) {
      return;
    }
    const application = applyToJob({
      jobId: job.id,
      candidateName: values.candidateName,
      email: values.email,
      phone: values.phone ?? "",
      presentation: values.presentation ?? "",
    });
    setSubmittedId(application.id);
  }

  if (isCompanyAccount) {
    return (
      <Alert className="border-border bg-muted/40 p-4">
        <AlertTitle>Candidatura indisponível</AlertTitle>
        <AlertDescription>
          Contas de empresa podem ver o anúncio, mas não se candidatar. Use uma
          conta de candidato para enviar inscrição.
        </AlertDescription>
      </Alert>
    );
  }

  if (submittedId || alreadyApplied) {
    return (
      <Alert
        ref={successRef}
        tabIndex={-1}
        aria-live="polite"
        className="border-emerald-300 bg-emerald-50 p-4 outline-none"
      >
        <CheckCircle2Icon className="text-emerald-700" />
        <AlertTitle>Candidatura enviada</AlertTitle>
        <AlertDescription>
          Recebemos sua candidatura para {job.title}. Você pode acompanhar o
          status em Minhas candidaturas.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit, () => {
        requestAnimationFrame(() => focusFormErrorSummary());
      })}
      className="grid gap-5"
      noValidate
      aria-describedby="candidatura-intro"
    >
      <p id="candidatura-intro" className="text-sm text-muted-foreground">
        Todos os campos possuem rótulo e instrução para leitores de tela.
      </p>

      {isSubmitted ? <FormErrorSummary errors={formErrors} /> : null}

      <Field
        id="nome"
        label="Nome completo"
        hint="Como consta no seu documento."
        error={errors.candidateName?.message}
        required
      >
        <Input
          id="nome"
          autoComplete="name"
          className="h-11"
          aria-invalid={Boolean(errors.candidateName)}
          aria-describedby={describedByIds(
            "nome",
            true,
            Boolean(errors.candidateName),
          )}
          {...register("candidateName")}
        />
      </Field>

      <Field
        id="email"
        label="E-mail"
        hint="Usaremos para enviar o retorno da empresa."
        error={errors.email?.message}
        required
      >
        <Input
          id="email"
          type="email"
          autoComplete="email"
          className="h-11"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={describedByIds("email", true, Boolean(errors.email))}
          {...register("email")}
        />
      </Field>

      <Field
        id="telefone"
        label="Telefone ou WhatsApp"
        hint="Com DDD. Exemplo: (82) 90000-0000"
      >
        <Input
          id="telefone"
          type="tel"
          autoComplete="tel"
          className="h-11"
          aria-describedby="telefone-hint"
          {...register("phone")}
        />
      </Field>

      <Field
        id="apresentacao"
        label="Apresentação"
        hint="Conte brevemente sua experiência e as adaptações que precisa no dia a dia."
      >
        <Textarea
          id="apresentacao"
          rows={5}
          aria-describedby="apresentacao-hint"
          {...register("presentation")}
        />
      </Field>

      <div className="grid gap-1.5">
        <label htmlFor="lgpd" className="flex items-start gap-3 text-sm">
          <input
            id="lgpd"
            type="checkbox"
            className="mt-1 size-4 rounded border-input accent-primary focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-invalid={Boolean(errors.lgpd)}
            aria-describedby={errors.lgpd ? "lgpd-error" : undefined}
            {...register("lgpd")}
          />
          <span>
            Autorizo o compartilhamento dos meus dados com a empresa desta vaga
            (LGPD).
          </span>
        </label>
        {errors.lgpd ? (
          <p id="lgpd-error" role="alert" className="text-sm text-destructive">
            {errors.lgpd.message}
          </p>
        ) : null}
      </div>

      <SubmitButton disabled={isSubmitting}>Enviar candidatura</SubmitButton>
    </form>
  );
}
