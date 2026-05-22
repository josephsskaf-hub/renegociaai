"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Check, Copy, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ReportActions({
  message,
  chatHref,
}: {
  message: string;
  chatHref: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copyMessage() {
    if (!message) return;
    await navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button onClick={copyMessage} disabled={!message} className="sm:w-auto">
        {copied ? (
          <>
            <Check className="h-4 w-4" /> Mensagem copiada
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" /> Copiar mensagem
          </>
        )}
      </Button>
      <Button asChild variant="outline">
        <Link href={chatHref}>
          <Sparkles className="h-4 w-4" />
          Nova análise
        </Link>
      </Button>
      <Button asChild variant="ghost">
        <Link href="/dashboard">
          <ArrowLeft className="h-4 w-4" />
          Voltar ao dashboard
        </Link>
      </Button>
    </div>
  );
}
