# RenegociaAI CFO

> IA CFO especializada em renegociação de dívidas, diagnóstico financeiro, fluxo de caixa e estratégias prontas para negociar com bancos, fornecedores e credores.

---

## 1. Visão do produto

O **RenegociaAI CFO** é uma plataforma web que funciona como um **diretor financeiro (CFO) de IA** focado em dívidas. O usuário cadastra suas dívidas e recebe:

- **Diagnóstico financeiro** com score de risco (0–100) e fatores que estão prejudicando.
- **Simulador com 7 cenários** de renegociação (quitação à vista, alongamento de prazo, redução de juros, troca de dívida, carência, parcelamento com entrada e renegociação com fornecedor).
- **Estratégia recomendada** e **mensagens prontas** para enviar ao banco/credor.
- **Relatórios profissionais** e **histórico** de todas as análises.

**Público-alvo:** pessoas físicas endividadas, pequenas empresas e lojas, escritórios jurídicos e financeiros, administradoras, consultores e empresas sem CFO interno.

> ⚠️ **Disclaimer:** o RenegociaAI CFO oferece análise educacional e estratégica. Não substitui consultoria financeira, jurídica, bancária ou contábil profissional. Não promete aprovação de crédito nem desconto garantido, e não contata bancos pelo usuário. As decisões finais são responsabilidade do usuário.

---

## 2. Stack

| Camada        | Tecnologia                                  |
| ------------- | ------------------------------------------- |
| Framework     | **Next.js 15** (App Router) + React 19      |
| Linguagem     | **TypeScript**                              |
| Estilo        | **TailwindCSS** + **Shadcn UI** (Radix)     |
| Auth + Banco  | **Supabase** (Postgres, Auth, RLS)          |
| IA            | **OpenAI API** (`gpt-4o` por padrão)        |
| Validação     | **Zod**                                     |
| Deploy        | **Vercel** e **Google Cloud Run** (Docker)  |

---

## 3. Como instalar

Pré-requisitos: **Node.js 20+** e **npm**.

```bash
# 1. Entre na pasta do projeto
cd renegociaai

# 2. Instale as dependências
npm install
```

---

## 4. Como configurar as env vars

Copie o arquivo de exemplo e preencha:

```bash
cp .env.example .env.local      # Linux/macOS
copy .env.example .env.local    # Windows
```

| Variável                          | Onde obter                                   |
| --------------------------------- | -------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`        | Supabase → Settings → API → Project URL      |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`   | Supabase → Settings → API → anon public key  |
| `SUPABASE_SERVICE_ROLE_KEY`       | Supabase → Settings → API → service_role key |
| `OPENAI_API_KEY`                  | platform.openai.com/api-keys                 |
| `OPENAI_MODEL`                    | `gpt-4o` (padrão)                            |
| `NEXT_PUBLIC_APP_URL`             | `http://localhost:3000` (local)              |

> A `service_role` key **nunca** deve ir para o client. Use-a apenas no servidor.

---

## 5. Como rodar localmente

```bash
npm run dev        # ambiente de desenvolvimento → http://localhost:3000
npm run build      # build de produção
npm start          # roda o build de produção localmente
npm run lint       # checagem de lint (ESLint + next/core-web-vitals)
```

---

## 6. Como criar as tabelas no Supabase

A migration única está em **`supabase/migrations/001_initial_schema.sql`**. Ela cria todas as tabelas, índices, RLS, triggers e funções.

**Passo a passo (via painel):**

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Abra **SQL Editor** → **New query**.
3. Cole todo o conteúdo de `supabase/migrations/001_initial_schema.sql` e clique em **Run**.
4. Confirme em **Table Editor** que as tabelas existem: `profiles`, `debt_cases`, `ai_analyses`, `chat_messages`, `usage_limits`.

**Alternativa (via Supabase CLI):**

```bash
supabase link --project-ref SEU_PROJECT_REF
supabase db push
```

O que a migration entrega:

- 5 tabelas com **Row Level Security** ativo (cada usuário só acessa os próprios registros).
- Trigger `on_auth_user_created` que cria o `profile` automaticamente no signup.
- Função `increment_diagnosis_usage(month)` para contar diagnósticos de forma atômica.
- Triggers de `updated_at` automático.

> Para testar signup sem caixa de e-mail: **Authentication → Providers → Email** → desative "Confirm email" (ou use o link de confirmação real).

---

## 7. Como testar a IA CFO

1. Garanta que `OPENAI_API_KEY` e `OPENAI_MODEL` estão no `.env.local`.
2. Rode `npm run dev` e crie uma conta em `/signup`.
3. Em **Dívidas → Nova dívida**, cadastre um caso (saldo, juros, parcela, renda, objetivo).
4. Abra **Chat CFO**, vincule o caso no seletor e peça: *"Faça um diagnóstico completo da minha dívida."*
5. A resposta vem no formato de 8 passos (diagnóstico, opções, cenários, estratégia, **mensagem pronta**, próximos passos).
6. A análise é salva em **Histórico** → abra o **Relatório** para ver dados, score, cenários e copiar a mensagem.

