import type { DebtCase } from "@/types/debt";
import type { RiskLevel } from "@/types/analysis";

export interface RiskFactor {
  label: string;
  impact: "positivo" | "neutro" | "negativo";
  detail: string;
}

export interface RiskAssessment {
  level: RiskLevel;
  score: number; // 0 (saudável) a 100 (crítico)
  headline: string;
  factors: RiskFactor[];
  paymentToIncomeRatio: number | null;
  cashFlow: number | null;
}

type RiskInput = Partial<
  Pick<
    DebtCase,
    | "current_balance"
    | "monthly_payment"
    | "interest_rate"
    | "is_overdue"
    | "overdue_days"
    | "monthly_revenue"
    | "monthly_expenses"
    | "max_monthly_payment"
    | "collateral_type"
  >
>;

function levelFromScore(score: number): RiskLevel {
  if (score >= 75) return "critico";
  if (score >= 50) return "alto";
  if (score >= 25) return "moderado";
  return "baixo";
}

const HEADLINES: Record<RiskLevel, string> = {
  baixo: "Situação sob controle, com espaço para negociar boas condições.",
  moderado: "Atenção: há sinais de pressão no orçamento que pedem ação.",
  alto: "Risco elevado. A renegociação deve ser prioridade imediata.",
  critico: "Risco crítico. O fluxo de caixa não sustenta a dívida atual.",
};

export function assessRisk(input: RiskInput): RiskAssessment {
  const factors: RiskFactor[] = [];
  let score = 0;

  const revenue = input.monthly_revenue ?? null;
  const expenses = input.monthly_expenses ?? null;
  const payment = input.monthly_payment ?? null;
  const cashFlow =
    revenue !== null && expenses !== null ? revenue - expenses : null;

  const paymentToIncomeRatio =
    revenue && revenue > 0 && payment ? payment / revenue : null;

  if (paymentToIncomeRatio !== null) {
    const pct = paymentToIncomeRatio * 100;
    if (pct > 50) {
      score += 35;
      factors.push({
        label: "Parcela vs. renda",
        impact: "negativo",
        detail: `A parcela compromete ${pct.toFixed(0)}% da renda — acima do limite saudável (~30%).`,
      });
    } else if (pct > 30) {
      score += 18;
      factors.push({
        label: "Parcela vs. renda",
        impact: "negativo",
        detail: `A parcela compromete ${pct.toFixed(0)}% da renda, pressionando o orçamento.`,
      });
    } else {
      factors.push({
        label: "Parcela vs. renda",
        impact: "positivo",
        detail: `A parcela compromete ${pct.toFixed(0)}% da renda, dentro de uma faixa administrável.`,
      });
    }
  }

  if (cashFlow !== null) {
    if (cashFlow < 0) {
      score += 25;
      factors.push({
        label: "Fluxo de caixa",
        impact: "negativo",
        detail: "As despesas superam a renda: o caixa está negativo todos os meses.",
      });
    } else if (payment && cashFlow < payment) {
      score += 15;
      factors.push({
        label: "Fluxo de caixa",
        impact: "negativo",
        detail: "A sobra mensal é menor que a parcela atual da dívida.",
      });
    } else {
      factors.push({
        label: "Fluxo de caixa",
        impact: "positivo",
        detail: "Há sobra de caixa mensal para sustentar uma renegociação.",
      });
    }
  }

  if (input.is_overdue) {
    const days = input.overdue_days ?? 0;
    if (days > 90) {
      score += 25;
      factors.push({
        label: "Atraso",
        impact: "negativo",
        detail: `Dívida vencida há ${days} dias — provável negativação e cobrança intensificada.`,
      });
    } else if (days > 0) {
      score += 12;
      factors.push({
        label: "Atraso",
        impact: "negativo",
        detail: `Dívida em atraso há ${days} dias. Agir agora evita a negativação.`,
      });
    } else {
      score += 8;
      factors.push({
        label: "Atraso",
        impact: "negativo",
        detail: "Dívida marcada como vencida. Confirme o prazo exato com o credor.",
      });
    }
  } else {
    factors.push({
      label: "Atraso",
      impact: "positivo",
      detail: "Dívida em dia — você negocia de uma posição mais forte.",
    });
  }

  const rate = input.interest_rate ?? null;
  if (rate !== null) {
    if (rate > 8) {
      score += 15;
      factors.push({
        label: "Taxa de juros",
        impact: "negativo",
        detail: `Juros de ${rate.toFixed(2)}% ao mês são altos: a dívida cresce rápido.`,
      });
    } else if (rate > 3) {
      score += 7;
      factors.push({
        label: "Taxa de juros",
        impact: "neutro",
        detail: `Juros de ${rate.toFixed(2)}% ao mês — há espaço para buscar taxas menores.`,
      });
    } else {
      factors.push({
        label: "Taxa de juros",
        impact: "positivo",
        detail: `Juros de ${rate.toFixed(2)}% ao mês estão em patamar competitivo.`,
      });
    }
  }

  if (input.collateral_type && input.collateral_type !== "Sem garantia") {
    score = Math.max(0, score - 5);
    factors.push({
      label: "Garantia",
      impact: "positivo",
      detail: `Há garantia (${input.collateral_type}), o que pode destravar taxas melhores.`,
    });
  }

  score = Math.min(100, Math.max(0, Math.round(score)));
  const level = levelFromScore(score);

  return {
    level,
    score,
    headline: HEADLINES[level],
    factors,
    paymentToIncomeRatio,
    cashFlow,
  };
}

export const RISK_LABELS: Record<RiskLevel, string> = {
  baixo: "Baixo",
  moderado: "Moderado",
  alto: "Alto",
  critico: "Crítico",
};
