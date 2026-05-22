import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessagesSquare, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RiskBadge } from "@/components/common/RiskBadge";
import { DisclaimerBox } from "@/components/common/DisclaimerBox";
import { RiskPanel } from "@/components/debt/RiskPanel";
import { DebtSummaryGrid } from "@/components/debt/DebtSummaryGrid";
import { ScenarioCard } from "@/components/simulator/ScenarioCard";
import { createClient } from "@/lib/supabase/server";
import { assessRisk } from "@/lib/finance/risk";
import { buildScenarios } from "@/lib/finance/scenarios";
import { formatDateTime } from "@/lib/utils";
import type { DebtCase } from "@/types/debt";

export const dynamic = "force-dynamic";

export default async function DebtDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("debt_cases")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  const debt = data as DebtCase;
  const risk = assessRisk(debt);
  const scenarios = buildScenarios({
    currentBalance: debt.current_balance ?? 0,
    interestRate: debt.interest_rate,
    currentPayment: debt.monthly_payment,
    maxMonthlyPayment: debt.max_monthly_payment,
    isOverdue: debt.is_overdue,
    overdueDays: debt.overdue_days,
    debtType: debt.debt_type,
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        href="/dashboard/debts"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para dívidas
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-bold tracking-tight">
              {debt.case_name || "Caso sem nome"}
            </h2>
            <RiskBadge level={risk.level} />
            {debt.is_overdue && (
              <Badge variant="destructive">
                Em atraso {debt.overdue_days ? `${debt.overdue_days} dias` : ""}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {debt.creditor || "Credor não informado"} ·{" "}
            {debt.debt_type || "Tipo não informado"} · criado em{" "}
            {formatDateTime(debt.created_at)}
          </p>
        </div>
        <Button asChild>
          <Link href={`/dashboard/chat?debt=${debt.id}`}>
            <MessagesSquare className="h-4 w-4" />
            Analisar com o CFO de IA
          </Link>
        </Button>
      </div>

      <DebtSummaryGrid debt={debt} />

      <RiskPanel debt={debt} />

      {(debt.goal || debt.notes) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" />
              Objetivo e observações
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {debt.goal && (
              <p>
                <span className="font-medium">Objetivo:</span> {debt.goal}
              </p>
            )}
            {debt.notes && <p className="text-muted-foreground">{debt.notes}</p>}
          </CardContent>
        </Card>
      )}

      {scenarios.length > 0 && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold">Cenários de renegociação</h3>
            <p className="text-sm text-muted-foreground">
              Estimativas educacionais para preparar a conversa — não são
              propostas reais nem garantia de aprovação.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {scenarios.map((scenario) => (
              <ScenarioCard key={scenario.id} scenario={scenario} />
            ))}
          </div>
        </div>
      )}

      <DisclaimerBox />
    </div>
  );
}
