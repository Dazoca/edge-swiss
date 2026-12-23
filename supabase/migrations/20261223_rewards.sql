-- Rewards: points with a monetary value, redeemable as a discount on tickets.
-- Earned by playing (paid orders), accuracy (judged picks), referrals and streaks (consecutive rounds).
-- Server authoritative: the ledger is append-only and written only by security-definer functions / service role.
-- Pure-TS mirror of every rule lives in src/lib/rewards.ts (unit tested); keep both in sync.

-- ── Settings (single row, editable in /admin/rewards) ──────────────────────────────────────────────
create table if not exists public.rewards_settings (
  id boolean primary key default true check (id),
  enabled boolean not null default true,                 -- master switch "Rewards enabled"
  point_value_cents integer not null default 10 check (point_value_cents between 1 and 10000),   -- 10 pts = R1.00
  play_cents_per_point integer not null default 200 check (play_cents_per_point > 0),            -- 1 pt per R2 paid
  accuracy_tiers jsonb not null default '[{"maxPx":10,"points":100},{"maxPx":25,"points":50},{"maxPx":50,"points":20},{"maxPx":100,"points":5}]',
  accuracy_reference_px integer not null default 800 check (accuracy_reference_px > 0),        -- accuracy % = 1 - d/ref
  referral_referrer_points integer not null default 200 check (referral_referrer_points >= 0),
  referral_referred_points integer not null default 100 check (referral_referred_points >= 0),
  streak_tiers jsonb not null default '[{"minStreak":2,"points":20},{"minStreak":3,"points":50},{"minStreak":5,"points":100}]',
  redeem_max_percent integer not null default 50 check (redeem_max_percent between 0 and 100),
  expiry_months integer not null default 12 check (expiry_months between 1 and 120),
  show_rank boolean not null default true,              -- "Top X% this round" on /account
  updated_at timestamptz not null default now()
);
insert into public.rewards_settings (id) values (true) on conflict do nothing;
alter table public.rewards_settings enable row level security;
drop policy if exists "rewards settings readable" on public.rewards_settings;
create policy "rewards settings readable" on public.rewards_settings for select to anon, authenticated using (true);

-- ── Ledger (append-only) ────────────────────────────────────────────────────────────────────────────
create table if not exists public.points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  delta integer not null check (delta <> 0),
  reason text not null check (reason in ('play','accuracy','referral_referrer','referral_referred','streak','redeem','redeem_reversal','refund_reversal','admin_adjust','expiry')),
  seq smallint not null default 1,                      -- re-hold / re-release of the same order's redemption
  order_id uuid references public.orders(id) on delete set null,
  ticket_id uuid references public.tickets(id) on delete set null,
  competition_id uuid references public.competitions(id) on delete set null,
  related_user_id uuid references public.users(id) on delete set null,
  note text,
  meta jsonb,
  expires_at timestamptz,                               -- set on earned (positive) points only
  created_by uuid,
  is_mock boolean not null default false,               -- seeded demo data (scripts/rewards-mock.mjs)
  created_at timestamptz not null default now()
);
create index if not exists points_ledger_user_idx on public.points_ledger (user_id, created_at desc);
-- Double-award guards
create unique index if not exists points_ledger_play_uq on public.points_ledger (order_id) where reason = 'play';
create unique index if not exists points_ledger_refund_uq on public.points_ledger (order_id) where reason = 'refund_reversal';
create unique index if not exists points_ledger_accuracy_uq on public.points_ledger (ticket_id) where reason = 'accuracy';
create unique index if not exists points_ledger_referrer_uq on public.points_ledger (related_user_id) where reason = 'referral_referrer';
create unique index if not exists points_ledger_referred_uq on public.points_ledger (user_id) where reason = 'referral_referred';
create unique index if not exists points_ledger_streak_uq on public.points_ledger (user_id, competition_id) where reason = 'streak';
create unique index if not exists points_ledger_redeem_uq on public.points_ledger (order_id, seq) where reason = 'redeem';
create unique index if not exists points_ledger_redeem_rev_uq on public.points_ledger (order_id, seq) where reason = 'redeem_reversal';

alter table public.points_ledger enable row level security;
drop policy if exists "own points ledger" on public.points_ledger;
create policy "own points ledger" on public.points_ledger for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.points_ledger from anon, authenticated;

