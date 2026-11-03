import type { ReactNode } from "react";

import { Avatar, type AvatarSize } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface ProfileHeroProps {
  title: string;
  subtitle?: string | null;
  about?: string | null;
  seed?: string;
  headingLevel?: "h1" | "h2" | "h3";
  avatarSize?: AvatarSize;
  actions?: ReactNode;
  className?: string;
}

/** Space below the banner so the title clears the overlapping avatar. */
const TITLE_CLEARANCE: Record<AvatarSize, string> = {
  sm: "pt-8",
  md: "pt-10",
  lg: "pt-12",
  xl: "pt-14 sm:pt-16",
};

export function ProfileHero({
  title,
  subtitle,
  about,
  seed,
  headingLevel = "h1",
  avatarSize = "xl",
  actions,
  className,
}: ProfileHeroProps) {
  const Heading = headingLevel;

  return (
    <section
      className={cn(
        "rounded-2xl border border-border bg-card shadow-sm",
        className,
      )}
    >
      <div
        className="h-24 overflow-hidden rounded-t-2xl bg-gradient-to-br from-primary to-primary-deep sm:h-28"
        aria-hidden="true"
      />
      <div className="relative px-4 pb-6 sm:px-6">
        <Avatar
          name={title}
          seed={seed}
          size={avatarSize}
          decorative
          className="absolute left-4 top-0 z-10 -translate-y-1/2 ring-4 ring-card shadow-md sm:left-6"
        />
        <div
          className={cn(
            "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6",
            TITLE_CLEARANCE[avatarSize],
          )}
        >
          <div className="min-w-0">
            <Heading className="break-words text-2xl font-bold tracking-tight sm:text-3xl">
              {title}
            </Heading>
            {subtitle ? (
              <p className="mt-1 break-words text-muted-foreground">
                {subtitle}
              </p>
            ) : null}
          </div>
          {actions ? (
            <div className="flex flex-wrap gap-2">{actions}</div>
          ) : null}
        </div>
        {about ? (
          <p className="mt-4 max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
            {about}
          </p>
        ) : null}
      </div>
    </section>
  );
}