**Limite do plano Free:** 1 diagnóstico por mês. Ao exceder, a API responde `402` e a UI exibe o `PaywallBanner` (sem cobrança real ainda — estrutura pronta para Stripe).

Se a `OPENAI_API_KEY` não estiver configurada, a API `/api/cfo-chat` responde `503` com mensagem clara, sem quebrar a aplicação.

---

## 8. Deploy na Vercel (passo a passo)

1. Faça push do projeto para um repositório Git (GitHub/GitLab/Bitbucket).
2. Em [vercel.com](https://vercel.com) → **Add New → Project** → importe o repositório.
3. Framework detectado automaticamente: **Next.js** (não precisa mudar build/output).
4. Em **Environment Variables**, adicione as 6 variáveis do `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL`
   - `NEXT_PUBLIC_APP_URL` → use a URL final (ex.: `https://renegociaai.vercel.app`)
5. Clique em **Deploy**.
6. Após o deploy, no Supabase vá em **Authentication → URL Configuration** e adicione a URL de produção em **Site URL** e **Redirect URLs** (ex.: `https://renegociaai.vercel.app/**`).

> `vercel.json` define a região `gru1` (São Paulo) para menor latência no Brasil.

---

## 9. Deploy no Google Cloud Run (passo a passo)

O `Dockerfile` usa o output **standalone** do Next.js e escuta na porta **8080**.

Pré-requisitos: `gcloud` CLI autenticado e um projeto GCP com billing ativo.

```bash
# 1. Defina o projeto
gcloud config set project SEU_PROJECT_ID

# 2. Habilite as APIs necessárias
gcloud services enable run.googleapis.com cloudbuild.googleapis.com

# 3. Build + deploy direto do código-fonte (Cloud Build usa o Dockerfile)
gcloud run deploy renegociaai \
  --source . \
  --region southamerica-east1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars "NEXT_PUBLIC_SUPABASE_URL=...,NEXT_PUBLIC_SUPABASE_ANON_KEY=...,SUPABASE_SERVICE_ROLE_KEY=...,OPENAI_API_KEY=...,OPENAI_MODEL=gpt-4o,NEXT_PUBLIC_APP_URL=https://SEU_SERVICO.run.app"
```

Alternativa em duas etapas (Artifact Registry):

```bash
gcloud builds submit --tag gcr.io/SEU_PROJECT_ID/renegociaai
gcloud run deploy renegociaai \
  --image gcr.io/SEU_PROJECT_ID/renegociaai \
  --region southamerica-east1 \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars "..."
```

> Para variáveis sensíveis em produção, prefira **Secret Manager** + `--set-secrets` em vez de `--set-env-vars`.
> Como as variáveis `NEXT_PUBLIC_*` são embutidas no build, ao trocá-las é necessário **rebuildar** a imagem.

---

## 10. Limitações do MVP

- **Sem pagamento real:** o plano é controlado pelo campo `profiles.plan`; o `PaywallBanner` está pronto para integrar Stripe/Mercado Pago, mas o checkout ainda não existe.
- **Sem integração bancária:** a IA não fala com bancos, não puxa dados de Open Finance e não promete aprovação/desconto. Todos os números são **estimativas educacionais**.
- **Edição/exclusão de dívida** ainda não tem UI (as políticas RLS já existem no banco).
- **Chat sem streaming:** a resposta é um request único (sem token-by-token).
- **Sem testes automatizados** ainda.
- O lint roda com `next/core-web-vitals`; o build ignora lint (`eslint.ignoreDuringBuilds: true`) para não travar o deploy.

---

## 11. Próximos passos

1. **Monetização:** Stripe Checkout (planos Pro/Business) + webhook atualizando `profiles.plan`.
2. **CRUD completo de dívidas:** editar e excluir na interface.
3. **Streaming** das respostas do CFO de IA.
4. **Exportar relatório em PDF**.
5. **Testes** (unitários em `lib/finance/*` e e2e no fluxo de auth).
6. **Observabilidade:** logs estruturados e monitoramento de custo da OpenAI.

---

## Estrutura do projeto

```
app/                    # Rotas (App Router): landing, auth, dashboard, APIs
components/             # UI (shadcn), layout, debt, chat, report, simulator
lib/                    # supabase/, ai/ (CFO), finance/ (risco e cenários), utils
types/                  # Tipos do banco e domínio
supabase/migrations/    # 001_initial_schema.sql
Dockerfile              # Imagem standalone para Cloud Run
vercel.json             # Config de deploy na Vercel
```

---

Feito com Next.js 15, Supabase e OpenAI.
