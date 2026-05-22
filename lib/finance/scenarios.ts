export interface ScenarioInput {
  currentBalance: number;
  interestRate?: number | null; // % ao mês
  currentPayment?: number | null;
  maxMonthlyPayment?: number | null;
  isOverdue?: boolean;
  overdueDays?: number;
  debtType?: string | null;
}

export type ScenarioRisk = "baixo" | "moderado" | "alto";
export type ScenarioViability = "alta" | "media" | "baixa";

export interface Scenario {
  id: string;
  title: string; // Nome
  summary: string; // Descrição
  highlight: string; // Número principal em destaque
  estimatedMonthlyPayment: number | null; // Nova parcela estimada
  monthlySavings: number | null; // Economia mensal estimada
  totalSavings: number | null; // Economia total estimada
  months: number | null;
  risk: ScenarioRisk; // Risco
  viability: ScenarioViability; // Viabilidade
  whenToUse: string; // Quando usar
  attention: string[]; // Pontos de atenção
}

/** Parcela fixa (Tabela Price). r = taxa mensal em decimal. */
export function pmt(principal: number, monthlyRate: number, months: number): number {
  if (months <= 0) return principal;
  if (monthlyRate <= 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * factor) / (factor - 1);
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatRange(low: number, high: number): string {
  return `${formatCurrency(low)} — ${formatCurrency(high)}`;
}

/** Menor prazo (em meses) cuja parcela cabe no teto informado. */
function fitMonths(
  cap: number | null | undefined,
  principal: number,
  rate: number,
  fallback = 24
): number {
  const candidates = [6, 12, 18, 24, 36, 48, 60, 72];
  if (cap && cap > 0) {
    for (const m of candidates) {
      if (pmt(principal, rate, m) <= cap) return m;
    }
    return 72;
  }
  return fallback;
}

function monthlySavingsFrom(
  currentPayment: number | null | undefined,
  newPayment: number
): number | null {
  if (currentPayment === null || currentPayment === undefined) return null;
  return round(Math.max(0, currentPayment - newPayment));
}

/**
 * Gera 7 cenários ilustrativos de renegociação. Todos os números são
 * ESTIMATIVAS EDUCACIONAIS para preparar a conversa — não são propostas
 * reais nem garantia de aprovação.
 */
export function buildScenarios(input: ScenarioInput): Scenario[] {
  const balance = Math.max(0, input.currentBalance || 0);
  if (balance <= 0) return [];

  const i = (input.interestRate ?? 0) / 100;
  const P = input.currentPayment ?? null;
  const cap = input.maxMonthlyPayment ?? null;
  const overdue = !!input.isOverdue;
  const deepOverdue = overdue && (input.overdueDays ?? 0) > 90;

  const scenarios: Scenario[] = [];

  // 1. Quitação à vista com desconto -----------------------------------------
  {
    const range: [number, number] = deepOverdue
      ? [0.4, 0.6]
      : overdue
        ? [0.25, 0.45]
        : [0.1, 0.25];
    const lump = round(balance * (1 - range[1]));
    const lumpHigh = round(balance * (1 - range[0]));
    const avgDiscount = (range[0] + range[1]) / 2;
    scenarios.push({
      id: "quitacao-vista",
      title: "Quitação à vista com desconto",
      summary:
        "Oferta de pagamento único em troca de abatimento. Costuma render os maiores descontos, sobretudo em dívidas atrasadas.",
      highlight: `Pagamento estimado: ${formatRange(lump, lumpHigh)}`,
      estimatedMonthlyPayment: null,
      monthlySavings: P,
      totalSavings: round(balance * avgDiscount),
      months: null,
      risk: "baixo",
      viability: "media",
      whenToUse:
        "Você tem (ou consegue levantar) o valor à vista e quer encerrar a dívida de uma vez.",
      attention: [
        "Exige capital disponível agora.",
        "Peça a quitação por escrito e a baixa da negativação.",
        "Negocie o desconto a partir do saldo, não do valor já inflado por juros.",
      ],
    });
  }

  // 2. Alongamento de prazo --------------------------------------------------
  {
    const baseMonths = fitMonths(cap, balance, i, 24);
    const longMonths = Math.min(72, Math.max(48, baseMonths + 12));
    const rate = i * 0.95;
    const newPayment = round(pmt(balance, rate, longMonths));
    scenarios.push({
      id: "alongamento-prazo",
      title: "Alongamento de prazo",
      summary:
        "Diluir o saldo em mais parcelas para reduzir o valor mensal e aliviar o orçamento.",
      highlight: `Nova parcela: ${formatCurrency(newPayment)} /mês`,
      estimatedMonthlyPayment: newPayment,
      monthlySavings: monthlySavingsFrom(P, newPayment),
      totalSavings: null,
      months: longMonths,
      risk: "moderado",
      viability: "alta",
      whenToUse:
        "O caixa está apertado e a prioridade é fazer a parcela caber no orçamento agora.",
      attention: [
        "O custo total tende a aumentar com mais juros ao longo do tempo.",
        "Compromete o orçamento por mais meses.",
      ],
    });
  }

  // 3. Redução de juros ------------------------------------------------------
  {
    const months = fitMonths(cap, balance, i, 24);
    const betterRate = i * 0.55;
    const newPayment = round(pmt(balance, betterRate, months));
    const baselineTotal = pmt(balance, i, months) * months;
    const newTotal = newPayment * months;
    scenarios.push({
      id: "reducao-juros",
      title: "Redução de juros",
      summary:
        "Manter o prazo, mas negociar uma taxa menor. Reduz a parcela e o custo total da dívida.",
      highlight: `Nova parcela: ${formatCurrency(newPayment)} /mês`,
      estimatedMonthlyPayment: newPayment,
      monthlySavings: monthlySavingsFrom(P, newPayment),
      totalSavings: round(Math.max(0, baselineTotal - newTotal)),
      months,
      risk: "baixo",
      viability: i > 0.03 ? "alta" : "media",
      whenToUse:
        "Seus juros atuais estão altos e você quer reduzir o custo sem esticar tanto o prazo.",
      attention: [
        "Depende da política do credor e do seu histórico.",
        "Pode exigir comprovação de renda ou garantia.",
      ],
    });
  }

  // 4. Troca de dívida cara por barata (portabilidade) -----------------------
  {
    const months = fitMonths(cap, balance, i, 24);
    const cheapRate = i * 0.45;
    const newPayment = round(pmt(balance, cheapRate, months));
    const baselineTotal = pmt(balance, i, months) * months;
    const newTotal = newPayment * months;
    scenarios.push({
      id: "troca-divida",
      title: "Troca de dívida cara por barata",
      summary:
        "Contratar um crédito mais barato (portabilidade) em outra instituição para quitar a dívida atual.",
      highlight: `Economia total estimada: ${formatCurrency(
        round(Math.max(0, baselineTotal - newTotal))
      )}`,
      estimatedMonthlyPayment: newPayment,
      monthlySavings: monthlySavingsFrom(P, newPayment),
      totalSavings: round(Math.max(0, baselineTotal - newTotal)),
      months,
      risk: "moderado",
      viability: "media",
      whenToUse:
        "Existe oferta de crédito mais barato em outra instituição para substituir a dívida cara.",
      attention: [
        "Depende de aprovação de crédito na nova instituição.",
        "Compare o CET (custo efetivo total), não apenas a taxa.",
        "Atenção a IOF e tarifas de contratação.",
      ],
    });
  }

  // 5. Carência temporária ---------------------------------------------------
  {
    const reliefMonths = 3;
    const grownBalance = balance * Math.pow(1 + i, reliefMonths);
    const afterMonths = fitMonths(cap, grownBalance, i * 0.9, 24);
    const newPayment = round(pmt(grownBalance, i * 0.9, afterMonths));
    scenarios.push({
      id: "carencia-temporaria",
      title: "Carência temporária",
      summary: `Adiar o início das parcelas por ${reliefMonths} meses para reorganizar o caixa antes de voltar a pagar.`,
      highlight: `Após a carência: ${formatCurrency(newPayment)} /mês`,
      estimatedMonthlyPayment: newPayment,
      monthlySavings: P,
      totalSavings: null,
      months: afterMonths,
      risk: "alto",
      viability: "alta",
      whenToUse:
        "Você precisa de fôlego imediato no caixa por alguns meses (queda de renda, sazonalidade).",
      attention: [
        "Os juros normalmente continuam correndo durante a carência.",
        "O saldo final tende a ficar maior do que o atual.",
      ],
    });
  }

  // 6. Parcelamento com entrada ----------------------------------------------
  {
    const downPayment = round(balance * 0.2);
    const financed = balance - downPayment;
    const rate = i * 0.7;
    const months = fitMonths(cap, financed, rate, 18);
    const newPayment = round(pmt(financed, rate, months));
    const baselineTotal = pmt(balance, i, months) * months;
    const newTotal = downPayment + newPayment * months;
    scenarios.push({
      id: "parcelamento-entrada",
      title: "Parcelamento com entrada",
      summary:
        "Dar uma entrada para reduzir o saldo financiado, sinalizar boa-fé e destravar condições melhores.",
      highlight: `Entrada ${formatCurrency(downPayment)} + ${formatCurrency(
        newPayment
      )} /mês`,
      estimatedMonthlyPayment: newPayment,
      monthlySavings: monthlySavingsFrom(P, newPayment),
      totalSavings: round(Math.max(0, baselineTotal - newTotal)),
      months,
      risk: "baixo",
      viability: "media",
      whenToUse:
        "Você consegue dar uma entrada e quer reduzir a parcela e o saldo que ficará financiado.",
      attention: [
        "Exige o valor da entrada à vista.",
        "Use a entrada como contrapartida por desconto ou taxa menor.",
      ],
    });
  }

  // 7. Renegociação com fornecedor -------------------------------------------
  {
    const months = 6;
    const supplierRate = i * 0.3;
    const newPayment = round(pmt(balance, supplierRate, months));
    const cashDiscount = round(balance * 0.12);
    const isSupplier = (input.debtType ?? "").toLowerCase().includes("fornecedor");
    scenarios.push({
      id: "renegociacao-fornecedor",
      title: "Renegociação com fornecedor",
      summary:
        "Acordo direto com fornecedor/parceiro comercial: parcelar com juro baixo ou desconto à vista, preservando o relacionamento.",
      highlight: `${months}x de ${formatCurrency(
        newPayment
      )} ou ${formatCurrency(round(balance - cashDiscount))} à vista`,
      estimatedMonthlyPayment: newPayment,
      monthlySavings: monthlySavingsFrom(P, newPayment),
      totalSavings: cashDiscount,
      months,
      risk: "baixo",
      viability: isSupplier ? "alta" : "media",
      whenToUse:
        "A dívida é com fornecedor ou parceiro comercial e você quer manter o fornecimento e a relação.",
      attention: [
        "Ofereça previsibilidade de pagamento como contrapartida.",
        "Proponha manter ou aumentar pedidos para fortalecer a negociação.",
        "Formalize o acordo para evitar ruídos futuros.",
      ],
    });
  }

  return scenarios;
}
