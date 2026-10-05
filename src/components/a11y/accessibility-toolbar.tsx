"use client";

import { ContrastIcon, MinusIcon, PlusIcon, RotateCcwIcon } from "lucide-react";

import { useAccessibility } from "@/components/providers/accessibility-provider";
import { Button } from "@/components/ui/button";

export function AccessibilityToolbar() {
  const {
    decreaseFont,
    increaseFont,
    resetFont,
    toggleHighContrast,
    highContrast,
    fontScale,
  } = useAccessibility();

  return (
    <div className="border-b border-border bg-muted/70">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2">
        <p className="text-sm text-muted-foreground">Acessibilidade:</p>
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Controles de acessibilidade"
        >
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={decreaseFont}
            aria-label="Diminuir tamanho da fonte"
            title="Diminuir tamanho da fonte"
          >
            <MinusIcon />
            <span aria-hidden="true" className="sr-only">
              A-
            </span>
          </Button>
          <span className="px-1 text-xs text-muted-foreground" aria-live="polite">
            {fontScale}%
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={increaseFont}
            aria-label="Aumentar tamanho da fonte"
            title="Aumentar tamanho da fonte"
          >
            <PlusIcon />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={resetFont}
            aria-label="Restaurar tamanho padrão da fonte"
            title="Restaurar tamanho padrão da fonte"
          >
            <RotateCcwIcon />
          </Button>
          <Button
            type="button"
            variant={highContrast ? "default" : "outline"}
            aria-pressed={highContrast}
            onClick={toggleHighContrast}
            aria-label={
              highContrast
                ? "Alto contraste ativado"
                : "Alto contraste desativado"
            }
          >
            <ContrastIcon />
            {highContrast
              ? "Alto contraste ativado"
              : "Alto contraste desativado"}
          </Button>
        </div>
      </div>
    </div>
  );
}
