import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DebtList } from "@/components/debt/DebtList";
import { createClient } from "@/lib/supabase/server";
import type { DebtCase } from "@/types/debt";

export const dynamic = "force-dynamic";

export default async function DebtsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("debt_cases")
    .select("*")
    .order("created_at", { ascending: false });

  const debts = (data ?? []) as DebtCase[];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Suas dívidas</h2>
          <p className="text-sm text-muted-foreground">
            {debts.length > 0
              ? `${debts.length} caso(s) cadastrado(s)`
              : "Cadastre um caso para começar"}
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/debts/new">
            <Plus className="h-4 w-4" />
            Nova dívida
          </Link>
        </Button>
      </div>

      <DebtList debts={debts} />
    </div>
  );
}