create or replace function public.points_ledger_append_only() returns trigger language plpgsql as $$
begin
  if tg_op = 'UPDATE' then raise exception 'points_ledger is append-only'; end if;
  -- Deletes only for mock clean-up (is_mock rows) or account deletion cascades.
  if tg_op = 'DELETE' and not old.is_mock and coalesce(current_setting('rewards.allow_delete', true), '') <> 'on'
     and exists (select 1 from public.users where id = old.user_id) then
    raise exception 'points_ledger is append-only';
  end if;
  return old;
end $$;
drop trigger if exists points_ledger_append_only on public.points_ledger;
create trigger points_ledger_append_only before update or delete on public.points_ledger for each row execute function public.points_ledger_append_only();

-- ── Orders: redemption columns ──────────────────────────────────────────────────────────────────────
alter table public.orders add column if not exists points_redeemed integer not null default 0 check (points_redeemed >= 0);
alter table public.orders add column if not exists points_discount_cents bigint not null default 0 check (points_discount_cents >= 0);

alter table public.orders drop constraint if exists orders_discount_check;
alter table public.orders add constraint orders_discount_check check (discount_cents >= 0 and discount_cents <= subtotal_cents
  and points_discount_cents <= subtotal_cents - discount_cents
  and total_cents = subtotal_cents - discount_cents - credit_applied_cents - points_discount_cents);

-- Members may not set their own referrer / code.
create or replace function public.users_guard_referral() returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon')
     and (new.referred_by_user_id is distinct from old.referred_by_user_id or new.referral_code is distinct from old.referral_code) then
    raise exception 'referral fields are server-managed';
  end if;
  return new;
end $$;
drop trigger if exists users_guard_referral on public.users;
create trigger users_guard_referral before update on public.users for each row execute function public.users_guard_referral();

-- ── Helpers ─────────────────────────────────────────────────────────────────────────────────────────
create or replace function public.rewards_cfg() returns public.rewards_settings language sql stable security definer set search_path = public as $$
  select * from public.rewards_settings where id
$$;

create or replace function public.rewards_expiry_ts() returns timestamptz language sql stable security definer set search_path = public as $$
  select now() + make_interval(months => (select expiry_months from public.rewards_settings where id))
$$;

-- Earned rows = positive with an expiry. Everything else (redeem, reversals, clawbacks, expiry, negative adjusts) is "spent".
-- FIFO: spending consumes the oldest earned points first, so expired-but-unspent = max(0, expired_earned - spent).
create or replace function public.rewards_expire(p_user uuid) returns integer language plpgsql security definer set search_path = public as $$
declare earned_expired bigint; spent bigint; amt bigint;
begin
  perform pg_advisory_xact_lock(hashtext('rewards:' || p_user::text));
  select coalesce(sum(delta) filter (where delta > 0 and expires_at is not null and expires_at <= now()), 0),
         coalesce(-sum(delta) filter (where not (delta > 0 and expires_at is not null)), 0)
    into earned_expired, spent from points_ledger where user_id = p_user;
  amt := greatest(0, earned_expired - spent);
  if amt > 0 then
    insert into points_ledger (user_id, delta, reason, note) values (p_user, -amt, 'expiry', 'Points older than the expiry period');
  end if;
  return amt;
end $$;

create or replace function public.rewards_balance(p_user uuid) returns integer language sql stable security definer set search_path = public as $$
  select coalesce(sum(delta), 0)::int from public.points_ledger where user_id = p_user
$$;

create or replace function public.rewards_expire_all() returns integer language plpgsql security definer set search_path = public as $$
declare u uuid; n int := 0;
begin
  for u in select distinct user_id from points_ledger where expires_at <= now() loop
    n := n + rewards_expire(u);
  end loop;
  return n;
end $$;

-- Tier lookups (same rules as src/lib/rewards.ts)
create or replace function public.rewards_accuracy_points(p_dist double precision, p_tiers jsonb) returns integer language sql immutable as $$
  select coalesce((select (t->>'points')::int from jsonb_array_elements(p_tiers) t
                   where p_dist <= (t->>'maxPx')::double precision order by (t->>'maxPx')::double precision asc limit 1), 0)
$$;
create or replace function public.rewards_streak_points(p_streak int, p_tiers jsonb) returns integer language sql immutable as $$
  select coalesce((select (t->>'points')::int from jsonb_array_elements(p_tiers) t
                   where p_streak >= (t->>'minStreak')::int order by (t->>'minStreak')::int desc limit 1), 0)
