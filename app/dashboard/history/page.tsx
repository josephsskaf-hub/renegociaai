import Link from "next/link";
import { History } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ReportCard, type ReportSummary } from "@/components/report/ReportCard";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("ai_analyses")
    .select(
      "id, debt_case_id, risk_level, recommended_strategy, created_at, debt_cases(case_name, creditor)"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  type Related = { case_name: string | null; creditor: string | null };

  const reports: ReportSummary[] = (data ?? []).map((row) => {
    const related = row.debt_cases as unknown as Related | Related[] | null;
    const rel = Array.isArray(related) ? related[0] ?? null : related;
    return {
      id: row.id,
      debt_case_id: row.debt_case_id,
      risk_level: row.risk_level,
      recommended_strategy: row.recommended_strategy,
      created_at: row.created_at,
      case_name: rel?.case_name ?? null,
      creditor: rel?.creditor ?? null,
    };
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Histórico de análises</h2>
        <p className="text-sm text-muted-foreground">
          Todos os diagnósticos gerados pelo CFO de IA.
        </p>
      </div>

      {reports.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <History className="h-6 w-6" />
            </span>
            <h3 className="text-lg font-semibold">Nenhuma análise ainda</h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              Converse com o CFO de IA para gerar seu primeiro diagnóstico.
            </p>
            <Button asChild className="mt-2">
              <Link href="/dashboard/chat">Abrir o Chat CFO</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
        </div>
      )}
    </div>
  );
}
