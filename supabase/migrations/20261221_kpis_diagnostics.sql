-- Admin step 7: KPI aggregation + platform diagnostics. All functions are service-role only.
-- Day buckets are SAST (Africa/Johannesburg). Revenue = orders with status 'paid', by paid_at.
-- A ticket's sale time is its order's paid_at, falling back to locked_at (free/credit entries).

create index if not exists orders_paid_at_idx on public.orders (paid_at) where status = 'paid';
create index if not exists users_created_at_idx on public.users (created_at);
create index if not exists tickets_competition_idx on public.tickets (competition_id) where not voided;
create index if not exists audit_log_created_at_idx on public.audit_log (created_at desc);

create or replace function public.admin_kpis(p_from timestamptz, p_to timestamptz)
returns jsonb language plpgsql stable security definer set search_path = public as $$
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
end $$;

create or replace function public.admin_diagnostics(p_stale_days int default 3)
returns jsonb language sql stable security definer set search_path = public, storage as $$
  with
  refs as (
    select 'prize-images'::text as bucket, u as ref from prizes p, jsonb_array_elements_text(case when jsonb_typeof(p.images) = 'array' then p.images else '[]'::jsonb end) u
    union all select 'winner-images', u from winners w, jsonb_array_elements_text(w.photos) u
    union all select 'game-images', public_image_path from game_images where public_image_path is not null
  ),
  objs as (select bucket_id, name, created_at, (metadata->>'size')::bigint as size from storage.objects where bucket_id in ('prize-images','winner-images','game-images')),
  orphans as (
    select o.* from objs o
    where not exists (select 1 from refs r where r.bucket = o.bucket_id and (r.ref = o.name or right(r.ref, length(o.name) + 1) = '/' || o.name))
  ),
  no_image as (
    select c.id, c.number, c.title, c.status, c.closes_at from competitions c
    where c.archived_at is null and (c.status = 'live' or (c.status in ('scheduled','live') and c.closes_at between now() and now() + interval '48 hours'))
      and not exists (select 1 from game_images g where g.competition_id = c.id and g.public_image_path is not null)
  ),
  no_judging as (
    select c.id, c.number, c.title, c.status, c.closes_at from competitions c
    where c.archived_at is null and c.status in ('live','closed') and c.closes_at < now() - make_interval(days => p_stale_days)
      and not exists (select 1 from judge_marks m where m.competition_id = c.id)
      and not exists (select 1 from results r where r.competition_id = c.id)
  ),
  unpublished as (
    select r.id, r.competition_id, c.number, c.title, r.confirmed_at from results r join competitions c on c.id = r.competition_id
    where r.status = 'confirmed' and r.published_at is null and r.confirmed_at < now() - make_interval(days => p_stale_days)
  ),
  no_pick as (select t.id, t.number, t.competition_id, t.user_id from tickets t where not t.voided and (t.pick_x is null or t.pick_y is null)),
  prize_no_img as (
    select p.id, p.slug, p.brand, p.model from prizes p
    where p.archived_at is null and (p.images is null or jsonb_typeof(p.images) <> 'array' or jsonb_array_length(p.images) = 0)
  ),
  susp_carts as (
    select u.id, u.email, u.suspended_at, count(ci.id) as items from users u join cart_items ci on ci.user_id = u.id
    where u.suspended_at is not null group by u.id
  )
  select jsonb_build_object(
    'stale_days', p_stale_days,
    'buckets', coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'public', b.public,
        'objects', (select count(*) from storage.objects o where o.bucket_id = b.id),
        'bytes', (select coalesce(sum((metadata->>'size')::bigint),0) from storage.objects o where o.bucket_id = b.id)) order by b.id) from storage.buckets b), '[]'::jsonb),
    'checks', jsonb_build_array(
      jsonb_build_object('key','no_game_image','count',(select count(*) from no_image),'rows',coalesce((select jsonb_agg(to_jsonb(x)) from (select * from no_image limit 20) x),'[]'::jsonb)),
      jsonb_build_object('key','no_judging','count',(select count(*) from no_judging),'rows',coalesce((select jsonb_agg(to_jsonb(x)) from (select * from no_judging limit 20) x),'[]'::jsonb)),
      jsonb_build_object('key','unpublished','count',(select count(*) from unpublished),'rows',coalesce((select jsonb_agg(to_jsonb(x)) from (select * from unpublished limit 20) x),'[]'::jsonb)),
      jsonb_build_object('key','no_pick','count',(select count(*) from no_pick),'rows',coalesce((select jsonb_agg(to_jsonb(x)) from (select * from no_pick limit 20) x),'[]'::jsonb)),
      jsonb_build_object('key','orphans','count',(select count(*) from orphans),'bytes',(select coalesce(sum(size),0) from orphans),'rows',coalesce((select jsonb_agg(to_jsonb(x)) from (select bucket_id, name, size, created_at from orphans order by created_at desc limit 20) x),'[]'::jsonb)),
      jsonb_build_object('key','prize_no_images','count',(select count(*) from prize_no_img),'rows',coalesce((select jsonb_agg(to_jsonb(x)) from (select * from prize_no_img limit 20) x),'[]'::jsonb)),
      jsonb_build_object('key','suspended_carts','count',(select count(*) from susp_carts),'rows',coalesce((select jsonb_agg(to_jsonb(x)) from (select * from susp_carts limit 20) x),'[]'::jsonb))
    )
  );
$$;

create or replace function public.admin_audit_recent(p_action text default '', p_limit int default 50)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'actions', coalesce((select jsonb_agg(a order by a) from (select distinct action a from audit_log) x), '[]'::jsonb),
    'rows', coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc) from (
        select id, actor_user_id, action, entity, entity_id, created_at from audit_log
        where coalesce(p_action,'') = '' or action = p_action
        order by created_at desc limit least(greatest(p_limit,1),200)) r), '[]'::jsonb),
    'errors', coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc) from (
        select id, action, entity, entity_id, after, created_at from audit_log
        where action ~* '(error|fail|exception)' order by created_at desc limit 20) r), '[]'::jsonb),
    'error_count', (select count(*) from audit_log where action ~* '(error|fail|exception)')
  );
$$;

revoke all on function public.admin_kpis(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.admin_kpis(timestamptz, timestamptz) to service_role;
revoke all on function public.admin_diagnostics(int) from public, anon, authenticated;
grant execute on function public.admin_diagnostics(int) to service_role;
revoke all on function public.admin_audit_recent(text, int) from public, anon, authenticated;
grant execute on function public.admin_audit_recent(text, int) to service_role;
