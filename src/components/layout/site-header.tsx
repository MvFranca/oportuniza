"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, UsersIcon } from "lucide-react";

import { useSession } from "@/components/providers/session-provider";
import { buttonVariants } from "@/components/ui/button";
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
            <button
              type="button"
              className="rounded-full px-3 py-2 text-sm font-medium hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
              onClick={() => {
                void logout();
              }}
            >
              Sair
            </button>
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
                <button
                  type="button"
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "h-11 justify-start",
                  )}
                  onClick={() => {
                    void logout();
                  }}
                >
                  Sair
                </button>
              ) : null}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
