import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { PricingCard } from "@/components/pricing/PricingCard";
import { DisclaimerBox } from "@/components/common/DisclaimerBox";
import { PLANS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Preços — RenegociaAI CFO",
  description:
    "Planos do RenegociaAI CFO: comece grátis com 1 diagnóstico e evolua para análises ilimitadas.",
};

const FAQ = [
  {
    q: "O RenegociaAI CFO negocia direto com o banco?",
    a: "Não. A plataforma prepara você para negociar: gera diagnóstico, cenários, estratégia e mensagens prontas. O contato com o credor é sempre feito por você.",
  },
  {
    q: "Os valores simulados são propostas reais?",
    a: "Não. São estimativas educacionais para orientar a conversa. As condições finais dependem de cada credor.",
  },
  {
    q: "Posso cancelar quando quiser?",
    a: "Sim. Não há fidelidade — você pode cancelar a qualquer momento.",
  },
  {
    q: "Meus dados financeiros ficam seguros?",
    a: "Cada usuário acessa apenas os próprios registros, com isolamento por linha (RLS) no banco de dados.",
  },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="gradient-hero">
          <div className="container py-20 text-center">
            <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl">
              Planos simples, do jeito que finanças deveriam ser
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Comece grátis com um diagnóstico completo. Evolua para análises
              ilimitadas quando estiver renegociando para valer.
            </p>
          </div>
        </section>

        <section className="container pb-16">
          <div className="grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <PricingCard key={plan.id} plan={plan} />
            ))}
          </div>
          <div className="mx-auto mt-10 max-w-3xl">
            <DisclaimerBox />
          </div>
        </section>

        <section className="border-t border-border/60 bg-muted/30">
          <div className="container py-16">
            <h2 className="text-center text-2xl font-bold">Perguntas frequentes</h2>
            <div className="mx-auto mt-8 grid max-w-3xl gap-4">
              {FAQ.map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl border border-border bg-card p-6"
                >
                  <h3 className="font-semibold">{item.q}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
