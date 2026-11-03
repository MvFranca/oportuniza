import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Detalhe da vaga",
  description:
    "Veja adaptações de acessibilidade, compatibilidade com o seu perfil e candidate-se no OPORTUNIZA.",
};

export default function JobDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
