"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  COLLATERAL_TYPES,
  DEBT_GOALS,
  DEBT_TYPES,
  PERSON_TYPES,
  debtCaseSchema,
} from "@/types/debt";

type FormState = Record<string, string>;

const INITIAL: FormState = {
  case_name: "",
  person_type: "",
  creditor: "",
  debt_type: "",
  original_amount: "",
  current_balance: "",
  monthly_payment: "",
  interest_rate: "",
  overdue_days: "",
  collateral_type: "",
  monthly_revenue: "",
  monthly_expenses: "",
  max_monthly_payment: "",
  goal: "",
  notes: "",
};

export function DebtForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(INITIAL);
  const [isOverdue, setIsOverdue] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setSubmitError(null);

    const payload = {
      ...form,
      is_overdue: isOverdue,
      overdue_days: isOverdue ? form.overdue_days : "0",
    };

    const parsed = debtCaseSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(parsed.error.flatten().fieldErrors as Record<string, string[]>);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/debt-cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setSubmitError(json.error || "Não foi possível salvar o caso.");
        return;
      }
      router.push(`/dashboard/debts/${json.data.id}`);
      router.refresh();
    } catch {
      setSubmitError("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Identificação</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Nome do caso"
            error={errors.case_name}
            className="sm:col-span-2"
          >
            <Input
              value={form.case_name}
              onChange={(e) => update("case_name", e.target.value)}
              placeholder="Ex.: Cartão Banco X / Empréstimo da loja"
            />
          </Field>
          <Field label="Tipo de pessoa">
            <SelectField
              value={form.person_type}
              onChange={(v) => update("person_type", v)}
              options={[...PERSON_TYPES]}
              placeholder="Pessoa física ou jurídica"
            />
          </Field>
          <Field label="Credor">
            <Input
              value={form.creditor}
              onChange={(e) => update("creditor", e.target.value)}
              placeholder="Nome do banco, fornecedor ou credor"
            />
          </Field>
          <Field label="Tipo de dívida" className="sm:col-span-2">
            <SelectField
              value={form.debt_type}
              onChange={(v) => update("debt_type", v)}
              options={[...DEBT_TYPES]}
              placeholder="Selecione o tipo"
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Valores da dívida</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field label="Valor original (R$)" error={errors.original_amount}>
            <Input
              inputMode="decimal"
              value={form.original_amount}
              onChange={(e) => update("original_amount", e.target.value)}
              placeholder="0,00"
            />
          </Field>
          <Field label="Saldo atual (R$)" error={errors.current_balance}>
            <Input
              inputMode="decimal"
              value={form.current_balance}
              onChange={(e) => update("current_balance", e.target.value)}
              placeholder="0,00"
            />
          </Field>
          <Field label="Parcela mensal atual (R$)">
            <Input
              inputMode="decimal"
              value={form.monthly_payment}
              onChange={(e) => update("monthly_payment", e.target.value)}
              placeholder="0,00"
            />
          </Field>
          <Field label="Taxa de juros (% ao mês)">
            <Input
              inputMode="decimal"
              value={form.interest_rate}
              onChange={(e) => update("interest_rate", e.target.value)}
              placeholder="Ex.: 4,5"
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Situação</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-3">
            <Checkbox
              id="is_overdue"
              checked={isOverdue}
              onCheckedChange={setIsOverdue}
            />
            <Label htmlFor="is_overdue" className="cursor-pointer">
              Esta dívida está em atraso / vencida
            </Label>
          </div>
          {isOverdue && (
            <Field label="Dias em atraso" className="max-w-xs">
              <Input
                inputMode="numeric"
                value={form.overdue_days}
                onChange={(e) => update("overdue_days", e.target.value)}
                placeholder="Ex.: 60"
              />
            </Field>
          )}
          <Field label="Garantia" className="max-w-md">
            <SelectField
              value={form.collateral_type}
              onChange={(v) => update("collateral_type", v)}
              options={[...COLLATERAL_TYPES]}
              placeholder="Há alguma garantia?"
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sua capacidade financeira</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-3">
          <Field label="Receita mensal (R$)">
            <Input
              inputMode="decimal"
              value={form.monthly_revenue}
              onChange={(e) => update("monthly_revenue", e.target.value)}
              placeholder="0,00"
            />
          </Field>
          <Field label="Despesas mensais (R$)">
            <Input
              inputMode="decimal"
              value={form.monthly_expenses}
              onChange={(e) => update("monthly_expenses", e.target.value)}
              placeholder="0,00"
            />
          </Field>
          <Field label="Quanto pode pagar/mês (R$)">
            <Input
              inputMode="decimal"
              value={form.max_monthly_payment}
              onChange={(e) => update("max_monthly_payment", e.target.value)}
              placeholder="0,00"
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Objetivo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <Field label="O que você quer alcançar?">
            <SelectField
              value={form.goal}
              onChange={(v) => update("goal", v)}
              options={[...DEBT_GOALS]}
              placeholder="Selecione o objetivo principal"
            />
          </Field>
          <Field label="Observações">
            <Textarea
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Detalhes que ajudem o CFO de IA a entender seu caso."
              rows={4}
            />
          </Field>
        </CardContent>
      </Card>

      {submitError && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {submitError}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/dashboard/debts")}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Salvar caso
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  children,
  error,
  className,
}: {
  label: string;
  children: React.ReactNode;
  error?: string[];
  className?: string;
}) {
  return (
    <div className={className}>
      <Label className="mb-2 block">{label}</Label>
      {children}
      {error && error.length > 0 && (
        <p className="mt-1 text-xs text-destructive">{error[0]}</p>
      )}
    </div>
  );
}

function SelectField({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
}) {
  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
