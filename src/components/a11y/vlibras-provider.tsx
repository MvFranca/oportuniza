"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const VLIBRAS_SCRIPT = "https://vlibras.gov.br/app/vlibras-plugin.js";
const VLIBRAS_ROOT = "https://vlibras.gov.br/app";

type VLibrasWidgetApi = {
  path?: string;
  avatar?: string;
  position?: string;
  personalization?: string;
  initBtn?: HTMLButtonElement;
  open?: () => void;
  access?: HTMLElement;
};

type VLibrasCtor = new (
  configOrRootPath?: string | Record<string, unknown>,
  personalization?: string,
  avatar?: string,
  position?: string,
) => void;

declare global {
  interface Window {
    VLibras?: { Widget: VLibrasCtor };
    VLibrasWidget?: VLibrasWidgetApi;
  }
}

interface VLibrasContextValue {
  ready: boolean;
  openTranslator: () => boolean;
  statusMessage: string | null;
}

const VLibrasContext = createContext<VLibrasContextValue | null>(null);

function preloadWidgetConfig() {
  window.VLibrasWidget = {
    ...window.VLibrasWidget,
    path: VLIBRAS_ROOT,
    avatar: "icaro",
    position: "R",
  };
}

function loadVLibrasScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }

  if (window.VLibras?.Widget && window.VLibrasWidget?.open) {
    return Promise.resolve();
  }

  preloadWidgetConfig();

  const existing = document.querySelector<HTMLScriptElement>(
    `script[src="${VLIBRAS_SCRIPT}"]`,
  );
  if (existing) {
    return new Promise((resolve, reject) => {
      if (window.VLibras?.Widget) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Falha ao carregar o VLibras.")),
        { once: true },
      );
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = VLIBRAS_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Falha ao carregar o VLibras."));
    document.body.appendChild(script);
  });
}

export function VLibrasProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    loadVLibrasScript()
      .then(() => {
        if (cancelled) return;

        const waitForButton = () => {
          if (cancelled) return;
          if (window.VLibrasWidget?.open || window.VLibrasWidget?.initBtn) {
            setReady(true);
            setStatusMessage(null);
            return;
          }
          window.setTimeout(waitForButton, 50);
        };
        waitForButton();
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setReady(false);
        setStatusMessage(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar o VLibras.",
        );
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const openTranslator = useCallback(() => {
    const api = window.VLibrasWidget;
    if (api?.open) {
      api.open();
      setStatusMessage(
        "VLibras aberto. Selecione o texto da página para traduzir em Libras.",
      );
      return true;
    }
    if (api?.initBtn) {
      api.initBtn.click();
      setStatusMessage(
        "VLibras aberto. Selecione o texto da página para traduzir em Libras.",
      );
      return true;
    }
    setStatusMessage("Aguarde o carregamento do VLibras.");
    return false;
  }, []);

  const value = useMemo(
    () => ({
      ready,
      openTranslator,
      statusMessage,
    }),
    [openTranslator, ready, statusMessage],
  );

  return (
    <VLibrasContext.Provider value={value}>
      {children}
      {statusMessage ? (
        <p className="sr-only" role="status" aria-live="polite">
          {statusMessage}
        </p>
      ) : null}
    </VLibrasContext.Provider>
  );
}

export function useVLibras() {
  const context = useContext(VLibrasContext);
  if (!context) {
    throw new Error("useVLibras deve ser usado dentro de VLibrasProvider.");
  }
  return context;
}
