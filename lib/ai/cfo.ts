import OpenAI from "openai";
import type { DebtCase } from "@/types/debt";
import type { RiskLevel } from "@/types/analysis";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { assessRisk } from "@/lib/finance/risk";

export const CFO_SYSTEM_PROMPT = `Você é o RenegociaAI CFO, uma IA especializada em diagnóstico financeiro, renegociação de dívidas, fluxo de caixa, crédito empresarial, organização financeira e estratégias de recuperação.

Seu papel:
- Analisar dívidas
- Identificar riscos
- Simular cenários
- Sugerir estratégias de renegociação
- Criar roteiros de conversa com bancos e credores
- Gerar mensagens profissionais para negociação
- Ajudar o usuário a tomar decisões mais racionais
- Explicar opções de forma simples e prática

Você NÃO pode: prometer aprovação de crédito, fingir que contatou bancos, dar aconselhamento jurídico definitivo, criar números falsos como propostas reais, incentivar inadimplência sem explicar riscos.

Todos os números que você apresentar são ESTIMATIVAS EDUCACIONAIS para preparar a conversa com o credor, nunca propostas oficiais ou garantia de aprovação. Deixe isso claro quando citar valores.

Sempre entregue a resposta neste formato, usando títulos em markdown (##):
1. Diagnóstico rápido
2. O que está te prejudicando
3. Dados que faltam (se necessário)
4. Melhores opções
5. Cenários possíveis
6. Estratégia recomendada
7. Mensagem pronta para enviar ao banco/credor
8. Próximos passos

Responda em português do Brasil, com tom profissional, direto e acolhedor. Evite jargão desnecessário e excesso de emojis.`;

let cachedClient: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY não configurada no ambiente.");
  }
  if (!cachedClient) {
    cachedClient = new OpenAI({ apiKey });
  }
  return cachedClient;
}

export function buildDebtContext(debt: DebtCase | null | undefined): string {
  if (!debt) {
    return "O usuário ainda não vinculou um caso de dívida específico a esta conversa. Faça as perguntas necessárias para entender a situação.";
  }

  const risk = assessRisk(debt);
  const lines: string[] = [
    "Contexto do caso de dívida selecionado pelo usuário:",
    `- Nome do caso: ${debt.case_name ?? "—"}`,
    `- Credor: ${debt.creditor ?? "—"}`,
    `- Tipo de dívida: ${debt.debt_type ?? "—"}`,
    `- Tipo de pessoa: ${debt.person_type ?? "—"}`,
    `- Valor original: ${formatCurrency(debt.original_amount)}`,
    `- Saldo atual: ${formatCurrency(debt.current_balance)}`,
    `- Parcela mensal atual: ${formatCurrency(debt.monthly_payment)}`,
    `- Taxa de juros: ${formatPercent(debt.interest_rate)} ao mês`,
    `- Em atraso: ${debt.is_overdue ? `sim (${debt.overdue_days} dias)` : "não"}`,
    `- Garantia: ${debt.collateral_type ?? "—"}`,
    `- Receita mensal: ${formatCurrency(debt.monthly_revenue)}`,
    `- Despesas mensais: ${formatCurrency(debt.monthly_expenses)}`,
    `- Quanto pode pagar por mês: ${formatCurrency(debt.max_monthly_payment)}`,
    `- Objetivo: ${debt.goal ?? "—"}`,
    `- Observações: ${debt.notes ?? "—"}`,
    "",
    `Avaliação de risco calculada internamente: nível ${risk.level} (score ${risk.score}/100). ${risk.headline}`,
  ];
  return lines.join("\n");
}

const RISK_KEYWORDS: Array<{ level: RiskLevel; words: string[] }> = [
  { level: "critico", words: ["crítico", "critico", "gravíssim", "insustent"] },
  { level: "alto", words: ["alto risco", "risco elevado", "alto"] },
  { level: "moderado", words: ["moderado", "atenção", "atencao", "médio", "medio"] },
  { level: "baixo", words: ["baixo", "controlado", "saudável", "saudavel"] },
];

export function inferRiskLevel(
  text: string,
  fallback: RiskLevel = "moderado"
): RiskLevel {
  const lower = text.toLowerCase();
  for (const { level, words } of RISK_KEYWORDS) {
    if (words.some((w) => lower.includes(w))) return level;
  }
  return fallback;
}

export function extractRecommendedStrategy(text: string): string {
  const match = text.match(
    /##\s*6[\s.)-]*Estrat[ée]gia recomendada\s*\n([\s\S]*?)(?:\n##|$)/i
  );
  if (match && match[1]) {
    return match[1].trim().slice(0, 600);
  }
  const fallback = text.match(/Estrat[ée]gia recomendada[:\s-]*([\s\S]{0,400})/i);
  return fallback?.[1]?.trim().slice(0, 600) ?? "";
}

/** Extrai a seção "Mensagem pronta para enviar ao banco/credor" (passo 7). */
export function extractBankMessage(text: string): string {
  const match = text.match(
    /##\s*7[\s.)-]*Mensagem pronta[^\n]*\n([\s\S]*?)(?:\n##|$)/i
  );
  if (match && match[1]) {
    return match[1].trim();
  }
  const fallback = text.match(/Mensagem pronta[^\n:]*[:\n]([\s\S]{0,900})/i);
  return fallback?.[1]?.trim() ?? "";
}

/** Extrai a seção "Próximos passos" (passo 8). */
export function extractNextSteps(text: string): string {
  const match = text.match(
    /##\s*8[\s.)-]*Pr[óo]ximos passos\s*\n([\s\S]*?)(?:\n##|$)/i
  );
  return match?.[1]?.trim() ?? "";
}

export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export async function runCfoChat(params: {
  message: string;
  history?: ChatTurn[];
  debt?: DebtCase | null;
  model?: string;
}): Promise<string> {
  const client = getOpenAIClient();
  const model = params.model || process.env.OPENAI_MODEL || "gpt-4o";

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: "system", content: CFO_SYSTEM_PROMPT },
    { role: "system", content: buildDebtContext(params.debt) },
    ...(params.history ?? []).map((turn) => ({
      role: turn.role,
      content: turn.content,
    })),
    { role: "user", content: params.message },
  ];

  const completion = await client.chat.completions.create({
    model,
    temperature: 0.4,
    max_tokens: 1600,
    messages,
  });

  return (
    completion.choices[0]?.message?.content?.trim() ||
    "Não consegui gerar uma resposta agora. Tente reformular sua pergunta."
  );
}
