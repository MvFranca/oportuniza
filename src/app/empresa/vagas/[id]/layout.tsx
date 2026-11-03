import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Editar vaga",
  description: "Atualize os dados e critérios de acessibilidade da vaga.",
};

export default function EditJobLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
