import { AlertTriangle, Lightbulb, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import type {
  Scenario,
  ScenarioRisk,
  ScenarioViability,
} from "@/lib/finance/scenarios";

const RISK_VARIANT: Record<ScenarioRisk, "success" | "warning" | "destructive"> = {
  baixo: "success",
  moderado: "warning",
  alto: "destructive",
};

const RISK_LABEL: Record<ScenarioRisk, string> = {
  baixo: "Risco baixo",
  moderado: "Risco moderado",
  alto: "Risco alto",
};

const VIABILITY_VARIANT: Record<
  ScenarioViability,
  "success" | "warning" | "secondary"
> = {
  alta: "success",
  media: "warning",
  baixa: "secondary",
};

const VIABILITY_LABEL: Record<ScenarioViability, string> = {
  alta: "Viabilidade alta",
  media: "Viabilidade média",
  baixa: "Viabilidade baixa",
};

function money(value: number | null): string {
  return value === null ? "—" : formatCurrency(value);
}

export function ScenarioCard({ scenario }: { scenario: Scenario }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{scenario.title}</CardTitle>
          {scenario.months ? (
            <Badge variant="secondary">{scenario.months}x</Badge>
          ) : (
            <Badge variant="secondary">À vista</Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground">{scenario.summary}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Badge variant={RISK_VARIANT[scenario.risk]}>
            {RISK_LABEL[scenario.risk]}
          </Badge>
          <Badge variant={VIABILITY_VARIANT[scenario.viability]}>
            {VIABILITY_LABEL[scenario.viability]}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <div className="rounded-xl bg-primary/5 px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <TrendingDown className="h-4 w-4" />
            {scenario.highlight}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <Metric label="Nova parcela" value={money(scenario.estimatedMonthlyPayment)} />
          <Metric label="Economia/mês" value={money(scenario.monthlySavings)} highlight />
          <Metric label="Economia total" value={money(scenario.totalSavings)} highlight />
        </div>

        <div className="space-y-1">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Lightbulb className="h-3.5 w-3.5 text-primary" />
            Quando usar
          </p>
          <p className="text-xs text-muted-foreground">{scenario.whenToUse}</p>
        </div>

        <div className="mt-auto space-y-1">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            Pontos de atenção
          </p>
          <ul className="space-y-1">
            {scenario.attention.map((item) => (
              <li
                key={item}
                className="flex items-start gap-1.5 text-xs text-muted-foreground"
              >
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

function Metric({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-lg border border-border bg-background p-2">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p
        className={`mt-0.5 text-xs font-semibold ${
          highlight && value !== "—" ? "text-success" : "text-foreground"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
