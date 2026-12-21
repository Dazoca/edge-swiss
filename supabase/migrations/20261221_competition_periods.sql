-- Competition periods (owner decision 2026-12-21).
-- A row in `competitions` is now a competition PERIOD: one game image, one judging, one result, one winner.
-- The prizes on offer in a period live in `competition_prizes`, each with its own ticket price.
-- Every ticket is bought against one prize of the period; the closest ticket across the whole period wins
-- the prize that ticket was bought for. At most one period is 'live' at a time.
-- Backup of the pre-migration rows: /Users/GARCIA/Projects/edge-swiss-backup-20261221/ (outside the repo).

begin;

-- 0) Safety: this restructure is only allowed while there is no player history.
do $$ begin
  if exists (select 1 from tickets) or exists (select 1 from orders) or exists (select 1 from results)
     or exists (select 1 from judge_marks) or exists (select 1 from cart_items) or exists (select 1 from winners) then
    raise exception 'competition_periods: refusing to consolidate, player data exists';
  end if;
end $$;

-- 1) Consolidate the per-prize rows into ONE live period: the lowest-numbered live row is kept as the period,
--    every other live row's prize moves into it with its own ticket price.
create temp table _keep on commit drop as
  select id from competitions where status = 'live' and archived_at is null order by number limit 1;

update competition_prizes cp set ticket_price_cents = coalesce(cp.ticket_price_cents, c.ticket_price_cents)
  from competitions c where c.id = cp.competition_id;

insert into competition_prizes (competition_id, prize_id, ticket_price_cents)
select (select id from _keep), cp.prize_id, cp.ticket_price_cents
from competitions c join competition_prizes cp on cp.competition_id = c.id
where c.status = 'live' and c.archived_at is null and c.id <> (select id from _keep)
  and not exists (select 1 from competition_prizes x where x.competition_id = (select id from _keep) and x.prize_id = cp.prize_id);

-- The redundant per-prize rows (live duplicates and the scheduled one-prize rows) have no tickets, orders,
-- results or marks (checked above), so they are deleted with their links and placeholder game images.
-- Their prizes stay in the catalogue, ready to be added to a future period.
delete from competition_prizes where competition_id not in (select id from _keep);
delete from game_images where competition_id not in (select id from _keep);
delete from competitions where id not in (select id from _keep);

update competitions set title = 'Competition ' || number where id in (select id from _keep) and coalesce(title, '') = '';

-- 2) Period-level ticket price is gone: the price lives on each prize in the period.
alter table competitions alter column ticket_price_cents drop not null;
alter table competitions alter column ticket_price_cents drop default;
comment on table competitions is 'Competition PERIOD: one game image, judging, result and winner; prizes in competition_prizes.';
comment on column competitions.ticket_price_cents is 'Legacy, unused: ticket prices are per prize in competition_prizes.';

-- 3) At most one live period.
create unique index if not exists competitions_one_live on competitions ((true)) where status = 'live' and archived_at is null;

-- 4) Prizes in a period: one row per prize, priced, optionally capped per person.
alter table competition_prizes alter column ticket_price_cents set not null;
alter table competition_prizes add constraint competition_prizes_price_check check (ticket_price_cents >= 0);
alter table competition_prizes add column if not exists max_paid_tickets_per_person integer
  check (max_paid_tickets_per_person is null or max_paid_tickets_per_person >= 1);
alter table competition_prizes add column if not exists sort_order integer not null default 0;
alter table competition_prizes add constraint competition_prizes_period_prize_uq unique (competition_id, prize_id);
comment on column competition_prizes.max_paid_tickets_per_person is 'Optional per-prize cap; the period cap (competitions.max_paid_tickets_per_person) always applies.';

-- 5) Every ticket (and basket line) is for a prize that is in its period.
alter table tickets alter column prize_id set not null;
alter table tickets add constraint tickets_period_prize_fk foreign key (competition_id, prize_id)
  references competition_prizes (competition_id, prize_id);
create index if not exists tickets_competition_prize_idx on tickets (competition_id, prize_id);
alter table cart_items alter column prize_id set not null;
alter table cart_items add constraint cart_items_period_prize_fk foreign key (competition_id, prize_id)
  references competition_prizes (competition_id, prize_id) on delete cascade;

-- 6) The result and the winner record which prize was won (the winning ticket's prize).
alter table results add column if not exists prize_id uuid references prizes (id);
alter table winners add column if not exists prize_id uuid references prizes (id);

-- 7) Ticket counts per prize in a period (public: counts only).
create or replace view prize_ticket_counts as
  select competition_id, prize_id, count(*)::integer as tickets_sold from tickets where not voided group by 1, 2;
