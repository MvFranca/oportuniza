"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  ContrastIcon,
  MinusIcon,
  PlusIcon,
  RotateCcwIcon,
  Settings2Icon,
  XIcon,
} from "lucide-react";

import { useAccessibility } from "@/components/providers/accessibility-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * FAB alinhado abaixo do botão oficial do VLibras
 * (VLibras: top calc(50vh - 20px), 40×40, right 10px).
 */
export function AccessibilityFab() {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const {
    decreaseFont,
    increaseFont,
    resetFont,
    toggleHighContrast,
    highContrast,
    fontScale,
  } = useAccessibility();

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="pointer-events-none fixed right-[10px] top-[calc(50vh+28px)] z-[2147483638] flex flex-col items-end gap-2"
    >
      {open ? (
        <div
          id={panelId}
          role="dialog"
          aria-label="Configurações de acessibilidade"
          className="pointer-events-auto w-[min(18rem,calc(100vw-3rem))] rounded-2xl border border-border bg-card p-3 shadow-lg"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">
              Acessibilidade
            </p>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setOpen(false)}
              aria-label="Fechar configurações de acessibilidade"
            >
              <XIcon />
            </Button>
          </div>

          <div className="space-y-3">
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Tamanho do texto
              </p>
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Controles de tamanho da fonte"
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
                </Button>
                <span
                  className="min-w-12 text-center text-xs text-muted-foreground"
                  aria-live="polite"
                >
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
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Contraste
              </p>
              <Button
                type="button"
                variant={highContrast ? "default" : "outline"}
                className="h-10 w-full justify-start"
                aria-pressed={highContrast}
                onClick={toggleHighContrast}
                aria-label={
                  highContrast
                    ? "Alto contraste ativado"
                    : "Alto contraste desativado"
                }
              >
                <ContrastIcon />
                {highContrast ? "Alto contraste ativado" : "Ativar alto contraste"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <Button
        type="button"
        size="icon"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={
          open
            ? "Fechar configurações de acessibilidade"
            : "Abrir configurações de acessibilidade"
        }
        title="Acessibilidade"
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "pointer-events-auto size-10 rounded-lg shadow-md",
          "bg-[#1351b4] text-white hover:bg-[#0c326f] hover:text-white",
          highContrast && "ring-2 ring-offset-2 ring-offset-background",
        )}
      >
        <Settings2Icon className="size-5" />
      </Button>
    </div>
  );
}
