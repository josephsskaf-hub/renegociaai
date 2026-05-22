import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  MessagesSquare,
  Sparkles,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/StatCard";
import { DebtList } from "@/components/debt/DebtList";
import { DisclaimerBox } from "@/components/common/DisclaimerBox";
import { PaywallBanner } from "@/components/common/PaywallBanner";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, currentMonthKey } from "@/lib/utils";
import { FREE_DIAGNOSIS_LIMIT } from "@/lib/constants";
import type { DebtCase } from "@/types/debt";

export const dynamic = "force-dynamic";

const QUICK_ACTIONS = [
  {
    title: "Nova dívida",
    description: "Cadastre um caso para diagnóstico.",
    href: "/dashboard/debts/new",
    icon: Wallet,
  },
  {
    title: "Chat CFO",
    description: "Converse com a IA sobre seu caso.",
    href: "/dashboard/chat",
    icon: MessagesSquare,
  },
  {
    title: "Simulador",
    description: "Compare cenários de renegociação.",
    href: "/dashboard/simulator",
    icon: Calculator,
  },
];

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [debtsRes, profileRes, usageRes] = await Promise.all([
    supabase
      .from("debt_cases")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("full_name, plan")
      .eq("id", user!.id)
      .maybeSingle(),
    supabase
      .from("usage_limits")
      .select("diagnosis_count")
      .eq("user_id", user!.id)
      .eq("month", currentMonthKey())
      .maybeSingle(),
  ]);

  const debts = (debtsRes.data ?? []) as DebtCase[];
  const profile = profileRes.data;
  const used = usageRes.data?.diagnosis_count ?? 0;
  const plan = profile?.plan ?? "free";

  const totalBalance = debts.reduce(
    (sum, d) => sum + (d.current_balance ?? 0),
    0
  );
  const overdueCount = debts.filter((d) => d.is_overdue).length;
  const firstName = (profile?.full_name || user?.email || "").split(" ")[0];
  const limitReached = plan === "free" && used >= FREE_DIAGNOSIS_LIMIT;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Olá{firstName ? `, ${firstName}` : ""}
        </h2>
        <p className="text-sm text-muted-foreground">
          Veja o panorama das suas dívidas e dê o próximo passo na negociação.
        </p>
      </div>

      {limitReached && <PaywallBanner />}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Dívidas cadastradas"
          value={String(debts.length)}
          icon={Wallet}
        />
        <StatCard
          label="Saldo total"
          value={formatCurrency(totalBalance)}
          icon={Wallet}
          tone="destructive"
        />
        <StatCard
          label="Em atraso"
          value={String(overdueCount)}
          hint={overdueCount > 0 ? "Priorize estas dívidas" : "Tudo em dia"}
          icon={AlertTriangle}
          tone={overdueCount > 0 ? "warning" : "success"}
        />
        <StatCard
          label="Diagnósticos no mês"
          value={
            plan === "free" ? `${used}/${FREE_DIAGNOSIS_LIMIT}` : String(used)
          }
          hint={plan === "free" ? "Plano Free" : "Ilimitado"}
          icon={Sparkles}
          tone="default"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {QUICK_ACTIONS.map((action) => (
          <Link key={action.href} href={action.href}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent className="flex items-center gap-4 p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <action.icon className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <p className="font-medium">{action.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {action.description}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Dívidas recentes</CardTitle>
          {debts.length > 0 && (
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/debts">
                Ver todas
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <DebtList debts={debts.slice(0, 3)} />
        </CardContent>
      </Card>

      <DisclaimerBox />
    </div>
  );
}
