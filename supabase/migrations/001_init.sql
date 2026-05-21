-- ============================================================
-- One Peak Financial Dashboard — Initial Schema
-- ============================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────
-- 1. SUBSCRIPTIONS
-- ─────────────────────────────────────────
create table if not exists subscriptions (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  category    text not null default 'Other',
  owner       text not null check (owner in ('abdel', 'zakaria', 'shared')),
  amount      numeric(10,2) not null default 0,
  billing_day integer not null default 1 check (billing_day between 1 and 31),
  frequency   text not null default 'monthly' check (frequency in ('monthly', 'quarterly', 'yearly')),
  status      text not null default 'active' check (status in ('active', 'paused')),
  notes       text,
  created_at  timestamptz default now()
);

alter table subscriptions enable row level security;

create policy "Authenticated users can read subscriptions"
  on subscriptions for select
  to authenticated
  using (true);

create policy "Authenticated users can insert subscriptions"
  on subscriptions for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update subscriptions"
  on subscriptions for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete subscriptions"
  on subscriptions for delete
  to authenticated
  using (true);

-- ─────────────────────────────────────────
-- 2. CLIENTS
-- ─────────────────────────────────────────
create table if not exists clients (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null,
  status             text not null default 'active' check (status in ('active', 'pending', 'completed')),
  contract_type      text not null default 'Project',
  start_date         date not null,
  total_amount       numeric(10,2) not null default 0,
  paid_amount        numeric(10,2) not null default 0,
  next_payment_date  date,
  notes              text,
  created_at         timestamptz default now()
);

alter table clients enable row level security;

create policy "Authenticated users can read clients"
  on clients for select
  to authenticated
  using (true);

create policy "Authenticated users can insert clients"
  on clients for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update clients"
  on clients for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete clients"
  on clients for delete
  to authenticated
  using (true);

-- ─────────────────────────────────────────
-- 3. EXPENSES
-- ─────────────────────────────────────────
create table if not exists expenses (
  id              uuid primary key default gen_random_uuid(),
  description     text not null,
  paid_by         text not null check (paid_by in ('abdel', 'zakaria')),
  amount          numeric(10,2) not null default 0,
  share_abdel     numeric(10,2) not null default 0,
  share_zakaria   numeric(10,2) not null default 0,
  category        text not null default 'Other',
  date            date not null default current_date,
  created_at      timestamptz default now()
);

alter table expenses enable row level security;

create policy "Authenticated users can read expenses"
  on expenses for select
  to authenticated
  using (true);

create policy "Authenticated users can insert expenses"
  on expenses for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update expenses"
  on expenses for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete expenses"
  on expenses for delete
  to authenticated
  using (true);

-- ─────────────────────────────────────────
-- 4. TREASURY (monthly history)
-- ─────────────────────────────────────────
create table if not exists treasury (
  id               uuid primary key default gen_random_uuid(),
  month            text not null unique,  -- format: YYYY-MM
  opening_balance  numeric(10,2) not null default 0,
  income           numeric(10,2) not null default 0,
  expenses_total   numeric(10,2) not null default 0,
  closing_balance  numeric(10,2) not null default 0,
  updated_at       timestamptz default now()
);

alter table treasury enable row level security;

create policy "Authenticated users can read treasury"
  on treasury for select
  to authenticated
  using (true);

create policy "Authenticated users can insert treasury"
  on treasury for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update treasury"
  on treasury for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete treasury"
  on treasury for delete
  to authenticated
  using (true);

-- ─────────────────────────────────────────
-- 5. TREASURY_CURRENT (single-row live balance)
-- ─────────────────────────────────────────
create table if not exists treasury_current (
  id               uuid primary key default gen_random_uuid(),
  current_balance  numeric(10,2) not null default 0,
  updated_at       timestamptz default now()
);

alter table treasury_current enable row level security;

create policy "Authenticated users can read treasury_current"
  on treasury_current for select
  to authenticated
  using (true);

create policy "Authenticated users can insert treasury_current"
  on treasury_current for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update treasury_current"
  on treasury_current for update
  to authenticated
  using (true)
  with check (true);

-- Seed initial row for treasury_current
insert into treasury_current (current_balance, updated_at)
values (0, now())
on conflict do nothing;
