-- ============================================================================
-- RenegociaAI CFO — Schema inicial
-- Tabelas, índices, Row Level Security (RLS) e trigger de criação de profile.
-- Idempotente: pode ser reexecutado com segurança.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- profiles
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  company_name text,
  user_type text,
  plan text not null default 'free',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- debt_cases
-- ----------------------------------------------------------------------------
create table if not exists public.debt_cases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  case_name text,
  creditor text,
  debt_type text,
  original_amount numeric,
  current_balance numeric,
  monthly_payment numeric,
  interest_rate numeric,
  is_overdue boolean not null default false,
  overdue_days integer not null default 0,
  collateral_type text,
  person_type text,
  monthly_revenue numeric,
  monthly_expenses numeric,
  max_monthly_payment numeric,
  goal text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists debt_cases_user_id_idx on public.debt_cases (user_id);
create index if not exists debt_cases_created_at_idx on public.debt_cases (created_at desc);

-- ----------------------------------------------------------------------------
-- ai_analyses
-- ----------------------------------------------------------------------------
create table if not exists public.ai_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  debt_case_id uuid references public.debt_cases (id) on delete set null,
  input_data jsonb,
  ai_response text,
  risk_level text,
  recommended_strategy text,
  created_at timestamptz not null default now()
);

create index if not exists ai_analyses_user_id_idx on public.ai_analyses (user_id);
create index if not exists ai_analyses_debt_case_id_idx on public.ai_analyses (debt_case_id);
create index if not exists ai_analyses_created_at_idx on public.ai_analyses (created_at desc);

-- ----------------------------------------------------------------------------
-- chat_messages
-- ----------------------------------------------------------------------------
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  debt_case_id uuid references public.debt_cases (id) on delete set null,
  role text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_user_id_idx on public.chat_messages (user_id);
create index if not exists chat_messages_debt_case_id_idx on public.chat_messages (debt_case_id);

-- ----------------------------------------------------------------------------
-- usage_limits
-- ----------------------------------------------------------------------------
create table if not exists public.usage_limits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  month text not null,
  diagnosis_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists usage_limits_user_month_idx
  on public.usage_limits (user_id, month);

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.debt_cases enable row level security;
alter table public.ai_analyses enable row level security;
alter table public.chat_messages enable row level security;
alter table public.usage_limits enable row level security;

-- profiles ---------------------------------------------------------------------
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- debt_cases -------------------------------------------------------------------
drop policy if exists "debt_cases_select_own" on public.debt_cases;
create policy "debt_cases_select_own" on public.debt_cases
  for select using (auth.uid() = user_id);

drop policy if exists "debt_cases_insert_own" on public.debt_cases;
create policy "debt_cases_insert_own" on public.debt_cases
  for insert with check (auth.uid() = user_id);

drop policy if exists "debt_cases_update_own" on public.debt_cases;
create policy "debt_cases_update_own" on public.debt_cases
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "debt_cases_delete_own" on public.debt_cases;
create policy "debt_cases_delete_own" on public.debt_cases
  for delete using (auth.uid() = user_id);

-- ai_analyses ------------------------------------------------------------------
drop policy if exists "ai_analyses_select_own" on public.ai_analyses;
create policy "ai_analyses_select_own" on public.ai_analyses
  for select using (auth.uid() = user_id);

drop policy if exists "ai_analyses_insert_own" on public.ai_analyses;
create policy "ai_analyses_insert_own" on public.ai_analyses
  for insert with check (auth.uid() = user_id);

drop policy if exists "ai_analyses_delete_own" on public.ai_analyses;
create policy "ai_analyses_delete_own" on public.ai_analyses
  for delete using (auth.uid() = user_id);

-- chat_messages ----------------------------------------------------------------
drop policy if exists "chat_messages_select_own" on public.chat_messages;
create policy "chat_messages_select_own" on public.chat_messages
  for select using (auth.uid() = user_id);

drop policy if exists "chat_messages_insert_own" on public.chat_messages;
create policy "chat_messages_insert_own" on public.chat_messages
  for insert with check (auth.uid() = user_id);

drop policy if exists "chat_messages_delete_own" on public.chat_messages;
create policy "chat_messages_delete_own" on public.chat_messages
  for delete using (auth.uid() = user_id);

-- usage_limits -----------------------------------------------------------------
drop policy if exists "usage_limits_select_own" on public.usage_limits;
create policy "usage_limits_select_own" on public.usage_limits
  for select using (auth.uid() = user_id);

drop policy if exists "usage_limits_insert_own" on public.usage_limits;
create policy "usage_limits_insert_own" on public.usage_limits
  for insert with check (auth.uid() = user_id);

drop policy if exists "usage_limits_update_own" on public.usage_limits;
create policy "usage_limits_update_own" on public.usage_limits
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================================
-- Função utilitária: updated_at automático
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists debt_cases_set_updated_at on public.debt_cases;
create trigger debt_cases_set_updated_at
  before update on public.debt_cases
  for each row execute function public.set_updated_at();

drop trigger if exists usage_limits_set_updated_at on public.usage_limits;
create trigger usage_limits_set_updated_at
  before update on public.usage_limits
  for each row execute function public.set_updated_at();

-- ============================================================================
-- Trigger: cria um profile automaticamente após o signup
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, company_name, user_type)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'company_name',
    new.raw_user_meta_data ->> 'user_type'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- Função: incrementa a contagem de uso do mês de forma atômica
-- Retorna a contagem atualizada.
-- ============================================================================
create or replace function public.increment_diagnosis_usage(p_month text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  insert into public.usage_limits (user_id, month, diagnosis_count)
  values (auth.uid(), p_month, 1)
  on conflict (user_id, month)
  do update set diagnosis_count = public.usage_limits.diagnosis_count + 1,
                updated_at = now()
  returning diagnosis_count into v_count;

  return v_count;
end;
$$;
