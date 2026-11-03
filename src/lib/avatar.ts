const TONES = [
  "bg-primary text-primary-foreground",
  "bg-primary/85 text-primary-foreground",
  "bg-primary-deep text-primary-foreground",
  "bg-[color-mix(in_oklch,var(--primary),var(--foreground)_12%)] text-primary-foreground",
  "bg-[color-mix(in_oklch,var(--primary-deep),var(--primary)_35%)] text-primary-foreground",
  "bg-[color-mix(in_oklch,var(--primary),white_18%)] text-primary-foreground",
] as const;

export function initialsFromName(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .filter((part) => !/^(de|da|do|dos|das|e)$/i.test(part));

  if (parts.length === 0) {
    return "?";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  const first = parts[0][0] ?? "";
  const last = parts[parts.length - 1][0] ?? "";
  return `${first}${last}`.toUpperCase();
}

export function avatarToneFromId(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return TONES[hash % TONES.length] ?? TONES[0];
}
