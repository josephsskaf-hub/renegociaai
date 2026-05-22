import { Badge } from "@/components/ui/badge";
import { RISK_LABELS } from "@/lib/finance/risk";
import type { RiskLevel } from "@/types/analysis";

const VARIANT: Record<RiskLevel, "success" | "warning" | "destructive"> = {
  baixo: "success",
  moderado: "warning",
  alto: "destructive",
  critico: "destructive",
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <Badge variant={VARIANT[level]}>Risco {RISK_LABELS[level].toLowerCase()}</Badge>
  );
}
