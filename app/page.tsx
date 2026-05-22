import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  Calculator,
  CheckCircle2,
  FileText,
  Gavel,
  LineChart,
  MessagesSquare,
  Scale,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingDown,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { PricingCard } from "@/components/pricing/PricingCard";
import { DisclaimerBox } from "@/components/common/DisclaimerBox";
import { PLANS } from "@/lib/constants";

const PROBLEMS = [
  {
    icon: TrendingDown,
    title: "Juros que não param de crescer",
    text: "Dívidas se acumulam e o saldo cresce todo mês, sem clareza de qual atacar primeiro.",
  },
  {
    icon: MessagesSquare,
    title: "Negociar sem preparo",
    text: "A maioria liga para o banco sem dados, sem cenários e sem argumentos — e aceita a primeira oferta.",
  },
  {
    icon: Wallet,
    title: "Fluxo de caixa no escuro",
    text: "Sem enxergar quanto realmente sobra por mês, fica impossível propor uma parcela sustentável.",
  },
  {
    icon: Scale,
    title: "Decisões no impulso",
    text: "Falta um olhar racional de CFO para comparar opções e evitar trocar uma dívida ruim por outra pior.",
  },
];

const SOLUTIONS = [
  {
    icon: BarChart3,
    title: "Diagnóstico financeiro",
    text: "A IA analisa saldo, juros, renda e despesas e classifica o risco do seu caso.",
  },
  {
    icon: Calculator,
    title: "Simulação de cenários",
    text: "Compare quitação à vista, parcelamento, troca de dívida e carência com estimativas claras.",
  },
  {
    icon: FileText,
    title: "Estratégia recomendada",
    text: "Receba um plano de ação priorizado, com o que negociar primeiro e por quê.",
  },
  {
    icon: MessagesSquare,
    title: "Mensagens prontas",
    text: "Roteiros e mensagens profissionais para enviar ao banco, fornecedor ou credor.",
  },
];

const USE_CASES = [
  { icon: Users, title: "Pessoa física endividada", text: "Organize cartões, empréstimos e financiamentos em um plano único." },
  { icon: Store, title: "Lojas e pequenos negócios", text: "Renegocie fornecedores e capital de giro sem perder o caixa." },
  { icon: Building2, title: "Empresas sem CFO", text: "Tenha um diretor financeiro de IA para decisões de dívida e crédito." },
  { icon: Gavel, title: "Escritórios jurídicos", text: "Prepare propostas e cenários financeiros para acordos de clientes." },
  { icon: LineChart, title: "Consultores financeiros", text: "Escale o atendimento com diagnósticos e relatórios padronizados." },
  { icon: Scale, title: "Administradoras", text: "Centralize casos e organize estratégias de recuperação." },
];

const STEPS = [
  { step: "01", title: "Cadastre a dívida", text: "Informe saldo, juros, parcela, renda e objetivo. Leva poucos minutos." },
  { step: "02", title: "Receba o diagnóstico", text: "A IA CFO avalia o risco e mostra o que está te prejudicando." },
  { step: "03", title: "Compare cenários", text: "Veja simulações de quitação, parcelamento e troca de dívida." },
  { step: "04", title: "Negocie com confiança", text: "Use a estratégia e as mensagens prontas para falar com o credor." },
];

const BENEFITS = [
  "Clareza total sobre o tamanho real do problema",
  "Estratégia priorizada em vez de achismo",
  "Mensagens profissionais prontas para negociar",
  "Simulações para não aceitar a primeira oferta",
  "Histórico de análises sempre à mão",
  "Linguagem simples, sem juridiquês ou planilha complexa",
];

