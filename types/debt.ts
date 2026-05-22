import { z } from "zod";
import type { Tables } from "./database";

export type DebtCase = Tables<"debt_cases">;

export const DEBT_TYPES = [
  "Empréstimo pessoal",
  "Cartão de crédito",
  "Cheque especial",
  "Financiamento de veículo",
  "Financiamento imobiliário",
  "Crédito empresarial",
  "Capital de giro",
  "Antecipação de recebíveis",
  "Tributos / impostos",
  "Fornecedor",
  "Outros",
] as const;

export const PERSON_TYPES = ["Pessoa física", "Pessoa jurídica"] as const;

export const COLLATERAL_TYPES = [
  "Sem garantia",
  "Veículo",
  "Imóvel",
  "Recebíveis",
  "Aval / fiador",
  "Outros",
] as const;

export const DEBT_GOALS = [
  "Reduzir o valor da parcela",
  "Quitar com desconto à vista",
  "Parcelar a dívida vencida",
  "Limpar o nome / sair de cadastros",
  "Reorganizar o fluxo de caixa",
  "Trocar por uma dívida mais barata",
  "Negociar prazo de carência",
] as const;

const optionalNumber = z
  .union([z.number(), z.string()])
  .optional()
  .nullable()
  .transform((value) => {
    if (value === null || value === undefined || value === "") return null;
    const parsed =
      typeof value === "number"
        ? value
        : Number(String(value).replace(/\./g, "").replace(",", "."));
    return Number.isNaN(parsed) ? null : parsed;
  });

export const debtCaseSchema = z.object({
  case_name: z
    .string()
    .min(2, "Dê um nome para identificar este caso")
    .max(120),
  creditor: z.string().max(120).optional().nullable(),
  debt_type: z.string().max(80).optional().nullable(),
  person_type: z.string().max(40).optional().nullable(),
  original_amount: optionalNumber,
  current_balance: optionalNumber,
  monthly_payment: optionalNumber,
  interest_rate: optionalNumber,
  is_overdue: z.boolean().default(false),
  overdue_days: z
    .union([z.number(), z.string()])
    .optional()
    .nullable()
    .transform((value) => {
      if (value === null || value === undefined || value === "") return 0;
      const parsed = typeof value === "number" ? value : Number(value);
      return Number.isNaN(parsed) ? 0 : Math.max(0, Math.trunc(parsed));
    }),
  collateral_type: z.string().max(60).optional().nullable(),
  monthly_revenue: optionalNumber,
  monthly_expenses: optionalNumber,
  max_monthly_payment: optionalNumber,
  goal: z.string().max(120).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
});

export type DebtCaseInput = z.input<typeof debtCaseSchema>;
export type DebtCaseValues = z.output<typeof debtCaseSchema>;
