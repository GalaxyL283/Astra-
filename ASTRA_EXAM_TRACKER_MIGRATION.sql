-- ASTRA NØVA: GOD-only class examination schedules + private student marks.
-- Safe/additive migration. Does not modify auth.users, profiles, existing exams, or login functions.

begin;

-- The GOD account is identified by its immutable, unique ASTRA username.
-- SECURITY DEFINER lets the helper check profiles without RLS recursion.
create or replace function public.is_god()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and upper(btrim(coalesce(p.username, ''))) = 'GOD_3713'
  );
$$;
revoke all on function public.is_god() from public;
grant execute on function public.is_god() to authenticated;

-- Resolve only the signed-in user's own class without relying on client-side profile reads.
create or replace function public.current_user_class()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.class_name
  from public.profiles p
  where p.id = auth.uid()
  limit 1;
$$;
revoke all on function public.current_user_class() from public;
grant execute on function public.current_user_class() to authenticated;

create table if not exists public.class_exam_schedules (
  id uuid primary key default gen_random_uuid(),
  class_name text not null check (btrim(class_name) <> ''),
  exam_title text not null check (btrim(exam_title) <> ''),
  subject_name text not null check (btrim(subject_name) <> ''),
  exam_date date not null,
  max_marks numeric(7,2) check (max_marks is null or max_marks > 0),
  notes text not null default '',
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (class_name, exam_title, subject_name, exam_date)
);

create index if not exists class_exam_schedules_class_date_idx
  on public.class_exam_schedules (class_name, exam_date);

create table if not exists public.class_exam_results (
  id uuid primary key default gen_random_uuid(),
  schedule_id uuid not null references public.class_exam_schedules(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  obtained_marks numeric(7,2) not null check (obtained_marks >= 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (schedule_id, user_id)
);

create index if not exists class_exam_results_user_idx
  on public.class_exam_results (user_id, updated_at desc);

alter table public.class_exam_schedules enable row level security;
alter table public.class_exam_results enable row level security;

grant select, insert, update, delete on public.class_exam_schedules to authenticated;
grant select, insert, update, delete on public.class_exam_results to authenticated;

-- Only GOD can publish, edit or delete shared dates. A student can read only their class.
drop policy if exists "class exam schedule read own class or god" on public.class_exam_schedules;
create policy "class exam schedule read own class or god"
  on public.class_exam_schedules for select to authenticated
  using (
    public.is_god()
    or class_name = public.current_user_class()
  );

drop policy if exists "class exam schedule god insert" on public.class_exam_schedules;
create policy "class exam schedule god insert"
  on public.class_exam_schedules for insert to authenticated
  with check (public.is_god() and created_by = auth.uid());

drop policy if exists "class exam schedule god update" on public.class_exam_schedules;
create policy "class exam schedule god update"
  on public.class_exam_schedules for update to authenticated
  using (public.is_god())
  with check (public.is_god() and created_by = auth.uid());

drop policy if exists "class exam schedule god delete" on public.class_exam_schedules;
create policy "class exam schedule god delete"
  on public.class_exam_schedules for delete to authenticated
  using (public.is_god());

-- Every signed-in user sees and edits only their own mark rows, including GOD's personal marks.
drop policy if exists "class exam results read own" on public.class_exam_results;
create policy "class exam results read own"
  on public.class_exam_results for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "class exam results insert own visible schedule" on public.class_exam_results;
create policy "class exam results insert own visible schedule"
  on public.class_exam_results for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.class_exam_schedules s
      where s.id = schedule_id
        and (public.is_god() or s.class_name = public.current_user_class())
    )
  );

drop policy if exists "class exam results update own visible schedule" on public.class_exam_results;
create policy "class exam results update own visible schedule"
  on public.class_exam_results for update to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.class_exam_schedules s
      where s.id = schedule_id
        and (public.is_god() or s.class_name = public.current_user_class())
    )
  );

drop policy if exists "class exam results delete own" on public.class_exam_results;
create policy "class exam results delete own"
  on public.class_exam_results for delete to authenticated
  using (user_id = auth.uid());

-- Ensure personal marks cannot exceed the published maximum or refer to another class.
create or replace function public.guard_class_exam_result()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_class text;
  v_max numeric(7,2);
  v_user_class text;
begin
  if new.user_id is distinct from auth.uid() then
    raise exception 'You can only save your own examination marks.';
  end if;

  select s.class_name, s.max_marks
    into v_class, v_max
    from public.class_exam_schedules s
   where s.id = new.schedule_id;

  if not found then
    raise exception 'The published examination schedule was not found.';
  end if;

  v_user_class := public.current_user_class();

  if not public.is_god() and v_class is distinct from v_user_class then
    raise exception 'You can only enter marks for your own class schedule.';
  end if;

  if v_max is not null and new.obtained_marks > v_max then
    raise exception 'Obtained marks cannot exceed the published maximum marks.';
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists class_exam_result_guard on public.class_exam_results;
create trigger class_exam_result_guard
  before insert or update on public.class_exam_results
  for each row execute function public.guard_class_exam_result();

-- Add last-updated timestamps automatically to published schedules.
create or replace function public.touch_class_exam_schedule()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists class_exam_schedule_touch on public.class_exam_schedules;
create trigger class_exam_schedule_touch
  before update on public.class_exam_schedules
  for each row execute function public.touch_class_exam_schedule();

notify pgrst, 'reload schema';
commit;
