-- Retention notifications: web push subscriptions, a send log with dedupe, a public activity feed (safe fields only)
-- and server-side welcome-back data. Responsible play: notices are only about results, the daily challenge and closing rounds.

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  endpoint text not null unique,
  keys jsonb not null,               -- { p256dh, auth }
  user_agent text,
  created_at timestamptz not null default now(),
  last_used timestamptz
);
create index if not exists push_subscriptions_user on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security;
drop policy if exists "own push subs select" on public.push_subscriptions;
create policy "own push subs select" on public.push_subscriptions for select to authenticated using (user_id = auth.uid());
drop policy if exists "own push subs insert" on public.push_subscriptions;
create policy "own push subs insert" on public.push_subscriptions for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "own push subs delete" on public.push_subscriptions;
create policy "own push subs delete" on public.push_subscriptions for delete to authenticated using (user_id = auth.uid());

-- One row per notice per user. dedupe_key is unique so the same notice can never be sent twice.
create table if not exists public.notification_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  kind text not null check (kind in ('results', 'daily', 'closing', 'test')),
  dedupe_key text not null unique,
  competition_id uuid references public.competitions(id) on delete set null,
  title text,
  url text,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'no_subscription')),
  delivered integer not null default 0,
  day date not null default ((now() at time zone 'Africa/Johannesburg')::date),
  created_at timestamptz not null default now()
);
create index if not exists notification_log_user_day on public.notification_log (user_id, day);
alter table public.notification_log enable row level security;
-- No policies: service role only.

-- Real players only: no mock accounts, no excluded/suspended/anonymised accounts.
create or replace function public.notify_real_user(p_email text, p_excluded boolean, p_suspended timestamptz, p_anon timestamptz) returns boolean
language sql immutable as $$
  select coalesce(p_email, '') not ilike '%@mock.edge-swiss.test' and not coalesce(p_excluded, false) and p_suspended is null and p_anon is null
$$;

-- Public activity feed. Exposes ONLY: first name, last initial, round label, ticket count, daily distance, milestone, timestamp.
-- Never surname, email, ids. Test-provider orders and mock accounts are always excluded (one database serves preview + prod).
create or replace function public.public_activity() returns jsonb
language sql stable security definer set search_path = public as $$
  with real_orders as (
    select o.id, o.competition_id, o.paid_at, u.first_name, u.last_name
    from orders o join users u on u.id = o.user_id
    where o.status = 'paid' and o.provider <> 'test' and o.paid_at > now() - interval '7 days'
      and notify_real_user(u.email, u.is_excluded, u.suspended_at, u.anonymised_at)
  ),
  orders_ev as (
    select 'order' as kind, ro.paid_at as at,
           nullif(split_part(trim(coalesce(ro.first_name, '')), ' ', 1), '') as first,
           nullif(left(trim(coalesce(ro.last_name, '')), 1), '') as initial,
           coalesce(nullif(c.title, ''), 'Round ' || c.number) as round,
           (select count(*) from tickets t where t.order_id = ro.id and not t.voided)::int as tickets,
           null::int as distance, null::int as milestone, null::date as day
    from real_orders ro join competitions c on c.id = ro.competition_id
    order by ro.paid_at desc limit 20
  ),
  daily_ev as (
    select 'daily' as kind, dp.created_at as at,
           nullif(split_part(trim(coalesce(u.first_name, '')), ' ', 1), '') as first,
           nullif(left(trim(coalesce(u.last_name, '')), 1), '') as initial,
           null::text as round, null::int as tickets, round(dp.distance_px)::int as distance, null::int as milestone, dp.day
    from daily_plays dp join users u on u.id = dp.user_id
    where dp.created_at > now() - interval '7 days' and dp.distance_px <= 150
      and notify_real_user(u.email, u.is_excluded, u.suspended_at, u.anonymised_at)
    order by dp.created_at desc limit 10
  ),
  real_tix as (
    select t.competition_id, t.locked_at, row_number() over (partition by t.competition_id order by t.locked_at, t.id) as n
    from tickets t join orders o on o.id = t.order_id join users u on u.id = t.user_id
    where not t.voided and o.status = 'paid' and o.provider <> 'test'
      and notify_real_user(u.email, u.is_excluded, u.suspended_at, u.anonymised_at)
  ),
  milestone_ev as (
    select 'milestone' as kind, rt.locked_at as at, null::text as first, null::text as initial,
           coalesce(nullif(c.title, ''), 'Round ' || c.number) as round, null::int as tickets, null::int as distance, rt.n::int as milestone, null::date as day
    from real_tix rt join competitions c on c.id = rt.competition_id
    where rt.n in (100, 500, 1000, 2500, 5000, 10000) and rt.locked_at > now() - interval '7 days'
  ),
  allev as (select * from orders_ev union all select * from daily_ev union all select * from milestone_ev)
  select jsonb_build_object('today', game_today(), 'events',
    coalesce((select jsonb_agg(to_jsonb(a) order by a.at desc) from allev a), '[]'::jsonb))
$$;
revoke all on function public.public_activity() from public;
grant execute on function public.public_activity() to anon, authenticated;

-- Welcome-back data for one player (service role only; the API passes the verified member id).
create or replace function public.welcome_data(p_user uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'first_name', (select first_name from users where id = p_user),
    'created_at', (select created_at from users where id = p_user),
    'today', game_today(),
    'results', (select to_jsonb(x) from (
        select c.id as competition_id, c.number as round, c.title, c.slug, r.published_at
        from results r join competitions c on c.id = r.competition_id
        where r.published_at is not null and r.published_at > now() - interval '7 days'
          and exists (select 1 from tickets t where t.competition_id = c.id and t.user_id = p_user and not t.voided)
        order by r.published_at desc limit 1) x),
    'daily_available', (select count(*) > 0 from game_daily_round(game_today())),
    'daily_days', coalesce((select jsonb_agg(day order by day) from daily_plays where user_id = p_user), '[]'::jsonb),
    'closing', (select to_jsonb(x) from (
        select c.id as competition_id, c.number as round, c.title, c.slug, c.closes_at,
               (select count(*) from cart_items ci where ci.user_id = p_user and ci.competition_id = c.id and ci.pick_x is null)::int as unplaced
        from competitions c
        where c.status = 'live' and c.closes_at > now() and c.closes_at <= now() + interval '48 hours'
          and exists (select 1 from tickets t where t.competition_id = c.id and t.user_id = p_user and not t.voided)
          and exists (select 1 from cart_items ci where ci.user_id = p_user and ci.competition_id = c.id and ci.pick_x is null)
        order by c.closes_at limit 1) x),
    'points_expiring', least(
        greatest(0, rewards_balance(p_user)),
        coalesce((select sum(delta) from points_ledger where user_id = p_user and delta > 0 and expires_at > now() and expires_at <= now() + interval '14 days'), 0))::int,
    'points_expire_at', (select min(expires_at) from points_ledger where user_id = p_user and delta > 0 and expires_at > now() and expires_at <= now() + interval '14 days')
  )
$$;
revoke all on function public.welcome_data(uuid) from public, anon, authenticated;
