import type { Metadata } from "next";
import "@/common/styles/globals.css";

export const metadata: Metadata = {
  title: "Painel de indicadores",
  description: "Consulta de CDI e IPCA para a equipe comercial",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
