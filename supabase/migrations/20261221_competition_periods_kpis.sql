-- KPIs per competition period AND per prize within the period (prizes[] on each period).
-- revenue_cents per prize = paid, non-voided tickets for that prize x that prize's ticket price.
update competitions set slug = 'n042' where slug = 'polo-gti-n042';

CREATE OR REPLACE FUNCTION public.admin_kpis(p_from timestamp with time zone, p_to timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  len interval := p_to - p_from;
  pf timestamptz := p_from - (p_to - p_from);
  tz constant text := 'Africa/Johannesburg';
  res jsonb;
begin
  if p_to <= p_from then raise exception 'p_to must be after p_from'; end if;
  if len > interval '1100 days' then raise exception 'range too long'; end if;

  with
  paid as (select id, user_id, competition_id, total_cents, paid_at from orders where status = 'paid' and paid_at >= pf and paid_at < p_to),
  tk as (
    select t.id, t.user_id, t.competition_id, coalesce(o.paid_at, t.locked_at) as sold_at
    from tickets t left join orders o on o.id = t.order_id
    where not t.voided and coalesce(o.paid_at, t.locked_at) >= pf and coalesce(o.paid_at, t.locked_at) < p_to
  ),
  ver as (
    select user_id, min(coalesce(reviewed_at, created_at)) as at from verifications
    where type in ('id_number','id_document') and status = 'verified' group by user_id
  ),
  periods as (select 'cur' as k, p_from as a, p_to as b union all select 'prev', pf, p_from),
  head as (
    select p.k,
      (select coalesce(sum(total_cents),0) from paid where paid_at >= p.a and paid_at < p.b) as revenue_cents,
      (select count(*) from paid where paid_at >= p.a and paid_at < p.b) as orders,
      (select count(*) from tk where sold_at >= p.a and sold_at < p.b) as tickets,
      (select count(*) from users where created_at >= p.a and created_at < p.b) as signups,
      (select count(*) from ver where at >= p.a and at < p.b) as verified,
      (select count(distinct user_id) from tk where sold_at >= p.a and sold_at < p.b) as active_players
    from periods p
  ),
  cohort as (
    select u.id,
      exists (select 1 from ver v where v.user_id = u.id) as is_verified,
      (select count(*) from orders o where o.user_id = u.id and o.status = 'paid') as paid_orders,
      exists (select 1 from tickets t where t.user_id = u.id and not t.voided) as has_ticket
    from users u where u.created_at >= p_from and u.created_at < p_to
  ),
  days as (
    select d::date as day from generate_series((p_from at time zone tz)::date, ((p_to - interval '1 microsecond') at time zone tz)::date, interval '1 day') d
  ),
  daily as (
    select d.day,
      coalesce((select sum(total_cents) from paid where paid_at >= p_from and (paid_at at time zone tz)::date = d.day),0) as revenue_cents,
      (select count(*) from tk where sold_at >= p_from and (sold_at at time zone tz)::date = d.day) as tickets,
      (select count(*) from users where created_at >= p_from and created_at < p_to and (created_at at time zone tz)::date = d.day) as signups
    from days d
  ),
  comps as (
    select c.id, c.number, c.slug, c.title, c.status, c.closes_at, c.opens_at, c.max_paid_tickets_per_person,
      (select count(*) from tickets t where t.competition_id = c.id and not t.voided) as tickets_total,
      (select count(*) from tk where tk.competition_id = c.id and tk.sold_at >= p_from) as tickets_period,
      (select count(distinct t.user_id) from tickets t where t.competition_id = c.id and not t.voided) as players,
      (select coalesce(sum(total_cents),0) from orders o where o.competition_id = c.id and o.status = 'paid') as revenue_cents,
      (select coalesce(sum(total_cents),0) from paid where paid.competition_id = c.id and paid.paid_at >= p_from) as revenue_period_cents
      ,(select coalesce(jsonb_agg(jsonb_build_object(
          'prize_id', cp.prize_id, 'slug', pr.slug, 'name', trim(coalesce(pr.brand,'') || ' ' || coalesce(pr.model,'')),
          'ticket_price_cents', cp.ticket_price_cents,
          'tickets_total', (select count(*) from tickets t where t.competition_id = c.id and t.prize_id = cp.prize_id and not t.voided),
          'tickets_period', (select count(*) from tk join tickets t on t.id = tk.id where tk.competition_id = c.id and t.prize_id = cp.prize_id and tk.sold_at >= p_from),
          'players', (select count(distinct t.user_id) from tickets t where t.competition_id = c.id and t.prize_id = cp.prize_id and not t.voided),
          'revenue_cents', cp.ticket_price_cents * (select count(*) from tickets t join orders o on o.id = t.order_id
              where t.competition_id = c.id and t.prize_id = cp.prize_id and not t.voided and o.status = 'paid')
        ) order by cp.sort_order, pr.brand, pr.model), '[]'::jsonb)
        from competition_prizes cp join prizes pr on pr.id = cp.prize_id where cp.competition_id = c.id) as prizes
    from competitions c where c.archived_at is null
  )
  select jsonb_build_object(
    'from', p_from, 'to', p_to, 'prev_from', pf,
    'current', (select to_jsonb(h) - 'k' from head h where k = 'cur'),
    'previous', (select to_jsonb(h) - 'k' from head h where k = 'prev'),
    'funnel', (select jsonb_build_object(
        'signups', count(*),
        'verified', count(*) filter (where is_verified),
        'first_purchase', count(*) filter (where paid_orders >= 1 or has_ticket),
        'repeat_purchase', count(*) filter (where paid_orders >= 2)) from cohort),
    'daily', coalesce((select jsonb_agg(to_jsonb(d) order by d.day) from daily d), '[]'::jsonb),
    'competitions', coalesce((select jsonb_agg(to_jsonb(c) order by c.closes_at desc nulls last) from comps c), '[]'::jsonb)
  ) into res;
  return res;
end $function$;
