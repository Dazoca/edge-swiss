-- Admin allowlist, is_admin() helper, admin_audit log.
-- Add an admin:   insert into public.admins (user_id, email, role)
--                 select id, email, 'admin' from auth.users where lower(email) = lower('someone@example.com')
--                 on conflict (user_id) do update set role = excluded.role;
-- Remove:         delete from public.admins where lower(email) = lower('someone@example.com');
-- (The person must have signed in once via magic link so an auth.users row exists.)

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'admin' check (role in ('admin','judge','viewer')),
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;
drop policy if exists "admin reads own row" on public.admins;
create policy "admin reads own row" on public.admins for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid() and a.role = 'admin');
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

create table if not exists public.admin_audit (
  id bigint generated always as identity primary key,
  admin_user_id uuid references auth.users(id) on delete set null,
  admin_email text,
  action text not null,
  target text,
  payload jsonb,
  at timestamptz not null default now()
);
create index if not exists admin_audit_at_idx on public.admin_audit (at desc);
alter table public.admin_audit enable row level security;
revoke all on public.admin_audit from anon, authenticated;
-- service role only (written by server routes after requireAdmin()).

insert into public.admins (user_id, email, role)
select id, email, 'admin' from auth.users where lower(email) = 'dario@millicrowd.com'
on conflict (user_id) do nothing;
