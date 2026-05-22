import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/utils";
import type { DebtCase } from "@/types/debt";

export function DebtSummaryGrid({ debt }: { debt: DebtCase }) {
  const items: Array<{ label: string; value: string }> = [
    { label: "Saldo atual", value: formatCurrency(debt.current_balance) },
    { label: "Valor original", value: formatCurrency(debt.original_amount) },
    { label: "Parcela mensal", value: formatCurrency(debt.monthly_payment) },
    { label: "Taxa de juros", value: `${formatPercent(debt.interest_rate)} a.m.` },
    { label: "Receita mensal", value: formatCurrency(debt.monthly_revenue) },
    { label: "Despesas mensais", value: formatCurrency(debt.monthly_expenses) },
    { label: "Pode pagar/mês", value: formatCurrency(debt.max_monthly_payment) },
    { label: "Garantia", value: debt.collateral_type || "—" },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <p className="mt-1 text-lg font-semibold">{item.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
