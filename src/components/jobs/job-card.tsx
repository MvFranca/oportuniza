import Link from "next/link";
import { Building2Icon, MapPinIcon } from "lucide-react";

import { CompatibilityBadge } from "@/components/jobs/compatibility-badge";
import { WorkplaceAccessibilityStatus } from "@/components/jobs/workplace-accessibility-status";
import { Avatar } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { calculateCompatibility } from "@/lib/matching";
import { cn } from "@/lib/utils";
import {
  getCriterionLabel,
  getWorkplaceAccessibility,
} from "@/lib/workplace-accessibility";
import {
  CONTRACT_LABELS,
  JOB_FIELD_AREA_LABELS,
  MODALITY_LABELS,
  type AccessibilityCriterionId,
  type Company,
  type Job,
  type JobFieldAreaId,
} from "@/types/domain";

interface JobCardProps {
  job: Job;
  company?: Company;
  candidateNeeds: AccessibilityCriterionId[];
  showCompatibility?: boolean;
}

const VISIBLE_CRITERIA = 4;

export function JobCard({
  job,
  company,
  candidateNeeds,
  showCompatibility = true,
}: JobCardProps) {
  const score = calculateCompatibility(job.criteria, candidateNeeds);
  const workplace = getWorkplaceAccessibility(job);
  const companyName = company?.name ?? "Empresa";
  const areaLabel =
    JOB_FIELD_AREA_LABELS[job.fieldArea as JobFieldAreaId] ?? job.fieldArea;
  const visibleCriteria = job.criteria.slice(0, VISIBLE_CRITERIA);
  const hiddenCount = Math.max(0, job.criteria.length - VISIBLE_CRITERIA);
  const allCriteriaLabel = job.criteria.map(getCriterionLabel).join(", ");

  return (
    <Card className="h-full shadow-sm transition-[border-color,box-shadow] duration-200 ease-out hover:border-primary/30 hover:shadow-md">
      <CardHeader className="gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <Avatar
              name={companyName}
              seed={company?.id ?? job.companyId}
              size="md"
              decorative
              className="mt-0.5"
            />
            <h3 className="text-lg font-semibold tracking-tight">
              <Link
                href={`/vagas/${job.slug}`}
                className="rounded-sm hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {job.title}
              </Link>
            </h3>
          </div>
          {showCompatibility ? <CompatibilityBadge score={score} /> : null}
        </div>
        <CardDescription className="flex flex-wrap items-center gap-2 text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground">
            {areaLabel}
          </span>
          <span className="inline-flex items-center gap-1">
            <Building2Icon aria-hidden="true" className="size-3.5" />
            {companyName}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPinIcon aria-hidden="true" className="size-3.5" />
            {job.location}
          </span>
          <span>{MODALITY_LABELS[job.modality]}</span>
          <span>{CONTRACT_LABELS[job.contractType]}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <p className="text-sm leading-relaxed text-foreground/90 sm:text-base">
          {job.summary}
        </p>
        <WorkplaceAccessibilityStatus workplace={workplace} compact />
        <ul
          className="flex flex-wrap gap-2"
          aria-label={`Critérios: ${allCriteriaLabel}`}
        >
          {visibleCriteria.map((criterion) => (
            <li
              key={criterion}
              className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium"
            >
              {getCriterionLabel(criterion)}
            </li>
          ))}
          {hiddenCount > 0 ? (
            <li
              className="rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground"
              title={job.criteria
                .slice(VISIBLE_CRITERIA)
                .map(getCriterionLabel)
                .join(", ")}
            >
              +{hiddenCount}
            </li>
          ) : null}
        </ul>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="text-base font-semibold text-foreground">{job.salary}</p>
        <Link
          href={`/vagas/${job.slug}`}
          className={cn(buttonVariants(), "h-10 px-4")}
        >
          Ver vaga
          <span className="sr-only"> {job.title}</span>
        </Link>
      </CardFooter>
    </Card>
  );
}
