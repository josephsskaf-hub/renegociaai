import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageSquareText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RiskBadge } from "@/components/common/RiskBadge";
import { DisclaimerBox } from "@/components/common/DisclaimerBox";
import { Markdown } from "@/components/chat/Markdown";
import { RiskPanel } from "@/components/debt/RiskPanel";
import { DebtSummaryGrid } from "@/components/debt/DebtSummaryGrid";
import { ScenarioCard } from "@/components/simulator/ScenarioCard";
import { ReportActions } from "@/components/report/ReportActions";
import { createClient } from "@/lib/supabase/server";
import { extractBankMessage } from "@/lib/ai/cfo";
import { buildScenarios } from "@/lib/finance/scenarios";
import { formatDateTime } from "@/lib/utils";
import type { RiskLevel } from "@/types/analysis";
import type { DebtCase } from "@/types/debt";

export const dynamic = "force-dynamic";

const VALID: RiskLevel[] = ["baixo", "moderado", "alto", "critico"];

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("ai_analyses")
    .select(
      "id, debt_case_id, ai_response, risk_level, recommended_strategy, created_at, debt_cases(*)"
    )
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  const related = data.debt_cases as unknown as DebtCase | DebtCase[] | null;
  const debt = (Array.isArray(related) ? related[0] ?? null : related) as
    | DebtCase
    | null;

  const level = (VALID.includes(data.risk_level as RiskLevel)
    ? data.risk_level
    : "moderado") as RiskLevel;

  const aiResponse = data.ai_response || "Sem conteúdo.";
  const bankMessage = extractBankMessage(aiResponse);
  const chatHref = debt?.id
    ? `/dashboard/chat?debt=${debt.id}`
    : "/dashboard/chat";

  const scenarios = debt
    ? buildScenarios({
        currentBalance: debt.current_balance ?? 0,
        interestRate: debt.interest_rate,
        currentPayment: debt.monthly_payment,
        maxMonthlyPayment: debt.max_monthly_payment,
        isOverdue: debt.is_overdue,
        overdueDays: debt.overdue_days,
        debtType: debt.debt_type,
      })
    : [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/dashboard/history"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar ao histórico
      </Link>

      {/* Cabeçalho */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-bold tracking-tight">
            Relatório do CFO de IA
          </h2>
          <RiskBadge level={level} />
        </div>
        <p className="text-sm text-muted-foreground">
          {debt?.case_name ? `Caso: ${debt.case_name}` : "Análise geral"}
          {debt?.creditor ? ` · Credor: ${debt.creditor}` : ""} ·{" "}
          {formatDateTime(data.created_at)}
        </p>
        <ReportActions message={bankMessage} chatHref={chatHref} />
      </div>

      {/* Estratégia recomendada */}
      {data.recommended_strategy && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-base">Estratégia recomendada</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{data.recommended_strategy}</p>
          </CardContent>
        </Card>
      )}

      {/* Dados da dívida + score (quando há caso vinculado) */}
      {debt && (
        <>
          <section className="space-y-3">
            <h3 className="text-lg font-semibold">Dados da dívida</h3>
            <DebtSummaryGrid debt={debt} />
          </section>
          <RiskPanel debt={debt} />
        </>
      )}

      {/* Mensagem pronta */}
      {bankMessage && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquareText className="h-4 w-4 text-primary" />
              Mensagem pronta para o banco/credor
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-dashed border-border bg-muted/40 p-4">
              <p className="whitespace-pre-wrap text-sm leading-relaxed">
                {bankMessage}
              </p>
            </div>
            <div className="mt-3">
              <ReportActions message={bankMessage} chatHref={chatHref} />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cenários simulados */}
      {scenarios.length > 0 && (
        <section className="space-y-3">
          <div>
            <h3 className="text-lg font-semibold">Cenários simulados</h3>
            <p className="text-sm text-muted-foreground">
              Estimativas educacionais para preparar a conversa.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {scenarios.map((scenario) => (
              <ScenarioCard key={scenario.id} scenario={scenario} />
            ))}
          </div>
        </section>
      )}

      {/* Análise completa */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Diagnóstico completo</CardTitle>
        </CardHeader>
        <CardContent>
          <Markdown content={aiResponse} />
        </CardContent>
      </Card>

      <DisclaimerBox />
    </div>
  );
}