$$;
create or replace function public.rewards_norm_email(e text) returns text language sql immutable as $$
  select case when split_part(lower(trim(e)), '@', 2) in ('gmail.com', 'googlemail.com')
    then replace(split_part(split_part(lower(trim(e)), '@', 1), '+', 1), '.', '') || '@gmail.com'
    else split_part(split_part(lower(trim(e)), '@', 1), '+', 1) || '@' || split_part(lower(trim(e)), '@', 2) end
$$;

-- Streak = consecutive rounds (competitions in opens_at order, ignoring drafts/cancelled) ending at p_comp with >=1 paid order.
create or replace function public.rewards_streak(p_user uuid, p_comp uuid) returns integer language plpgsql stable security definer set search_path = public as $$
declare c record; n int := 0; started boolean := false;
begin
  for c in select id, exists (select 1 from orders o where o.user_id = p_user and o.competition_id = cc.id and o.status = 'paid') as played
           from competitions cc
           where cc.status not in ('draft', 'cancelled')
             and cc.opens_at <= (select opens_at from competitions where id = p_comp)
           order by cc.opens_at desc, cc.number desc loop
    if not started then
      if c.id <> p_comp then continue; end if;
      started := true;
    end if;
    exit when not c.played;
    n := n + 1;
  end loop;
  return n;
end $$;

-- ── Order lifecycle → ledger ────────────────────────────────────────────────────────────────────────
create or replace function public.rewards_on_order_paid(p_order uuid) returns void language plpgsql security definer set search_path = public as $$
declare o orders; s rewards_settings; pts int; ref users; me users; paid_count int; streak int; held int;
begin
  select * into o from orders where id = p_order;
  if o.id is null or o.status <> 'paid' then return; end if;
  s := rewards_cfg();
  -- Redemption: points were held at order creation. If they were released (e.g. expired then paid late), hold again.
  if o.points_redeemed > 0 then
    select coalesce(-sum(delta), 0) into held from points_ledger where order_id = o.id and reason in ('redeem', 'redeem_reversal');
    if held = 0 then
      insert into points_ledger (user_id, delta, reason, order_id, seq, note)
      values (o.user_id, -o.points_redeemed, 'redeem', o.id, (select coalesce(max(seq), 0) + 1 from points_ledger where order_id = o.id and reason = 'redeem'), 'Re-held: order paid after release')
      on conflict do nothing;
    end if;
  end if;
  if not s.enabled then return; end if;
  -- Playing: 1 pt per R2 actually paid
  pts := floor(o.total_cents::numeric / s.play_cents_per_point)::int;
  if pts > 0 then
    insert into points_ledger (user_id, delta, reason, order_id, competition_id, expires_at, meta)
    values (o.user_id, pts, 'play', o.id, o.competition_id, rewards_expiry_ts(), jsonb_build_object('paid_cents', o.total_cents))
    on conflict do nothing;
  end if;
  -- Streak bonus: once per user per round
  streak := rewards_streak(o.user_id, o.competition_id);
  pts := rewards_streak_points(streak, s.streak_tiers);
  if pts > 0 then
    insert into points_ledger (user_id, delta, reason, order_id, competition_id, expires_at, meta)
    values (o.user_id, pts, 'streak', o.id, o.competition_id, rewards_expiry_ts(), jsonb_build_object('streak', streak))
    on conflict do nothing;
  end if;
  -- Referral: first paid order of a referred member
  select * into me from users where id = o.user_id;
  if me.referred_by_user_id is not null and me.referred_by_user_id <> me.id then
    select count(*) into paid_count from orders where user_id = me.id and status in ('paid', 'refunded');
    select * into ref from users where id = me.referred_by_user_id;
    if paid_count = 1 and ref.id is not null and ref.suspended_at is null
       and rewards_norm_email(ref.email) <> rewards_norm_email(me.email) then
      if s.referral_referrer_points > 0 then
        insert into points_ledger (user_id, delta, reason, order_id, related_user_id, expires_at)
        values (ref.id, s.referral_referrer_points, 'referral_referrer', o.id, me.id, rewards_expiry_ts()) on conflict do nothing;
      end if;
      if s.referral_referred_points > 0 then
        insert into points_ledger (user_id, delta, reason, order_id, related_user_id, expires_at)
        values (me.id, s.referral_referred_points, 'referral_referred', o.id, ref.id, rewards_expiry_ts()) on conflict do nothing;
      end if;
    end if;
  end if;
end $$;