grant select on prize_ticket_counts to anon, authenticated;

-- 8) Make one period live, atomically. Any other live period is closed (or put back to scheduled).
create or replace function set_active_period(p_id uuid, p_others text default 'closed')
returns jsonb language plpgsql security definer set search_path = public as $$
declare prev uuid[];
begin
  if p_others not in ('closed', 'scheduled') then raise exception 'p_others must be closed or scheduled'; end if;
  perform 1 from competitions where status = 'live' for update;
  if not exists (select 1 from competitions where id = p_id and archived_at is null) then
    raise exception 'period not found or archived';
  end if;
  if not exists (select 1 from competition_prizes where competition_id = p_id) then
    raise exception 'a period needs at least one prize before it can go live';
  end if;
  select coalesce(array_agg(id), '{}') into prev from competitions where status = 'live' and id <> p_id;
  update competitions set status = p_others where status = 'live' and id <> p_id;
  update competitions set status = 'live' where id = p_id;
  return jsonb_build_object('live', p_id, 'deactivated', to_jsonb(prev), 'others_now', p_others);
end $$;
revoke all on function set_active_period(uuid, text) from public, anon, authenticated;

-- 9) Picks: prize column + prize filter. The rank always spans the whole period.
drop function if exists admin_ticket_picks(uuid, text, uuid, text, text, integer, integer);
create function admin_ticket_picks(p_competition uuid, p_search text default null, p_user uuid default null,
  p_sort text default 'created', p_dir text default 'desc', p_limit integer default 50, p_offset integer default 0,
  p_prize uuid default null)
returns table(id uuid, number text, user_id uuid, email text, first_name text, last_name text, pick_x integer, pick_y integer,
  locked_at timestamptz, voided boolean, distance double precision, rank bigint, prize_id uuid, prize_name text, total bigint)
language sql stable security definer set search_path = public as $function$
  with r as (
    select judged_x::float8 as jx, judged_y::float8 as jy from results
    where competition_id = p_competition and judged_x is not null
  ), base as (
    select t.id, t.number, t.user_id, u.email, u.first_name, u.last_name, t.pick_x, t.pick_y, t.locked_at, t.voided,
      case when r.jx is null then null else sqrt(power(t.pick_x - r.jx, 2) + power(t.pick_y - r.jy, 2)) end as distance,
      t.prize_id, trim(coalesce(p.brand, '') || ' ' || coalesce(p.model, '')) as prize_name
    from tickets t left join users u on u.id = t.user_id left join prizes p on p.id = t.prize_id left join r on true
    where t.competition_id = p_competition
  ), ranked as (
    select b.id, b.number, b.user_id, b.email, b.first_name, b.last_name, b.pick_x, b.pick_y, b.locked_at, b.voided, b.distance,
      case when b.voided or b.distance is null then null
      else rank() over (partition by (b.voided or b.distance is null) order by b.distance) end as rank,
      b.prize_id, b.prize_name
    from base b
  ), q as (
    select '%' || replace(replace(replace(coalesce(p_search, ''), '\', '\\'), '%', '\%'), '_', '\_') || '%' as pat
  ), filtered as (
    select f.* from ranked f, q
    where (p_user is null or f.user_id = p_user)
      and (p_prize is null or f.prize_id = p_prize)
      and (coalesce(p_search, '') = '' or f.email ilike q.pat or f.number ilike q.pat
        or (f.first_name || ' ' || f.last_name) ilike q.pat or f.prize_name ilike q.pat)
  )
  select f.*, count(*) over () as total from filtered f
  order by
    case when p_dir = 'asc' then case p_sort when 'x' then f.pick_x::float8 when 'y' then f.pick_y::float8
      when 'distance' then f.distance when 'rank' then f.rank::float8 end end asc nulls last,
    case when p_dir <> 'asc' then case p_sort when 'x' then f.pick_x::float8 when 'y' then f.pick_y::float8
      when 'distance' then f.distance when 'rank' then f.rank::float8 end end desc nulls last,
    case when p_dir = 'asc' then case p_sort when 'ticket' then f.number when 'player' then f.email when 'prize' then f.prize_name end end asc,
    case when p_dir <> 'asc' then case p_sort when 'ticket' then f.number when 'player' then f.email when 'prize' then f.prize_name end end desc,
    case when p_dir = 'asc' then f.locked_at end asc,
    case when p_dir <> 'asc' then f.locked_at end desc,
    f.id
  limit least(greatest(p_limit, 1), 500) offset greatest(p_offset, 0)
$function$;
revoke all on function admin_ticket_picks(uuid, text, uuid, text, text, integer, integer, uuid) from public, anon, authenticated;

commit;
