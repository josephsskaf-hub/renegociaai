import Link from "next/link";
import { Sparkles, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FREE_DIAGNOSIS_LIMIT } from "@/lib/constants";

/**
 * Banner de paywall reutilizável. Hoje aponta para /pricing.
 * Estrutura pronta para futura integração de checkout (Stripe/Mercado Pago):
 * basta trocar o href/onClick do botão principal por iniciar o checkout.
 */
export function PaywallBanner({
  title = "Você atingiu o limite do plano Free",
  description = `O plano Free inclui ${FREE_DIAGNOSIS_LIMIT} diagnóstico por mês. Faça upgrade para análises ilimitadas com o CFO de IA.`,
  className,
  compact = false,
}: {
  title?: string;
  description?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-primary/30 bg-primary/5",
        compact ? "p-4 text-center" : "p-6",
        className
      )}
    >
      <div
        className={cn(
          "flex gap-3",
          compact ? "flex-col items-center" : "items-start"
        )}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Lock className="h-5 w-5" />
        </span>
        <div className={cn("flex-1", compact && "text-center")}>
          <p className="font-semibold">{title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          <div
            className={cn(
              "mt-4 flex gap-2",
              compact ? "justify-center" : "flex-wrap"
            )}
          >
            <Button asChild size="sm">
              <Link href="/pricing">
                <Sparkles className="h-4 w-4" />
                Ver planos
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/pricing">Fazer upgrade</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