-- Give back held points (order failed / cancelled / expired / refund_due / refunded). Idempotent per hold.
create or replace function public.rewards_release(p_order uuid, p_note text) returns void language plpgsql security definer set search_path = public as $$
declare o orders; held int;
begin
  select * into o from orders where id = p_order;
  if o.id is null or o.points_redeemed = 0 then return; end if;
  select coalesce(-sum(delta), 0) into held from points_ledger where order_id = o.id and reason in ('redeem', 'redeem_reversal');
  if held > 0 then
    insert into points_ledger (user_id, delta, reason, order_id, seq, note)
    values (o.user_id, held, 'redeem_reversal', o.id, (select coalesce(max(seq), 0) + 1 from points_ledger where order_id = o.id and reason = 'redeem_reversal'), p_note)
    on conflict do nothing;
  end if;
end $$;

-- Refund of a paid order: claw back the play award (accuracy/streak/referral stay — the round was played), return held points.
create or replace function public.rewards_on_order_refunded(p_order uuid) returns void language plpgsql security definer set search_path = public as $$
declare o orders; play int;
begin
  select * into o from orders where id = p_order;
  if o.id is null then return; end if;
  select coalesce(sum(delta), 0) into play from points_ledger where order_id = o.id and reason = 'play';
  if play > 0 then
    insert into points_ledger (user_id, delta, reason, order_id, competition_id, note)
    values (o.user_id, -play, 'refund_reversal', o.id, o.competition_id, 'Order refunded') on conflict do nothing;
  end if;
  perform rewards_release(o.id, 'Order refunded');
end $$;

create or replace function public.orders_rewards_trigger() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'paid' then perform rewards_on_order_paid(new.id);
    elsif new.status in ('failed', 'cancelled', 'expired', 'refund_due') and old.status <> 'paid' then perform rewards_release(new.id, 'Order ' || new.status);
    elsif new.status in ('refunded', 'refund_due') and old.status = 'paid' then perform rewards_on_order_refunded(new.id);
    end if;
  end if;
  return new;
end $$;
drop trigger if exists orders_rewards on public.orders;
create trigger orders_rewards after update of status on public.orders for each row execute function public.orders_rewards_trigger();

-- ── Accuracy: when a round's result is published ────────────────────────────────────────────────────
create or replace function public.rewards_award_accuracy(p_comp uuid) returns integer language plpgsql security definer set search_path = public as $$
declare s rewards_settings; jx double precision; jy double precision; t record; d double precision; pts int; n int := 0;
begin
  s := rewards_cfg();
  if not s.enabled then return 0; end if;
  select judged_x, judged_y into jx, jy from results where competition_id = p_comp and published_at is not null and judged_x is not null limit 1;
  if jx is null then return 0; end if;
  for t in select id, user_id, pick_x, pick_y from tickets where competition_id = p_comp and not voided and pick_x is not null loop
    d := sqrt(power(t.pick_x - jx, 2) + power(t.pick_y - jy, 2));
    pts := rewards_accuracy_points(d, s.accuracy_tiers);
    if pts > 0 then
      insert into points_ledger (user_id, delta, reason, ticket_id, competition_id, expires_at, meta)
      values (t.user_id, pts, 'accuracy', t.id, p_comp, rewards_expiry_ts(), jsonb_build_object('distance_px', round(d::numeric, 2)))
      on conflict do nothing;
      if found then n := n + 1; end if;
    end if;
  end loop;
  return n;
end $$;

create or replace function public.results_rewards_trigger() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.published_at is not null and (tg_op = 'INSERT' or old.published_at is null) then
    perform rewards_award_accuracy(new.competition_id);
  end if;
  return new;
end $$;
drop trigger if exists results_rewards on public.results;
create trigger results_rewards after insert or update of published_at on public.results for each row execute function public.results_rewards_trigger();

-- ── Checkout: optional points redemption (adds p_use_points; old 4-arg signature kept as a wrapper) ──
create or replace function public.rewards_apply_to_order(p_order uuid) returns jsonb language plpgsql security definer set search_path = public as $$
declare o orders; s rewards_settings; bal int; cap_cents bigint; pts int; cents bigint;
begin
  select * into o from orders where id = p_order for update;
  if o.status <> 'pending' or o.points_redeemed > 0 then
    return jsonb_build_object('points', o.points_redeemed, 'cents', o.points_discount_cents);
  end if;
  s := rewards_cfg();
  if not s.enabled then return jsonb_build_object('points', 0, 'cents', 0); end if;
  perform rewards_expire(o.user_id);
  bal := greatest(0, rewards_balance(o.user_id));
  cap_cents := floor((o.subtotal_cents - o.discount_cents) * s.redeem_max_percent / 100.0);
  pts := least(bal, floor(cap_cents::numeric / s.point_value_cents)::int);
  cents := least(pts::bigint * s.point_value_cents, o.total_cents);
  if pts <= 0 or cents <= 0 then return jsonb_build_object('points', 0, 'cents', 0); end if;
  insert into points_ledger (user_id, delta, reason, order_id, competition_id, seq, note)
  values (o.user_id, -pts, 'redeem', o.id, o.competition_id, 1, 'Ticket discount');
  update orders set points_redeemed = pts, points_discount_cents = cents, total_cents = total_cents - cents, updated_at = now() where id = o.id;
  return jsonb_build_object('points', pts, 'cents', cents);
