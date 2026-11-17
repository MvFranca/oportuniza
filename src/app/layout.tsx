import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";

import { AccessibilityFab } from "@/components/a11y/accessibility-fab";
import { SkipLink } from "@/components/a11y/skip-link";
import { VLibrasProvider } from "@/components/a11y/vlibras-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AccessibilityProvider } from "@/components/providers/accessibility-provider";
import { AppDataProvider } from "@/components/providers/app-data-provider";
import { SessionProvider } from "@/components/providers/session-provider";

import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "OPORTUNIZA — Vagas inclusivas para pessoas com deficiência",
    template: "%s | OPORTUNIZA",
  },
  description:
    "Plataforma de vagas que informa, desde o anúncio, quais adaptações a empresa oferece. Busca por acessibilidade, candidatura acessível e explicações em Libras.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${plusJakarta.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <AccessibilityProvider>
          <AppDataProvider>
            <SessionProvider>
              <VLibrasProvider>
                <SkipLink />
                <SiteHeader />
                <div className="flex flex-1 flex-col">{children}</div>
                <SiteFooter />
                <AccessibilityFab />
              </VLibrasProvider>
            </SessionProvider>
          </AppDataProvider>
        </AccessibilityProvider>
      </body>
    </html>
  );
}
