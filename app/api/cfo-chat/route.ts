import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  runCfoChat,
  inferRiskLevel,
  extractRecommendedStrategy,
  type ChatTurn,
} from "@/lib/ai/cfo";
import { assessRisk } from "@/lib/finance/risk";
import { currentMonthKey } from "@/lib/utils";
import { FREE_DIAGNOSIS_LIMIT } from "@/lib/constants";
import type { DebtCase } from "@/types/debt";

export const maxDuration = 60;

const bodySchema = z.object({
  message: z.string().min(1, "Mensagem vazia").max(4000),
  debt_case_id: z.string().uuid().optional().nullable(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      })
    )
    .max(20)
    .optional(),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dados inválidos", issues: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const { message, debt_case_id, history } = parsed.data;
  const month = currentMonthKey();

  // Plano e limite de uso ----------------------------------------------------
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .maybeSingle();

  const plan = profile?.plan ?? "free";

  if (plan === "free") {
    const { data: usage } = await supabase
      .from("usage_limits")
      .select("diagnosis_count")
      .eq("user_id", user.id)
      .eq("month", month)
      .maybeSingle();

    const used = usage?.diagnosis_count ?? 0;
    if (used >= FREE_DIAGNOSIS_LIMIT) {
      return NextResponse.json(
        {
          error: "limit_reached",
          message:
            "Você já usou o diagnóstico gratuito deste mês. Faça upgrade para análises ilimitadas.",
        },
        { status: 402 }
      );
    }
  }

  // Contexto da dívida -------------------------------------------------------
  let debt: DebtCase | null = null;
  if (debt_case_id) {
    const { data } = await supabase
      .from("debt_cases")
      .select("*")
      .eq("id", debt_case_id)
      .maybeSingle();
    debt = (data as DebtCase) ?? null;
  }

  // Chamada à IA -------------------------------------------------------------
  let reply: string;
  try {
    reply = await runCfoChat({
      message,
      history: (history ?? []) as ChatTurn[],
      debt,
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Erro desconhecido";
    const isConfig = /OPENAI_API_KEY/.test(detail);
    return NextResponse.json(
      {
        error: isConfig
          ? "A integração com a OpenAI não está configurada (defina OPENAI_API_KEY)."
          : "Falha ao gerar a análise. Tente novamente em instantes.",
      },
      { status: isConfig ? 503 : 502 }
    );
  }

  // Persistência -------------------------------------------------------------
  const riskLevel = debt
    ? assessRisk(debt).level
    : inferRiskLevel(reply);
  const recommendedStrategy = extractRecommendedStrategy(reply);

  await supabase.from("chat_messages").insert([
    {
      user_id: user.id,
      debt_case_id: debt_case_id ?? null,
      role: "user",
      content: message,
    },
    {
      user_id: user.id,
      debt_case_id: debt_case_id ?? null,
      role: "assistant",
      content: reply,
    },
  ]);

  const { data: analysis } = await supabase
    .from("ai_analyses")
    .insert({
      user_id: user.id,
      debt_case_id: debt_case_id ?? null,
      input_data: { message, debt_case_id: debt_case_id ?? null },
      ai_response: reply,
      risk_level: riskLevel,
      recommended_strategy: recommendedStrategy,
    })
    .select("id")
    .single();

  // Incremento atômico do uso ------------------------------------------------
  const { data: newCount } = await supabase.rpc("increment_diagnosis_usage", {
    p_month: month,
  });

  return NextResponse.json({
    reply,
    analysisId: analysis?.id ?? null,
    riskLevel,
    usage: {
      month,
      count: typeof newCount === "number" ? newCount : null,
      plan,
      limit: plan === "free" ? FREE_DIAGNOSIS_LIMIT : null,
    },
  });
}
