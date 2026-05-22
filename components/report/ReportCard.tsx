import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { RiskBadge } from "@/components/common/RiskBadge";
import { formatDateTime } from "@/lib/utils";
import type { RiskLevel } from "@/types/analysis";

export interface ReportSummary {
  id: string;
  debt_case_id: string | null;
  risk_level: string | null;
  recommended_strategy: string | null;
  created_at: string;
  case_name?: string | null;
  creditor?: string | null;
}

const VALID: RiskLevel[] = ["baixo", "moderado", "alto", "critico"];

export function ReportCard({ report }: { report: ReportSummary }) {
  const level = (VALID.includes(report.risk_level as RiskLevel)
    ? report.risk_level
    : "moderado") as RiskLevel;

  return (
    <Link href={`/dashboard/reports/${report.id}`}>
      <Card className="transition-shadow hover:shadow-md">
        <CardContent className="flex items-center gap-4 p-5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FileText className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate font-medium">
                {report.case_name || "Análise geral"}
              </p>
              <RiskBadge level={level} />
            </div>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">
              {report.creditor ? `Credor: ${report.creditor}` : null}
              {report.creditor && report.recommended_strategy ? " · " : null}
              {report.recommended_strategy ||
                (report.creditor ? null : "Diagnóstico do CFO de IA")}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatDateTime(report.created_at)}
            </p>
          </div>
          <span className="hidden shrink-0 items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground sm:flex">
            Abrir relatório
            <ArrowRight className="h-4 w-4" />
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground sm:hidden" />
        </CardContent>
      </Card>
    </Link>
  );
}
