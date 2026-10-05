import { CheckCircle2Icon } from "lucide-react";

import { cn } from "@/lib/utils";

interface CompatibilityBadgeProps {
  score: number;
}

export function CompatibilityBadge({ score }: CompatibilityBadgeProps) {
  return (
    <p
      className={cn(
        "rounded-full px-2.5 py-1 text-xs font-semibold",
        score >= 80 && "bg-emerald-100 text-emerald-800",
        score >= 50 && score < 80 && "bg-amber-100 text-amber-900",
        score > 0 && score < 50 && "bg-orange-100 text-orange-900",
        score === 0 && "bg-muted text-muted-foreground",
      )}
    >
      {score}% compatível
    </p>
  );
}

export function CriteriaList({ labels }: { labels: string[] }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {labels.map((label) => (
        <li
          key={label}
          className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm"
        >
          <CheckCircle2Icon
            aria-hidden="true"
            className="size-4 shrink-0 text-emerald-600"
          />
          {label}
        </li>
      ))}
    </ul>
  );
}
