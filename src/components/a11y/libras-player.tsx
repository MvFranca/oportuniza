"use client";

import { HandHelpingIcon } from "lucide-react";

import { useVLibras } from "@/components/a11y/vlibras-provider";
import { Button } from "@/components/ui/button";
import {
  getLibrasInstruction,
  type LibrasVideoId,
} from "@/lib/libras-videos";

interface LibrasPlayerProps {
  videoId: LibrasVideoId;
  title?: string;
}

/**
 * Painel de instrução em texto para o VLibras traduzir (Ícaro/Hosana/Guga).
 */
export function LibrasPlayer({ videoId, title }: LibrasPlayerProps) {
  const instruction = getLibrasInstruction(videoId);
  const heading = title ?? instruction.title;
  const { openTranslator, ready } = useVLibras();

  return (
    <section
      aria-label={`Explicação em Libras: ${heading}`}
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
    >
      <div className="grid gap-0 sm:grid-cols-[minmax(0,14rem)_1fr]">
        <div
          className="relative flex aspect-[3/4] flex-col items-center justify-center gap-3 bg-gradient-to-b from-[#1351b4] to-[#0c326f] p-6 text-center text-white sm:aspect-auto sm:min-h-[18rem]"
          aria-hidden="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG local do VLibras */}
          <img
            src="/vlibras/access.svg"
            alt=""
            width={72}
            height={72}
            className="rounded-xl drop-shadow-md"
          />
          <p className="text-sm font-semibold tracking-wide">Ícaro · VLibras</p>
          <p className="text-xs text-white/80">Tradutor gratuito de Libras</p>
        </div>

        <div className="flex flex-col gap-4 p-4 sm:p-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-primary">
              Instrução em Libras
            </p>
            <h2 className="mt-1 text-lg font-semibold text-foreground">
              {heading}
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-foreground">
            {instruction.transcript}
          </p>

          <p className="text-sm text-muted-foreground">
            Abra o VLibras e selecione este texto para traduzir.
          </p>

          <div className="mt-auto flex flex-wrap gap-2">
            <Button
              type="button"
              className="h-11"
              onClick={() => {
                openTranslator();
              }}
            >
              <HandHelpingIcon />
              Abrir VLibras
            </Button>
            {!ready ? (
              <p className="self-center text-xs text-muted-foreground">
                Carregando VLibras…
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
