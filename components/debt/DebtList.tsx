import Link from "next/link";
import { ArrowRight, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RiskBadge } from "@/components/common/RiskBadge";
import { formatCurrency } from "@/lib/utils";
import { assessRisk } from "@/lib/finance/risk";
import type { DebtCase } from "@/types/debt";

export function DebtList({ debts }: { debts: DebtCase[] }) {
  if (debts.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Wallet className="h-6 w-6" />
          </span>
          <h3 className="text-lg font-semibold">Nenhuma dívida cadastrada</h3>
          <p className="max-w-sm text-sm text-muted-foreground">
            Cadastre seu primeiro caso para receber diagnóstico, cenários e
            estratégias de renegociação.
          </p>
          <Link
            href="/dashboard/debts/new"
            className="mt-2 inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Cadastrar dívida
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {debts.map((debt) => {
        const risk = assessRisk(debt);
        return (
          <Link key={debt.id} href={`/dashboard/debts/${debt.id}`}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent className="space-y-4 p-6">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold">
                      {debt.case_name || "Caso sem nome"}
                    </h3>
                    <p className="truncate text-sm text-muted-foreground">
                      {debt.creditor || "Credor não informado"}
                    </p>
                  </div>
                  <RiskBadge level={risk.level} />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Saldo atual</span>
                    <span className="font-semibold">
                      {formatCurrency(debt.current_balance)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Parcela</span>
                    <span>{formatCurrency(debt.monthly_payment)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {debt.debt_type && (
                    <Badge variant="secondary">{debt.debt_type}</Badge>
                  )}
                  {debt.is_overdue && (
                    <Badge variant="destructive">
                      Em atraso {debt.overdue_days ? `${debt.overdue_days}d` : ""}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
