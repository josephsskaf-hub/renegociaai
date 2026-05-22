import { ChatBox, type DebtOption } from "@/components/chat/ChatBox";
import { createClient } from "@/lib/supabase/server";
import type { ChatMessageView } from "@/types/analysis";

export const dynamic = "force-dynamic";

export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<{ debt?: string }>;
}) {
  const { debt } = await searchParams;
  const supabase = await createClient();

  const debtsQuery = supabase
    .from("debt_cases")
    .select("id, case_name, creditor")
    .order("created_at", { ascending: false });

  // Carrega o histórico do thread: por caso, se vinculado; senão, geral.
  let messagesQuery = supabase
    .from("chat_messages")
    .select("id, role, content, created_at")
    .order("created_at", { ascending: true })
    .limit(50);

  messagesQuery = debt
    ? messagesQuery.eq("debt_case_id", debt)
    : messagesQuery.is("debt_case_id", null);

  const [{ data: debtsData }, { data: messagesData }] = await Promise.all([
    debtsQuery,
    messagesQuery,
  ]);

  const debts = (debtsData ?? []) as DebtOption[];
  const initialMessages: ChatMessageView[] = (messagesData ?? []).map((m) => ({
    id: m.id,
    role: m.role === "assistant" ? "assistant" : "user",
    content: m.content,
    created_at: m.created_at,
  }));

  return (
    <div className="mx-auto max-w-4xl">
      <ChatBox
        key={debt ?? "geral"}
        debts={debts}
        initialDebtId={debt}
        initialMessages={initialMessages}
      />
    </div>
  );
}
