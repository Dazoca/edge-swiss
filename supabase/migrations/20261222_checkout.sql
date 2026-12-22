-- Checkout (2026-12-22): orders freeze their picks in order_lines; payment confirmation writes the tickets
-- (hash-chained entry ledger) in one transaction. Provider-agnostic: orders.provider says who took the money.
begin;

alter table orders alter column provider drop default;
alter table orders add column if not exists updated_at timestamptz not null default now();
alter table orders add column if not exists expires_at timestamptz;
alter table orders add column if not exists failure_reason text;
alter table orders drop constraint if exists orders_status_check;
alter table orders add constraint orders_status_check
  check (status in ('pending', 'paid', 'failed', 'cancelled', 'expired', 'refunded', 'refund_due'));
create index if not exists orders_user_idx on orders (user_id, created_at desc);

create table if not exists order_lines (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders (id) on delete cascade,
  line_no integer not null,
  competition_id uuid not null,
  prize_id uuid not null,
  pick_x integer not null check (pick_x >= 0),
  pick_y integer not null check (pick_y >= 0),
  price_cents bigint not null check (price_cents >= 0),
  unique (order_id, line_no),
  foreign key (competition_id, prize_id) references competition_prizes (competition_id, prize_id)
);
alter table order_lines enable row level security;
revoke all on order_lines from anon, authenticated;

create unique index if not exists tickets_competition_number_uq on tickets (competition_id, number);

-- Paid (non-voided) ticket counts per user, for caps.
create or replace function _paid_ticket_count(p_user uuid, p_comp uuid, p_prize uuid default null)
returns integer language sql stable set search_path = public as $$
  select count(*)::int from tickets where user_id = p_user and competition_id = p_comp and not voided
    and (p_prize is null or prize_id = p_prize)
$$;

-- Create an order for the live period. Prices come from competition_prizes; caps and close time re-checked.
-- p_lines: [{"prize_id": uuid, "x": int, "y": int}, ...]. Same idempotency key + user returns the same order.
create or replace function checkout_create_order(p_user uuid, p_idem text, p_provider text, p_lines jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c competitions%rowtype; o orders%rowtype; n int; bad uuid; over record; total bigint;
begin
  select * into o from orders where idempotency_key = p_idem;
  if found then
    if o.user_id <> p_user then raise exception 'idempotency key in use' using errcode = 'P0001'; end if;
    return jsonb_build_object('order_id', o.id, 'total_cents', o.total_cents, 'status', o.status, 'reused', true);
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

  insert into orders (user_id, competition_id, status, subtotal_cents, credit_applied_cents, total_cents, provider, idempotency_key, expires_at)
    values (p_user, c.id, 'pending', total, 0, total, p_provider, p_idem, now() + interval '30 minutes')
    returning * into o;

  insert into order_lines (order_id, line_no, competition_id, prize_id, pick_x, pick_y, price_cents)
  select o.id, l.ord::int, c.id, (l.v->>'prize_id')::uuid, (l.v->>'x')::int, (l.v->>'y')::int, cp.ticket_price_cents
  from jsonb_array_elements(p_lines) with ordinality l(v, ord)
  join competition_prizes cp on cp.competition_id = c.id and cp.prize_id = (l.v->>'prize_id')::uuid;

  return jsonb_build_object('order_id', o.id, 'total_cents', o.total_cents, 'status', o.status, 'reused', false);
end $$;

-- Payment confirmed: atomically mark paid and write one ticket per line (hash chain per competition).
-- Idempotent: an already-paid order returns its tickets. Late/over-cap payments become refund_due (no tickets).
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
    values (o.user_id, 'order.paid', 'order', o.id::text, jsonb_build_object('provider', o.provider, 'ref', p_provider_ref, 'total_cents', o.total_cents));
  return jsonb_build_object('status', 'paid', 'already', false, 'tickets', (select count(*) from tickets where order_id = o.id));
end $$;

-- Payment declined/cancelled: only a pending order changes.
create or replace function checkout_mark_failed(p_order uuid, p_status text, p_reason text, p_provider_ref text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o orders%rowtype;
begin
  if p_status not in ('failed', 'cancelled', 'expired') then raise exception 'bad status'; end if;
  select * into o from orders where id = p_order for update;
  if not found then raise exception 'order not found' using errcode = 'P0001'; end if;
  if o.status <> 'pending' then return jsonb_build_object('status', o.status, 'already', true); end if;
  update orders set status = p_status, failure_reason = p_reason, provider_ref = coalesce(p_provider_ref, provider_ref), updated_at = now() where id = o.id;
  return jsonb_build_object('status', p_status, 'already', false);
end $$;

revoke all on function _paid_ticket_count(uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function checkout_create_order(uuid, text, text, jsonb) from public, anon, authenticated;
revoke all on function checkout_confirm_paid(uuid, text, bigint) from public, anon, authenticated;
revoke all on function checkout_mark_failed(uuid, text, text, text) from public, anon, authenticated;
grant execute on function checkout_create_order(uuid, text, text, jsonb), checkout_confirm_paid(uuid, text, bigint),
  checkout_mark_failed(uuid, text, text, text) to service_role;

commit;

-- embed prizes from order_lines
alter table order_lines add constraint order_lines_prize_fk foreign key (prize_id) references prizes (id);
