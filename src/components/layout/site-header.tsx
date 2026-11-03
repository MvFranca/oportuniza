"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, UsersIcon } from "lucide-react";

import { useSession } from "@/components/providers/session-provider";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

function navForRole(role: "candidato" | "empresa" | null) {
  if (role === "candidato") {
    return [
      { href: "/", label: "Início" },
      { href: "/vagas", label: "Vagas" },
      { href: "/candidaturas", label: "Minhas candidaturas" },
    ];
  }

  if (role === "empresa") {
    return [
      { href: "/", label: "Início" },
      { href: "/vagas", label: "Vagas" },
      { href: "/empresa", label: "Área da empresa" },
    ];
  }

  return [
    { href: "/", label: "Início" },
    { href: "/entrar", label: "Entrar" },
    { href: "/cadastro/candidato", label: "Criar conta" },
    { href: "/cadastro/empresa", label: "Cadastrar empresa" },
  ];
}

function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { user, logout } = useSession();
  const navItems = navForRole(user?.role ?? null);
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const titleId = useId();
  const descId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!confirmLogoutOpen) {
      return;
    }
    cancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setConfirmLogoutOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmLogoutOpen]);

  async function confirmLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      setConfirmLogoutOpen(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-label="OPORTUNIZA, ir para o início"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <UsersIcon aria-hidden="true" className="size-5" />
          </span>
          <span className="text-lg font-bold tracking-tight">OPORTUNIZA</span>
        </Link>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const active = isActivePath(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-2 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                  active && "bg-muted text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          {user ? (
            <div className="ml-1 flex items-center gap-2 border-l border-border pl-3">
              <Avatar
                name={user.name}
                seed={user.id}
                size="sm"
                decorative
              />
              <span className="max-w-[9rem] truncate text-sm font-medium text-foreground">
                {user.name}
              </span>
              <button
                type="button"
                className="rounded-full px-3 py-2 text-sm font-medium hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                onClick={() => setConfirmLogoutOpen(true)}
              >
                Sair
              </button>
            </div>
          ) : null}
        </nav>

        <Sheet>
          <SheetTrigger
            className={cn(
              buttonVariants({ variant: "outline", size: "icon" }),
              "lg:hidden",
            )}
            aria-label="Abrir menu"
          >
            <MenuIcon />
          </SheetTrigger>
          <SheetContent side="right" className="p-4">
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            <nav aria-label="Menu móvel" className="mt-4 grid gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "h-11 justify-start",
                    isActivePath(pathname, item.href) && "bg-muted",
                  )}
                >
                  {item.label}
                </Link>
              ))}
              {user ? (
                <>
                  <div className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2">
                    <Avatar
                      name={user.name}
                      seed={user.id}
                      size="sm"
                      decorative
                    />
                    <span className="truncate text-sm font-medium">
                      {user.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={cn(
                      buttonVariants({ variant: "ghost" }),
                      "h-11 justify-start",
                    )}
                    onClick={() => setConfirmLogoutOpen(true)}
                  >
                    Sair
                  </button>
                </>
              ) : null}
            </nav>
          </SheetContent>
        </Sheet>
      </div>

      {confirmLogoutOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !loggingOut) {
              setConfirmLogoutOpen(false);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-lg"
          >
            <h2 id={titleId} className="text-xl font-bold tracking-tight">
              Sair da conta?
            </h2>
            <p id={descId} className="mt-2 text-muted-foreground">
              Você precisará entrar de novo para ver vagas, candidaturas ou a
              área da empresa.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button
                ref={cancelRef}
                type="button"
                variant="outline"
                className="h-11"
                disabled={loggingOut}
                onClick={() => setConfirmLogoutOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                className="h-11"
                disabled={loggingOut}
                onClick={() => {
                  void confirmLogout();
                }}
              >
                {loggingOut ? "Saindo…" : "Sair"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
