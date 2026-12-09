-- ASTRA NØVA V6: username sign-in and GOD-managed temporary passwords.
-- Run once in Supabase Dashboard -> SQL Editor.
-- This does NOT change emails, user IDs, roles, accounts, or existing passwords.

begin;

alter table public.profiles
  add column if not exists must_change_password boolean not null default false;

-- Edge Function username-login needs a private lookup of username -> Auth email.
-- The account_roster table remains inaccessible to anon/authenticated browser clients.
grant usage on schema public to service_role;
grant select (username, email) on table public.account_roster to service_role;

-- Privileged Edge Function operations only; never expose service_role in GitHub.
grant select (id, username, display_name, role, class_name, must_change_password)
  on table public.profiles to service_role;
grant update (must_change_password) on table public.profiles to service_role;

-- A normal signed-in user cannot disable their own first-login password-change requirement.
create or replace function public.guard_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() = old.id then
    if new.role is distinct from old.role
       or new.username is distinct from old.username
       or new.class_name is distinct from old.class_name
       or new.admission_no is distinct from old.admission_no
       or new.house is distinct from old.house
       or new.subject is distinct from old.subject
       or new.must_change_password is distinct from old.must_change_password then
      raise exception 'Only an administrator can change protected account fields.';
    end if;
  elsif auth.uid() is not null and not public.is_admin() then
    raise exception 'Only an administrator can edit another profile.';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

commit;