const AUDIENCE = [
  "Pessoa física com dívidas bancárias",
  "Pequenas empresas e lojas",
  "Escritórios jurídicos e financeiros",
  "Administradoras e consultores",
  "Empresas sem CFO interno",
  "Quem renegocia dívidas para terceiros",
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="gradient-hero">
          <div className="container flex flex-col items-center gap-8 py-20 text-center md:py-28">
            <Badge variant="secondary" className="gap-1.5 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              CFO de IA para renegociação de dívidas
            </Badge>
            <h1 className="max-w-4xl text-balance text-4xl font-bold tracking-tight md:text-6xl">
              Renegocie suas dívidas com a estratégia de um{" "}
              <span className="gradient-text">CFO de verdade</span>
            </h1>
            <p className="max-w-2xl text-balance text-lg text-muted-foreground">
              O RenegociaAI CFO analisa sua situação, simula cenários e entrega a
              estratégia e as mensagens prontas para você negociar com bancos,
              fornecedores e credores — com clareza e segurança.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/signup">
                  Começar grátis
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/#como-funciona">Ver como funciona</Link>
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-success" /> 1 diagnóstico grátis
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-success" /> Sem cartão de crédito
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-primary" /> Seus dados são privados
              </span>
            </div>
          </div>
        </section>

        {/* Problema */}
        <section className="container py-20">
          <SectionHeading
            eyebrow="O problema"
            title="Endividar é fácil. Sair com estratégia é o difícil."
            description="Sem um olhar financeiro estruturado, a renegociação vira sorte — e o credor leva vantagem."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROBLEMS.map((item) => (
              <Card key={item.title} className="h-full">
                <CardContent className="space-y-3 p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Solução */}
        <section className="border-y border-border/60 bg-muted/30">
          <div className="container py-20">
            <SectionHeading
              eyebrow="A solução"
              title="Um CFO de IA do seu lado, 24 horas por dia"
              description="Da análise à mensagem pronta para o banco, tudo em um só lugar."
            />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SOLUTIONS.map((item) => (
                <Card key={item.title} className="h-full">
                  <CardContent className="space-y-3 p-6">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <item.icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.text}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Casos de uso */}
        <section className="container py-20">
          <SectionHeading
            eyebrow="Casos de uso"
            title="Feito para quem precisa de respostas financeiras"
            description="De pessoas físicas a escritórios que atendem dezenas de clientes."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {USE_CASES.map((item) => (
              <div
                key={item.title}
                className="flex gap-4 rounded-2xl border border-border bg-card p-6"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <item.icon className="h-5 w-5" />
                </span>
                <div className="space-y-1">
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Como funciona */}
        <section id="como-funciona" className="border-y border-border/60 bg-muted/30">
          <div className="container py-20">
            <SectionHeading
              eyebrow="Como funciona"
              title="Quatro passos até a negociação"
              description="Simples o suficiente para começar hoje, completo o suficiente para decidir bem."
            />
            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((item) => (
                <Card key={item.step} className="h-full">
                  <CardContent className="space-y-3 p-6">
                    <span className="text-3xl font-bold text-primary/30">
                      {item.step}
                    </span>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.text}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Benefícios + Para quem é */}
        <section className="container grid gap-12 py-20 lg:grid-cols-2">
          <div id="beneficios">
            <SectionHeading
              align="left"
              eyebrow="Benefícios"
              title="Decisões melhores, com menos estresse"
            />
            <ul className="mt-8 space-y-4">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                  <span className="text-sm">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          <div id="para-quem">
            <SectionHeading
              align="left"
              eyebrow="Para quem é"
              title="Se você lida com dívidas, é para você"
            />
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {AUDIENCE.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3"
                >
                  <Bot className="h-4 w-4 shrink-0 text-primary" />
                  <span className="text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-t border-border/60 bg-muted/30">
          <div className="container py-20">
            <SectionHeading
              eyebrow="Planos"
              title="Comece grátis e evolua quando precisar"
              description="Sem fidelidade. Cancele quando quiser."
            />
            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {PLANS.map((plan) => (
                <PricingCard key={plan.id} plan={plan} />
              ))}
            </div>
            <div className="mx-auto mt-10 max-w-3xl">
              <DisclaimerBox />
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className="container py-20">
          <div className="overflow-hidden rounded-3xl bg-primary px-8 py-16 text-center text-primary-foreground">
            <h2 className="mx-auto max-w-2xl text-balance text-3xl font-bold md:text-4xl">
              Pare de negociar no escuro. Comece com um diagnóstico grátis.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-primary-foreground/80">
              Em poucos minutos você terá clareza sobre suas dívidas e um plano
              pronto para agir.
            </p>
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="mt-8 bg-white text-primary hover:bg-white/90"
            >
              <Link href="/signup">
                Criar minha conta grátis
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "left";
}) {
  return (
    <div
      className={
        align === "center"
          ? "mx-auto max-w-2xl text-center"
          : "max-w-xl text-left"
      }
    >
      <p className="text-sm font-semibold uppercase tracking-wide text-primary">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-balance text-3xl font-bold tracking-tight md:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
