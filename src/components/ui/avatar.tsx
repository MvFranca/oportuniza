import { cn } from "@/lib/utils";
import { avatarToneFromId, initialsFromName } from "@/lib/avatar";

const SIZE_CLASS = {
  sm: "size-8 text-xs",
  md: "size-11 text-sm",
  lg: "size-16 text-lg",
  xl: "size-20 text-xl sm:size-24 sm:text-2xl",
} as const;

export type AvatarSize = keyof typeof SIZE_CLASS;

interface AvatarProps {
  name: string;
  seed?: string;
  size?: AvatarSize;
  className?: string;
  /** When the name is already visible beside the avatar, keep it decorative. */
  decorative?: boolean;
}

export function Avatar({
  name,
  seed,
  size = "md",
  className,
  decorative = false,
}: AvatarProps) {
  const initials = initialsFromName(name);
  const tone = avatarToneFromId(seed ?? name);

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-tight shadow-sm ring-2 ring-card high-contrast:ring-white",
        SIZE_CLASS[size],
        tone,
        "high-contrast:bg-primary high-contrast:text-primary-foreground",
        className,
      )}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `Avatar de ${name}`}
      role={decorative ? undefined : "img"}
    >
      <span aria-hidden="true">{initials}</span>
    </span>
  );
}
