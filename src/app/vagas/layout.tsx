import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Buscar vagas",
  description:
    "Filtre vagas inclusivas por critérios de acessibilidade e veja a compatibilidade com o seu perfil.",
};

export default function JobsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
