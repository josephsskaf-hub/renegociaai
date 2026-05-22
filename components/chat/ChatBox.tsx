"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bot, Check, Copy, Loader2, Send, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Markdown } from "@/components/chat/Markdown";
import { PaywallBanner } from "@/components/common/PaywallBanner";
import { cn } from "@/lib/utils";
import type { ChatMessageView } from "@/types/analysis";

const NO_CASE = "__none__";

const SUGGESTIONS = [
  "Faça um diagnóstico completo da minha dívida.",
  "Quais são minhas melhores opções de renegociação?",
  "Escreva uma mensagem para eu enviar ao banco.",
  "Como reduzir o valor da minha parcela?",
];

export interface DebtOption {
  id: string;
  case_name: string | null;
  creditor: string | null;
}

export function ChatBox({
  debts,
  initialDebtId,
  initialMessages = [],
}: {
  debts: DebtOption[];
  initialDebtId?: string;
  initialMessages?: ChatMessageView[];
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessageView[]>(initialMessages);
  const [input, setInput] = useState("");
  const [debtId, setDebtId] = useState<string>(initialDebtId || NO_CASE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Troca de caso: recarrega o thread correspondente via URL.
  function handleDebtChange(value: string) {
    setDebtId(value);
    router.push(
      value === NO_CASE ? "/dashboard/chat" : `/dashboard/chat?debt=${value}`
    );
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    setLimitReached(false);

    const userMsg: ChatMessageView = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const history = messages.slice(-10).map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/cfo-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          debt_case_id: debtId === NO_CASE ? null : debtId,
          history,
        }),
      });
      const json = await res.json();

      if (res.status === 402) {
        setLimitReached(true);
        return;
      }
      if (!res.ok) {
        setError(json.error || "Não foi possível gerar a resposta.");
        return;
      }

      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", content: json.reply },
      ]);
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  async function copy(message: ChatMessageView) {
    await navigator.clipboard.writeText(message.content);
    setCopiedId(message.id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  }

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col rounded-2xl border border-border bg-card">
      {/* Topo: seleção de caso */}
      <div className="flex items-center gap-3 border-b border-border p-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Bot className="h-5 w-5" />
        </span>
        <div className="flex-1">
          <p className="text-sm font-semibold">RenegociaAI CFO</p>
          <p className="text-xs text-muted-foreground">
            Diagnóstico, cenários e mensagens prontas
          </p>
        </div>
        <Select value={debtId} onValueChange={handleDebtChange}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Vincular caso" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NO_CASE}>Sem caso vinculado</SelectItem>
            {debts.map((debt) => (
              <SelectItem key={debt.id} value={debt.id}>
                {debt.case_name || debt.creditor || "Caso"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Mensagens */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.length === 0 && !loading && (
          <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sparkles className="h-7 w-7" />
            </span>
            <div className="space-y-1">
              <p className="font-semibold">Como posso ajudar na sua negociação?</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Vincule um caso de dívida para uma análise específica ou pergunte
                livremente.
              </p>
            </div>
            <div className="grid w-full max-w-md gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-xl border border-border bg-background p-3 text-left text-sm transition-colors hover:border-primary hover:bg-primary/5"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "flex gap-3",
              message.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            {message.role === "assistant" && (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Bot className="h-4 w-4" />
              </span>
            )}
            <div
              className={cn(
                "group max-w-[80%] rounded-2xl px-4 py-3",
                message.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-background"
              )}
            >
              {message.role === "assistant" ? (
                <>
                  <Markdown content={message.content} />
                  <button
                    onClick={() => copy(message)}
                    className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                  >
                    {copiedId === message.id ? (
                      <>
                        <Check className="h-3 w-3" /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" /> Copiar
                      </>
                    )}
                  </button>
                </>
              ) : (
                <p className="whitespace-pre-wrap text-sm">{message.content}</p>
              )}
            </div>
            {message.role === "user" && (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary">
                <User className="h-4 w-4" />
              </span>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Bot className="h-4 w-4" />
            </span>
            <div className="flex items-center gap-2 rounded-2xl border border-border bg-background px-4 py-3 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Analisando seu caso...
            </div>
          </div>
        )}

        {limitReached && <PaywallBanner compact />}

        {error && (
          <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-border p-4">
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Descreva sua situação ou faça uma pergunta..."
            rows={1}
            className="max-h-32 min-h-[44px] resize-none"
            disabled={loading || limitReached}
          />
          <Button
            onClick={() => send(input)}
            disabled={loading || limitReached || !input.trim()}
            size="icon"
            className="h-11 w-11 shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Análise educacional. Não substitui consultoria profissional. As
          decisões finais são suas.
        </p>
      </div>
    </div>
  );
}
