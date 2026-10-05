import Link from "next/link";
import { Building2Icon, MapPinIcon } from "lucide-react";

import { CompatibilityBadge } from "@/components/jobs/compatibility-badge";
import { WorkplaceAccessibilityStatus } from "@/components/jobs/workplace-accessibility-status";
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
  MODALITY_LABELS,
  type AccessibilityCriterionId,
  type Company,
  type Job,
} from "@/types/domain";

interface JobCardProps {
  job: Job;
  company?: Company;
  candidateNeeds: AccessibilityCriterionId[];
}

export function JobCard({ job, company, candidateNeeds }: JobCardProps) {
  const score = calculateCompatibility(job.criteria, candidateNeeds);
  const workplace = getWorkplaceAccessibility(job);

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold">
            <Link
              href={`/vagas/${job.slug}`}
              className="rounded-sm hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {job.title}
            </Link>
          </h3>
          <CompatibilityBadge score={score} />
        </div>
        <CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-foreground">
          <span className="inline-flex items-center gap-1">
            <Building2Icon aria-hidden="true" className="size-4" />
            {company?.name ?? "Empresa"}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPinIcon aria-hidden="true" className="size-4" />
            {job.location}
          </span>
          <span>{MODALITY_LABELS[job.modality]}</span>
          <span>{CONTRACT_LABELS[job.contractType]}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <p>{job.summary}</p>
        <WorkplaceAccessibilityStatus workplace={workplace} compact />
        <ul className="flex flex-wrap gap-2">
          {job.criteria.map((criterion) => (
            <li
              key={criterion}
              className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium"
            >
              {getCriterionLabel(criterion)}
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter className="justify-between">
        <p className="font-semibold">{job.salary}</p>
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
