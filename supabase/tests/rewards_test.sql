-- Rewards DB integration test. Runs entirely inside one DO block and ALWAYS rolls back:
-- success ends with `raise exception 'REWARDS_TESTS_PASSED'`; any failure raises 'FAIL: ...'.
-- Run: node scripts/rewards-db-test.mjs   (needs SUPABASE_MANAGEMENT_TOKEN)
do $$
declare a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid(); d uuid := gen_random_uuid();
  c1 uuid := gen_random_uuid(); c2 uuid := gen_random_uuid(); pz uuid := gen_random_uuid();
  o1 uuid; o2 uuid; o3 uuid; o4 uuid; o5 uuid; o6 uuid; t1 uuid; t2 uuid; n int; j jsonb;
  procedure_ok boolean;
begin
  update rewards_settings set enabled = true, point_value_cents = 10, play_cents_per_point = 200, redeem_max_percent = 50,
    referral_referrer_points = 200, referral_referred_points = 100,
    accuracy_tiers = '[{"maxPx":10,"points":100},{"maxPx":25,"points":50},{"maxPx":50,"points":20},{"maxPx":100,"points":5}]',
    streak_tiers = '[{"minStreak":2,"points":20},{"minStreak":3,"points":50},{"minStreak":5,"points":100}]';
  insert into auth.users (id, email) values (a, 'rt-a@example.test'), (b, 'rt-b@example.test'), (c, 'rt.c+1@gmail.com'), (d, 'rtc@gmail.com');
  insert into users (id, email) values (a, 'rt-a@example.test'), (b, 'rt-b@example.test'), (c, 'rt.c+1@gmail.com'), (d, 'rtc@gmail.com')
    on conflict (id) do update set email = excluded.email;
  update users set referred_by_user_id = a where id = b;
  update users set referred_by_user_id = c where id = d;   -- same normalised gmail → must be blocked
  insert into prizes (id, slug, brand, model, rrp_cents, cash_alternative_cents) values (pz, 'rt-' || pz, 'T', 'T', 1, 1);
  insert into competitions (id, number, slug, opens_at, closes_at, status) values
    (c1, 'RT-1', 'rt-1-' || c1, now() - interval '3000 days', now() - interval '2999 days', 'closed'),
    (c2, 'RT-2', 'rt-2-' || c2, now() - interval '2998 days', now() - interval '2997 days', 'closed');

  -- 1. Play points: R100 paid → 50 pts, exactly once
  insert into orders (user_id, competition_id, provider, idempotency_key, subtotal_cents, total_cents, status)
    values (a, c1, 'test', 'rt-o1-' || a, 10000, 10000, 'pending') returning id into o1;
  update orders set status = 'paid' where id = o1;
  perform rewards_on_order_paid(o1);
  perform rewards_on_order_paid(o1);
  select coalesce(sum(delta), 0) into n from points_ledger where order_id = o1 and reason = 'play';
  if n <> 50 then raise exception 'FAIL: play points % (want 50)', n; end if;
  if rewards_balance(a) <> 50 then raise exception 'FAIL: balance after play %', rewards_balance(a); end if;

  -- 2. Streak: paid in round 1 and 2 → +20 once in round 2
  insert into orders (user_id, competition_id, provider, idempotency_key, subtotal_cents, total_cents, status)
    values (a, c2, 'test', 'rt-o2-' || a, 2000, 2000, 'pending') returning id into o2;
  update orders set status = 'paid' where id = o2;
  perform rewards_on_order_paid(o2);
  select coalesce(sum(delta), 0) into n from points_ledger where user_id = a and reason = 'streak';
  if n <> 20 then raise exception 'FAIL: streak points % (want 20)', n; end if;

  -- 3. Referral: B's first paid order → A +200, B +100; second order → nothing more
  insert into orders (user_id, competition_id, provider, idempotency_key, subtotal_cents, total_cents, status)
    values (b, c2, 'test', 'rt-o3-' || b, 1000, 1000, 'pending') returning id into o3;
  update orders set status = 'paid' where id = o3;
  insert into orders (user_id, competition_id, provider, idempotency_key, subtotal_cents, total_cents, status)
    values (b, c2, 'test', 'rt-o3b-' || b, 1000, 1000, 'pending') returning id into o4;
  update orders set status = 'paid' where id = o4;
  select coalesce(sum(delta), 0) into n from points_ledger where user_id = a and reason = 'referral_referrer';
  if n <> 200 then raise exception 'FAIL: referrer points % (want 200)', n; end if;
  select coalesce(sum(delta), 0) into n from points_ledger where user_id = b and reason = 'referral_referred';
  if n <> 100 then raise exception 'FAIL: referred points % (want 100)', n; end if;

  -- 4. Same-email (gmail dots/+tag) referral blocked
  insert into orders (user_id, competition_id, provider, idempotency_key, subtotal_cents, total_cents, status)
    values (d, c2, 'test', 'rt-o4-' || d, 1000, 1000, 'pending') returning id into o5;
  update orders set status = 'paid' where id = o5;
  select count(*) into n from points_ledger where reason like 'referral%' and (user_id = c or user_id = d);
  if n <> 0 then raise exception 'FAIL: same-email referral awarded'; end if;
  -- self-referral cannot even be stored by members; server also ignores referred_by = self
  -- 5. Redemption cap: 1000 pts, R100 basket → max 50% = R50 = 500 pts; total R50
  insert into points_ledger (user_id, delta, reason, note, expires_at) values (c, 1000, 'admin_adjust', 'test', now() + interval '1 year');
  insert into orders (user_id, competition_id, provider, idempotency_key, subtotal_cents, total_cents, status)
    values (c, c2, 'test', 'rt-o6-' || c, 10000, 10000, 'pending') returning id into o6;
  j := rewards_apply_to_order(o6);
  if (j->>'points')::int <> 500 or (select total_cents from orders where id = o6) <> 5000 then raise exception 'FAIL: redemption %', j; end if;
  if rewards_balance(c) <> 500 + (select coalesce(sum(delta),0) from points_ledger where user_id = c and reason <> 'admin_adjust' and reason <> 'redeem') then raise exception 'FAIL: balance after redeem'; end if;
  j := rewards_apply_to_order(o6);   -- idempotent
  select count(*) into n from points_ledger where order_id = o6 and reason = 'redeem';
  if n <> 1 then raise exception 'FAIL: double redeem'; end if;
  -- expired order returns the points
  update orders set status = 'expired' where id = o6;
  select coalesce(sum(delta), 0) into n from points_ledger where order_id = o6;
  if n <> 0 then raise exception 'FAIL: expired order did not return points (net %)', n; end if;
  -- paid late after expiry → points held again
  update orders set status = 'paid' where id = o6;
  select coalesce(sum(delta), 0) into n from points_ledger where order_id = o6 and reason in ('redeem', 'redeem_reversal');
  if n <> -500 then raise exception 'FAIL: late-paid re-hold net %', n; end if;
  -- 6. Refund: play award clawed back and held points returned
  update orders set status = 'refunded' where id = o6;
  select coalesce(sum(delta), 0) into n from points_ledger where order_id = o6;
  if n <> 0 then raise exception 'FAIL: refund net % (want 0)', n; end if;
  update orders set status = 'paid' where id = o6; update orders set status = 'refunded' where id = o6;
  select count(*) into n from points_ledger where order_id = o6 and reason = 'refund_reversal';
  if n <> 1 then raise exception 'FAIL: double refund reversal'; end if;

  -- 7. Accuracy: once per pick on publish, never twice
  insert into competition_prizes (competition_id, prize_id, ticket_price_cents) values (c1, pz, 1000);
  insert into tickets (competition_id, prize_id, user_id, order_id, number, pick_x, pick_y, row_hash, prev_hash)
    values (c1, pz, a, o1, 'RT-T1', 1008, 1000, 'x', 'x') returning id into t1;
  insert into tickets (competition_id, prize_id, user_id, order_id, number, pick_x, pick_y, row_hash, prev_hash)
    values (c1, pz, a, o1, 'RT-T2', 1040, 1000, 'y', 'x') returning id into t2;
  insert into results (competition_id, prize_id, judged_x, judged_y, published_at) values (c1, pz, 1000, 1000, now());
  perform rewards_award_accuracy(c1);
  select coalesce(sum(delta), 0) into n from points_ledger where reason = 'accuracy' and ticket_id in (t1, t2);
  if n <> 120 then raise exception 'FAIL: accuracy points % (want 100+20)', n; end if;

  -- 8. Expiry (FIFO): 300 earned long ago, 100 spent → 200 expire, idempotent
  insert into points_ledger (user_id, delta, reason, expires_at, created_at) values (d, 300, 'admin_adjust', now() - interval '1 day', now() - interval '13 months');
  insert into points_ledger (user_id, delta, reason, note) values (d, -100, 'admin_adjust', 'spend');
  n := rewards_expire(d); n := n + rewards_expire(d);
  if n <> 200 then raise exception 'FAIL: expiry % (want 200)', n; end if;

  -- 9. Append-only
  begin
    update points_ledger set delta = 999 where user_id = a;
    raise exception 'FAIL: ledger update allowed';
  exception when others then
    if sqlerrm like 'FAIL%' then raise; end if;
  end;

  raise exception 'REWARDS_TESTS_PASSED';
end $$;
