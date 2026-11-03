import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Minhas candidaturas",
  description:
    "Acompanhe o status das candidaturas enviadas no OPORTUNIZA.",
};

export default function ApplicationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
