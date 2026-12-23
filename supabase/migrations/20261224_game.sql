-- Game layer: practice mode, daily challenge, levels (XP). Skill + participation only, never spend.
-- The judged pool NEVER includes an un-judged / active round: only rounds with a published judged centre
-- whose competition is closed out (not live/scheduled/closed/judging/verifying) and past its close time.

alter table public.rewards_settings
  add column if not exists daily_points_enabled boolean not null default true,
  add column if not exists daily_points integer not null default 5 check (daily_points between 0 and 100),
  add column if not exists practice_xp_daily_cap integer not null default 5 check (practice_xp_daily_cap between 0 and 50),
  add column if not exists level_tiers jsonb not null default
    '[{"name":"Rookie","minXp":0},{"name":"Marksman","minXp":150},{"name":"Sharpshooter","minXp":500},{"name":"Elite","minXp":1200}]'::jsonb;

-- Ledger: new reason 'daily', at most once per user per SAST day.
alter table public.points_ledger drop constraint if exists points_ledger_reason_check;
alter table public.points_ledger add constraint points_ledger_reason_check check (reason in
  ('play','accuracy','referral_referrer','referral_referred','streak','redeem','redeem_reversal','refund_reversal','admin_adjust','expiry','daily'));
create unique index if not exists points_ledger_daily_uq on public.points_ledger (user_id, ((meta->>'day'))) where reason = 'daily';

create table if not exists public.daily_plays (
  user_id uuid not null references public.users(id) on delete cascade,
  day date not null,
  competition_id uuid not null references public.competitions(id),
  pick_x integer not null,
  pick_y integer not null,
  distance_px numeric not null,
  accuracy numeric not null,
  points integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.daily_plays enable row level security;
drop policy if exists "own daily plays" on public.daily_plays;
create policy "own daily plays" on public.daily_plays for select to authenticated using (user_id = auth.uid());

create table if not exists public.practice_plays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  day date not null,
  competition_id uuid references public.competitions(id),
  distance_px numeric not null,
  accuracy numeric not null,
  created_at timestamptz not null default now()
);
create index if not exists practice_plays_user_day on public.practice_plays (user_id, day);
alter table public.practice_plays enable row level security;
drop policy if exists "own practice plays" on public.practice_plays;
create policy "own practice plays" on public.practice_plays for select to authenticated using (user_id = auth.uid());
-- No insert/update/delete policies: writes only via the security-definer functions below.

create or replace function public.game_today() returns date language sql stable as $$
  select (now() at time zone 'Africa/Johannesburg')::date
$$;

-- The judged pool (internal: includes centres). Not granted to clients.
create or replace function public.game_pool() returns table (competition_id uuid, number text, title text, image text, w int, h int, jx numeric, jy numeric)
language sql stable security definer set search_path = public as $$
  select c.id, c.number, c.title, gi.public_image_path, coalesce(gi.width_px, 3200), coalesce(gi.height_px, 2133), r.judged_x, r.judged_y
  from competitions c
  join lateral (select judged_x, judged_y from results where competition_id = c.id and published_at is not null and judged_x is not null
                order by published_at limit 1) r on true
  join lateral (select public_image_path, width_px, height_px from game_images where competition_id = c.id limit 1) gi on true
  where c.status::text not in ('live', 'scheduled', 'closed', 'judging', 'verifying', 'cancelled')
    and c.closes_at < now()
    and gi.public_image_path is not null
  order by c.closes_at, c.id
$$;
revoke all on function public.game_pool() from public, anon, authenticated;

-- Deterministic daily index: days since epoch mod pool size (mirrored in src/lib/game.ts dailyIndex()).
create or replace function public.game_daily_round(p_day date) returns table (competition_id uuid, number text, title text, image text, w int, h int, jx numeric, jy numeric)
language sql stable security definer set search_path = public as $$
  with p as (select *, row_number() over () - 1 as i, count(*) over () as n from public.game_pool())
  select competition_id, number, title, image, w, h, jx, jy from p where i = ((p_day - date '1970-01-01') % n)
$$;
revoke all on function public.game_daily_round(date) from public, anon, authenticated;

-- Practice: list photos (no centres).
create or replace function public.practice_rounds() returns table (competition_id uuid, number text, title text, image text, w int, h int)
language sql stable security definer set search_path = public as $$
  select competition_id, number, title, image, w, h from public.game_pool()
$$;
grant execute on function public.practice_rounds() to anon, authenticated;

-- Practice: submit one pick, get the centre back. XP stored only for signed-in players (capped per day in XP maths).
create or replace function public.practice_play(p_comp uuid, p_x int, p_y int) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare g record; d numeric; acc numeric; ref int := coalesce((rewards_cfg()).accuracy_reference_px, 800);
begin
  select * into g from public.game_pool() where competition_id = p_comp;
  if g is null then raise exception 'Not a practice round'; end if;
  d := sqrt(power(p_x - g.jx, 2) + power(p_y - g.jy, 2));
  acc := greatest(0, 1 - d / ref) * 100;
  if auth.uid() is not null then
    insert into practice_plays (user_id, day, competition_id, distance_px, accuracy) values (auth.uid(), game_today(), p_comp, d, acc);
  end if;
  return jsonb_build_object('jx', g.jx, 'jy', g.jy, 'distance', d, 'accuracy', acc, 'stored', auth.uid() is not null);
end $$;
revoke all on function public.practice_play(uuid, int, int) from public;
grant execute on function public.practice_play(uuid, int, int) to anon, authenticated;

