import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Acesso negado",
  description: "Esta área do OPORTUNIZA exige outro tipo de conta.",
};

export default function AccessDeniedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
