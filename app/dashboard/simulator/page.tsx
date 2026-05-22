"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ScenarioCard } from "@/components/simulator/ScenarioCard";
import { DisclaimerBox } from "@/components/common/DisclaimerBox";
import { buildScenarios } from "@/lib/finance/scenarios";

function toNumber(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value.replace(/\./g, "").replace(",", "."));
  return Number.isNaN(parsed) ? null : parsed;
}

export default function SimulatorPage() {
  const [balance, setBalance] = useState("");
  const [rate, setRate] = useState("");
  const [payment, setPayment] = useState("");
  const [maxPayment, setMaxPayment] = useState("");
  const [isOverdue, setIsOverdue] = useState(false);
  const [overdueDays, setOverdueDays] = useState("");

  const scenarios = useMemo(() => {
    const currentBalance = toNumber(balance) ?? 0;
    if (currentBalance <= 0) return [];
    return buildScenarios({
      currentBalance,
      interestRate: toNumber(rate),
      currentPayment: toNumber(payment),
      maxMonthlyPayment: toNumber(maxPayment),
      isOverdue,
      overdueDays: toNumber(overdueDays) ?? 0,
    });
  }, [balance, rate, payment, maxPayment, isOverdue, overdueDays]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Simulador de cenários</h2>
        <p className="text-sm text-muted-foreground">
          Estime opções de renegociação. Os valores são educacionais — não são
          propostas reais nem garantia de aprovação.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Calculator className="h-4 w-4 text-primary" />
              Dados da dívida
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="mb-2 block">Saldo atual (R$)</Label>
              <Input
                inputMode="decimal"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                placeholder="Ex.: 25000"
              />
            </div>
            <div>
              <Label className="mb-2 block">Taxa de juros (% ao mês)</Label>
              <Input
                inputMode="decimal"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                placeholder="Ex.: 4,5"
              />
            </div>
            <div>
              <Label className="mb-2 block">Parcela atual (R$)</Label>
              <Input
                inputMode="decimal"
                value={payment}
                onChange={(e) => setPayment(e.target.value)}
                placeholder="Ex.: 1200"
              />
            </div>
            <div>
              <Label className="mb-2 block">Quanto pode pagar/mês (R$)</Label>
              <Input
                inputMode="decimal"
                value={maxPayment}
                onChange={(e) => setMaxPayment(e.target.value)}
                placeholder="Ex.: 800"
              />
            </div>
            <div className="flex items-center gap-3">
              <Checkbox
                id="sim_overdue"
                checked={isOverdue}
                onCheckedChange={setIsOverdue}
              />
              <Label htmlFor="sim_overdue" className="cursor-pointer">
                Dívida em atraso
              </Label>
            </div>
            {isOverdue && (
              <div>
                <Label className="mb-2 block">Dias em atraso</Label>
                <Input
                  inputMode="numeric"
                  value={overdueDays}
                  onChange={(e) => setOverdueDays(e.target.value)}
                  placeholder="Ex.: 90"
                />
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {scenarios.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Calculator className="h-6 w-6" />
                </span>
                <p className="font-medium">Informe o saldo para simular</p>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Preencha o saldo atual da dívida para ver cenários de quitação,
                  parcelamento e troca por crédito mais barato.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {scenarios.map((scenario) => (
                <ScenarioCard key={scenario.id} scenario={scenario} />
              ))}
            </div>
          )}
          <DisclaimerBox />
        </div>
      </div>
    </div>
  );
}
