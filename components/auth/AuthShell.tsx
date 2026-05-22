import Link from "next/link";
import { Logo } from "@/components/common/Logo";
import { DISCLAIMER } from "@/lib/constants";
import { CheckCircle2 } from "lucide-react";

const HIGHLIGHTS = [
  "Diagnóstico financeiro com IA em minutos",
  "Cenários de renegociação simulados",
  "Mensagens prontas para falar com o credor",
];

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between gradient-hero p-12 lg:flex">
        <Logo />
        <div className="space-y-6">
          <h2 className="max-w-md text-balance text-3xl font-bold tracking-tight">
            O CFO de IA que te prepara para renegociar com confiança.
          </h2>
          <ul className="space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm">
                <CheckCircle2 className="h-5 w-5 text-success" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
          {DISCLAIMER}
        </p>
      </div>

      <div className="flex flex-col items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm space-y-8">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
          {children}
          <div className="text-center text-sm text-muted-foreground">{footer}</div>
          <p className="text-center text-xs text-muted-foreground">
            Ao continuar, você concorda com nossos termos.{" "}
            <Link href="/" className="underline">
              Voltar ao site
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
