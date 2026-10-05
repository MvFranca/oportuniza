import { AlertTriangleIcon, CheckCircle2Icon, HouseIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { WorkplaceAccessibility } from "@/lib/workplace-accessibility";

const ICONS = {
  remoto: HouseIcon,
  acessivel: CheckCircle2Icon,
  "nao-informado": AlertTriangleIcon,
} as const;

interface WorkplaceAccessibilityStatusProps {
  workplace: WorkplaceAccessibility;
  compact?: boolean;
}

export function WorkplaceAccessibilityStatus({
  workplace,
  compact = false,
}: WorkplaceAccessibilityStatusProps) {
  const Icon = ICONS[workplace.status];

  return (
    <p
      className={cn(
        "flex items-start gap-2 rounded-xl border px-3 py-2 text-sm",
        workplace.status === "acessivel" &&
          "border-emerald-200 bg-emerald-50 text-emerald-900",
        workplace.status === "remoto" &&
          "border-sky-200 bg-sky-50 text-sky-950",
        workplace.status === "nao-informado" &&
          "border-amber-200 bg-amber-50 text-amber-950",
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        <span className="font-medium">{workplace.label}</span>
        {compact ? null : (
          <span className="mt-0.5 block text-current/80">
            {workplace.description}
          </span>
        )}
      </span>
    </p>
  );
}
