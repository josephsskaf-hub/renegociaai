export const APP_NAME = "RenegociaAI CFO";

export const DISCLAIMER =
  "RenegociaAI CFO oferece análise educacional e estratégica. Não substitui consultoria financeira, jurídica, bancária ou contábil profissional. As decisões finais são responsabilidade do usuário.";

export const FREE_DIAGNOSIS_LIMIT = 1;

export const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "R$ 0",
    period: "/mês",
    description: "Para experimentar o CFO de IA e organizar o primeiro caso.",
    highlighted: false,
    cta: "Começar grátis",
    features: [
      "1 diagnóstico completo de IA",
      "Cadastro de dívidas ilimitado",
      "Simulador de cenários",
      "Mensagens prontas para negociar",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "R$ 97",
    period: "/mês",
    description: "Para quem está renegociando ativamente e quer profundidade.",
    highlighted: true,
    cta: "Assinar Pro",
    features: [
      "Diagnósticos de IA ilimitados",
      "Chat CFO com histórico completo",
      "Relatórios exportáveis por caso",
      "Estratégias e roteiros avançados",
      "Suporte prioritário",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: "R$ 297",
    period: "/mês",
    description: "Para escritórios e consultores que atendem vários clientes.",
    highlighted: false,
    cta: "Falar com vendas",
    features: [
      "Tudo do Pro",
      "Múltiplos casos por cliente",
      "Modelos de proposta white-label",
      "Painel multiusuário (em breve)",
      "Onboarding dedicado",
    ],
  },
] as const;
