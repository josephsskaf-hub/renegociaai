import Link from "next/link";
import { Logo } from "@/components/common/Logo";
import { DISCLAIMER } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="container py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-3">
            <Logo />
            <p className="text-sm text-muted-foreground">
              IA CFO especializada em renegociação de dívidas, diagnóstico
              financeiro e estratégias prontas para negociar.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <div className="space-y-2">
              <p className="font-semibold">Produto</p>
              <Link href="/#como-funciona" className="block text-muted-foreground hover:text-foreground">Como funciona</Link>
              <Link href="/pricing" className="block text-muted-foreground hover:text-foreground">Preços</Link>
              <Link href="/signup" className="block text-muted-foreground hover:text-foreground">Criar conta</Link>
            </div>
            <div className="space-y-2">
              <p className="font-semibold">Conta</p>
              <Link href="/login" className="block text-muted-foreground hover:text-foreground">Entrar</Link>
              <Link href="/dashboard" className="block text-muted-foreground hover:text-foreground">Dashboard</Link>
            </div>
            <div className="space-y-2">
              <p className="font-semibold">Recursos</p>
              <Link href="/dashboard/chat" className="block text-muted-foreground hover:text-foreground">Chat CFO</Link>
              <Link href="/dashboard/simulator" className="block text-muted-foreground hover:text-foreground">Simulador</Link>
            </div>
          </div>
        </div>
        <div className="mt-10 space-y-4 border-t border-border/60 pt-6">
          <p className="text-xs leading-relaxed text-muted-foreground">{DISCLAIMER}</p>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} RenegociaAI CFO. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
