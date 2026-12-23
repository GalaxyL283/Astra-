-- ASTRA NØVA MK–IV: private AI narrative quota accounting.
-- Additive migration. Stores usage timestamps only, never prompts or generated lessons.
-- Apply to the same Supabase project as the authenticated ASTRA Edge Function.

begin;

create table if not exists public.astra_ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null default 'narrative' check (action = 'narrative'),
  created_at timestamptz not null default now()
);

create index if not exists astra_ai_usage_user_created_idx
  on public.astra_ai_usage (user_id, created_at desc);

alter table public.astra_ai_usage enable row level security;

-- No student, teacher, administrator or anonymous client policy is created.
-- Only the server-side Edge Function service client can read/write quota records.
revoke all on table public.astra_ai_usage from public, anon, authenticated;
grant select, insert, delete on table public.astra_ai_usage to service_role;

create or replace function public.consume_astra_ai_narrative_quota(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  minute_count integer;
  day_count integer;
begin
  if p_user_id is null then
    return false;
  end if;

  -- Serialise concurrent requests for one account before checking/inserting usage.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));

  -- Keep only a short usage history; no prompt or response content is retained.
  delete from public.astra_ai_usage
  where user_id = p_user_id
    and created_at < now() - interval '7 days';

  select
    count(*) filter (where created_at >= now() - interval '1 minute'),
    count(*) filter (where created_at >= now() - interval '1 day')
  into minute_count, day_count
  from public.astra_ai_usage
  where user_id = p_user_id
    and action = 'narrative';

  -- Initial per-account safeguard: 3 calls/minute and 25 calls/day.
  if minute_count >= 3 or day_count >= 25 then
    return false;
  end if;

  insert into public.astra_ai_usage (user_id, action)
  values (p_user_id, 'narrative');

  return true;
end;
$$;

revoke all on function public.consume_astra_ai_narrative_quota(uuid) from public, anon, authenticated;
grant execute on function public.consume_astra_ai_narrative_quota(uuid) to service_role;

comment on table public.astra_ai_usage is
  'ASTRA NØVA rate-limit timestamps only; no prompt or generated lesson content is stored.';

commit;
