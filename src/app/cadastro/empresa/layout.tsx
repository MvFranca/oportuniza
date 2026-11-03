import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cadastrar empresa",
  description:
    "Cadastre sua empresa no OPORTUNIZA e declare as adaptações de acessibilidade oferecidas.",
};

export default function CompanyRegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
