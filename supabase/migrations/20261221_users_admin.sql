-- Step 6: user management. Suspension flag (+ auth ban), POPIA anonymisation marker, admin search RPC, RLS blocks for suspended members.
alter table public.users add column if not exists suspended_at timestamptz;
alter table public.users add column if not exists suspended_reason text;
alter table public.users add column if not exists anonymised_at timestamptz;
create index if not exists users_created_at_idx on public.users (created_at desc);
create index if not exists users_suspended_at_idx on public.users (suspended_at) where suspended_at is not null;
create index if not exists audit_log_entity_idx on public.audit_log (entity, entity_id, created_at desc);

-- True when the signed-in member exists and is not suspended. Used by RLS.
create or replace function public.member_active() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.users u where u.id = (select auth.uid()) and u.suspended_at is null);
$$;
revoke all on function public.member_active() from public, anon;
grant execute on function public.member_active() to authenticated, service_role;

-- Suspended members cannot edit their profile.
drop policy if exists "member updates own profile" on public.users;
create policy "member updates own profile" on public.users for update to authenticated
  using (id = (select auth.uid()) and public.member_active())
  with check (id = (select auth.uid()) and public.member_active());

-- Restrictive guards: whatever member write policies are added later for play/checkout/entry, a suspended member is refused.
do $$
declare t text;
begin
  foreach t in array array['tickets','cart_items','orders','credit_ledger','verifications'] loop
    execute format('drop policy if exists "suspended members blocked" on public.%I', t);
    execute format('create policy "suspended members blocked" on public.%I as restrictive for all to authenticated using (public.member_active()) with check (public.member_active())', t);
  end loop;
end $$;

-- Admin list: server-side search, filters, sort, pagination. Service role only.
create or replace function public.admin_users(
  p_q text default '', p_verified text default '', p_suspended text default '', p_tickets text default '',
  p_from date default null, p_to date default null, p_sort text default 'created', p_dir text default 'desc',
  p_limit int default 50, p_offset int default 0
) returns jsonb language sql stable security definer set search_path = public as $$
  with base as (
    select u.id, u.email, u.phone, u.first_name, u.last_name, u.created_at, u.suspended_at, u.anonymised_at,
      exists (select 1 from verifications v where v.user_id = u.id and v.type in ('id_number','id_document') and v.status = 'verified') as verified,
      (select count(*) from tickets t where t.user_id = u.id and not coalesce(t.voided,false))::int as tickets
    from users u
    where (coalesce(p_q,'') = '' or u.email ilike '%'||p_q||'%' or u.phone ilike '%'||p_q||'%'
           or (u.first_name||' '||u.last_name) ilike '%'||p_q||'%')
      and (p_from is null or u.created_at >= (p_from::timestamp at time zone 'Africa/Johannesburg'))
      and (p_to is null or u.created_at < ((p_to + 1)::timestamp at time zone 'Africa/Johannesburg'))
      and (coalesce(p_suspended,'') = '' or (p_suspended = 'yes') = (u.suspended_at is not null))
  ), f as (
    select * from base
    where (coalesce(p_verified,'') = '' or (p_verified = 'yes') = verified)
      and (coalesce(p_tickets,'') = '' or (p_tickets = 'yes') = (tickets > 0))
  )
  select jsonb_build_object(
    'total', (select count(*) from f),
    'rows', coalesce((select jsonb_agg(to_jsonb(r)) from (
      select * from f order by
        case when p_sort = 'name' and p_dir = 'asc' then lower(last_name||' '||first_name) end asc,
        case when p_sort = 'name' and p_dir <> 'asc' then lower(last_name||' '||first_name) end desc,
        case when p_sort = 'email' and p_dir = 'asc' then email end asc,
        case when p_sort = 'email' and p_dir <> 'asc' then email end desc,
        case when p_sort = 'tickets' and p_dir = 'asc' then tickets end asc,
        case when p_sort = 'tickets' and p_dir <> 'asc' then tickets end desc,
        case when p_dir = 'asc' then created_at end asc,
        created_at desc, id
      limit greatest(1, least(p_limit, 200)) offset greatest(0, p_offset)) r), '[]'::jsonb),
    'counts', jsonb_build_object(
      'total', (select count(*) from users),
      'verified', (select count(distinct user_id) from verifications where type in ('id_number','id_document') and status = 'verified'),
      'suspended', (select count(*) from users where suspended_at is not null),
      'last7', (select count(*) from users where created_at >= now() - interval '7 days'))
  );
$$;
revoke all on function public.admin_users(text,text,text,text,date,date,text,text,int,int) from public, anon, authenticated;
grant execute on function public.admin_users(text,text,text,text,date,date,text,text,int,int) to service_role;
