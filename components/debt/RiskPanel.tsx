import { CheckCircle2, MinusCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { assessRisk } from "@/lib/finance/risk";
import type { DebtCase } from "@/types/debt";

export function RiskPanel({ debt }: { debt: DebtCase }) {
  const risk = assessRisk(debt);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">Score de risco</CardTitle>
          <span className="text-sm font-medium text-muted-foreground">
            {risk.score}/100
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${risk.score}%` }}
          />
        </div>
        <p className="text-sm text-muted-foreground">{risk.headline}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {risk.factors.map((factor, idx) => (
          <div
            key={idx}
            className="flex items-start gap-3 rounded-xl border border-border p-3"
          >
            {factor.impact === "positivo" ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            ) : (
              <MinusCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
            )}
            <div>
              <p className="text-sm font-medium">{factor.label}</p>
              <p className="text-sm text-muted-foreground">{factor.detail}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
