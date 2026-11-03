import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Criar conta de candidato",
  description:
    "Cadastre-se no OPORTUNIZA informando suas necessidades de acessibilidade para o matching de vagas.",
};

export default function CandidateRegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
