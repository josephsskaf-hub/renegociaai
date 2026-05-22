import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "RenegociaAI CFO — IA para renegociar dívidas e organizar finanças",
  description:
    "Plataforma com IA CFO especializada em renegociação de dívidas, diagnóstico financeiro, fluxo de caixa e estratégias prontas para negociar com bancos e credores.",
  keywords: [
    "renegociação de dívidas",
    "CFO de IA",
    "diagnóstico financeiro",
    "fluxo de caixa",
    "negociar com banco",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>{children}</body>
    </html>
  );
}