end $$;

create or replace function public.checkout_create_order_v2(p_user uuid, p_idem text, p_provider text, p_lines jsonb, p_use_points boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r jsonb; o orders;
begin
  r := checkout_create_order(p_user, p_idem, p_provider, p_lines);
  if p_use_points and (r->>'status') = 'pending' and not coalesce((r->>'reused')::boolean, false) then
    perform rewards_apply_to_order((r->>'order_id')::uuid);
  end if;
  select * into o from orders where id = (r->>'order_id')::uuid;
  return r || jsonb_build_object('total_cents', o.total_cents, 'points_redeemed', o.points_redeemed, 'points_discount_cents', o.points_discount_cents);
end $$;
revoke execute on function public.checkout_create_order_v2(uuid, text, text, jsonb, boolean) from public, anon, authenticated;

-- ── Member view: everything /account needs, for auth.uid() only ─────────────────────────────────────
create or replace function public.my_rewards() returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); s rewards_settings; me users; spent bigint; soon bigint; res jsonb;
  picks jsonb; rounds jsonb; best jsonb; rank jsonb; latest uuid; streak int := 0; crow record;
begin
  if uid is null then raise exception 'Sign in first'; end if;
  s := rewards_cfg();
  perform rewards_expire(uid);
  select * into me from users where id = uid;
  if me.referral_code is null then
    loop
      begin
        update users set referral_code = upper(substr(translate(md5(random()::text || clock_timestamp()::text), '01', ''), 1, 7)) where id = uid returning * into me;
        exit;
      exception when unique_violation then null;
      end;
    end loop;
  end if;
  select coalesce(-sum(delta) filter (where not (delta > 0 and expires_at is not null)), 0) into spent from points_ledger where user_id = uid;
  select greatest(0, coalesce(sum(delta) filter (where delta > 0 and expires_at is not null and expires_at <= now() + interval '30 days'), 0) - spent) into soon from points_ledger where user_id = uid;

  -- Picks with distance only where the round's result is published ("revealed after judging")
  with jr as (
    select distinct on (competition_id) competition_id, judged_x, judged_y, published_at from results
    where published_at is not null and judged_x is not null order by competition_id, published_at
  ), p as (
    select t.id, t.number, t.competition_id, t.pick_x, t.pick_y, t.locked_at, c.number as round_number, c.title, c.opens_at as opens,
           jr.judged_x, jr.judged_y,
           case when jr.competition_id is not null then sqrt(power(t.pick_x - jr.judged_x, 2) + power(t.pick_y - jr.judged_y, 2)) end as dist
    from tickets t join competitions c on c.id = t.competition_id left join jr on jr.competition_id = t.competition_id
    where t.user_id = uid and not t.voided and t.pick_x is not null
  )
  select coalesce(jsonb_agg(jsonb_build_object('round', round_number, 'title', title, 'competition_id', competition_id, 'picks', n, 'judged', judged, 'avg_distance', avg_d, 'best_distance', best_d, 'avg_accuracy', acc, 'judged_picks', jn, 'opens', opens) order by opens), '[]'),
         (select count(*) from p)
    into rounds, picks
  from (select competition_id, round_number, title, opens, count(*) n, bool_or(dist is not null) judged, avg(dist) avg_d, min(dist) best_d,
          avg(greatest(0, 1 - dist / s.accuracy_reference_px)) * 100 acc, count(dist) jn from p group by 1, 2, 3, 4) g;

  select to_jsonb(b) into best from (
    select t.id, t.number, t.pick_x as x, t.pick_y as y, jr.judged_x as jx, jr.judged_y as jy, c.number as round, c.title,
           sqrt(power(t.pick_x - jr.judged_x, 2) + power(t.pick_y - jr.judged_y, 2)) as distance,
           gi.public_image_path as image, gi.width_px as w, gi.height_px as h
    from tickets t join competitions c on c.id = t.competition_id
    join lateral (select judged_x, judged_y from results where competition_id = t.competition_id and published_at is not null and judged_x is not null limit 1) jr on true
    left join lateral (select public_image_path, width_px, height_px from game_images where competition_id = t.competition_id limit 1) gi on true
    where t.user_id = uid and not t.voided and t.pick_x is not null
    order by 9 asc limit 1) b;

  -- Rank in the latest published round: Top X% by best pick
  if s.show_rank then
    select r.competition_id into latest from results r where r.published_at is not null and r.judged_x is not null
      and exists (select 1 from tickets where competition_id = r.competition_id and user_id = uid and not voided)
      order by r.published_at desc limit 1;
    if latest is not null then
      with jr as (select judged_x, judged_y from results where competition_id = latest and published_at is not null and judged_x is not null limit 1),
      u as (select t.user_id, min(sqrt(power(t.pick_x - jr.judged_x, 2) + power(t.pick_y - jr.judged_y, 2))) d
            from tickets t, jr where t.competition_id = latest and not t.voided and t.pick_x is not null group by 1),
      rk as (select user_id, rank() over (order by d) rnk, count(*) over () total from u)
      select jsonb_build_object('round', (select number from competitions where id = latest), 'rank', rnk, 'players', total,
                                'top_percent', greatest(1, ceil(rnk * 100.0 / total))) into rank from rk where user_id = uid;
    end if;
  end if;

  -- Current streak: consecutive rounds up to the latest round with a paid entry (0 if the latest open round was skipped)
  for crow in select cc.id, exists (select 1 from orders o where o.user_id = uid and o.competition_id = cc.id and o.status = 'paid') played,
                  cc.status from competitions cc where cc.status not in ('draft', 'cancelled', 'scheduled')
           order by cc.opens_at desc, cc.number desc loop
    if not crow.played then
      if streak = 0 and crow.status = 'live' then continue; end if;  -- current round not entered yet: streak still alive
      exit;
    end if;
    streak := streak + 1;
  end loop;

  res := jsonb_build_object(
    'settings', jsonb_build_object('enabled', s.enabled, 'point_value_cents', s.point_value_cents, 'play_cents_per_point', s.play_cents_per_point,
      'accuracy_tiers', s.accuracy_tiers, 'accuracy_reference_px', s.accuracy_reference_px, 'referral_referrer_points', s.referral_referrer_points,
      'referral_referred_points', s.referral_referred_points, 'streak_tiers', s.streak_tiers, 'redeem_max_percent', s.redeem_max_percent,
      'expiry_months', s.expiry_months, 'show_rank', s.show_rank),
    'balance', rewards_balance(uid),
    'expiring_soon', least(soon, greatest(0, rewards_balance(uid))),
    'next_expiry', (select min(expires_at) from points_ledger where user_id = uid and delta > 0 and expires_at > now()),
    'earned_total', (select coalesce(sum(delta), 0) from points_ledger where user_id = uid and delta > 0 and expires_at is not null),
    'ledger', (select coalesce(jsonb_agg(to_jsonb(l) order by l.created_at desc), '[]') from (
        select id, delta, reason, note, created_at, expires_at, competition_id, order_id from points_ledger where user_id = uid order by created_at desc limit 12) l),
    'referral', jsonb_build_object('code', me.referral_code,
        'count', (select count(*) from points_ledger where user_id = uid and reason = 'referral_referrer'),
        'points', (select coalesce(sum(delta), 0) from points_ledger where user_id = uid and reason = 'referral_referrer')),
    'stats', jsonb_build_object('total_picks', picks, 'rounds', rounds, 'rounds_played', jsonb_array_length(rounds), 'streak', streak),
    'best', best,
    'rank', rank);
  return res;
end $$;
revoke execute on function public.my_rewards() from public, anon;
grant execute on function public.my_rewards() to authenticated;

-- Internal functions: service role only
do $$ declare f text; begin
  foreach f in array array['rewards_expire(uuid)', 'rewards_expire_all()', 'rewards_on_order_paid(uuid)', 'rewards_release(uuid, text)',
    'rewards_on_order_refunded(uuid)', 'rewards_award_accuracy(uuid)', 'rewards_apply_to_order(uuid)', 'rewards_balance(uuid)',
    'rewards_streak(uuid, uuid)', 'rewards_cfg()', 'rewards_expiry_ts()'] loop
    execute format('revoke execute on function public.%s from public, anon, authenticated', f);
  end loop;
end $$;
