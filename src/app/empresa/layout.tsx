import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Área da empresa",
  description:
    "Publique vagas inclusivas e gerencie candidaturas no OPORTUNIZA.",
};

export default function CompanyAreaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
