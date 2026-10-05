import { HandHelpingIcon } from "lucide-react";

interface LibrasPlaceholderProps {
  title: string;
  description?: string;
}

export function LibrasPlaceholder({
  title,
  description = "Vídeo de demonstração. Na versão final, será substituído pela gravação com intérprete de Libras.",
}: LibrasPlaceholderProps) {
  return (
    <section
      aria-label={`Vídeo em Libras: ${title}`}
      className="overflow-hidden rounded-2xl border border-border bg-card"
    >
      <div className="flex aspect-video flex-col items-center justify-center gap-3 bg-primary/10 p-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <HandHelpingIcon aria-hidden="true" className="size-7" />
        </span>
        <p className="text-sm font-medium text-primary">Vídeo em Libras</p>
        <p className="text-lg font-semibold text-foreground">{title}</p>
      </div>
      <p className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
        {description}
      </p>
    </section>
  );
}
