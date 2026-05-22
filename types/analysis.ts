import type { Tables } from "./database";

export type AiAnalysis = Tables<"ai_analyses">;
export type ChatMessage = Tables<"chat_messages">;
export type UsageLimit = Tables<"usage_limits">;

export type RiskLevel = "baixo" | "moderado" | "alto" | "critico";

export interface ChatMessageView {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at?: string;
}
