-- ASTRA NØVA MK–IV: account-scoped daily tasks.
-- Additive migration. Does not alter existing tables, accounts, passwords or auth functions.
-- Apply only to the configured Supabase project after taking the normal database backup.

begin;

create table if not exists public.astra_daily_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 180),
  due_date date,
  priority text not null default 'normal'
    check (priority in ('high', 'normal', 'low')),
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists astra_daily_tasks_user_created_idx
  on public.astra_daily_tasks (user_id, created_at desc);

create index if not exists astra_daily_tasks_user_due_idx
  on public.astra_daily_tasks (user_id, due_date);

alter table public.astra_daily_tasks enable row level security;

drop policy if exists "astra_daily_tasks_select_own" on public.astra_daily_tasks;
create policy "astra_daily_tasks_select_own"
  on public.astra_daily_tasks
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "astra_daily_tasks_insert_own" on public.astra_daily_tasks;
create policy "astra_daily_tasks_insert_own"
  on public.astra_daily_tasks
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "astra_daily_tasks_update_own" on public.astra_daily_tasks;
create policy "astra_daily_tasks_update_own"
  on public.astra_daily_tasks
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "astra_daily_tasks_delete_own" on public.astra_daily_tasks;
create policy "astra_daily_tasks_delete_own"
  on public.astra_daily_tasks
  for delete
  to authenticated
  using (auth.uid() = user_id);

revoke all on table public.astra_daily_tasks from anon, public;
grant select, insert, update, delete on table public.astra_daily_tasks to authenticated;

create or replace function public.set_astra_daily_tasks_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists astra_daily_tasks_set_updated_at on public.astra_daily_tasks;
create trigger astra_daily_tasks_set_updated_at
  before update on public.astra_daily_tasks
  for each row
  execute function public.set_astra_daily_tasks_updated_at();

comment on table public.astra_daily_tasks is
  'ASTRA NØVA MK–IV personal tasks. RLS restricts every row to its owning authenticated user.';

commit;