-- Daily: today's photo (no centre unless already played).
create or replace function public.daily_today() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare g record; mine daily_plays; t date := game_today();
begin
  select * into g from public.game_daily_round(t);
  if g is null then return null; end if;
  if auth.uid() is not null then select * into mine from daily_plays where user_id = auth.uid() and day = t; end if;
  return jsonb_build_object('day', t, 'competition_id', g.competition_id, 'number', g.number, 'title', g.title, 'image', g.image, 'w', g.w, 'h', g.h,
    'played', mine.user_id is not null,
    'mine', case when mine.user_id is not null then jsonb_build_object('x', mine.pick_x, 'y', mine.pick_y, 'jx', g.jx, 'jy', g.jy,
      'distance', mine.distance_px, 'accuracy', mine.accuracy, 'points', mine.points) end);
end $$;
grant execute on function public.daily_today() to anon, authenticated;

-- Daily: one pick per account per SAST day, server-enforced (PK + unique ledger index).
create or replace function public.daily_play(p_x int, p_y int) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); t date := game_today(); g record; s rewards_settings; d numeric; acc numeric; pts int := 0; x int; y int;
begin
  if uid is null then raise exception 'Sign in first'; end if;
  if exists (select 1 from users where id = uid and (is_excluded or suspended_at is not null)) then raise exception 'Account not eligible'; end if;
  select * into g from public.game_daily_round(t);
  if g is null then raise exception 'No daily challenge today'; end if;
  s := rewards_cfg();
  x := least(g.w - 1, greatest(0, p_x)); y := least(g.h - 1, greatest(0, p_y));
  d := sqrt(power(x - g.jx, 2) + power(y - g.jy, 2));
  acc := greatest(0, 1 - d / s.accuracy_reference_px) * 100;
  if s.enabled and s.daily_points_enabled and s.daily_points > 0 then pts := s.daily_points; end if;
  begin
    insert into daily_plays (user_id, day, competition_id, pick_x, pick_y, distance_px, accuracy, points) values (uid, t, g.competition_id, x, y, d, acc, pts);
  exception when unique_violation then raise exception 'Already played today';
  end;
  if pts > 0 then
    insert into points_ledger (user_id, delta, reason, competition_id, expires_at, meta, note)
    values (uid, pts, 'daily', g.competition_id, rewards_expiry_ts(), jsonb_build_object('day', t), 'Daily challenge');
  end if;
  return jsonb_build_object('x', x, 'y', y, 'jx', g.jx, 'jy', g.jy, 'distance', d, 'accuracy', acc, 'points', pts);
end $$;
revoke all on function public.daily_play(int, int) from public, anon;
grant execute on function public.daily_play(int, int) to authenticated;

-- Daily leaderboard: top 10 by distance (display names only) + caller's rank.
create or replace function public.daily_leaderboard(p_day date default null) returns jsonb
language sql stable security definer set search_path = public as $$
  with d as (select coalesce(p_day, game_today()) as day),
  r as (
    select dp.user_id, dp.distance_px, dp.accuracy, dp.created_at,
           trim(coalesce(nullif(u.first_name, ''), 'Player') || ' ' || coalesce(left(nullif(u.last_name, ''), 1) || '.', '')) as name,
           rank() over (order by dp.distance_px, dp.created_at) as rnk, count(*) over () as total
    from daily_plays dp join users u on u.id = dp.user_id, d where dp.day = d.day)
  select jsonb_build_object('day', (select day from d), 'players', coalesce((select max(total) from r), 0),
    'top', coalesce((select jsonb_agg(jsonb_build_object('rank', rnk, 'name', name, 'distance', round(distance_px, 1), 'accuracy', round(accuracy, 1), 'me', user_id = auth.uid()) order by rnk) from r where rnk <= 10), '[]'),
    'me', (select jsonb_build_object('rank', rnk, 'distance', round(distance_px, 1), 'accuracy', round(accuracy, 1)) from r where user_id = auth.uid()))
$$;
grant execute on function public.daily_leaderboard(date) to anon, authenticated;

-- XP inputs for the signed-in player (the maths lives in src/lib/game.ts, unit tested).
create or replace function public.my_game() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when auth.uid() is null then null else jsonb_build_object(
    'level_tiers', (select level_tiers from rewards_settings where id),
    'practice_cap', (select practice_xp_daily_cap from rewards_settings where id),
    'practice_days', coalesce((select jsonb_agg(jsonb_build_object('day', day, 'n', n)) from (select day, count(*) n from practice_plays where user_id = auth.uid() group by day) p), '[]'),
    'daily', coalesce((select jsonb_agg(jsonb_build_object('day', day, 'accuracy', accuracy) order by day) from daily_plays where user_id = auth.uid()), '[]'),
    'today', game_today()) end
$$;
grant execute on function public.my_game() to authenticated;

-- Latest judged round the player had a pick in: their best pick there (drives the one-time auto reveal).
create or replace function public.my_latest_reveal() returns jsonb
language sql stable security definer set search_path = public as $$
  select to_jsonb(b) from (
    select c.id as competition_id, c.number as round, c.title, t.number, t.pick_x as x, t.pick_y as y, r.judged_x as jx, r.judged_y as jy,
           sqrt(power(t.pick_x - r.judged_x, 2) + power(t.pick_y - r.judged_y, 2)) as distance,
           gi.public_image_path as image, gi.width_px as w, gi.height_px as h, r.published_at
    from tickets t join competitions c on c.id = t.competition_id
    join lateral (select judged_x, judged_y, published_at from results where competition_id = t.competition_id and published_at is not null and judged_x is not null order by published_at limit 1) r on true
    left join lateral (select public_image_path, width_px, height_px from game_images where competition_id = t.competition_id limit 1) gi on true
    where t.user_id = auth.uid() and not t.voided and t.pick_x is not null
    order by r.published_at desc, 9 asc limit 1) b
$$;
grant execute on function public.my_latest_reveal() to authenticated;
