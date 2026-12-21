-- Admin step 4: player coordinates (/admin/competitions/[id]/picks).
-- Server-side search / sort / paginate and aggregate stats over tickets, so the page scales to tens of
-- thousands of picks. Callable by the service role only (admin auth deferred; TODO(auth)).

create index if not exists tickets_competition_locked_idx on public.tickets (competition_id, locked_at, id);
create index if not exists tickets_competition_user_idx on public.tickets (competition_id, user_id);

-- One page of picks. distance/rank are against the judged point in results (null until computed).
-- Rank is over non-voided tickets, equal distances share a rank (1, 2, 2, 4), like src/lib/judging.ts.
create or replace function public.admin_ticket_picks(
  p_competition uuid, p_search text default null, p_user uuid default null,
  p_sort text default 'created', p_dir text default 'desc', p_limit int default 50, p_offset int default 0)
returns table (id uuid, number text, user_id uuid, email text, first_name text, last_name text,
  pick_x int, pick_y int, locked_at timestamptz, voided boolean, distance double precision, rank bigint, total bigint)
language sql stable security definer set search_path = public as $$
  with r as (
    select judged_x::float8 as jx, judged_y::float8 as jy from results
    where competition_id = p_competition and judged_x is not null
  ), base as (
    select t.id, t.number, t.user_id, u.email, u.first_name, u.last_name, t.pick_x, t.pick_y, t.locked_at, t.voided,
      case when r.jx is null then null else sqrt(power(t.pick_x - r.jx, 2) + power(t.pick_y - r.jy, 2)) end as distance
    from tickets t left join users u on u.id = t.user_id left join r on true
    where t.competition_id = p_competition
  ), ranked as (
    select b.*, case when b.voided or b.distance is null then null
      else rank() over (partition by (b.voided or b.distance is null) order by b.distance) end as rank
    from base b
  ), q as (
    select '%' || replace(replace(replace(coalesce(p_search, ''), '\', '\\'), '%', '\%'), '_', '\_') || '%' as pat
  ), filtered as (
    select f.* from ranked f, q
    where (p_user is null or f.user_id = p_user)
      and (coalesce(p_search, '') = '' or f.email ilike q.pat or f.number ilike q.pat
        or (f.first_name || ' ' || f.last_name) ilike q.pat)
  )
  select f.*, count(*) over () as total from filtered f
  order by
    case when p_dir = 'asc' then case p_sort when 'x' then f.pick_x::float8 when 'y' then f.pick_y::float8
      when 'distance' then f.distance when 'rank' then f.rank::float8 end end asc nulls last,
    case when p_dir <> 'asc' then case p_sort when 'x' then f.pick_x::float8 when 'y' then f.pick_y::float8
      when 'distance' then f.distance when 'rank' then f.rank::float8 end end desc nulls last,
    case when p_dir = 'asc' then case p_sort when 'ticket' then f.number when 'player' then f.email end end asc,
    case when p_dir <> 'asc' then case p_sort when 'ticket' then f.number when 'player' then f.email end end desc,
    case when p_dir = 'asc' then f.locked_at end asc,
    case when p_dir <> 'asc' then f.locked_at end desc,
    f.id
  limit least(greatest(p_limit, 1), 500) offset greatest(p_offset, 0)
$$;

-- Summary stats + a density grid (cell x cell image pixels) over the non-voided picks.
create or replace function public.admin_ticket_pick_stats(p_competition uuid, p_cell int default 32)
returns jsonb language sql stable security definer set search_path = public as $$
  with t as (select pick_x::float8 as x, pick_y::float8 as y, user_id from tickets where competition_id = p_competition and not voided),
  s as (
    select count(*) as n, count(distinct user_id) as players, avg(x) as mx, avg(y) as my,
      percentile_cont(0.5) within group (order by x) as medx, percentile_cont(0.5) within group (order by y) as medy,
      stddev_pop(x) as sx, stddev_pop(y) as sy, min(x) as minx, max(x) as maxx, min(y) as miny, max(y) as maxy
    from t
  ),
  d as (select avg(sqrt(power(t.x - s.mx, 2) + power(t.y - s.my, 2))) as mean_dist from t, s),
  g as (
    select floor(x / greatest(p_cell, 1))::int as cx, floor(y / greatest(p_cell, 1))::int as cy, count(*) as c
    from t group by 1, 2
  )
  select jsonb_build_object(
    'total', (select count(*) from tickets where competition_id = p_competition),
    'voided', (select count(*) from tickets where competition_id = p_competition and voided),
    'picks', s.n, 'players', s.players,
    'mean', case when s.n > 0 then jsonb_build_object('x', s.mx, 'y', s.my) end,
    'median', case when s.n > 0 then jsonb_build_object('x', s.medx, 'y', s.medy) end,
    'sd', case when s.n > 0 then jsonb_build_object('x', s.sx, 'y', s.sy) end,
    'rms', sqrt(coalesce(power(s.sx, 2), 0) + coalesce(power(s.sy, 2), 0)),
    'meanDistFromMean', d.mean_dist,
    'range', case when s.n > 0 then jsonb_build_object('minX', s.minx, 'maxX', s.maxx, 'minY', s.miny, 'maxY', s.maxy) end,
    'cell', greatest(p_cell, 1),
    'grid', coalesce((select jsonb_agg(jsonb_build_array(cx, cy, c)) from g), '[]'::jsonb)
  ) from s, d
$$;

revoke all on function public.admin_ticket_picks(uuid, text, uuid, text, text, int, int) from public, anon, authenticated;
revoke all on function public.admin_ticket_pick_stats(uuid, int) from public, anon, authenticated;
grant execute on function public.admin_ticket_picks(uuid, text, uuid, text, text, int, int) to service_role;
grant execute on function public.admin_ticket_pick_stats(uuid, int) to service_role;
