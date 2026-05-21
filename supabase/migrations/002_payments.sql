-- ─────────────────────────────────────────
-- Client Payments log
-- ─────────────────────────────────────────
create table if not exists client_payments (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references clients(id) on delete cascade,
  amount      numeric(10,2) not null,
  date        date not null default current_date,
  type        text not null default 'one_shot' check (type in ('monthly', 'one_shot')),
  notes       text,
  created_at  timestamptz default now()
);

alter table client_payments enable row level security;

create policy "Authenticated users can read client_payments"
  on client_payments for select to authenticated using (true);

create policy "Authenticated users can insert client_payments"
  on client_payments for insert to authenticated with check (true);

create policy "Authenticated users can update client_payments"
  on client_payments for update to authenticated using (true) with check (true);

create policy "Authenticated users can delete client_payments"
  on client_payments for delete to authenticated using (true);
