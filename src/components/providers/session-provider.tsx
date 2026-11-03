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
import { useRouter } from "next/navigation";

import { currentUser, logout as requestLogout } from "@/lib/auth-client";
import { useAppData } from "@/components/providers/app-data-provider";
import type { AccessibilityCriterionId } from "@/types/domain";
import type { SessionUser } from "@/lib/session";

interface SessionState {
  ready: boolean;
  user: SessionUser | null;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { saveCandidate, saveCompany } = useAppData();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  const applySession = useCallback(
    (next: SessionUser | null) => {
      setUser(next);
      if (
        next?.role === "candidato" &&
        next.phone &&
        next.city &&
        next.about &&
        next.needs
      ) {
        saveCandidate({
          id: next.id,
          name: next.name,
          email: next.email,
          phone: next.phone,
          city: next.city,
          about: next.about,
          needs: next.needs as AccessibilityCriterionId[],
        });
      }
      if (
        next?.role === "empresa" &&
        next.city &&
        next.state &&
        next.about &&
        next.accessibilityOffered
      ) {
        saveCompany({
          id: next.id,
          name: next.name,
          email: next.email,
          city: next.city,
          state: next.state,
          about: next.about,
          accessibilityOffered:
            next.accessibilityOffered as AccessibilityCriterionId[],
        });
      }
      setReady(true);
    },
    [saveCandidate, saveCompany],
  );

  const refresh = useCallback(async () => {
    applySession(await currentUser());
  }, [applySession]);

  useEffect(() => {
    let active = true;
    currentUser().then((next) => {
      if (active) {
        applySession(next);
      }
    });
    return () => {
      active = false;
    };
  }, [applySession]);

  const logout = useCallback(async () => {
    await requestLogout();
    setUser(null);
    router.push("/");
  }, [router]);

  const value = useMemo<SessionState>(
    () => ({
      ready,
      user,
      refresh,
      logout,
    }),
    [logout, ready, refresh, user],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession deve ser usado dentro de SessionProvider.");
  }
  return context;
}
