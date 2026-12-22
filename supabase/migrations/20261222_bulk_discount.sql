-- Bulk ticket discounts (2026-12-22): tiers per competition period, applied server-side at order creation.
-- Tier rule: TOTAL tickets in the order (all prizes); the highest enabled tier with min_qty <= tickets applies
-- to the whole subtotal; discount rounded UP to whole cents (customer's favour). total = subtotal - discount.
-- Payment confirmation still compares the paid amount with orders.total_cents (so refund_due stays consistent).
begin;

alter table competitions add column if not exists discount_tiers jsonb not null
  default '[{"min_qty":3,"percent":5,"enabled":true},{"min_qty":5,"percent":10,"enabled":true},{"min_qty":10,"percent":15,"enabled":true}]'::jsonb;

create or replace function discount_tiers_valid(t jsonb) returns boolean language sql immutable as $$
  select jsonb_typeof(t) = 'array' and jsonb_array_length(t) <= 10 and not exists (
    select 1 from jsonb_array_elements(t) e
    where jsonb_typeof(e->'min_qty') <> 'number' or jsonb_typeof(e->'percent') <> 'number'
       or (e->>'min_qty')::numeric <> floor((e->>'min_qty')::numeric) or (e->>'min_qty')::numeric < 2 or (e->>'min_qty')::numeric > 500
       or (e->>'percent')::numeric <= 0 or (e->>'percent')::numeric > 50
       or (e ? 'enabled' and jsonb_typeof(e->'enabled') <> 'boolean'))
$$;
alter table competitions drop constraint if exists competitions_discount_tiers_check;
alter table competitions add constraint competitions_discount_tiers_check check (discount_tiers_valid(discount_tiers));

-- The tier that applies to an order of p_qty tickets (no row when none qualifies).
create or replace function discount_tier_for(p_tiers jsonb, p_qty int)
returns table (min_qty int, percent numeric) language sql immutable as $$
  select (e->>'min_qty')::int, (e->>'percent')::numeric
  from jsonb_array_elements(coalesce(p_tiers, '[]'::jsonb)) e
  where coalesce((e->>'enabled')::boolean, true) and (e->>'min_qty')::int <= p_qty
  order by (e->>'min_qty')::int desc, (e->>'percent')::numeric desc limit 1
$$;

alter table orders add column if not exists discount_cents bigint not null default 0;
alter table orders add column if not exists discount_percent numeric(5,2) not null default 0;
alter table orders add column if not exists discount_min_qty integer;
alter table orders drop constraint if exists orders_discount_check;
alter table orders add constraint orders_discount_check
  check (discount_cents >= 0 and discount_cents <= subtotal_cents and total_cents = subtotal_cents - discount_cents - credit_applied_cents) not valid;

create or replace function checkout_create_order(p_user uuid, p_idem text, p_provider text, p_lines jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c competitions%rowtype; o orders%rowtype; n int; bad uuid; over record; total bigint; tier record; disc bigint := 0;
begin
  select * into o from orders where idempotency_key = p_idem;
  if found then
    if o.user_id <> p_user then raise exception 'idempotency key in use' using errcode = 'P0001'; end if;
    return jsonb_build_object('order_id', o.id, 'subtotal_cents', o.subtotal_cents, 'discount_cents', o.discount_cents,
      'discount_percent', o.discount_percent, 'discount_min_qty', o.discount_min_qty, 'total_cents', o.total_cents, 'status', o.status, 'reused', true);
  end if;

  n := jsonb_array_length(coalesce(p_lines, '[]'::jsonb));
  if n = 0 then raise exception 'EMPTY: no tickets' using errcode = 'P0001'; end if;
  if n > 500 then raise exception 'TOO_MANY: at most 500 tickets per order' using errcode = 'P0001'; end if;

  if exists (select 1 from users where id = p_user and (suspended_at is not null or is_excluded or anonymised_at is not null)) then
    raise exception 'NOT_ALLOWED: account cannot play' using errcode = 'P0001';
  end if;

  select * into c from competitions where status = 'live' and archived_at is null for share;
  if not found then raise exception 'CLOSED: no live competition' using errcode = 'P0001'; end if;
  if now() < c.opens_at or now() >= c.closes_at then raise exception 'CLOSED: competition is not open' using errcode = 'P0001'; end if;

  select (l->>'prize_id')::uuid into bad from jsonb_array_elements(p_lines) l
    where not exists (select 1 from competition_prizes cp where cp.competition_id = c.id and cp.prize_id = (l->>'prize_id')::uuid)
       or (l->>'x')::int < 0 or (l->>'y')::int < 0 limit 1;
  if found then raise exception 'BAD_LINE: prize not in this competition or invalid pick' using errcode = 'P0001'; end if;

  if _paid_ticket_count(p_user, c.id) + n > c.max_paid_tickets_per_person then
    raise exception 'CAP: at most % tickets per person in %', c.max_paid_tickets_per_person, c.number using errcode = 'P0001';
  end if;
  for over in
    select cp.prize_id, cp.max_paid_tickets_per_person cap, count(*) want
    from jsonb_array_elements(p_lines) l join competition_prizes cp on cp.competition_id = c.id and cp.prize_id = (l->>'prize_id')::uuid
    where cp.max_paid_tickets_per_person is not null group by 1, 2
  loop
    if _paid_ticket_count(p_user, c.id, over.prize_id) + over.want > over.cap then
      raise exception 'CAP: at most % tickets per person for this prize', over.cap using errcode = 'P0001';
    end if;
  end loop;

  select coalesce(sum(cp.ticket_price_cents), 0) into total
    from jsonb_array_elements(p_lines) l join competition_prizes cp on cp.competition_id = c.id and cp.prize_id = (l->>'prize_id')::uuid;

  -- Bulk discount: highest enabled tier whose min_qty <= tickets in this order, on the whole subtotal,
  -- rounded to whole cents in the customer's favour (discount rounded up).
  select * into tier from discount_tier_for(c.discount_tiers, n);
  if tier.percent is not null and tier.percent > 0 then
    disc := least(total, ceil(total * tier.percent / 100.0)::bigint);
  end if;

  insert into orders (user_id, competition_id, status, subtotal_cents, discount_cents, discount_percent, discount_min_qty,
                      credit_applied_cents, total_cents, provider, idempotency_key, expires_at)
    values (p_user, c.id, 'pending', total, disc, case when disc > 0 then tier.percent else 0 end, case when disc > 0 then tier.min_qty end,
            0, total - disc, p_provider, p_idem, now() + interval '30 minutes')
    returning * into o;

  insert into audit_log (actor_user_id, action, entity, entity_id, after)
    values (p_user, 'order.created', 'order', o.id::text, jsonb_build_object('provider', p_provider, 'tickets', n,
      'subtotal_cents', o.subtotal_cents, 'discount_cents', o.discount_cents, 'discount_percent', o.discount_percent,
      'discount_min_qty', o.discount_min_qty, 'total_cents', o.total_cents));

  insert into order_lines (order_id, line_no, competition_id, prize_id, pick_x, pick_y, price_cents)
  select o.id, l.ord::int, c.id, (l.v->>'prize_id')::uuid, (l.v->>'x')::int, (l.v->>'y')::int, cp.ticket_price_cents
  from jsonb_array_elements(p_lines) with ordinality l(v, ord)
  join competition_prizes cp on cp.competition_id = c.id and cp.prize_id = (l.v->>'prize_id')::uuid;

  return jsonb_build_object('order_id', o.id, 'subtotal_cents', o.subtotal_cents, 'discount_cents', o.discount_cents,
    'discount_percent', o.discount_percent, 'discount_min_qty', o.discount_min_qty, 'total_cents', o.total_cents, 'status', o.status, 'reused', false);
end $$;

create or replace function checkout_confirm_paid(p_order uuid, p_provider_ref text, p_amount_cents bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  o orders%rowtype; c competitions%rowtype; ln record; prev text; num int; h text; tid uuid; reason text;
  now_ts timestamptz := now();
begin
  select * into o from orders where id = p_order for update;
  if not found then raise exception 'order not found' using errcode = 'P0001'; end if;
  if o.status = 'paid' then
    return jsonb_build_object('status', 'paid', 'already', true, 'tickets', (select count(*) from tickets where order_id = o.id));
  end if;
  -- a provider decline/cancel is final; only pending (or timed-out) orders can still be paid
  if o.status not in ('pending', 'expired') then
    return jsonb_build_object('status', o.status, 'already', true, 'tickets', 0);
  end if;
  if p_amount_cents is distinct from o.total_cents then
    update orders set status = 'refund_due', failure_reason = 'amount mismatch', provider_ref = p_provider_ref, updated_at = now_ts where id = o.id;
    return jsonb_build_object('status', 'refund_due', 'reason', 'amount mismatch', 'tickets', 0);
  end if;

  perform pg_advisory_xact_lock(hashtext('tickets:' || o.competition_id::text));
  select * into c from competitions where id = o.competition_id;
  if c.status <> 'live' or c.archived_at is not null or now_ts >= c.closes_at then reason := 'competition closed before payment confirmed';
  elsif _paid_ticket_count(o.user_id, c.id) + (select count(*) from order_lines where order_id = o.id) > c.max_paid_tickets_per_person then reason := 'ticket cap reached';
  elsif exists (select 1 from (select ol.prize_id, count(*) k from order_lines ol where ol.order_id = o.id group by 1) x
      join competition_prizes cp on cp.competition_id = c.id and cp.prize_id = x.prize_id
      where cp.max_paid_tickets_per_person is not null and _paid_ticket_count(o.user_id, c.id, x.prize_id) + x.k > cp.max_paid_tickets_per_person)
    then reason := 'prize ticket cap reached';
  end if;
  if reason is not null then
    update orders set status = 'refund_due', failure_reason = reason, provider_ref = p_provider_ref, updated_at = now_ts where id = o.id;
    return jsonb_build_object('status', 'refund_due', 'reason', reason, 'tickets', 0);
  end if;

  select row_hash, nullif(regexp_replace(number, '\D', '', 'g'), '')::int into prev, num
    from tickets where competition_id = c.id order by locked_at desc, number desc limit 1;
  prev := coalesce(prev, repeat('0', 64));
  num := coalesce((select max(nullif(regexp_replace(number, '\D', '', 'g'), '')::int) from tickets where competition_id = c.id), 0);

  for ln in select * from order_lines where order_id = o.id order by line_no loop
    num := num + 1; tid := gen_random_uuid();
    h := encode(sha256(convert_to(prev || jsonb_build_object(
      'id', tid, 'number', 'N°' || lpad(num::text, 6, '0'), 'competition_id', c.id, 'prize_id', ln.prize_id,
      'user_id', o.user_id, 'order_id', o.id, 'pick_x', ln.pick_x, 'pick_y', ln.pick_y, 'locked_at', now_ts)::text, 'UTF8')), 'hex');
    insert into tickets (id, number, competition_id, prize_id, user_id, order_id, pick_x, pick_y, locked_at, prev_hash, row_hash)
      values (tid, 'N°' || lpad(num::text, 6, '0'), c.id, ln.prize_id, o.user_id, o.id, ln.pick_x, ln.pick_y, now_ts, prev, h);
    prev := h;
  end loop;

  update orders set status = 'paid', paid_at = now_ts, provider_ref = p_provider_ref, failure_reason = null, updated_at = now_ts where id = o.id;
  insert into audit_log (actor_user_id, action, entity, entity_id, after)
    values (o.user_id, 'order.paid', 'order', o.id::text, jsonb_build_object('provider', o.provider, 'ref', p_provider_ref,
      'subtotal_cents', o.subtotal_cents, 'discount_cents', o.discount_cents, 'discount_percent', o.discount_percent, 'total_cents', o.total_cents));
  return jsonb_build_object('status', 'paid', 'already', false, 'tickets', (select count(*) from tickets where order_id = o.id));
end $$;

commit;
