-- Ping initial schema. Run once in the project's SQL Editor.
begin;
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (username ~ '^[a-z0-9_]{3,24}$'),
  contact_email text check (contact_email is null or (char_length(contact_email) <= 254 and contact_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$')),
  email_subject text check (char_length(email_subject) <= 100),
  email_message text check (char_length(email_message) <= 500),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (contact_email, email_subject, email_message) on public.profiles to authenticated;
create policy "Read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- The trigger creates the profile atomically with signup, before email confirmation.
create function public.create_ping_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username)
  values (new.id, lower(trim(new.raw_user_meta_data->>'username')));
  return new;
end;
$$;
revoke all on function public.create_ping_profile() from public, anon, authenticated;
create trigger on_ping_user_created after insert on auth.users
for each row execute function public.create_ping_profile();

-- Only username availability is public. Contact details are never returned.
create function public.username_available(candidate text) returns boolean
language sql stable security definer set search_path = '' as $$
  select candidate ~ '^[a-z0-9_]{3,24}$'
    and not exists (select 1 from public.profiles where username = candidate);
$$;
revoke all on function public.username_available(text) from public;
grant execute on function public.username_available(text) to anon, authenticated;
commit;
