-- Standalone DDL for Projects & Payment Requests Tables
-- Run this in Supabase Dashboard -> SQL Editor -> New Query

-- 1. Projects Table (key queryable columns + full JSONB payload for rich nested data)
create table if not exists public.projects (
  id text primary key,
  reference_code text not null,
  project_name text not null,
  customer_name text not null,
  customer_email text,
  customer_phone text not null,
  site_address text not null,
  status text not null default 'initiated',
  project_health text not null default 'active',
  current_step_index integer not null default 0,
  grand_total numeric not null default 0,
  site_engineer_name text,
  architect_name text,
  builder_read boolean not null default false,
  builder_note text not null default '',
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Payment Requests Table (linked to projects)
create table if not exists public.payment_requests (
  id text primary key,
  project_id text not null references public.projects(id) on delete cascade,
  reference_code text not null,
  project_name text not null,
  customer_name text not null,
  email text not null,
  reason text not null,
  note text,
  amount numeric not null,
  status text not null default 'pending' check (status in ('pending', 'completed', 'withdrawn')),
  payment_method text,
  payment_reference text,
  sent_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists idx_payment_requests_project_id
  on public.payment_requests(project_id);

-- 3. Grant Table Privileges to Supabase API Roles
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.projects to anon, authenticated;
grant select, insert, update, delete on public.payment_requests to anon, authenticated;

-- 4. Enable Row Level Security (RLS) & Starter Policies
alter table public.projects enable row level security;
alter table public.payment_requests enable row level security;

drop policy if exists "Allow public read projects" on public.projects;
create policy "Allow public read projects"
  on public.projects for select using (true);

drop policy if exists "Allow public insert projects" on public.projects;
create policy "Allow public insert projects"
  on public.projects for insert with check (true);

drop policy if exists "Allow public update projects" on public.projects;
create policy "Allow public update projects"
  on public.projects for update using (true);

drop policy if exists "Allow public read payment_requests" on public.payment_requests;
create policy "Allow public read payment_requests"
  on public.payment_requests for select using (true);

drop policy if exists "Allow public insert payment_requests" on public.payment_requests;
create policy "Allow public insert payment_requests"
  on public.payment_requests for insert with check (true);

drop policy if exists "Allow public update payment_requests" on public.payment_requests;
create policy "Allow public update payment_requests"
  on public.payment_requests for update using (true);
