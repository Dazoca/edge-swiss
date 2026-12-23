// MOCK rewards data for screenshots / QA. Touches ONLY the three @mock.edge-swiss.test accounts and
// competitions whose slug starts with "mock-rewards-" (status draft + archived, never public).
//   node scripts/rewards-mock.mjs seed     → creates users, 6 mock rounds, tickets, results, orders (provider "test"), ledger
//   node scripts/rewards-mock.mjs remove   → deletes all of the above
//   node scripts/rewards-mock.mjs link <email>  → prints a magic sign-in link (for screenshots)
// Env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_MANAGEMENT_TOKEN, (SUPABASE_PROJECT_REF, SITE_URL)
const URL_ = process.env.SUPABASE_URL ?? "https://ptogbbesemosgxratdft.supabase.co";
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const MGMT = process.env.SUPABASE_MANAGEMENT_TOKEN;
const REF = process.env.SUPABASE_PROJECT_REF ?? "ptogbbesemosgxratdft";
const SITE = process.env.SITE_URL ?? "http://localhost:3000";
if (!KEY || !MGMT) { console.error("Need SUPABASE_SERVICE_ROLE_KEY and SUPABASE_MANAGEMENT_TOKEN"); process.exit(2); }

export const MOCK = {
  player: "mock-player@mock.edge-swiss.test",
  empty: "mock-empty@mock.edge-swiss.test",
  field: "mock-field@mock.edge-swiss.test",
};

async function sql(query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
    method: "POST", headers: { Authorization: `Bearer ${MGMT}`, "Content-Type": "application/json" }, body: JSON.stringify({ query }),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(t);
  return JSON.parse(t);
}
const admin = (path, init = {}) => fetch(`${URL_}/auth/v1/admin/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...(init.headers ?? {}) } });

async function ensureUser(email, first) {
  const found = await sql(`select id from auth.users where email = '${email}'`);
  if (found.length) return found[0].id;
  const r = await admin("users", { method: "POST", body: JSON.stringify({ email, email_confirm: true, user_metadata: { mock: true } }) });
  const j = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(j));
  await sql(`insert into public.users (id, email, first_name, last_name) values ('${j.id}', '${email}', '${first}', 'Mock') on conflict (id) do update set first_name = excluded.first_name`);
  return j.id;
}

async function seed() {
  await remove(true);
  const player = await ensureUser(MOCK.player, "Thandi");
  const empty = await ensureUser(MOCK.empty, "Sam");
  const field = await ensureUser(MOCK.field, "Field");
  await sql(`update public.users set first_name = 'Thandi', last_name = 'Mock', referral_code = 'THANDI7' where id = '${player}';
             update public.users set first_name = 'Sam', last_name = 'Mock' where id = '${empty}';`);
  const q = `
do $$
declare p uuid := '${player}'; f uuid := '${field}'; prize uuid := (select prize_id from competition_prizes order by ticket_price_cents limit 1);
  rounds int[] := array[37, 38, 39, 40, 41, 42]; i int; c uuid; o uuid; jx int := 1625; jy int := 1215;
  -- per round: offsets (px) of the player's picks from the judged centre
  offs int[][] := array[[180,95,62,240,0,0],[70,44,120,33,0,0],[52,19,38,90,61,0],[24,40,15,72,0,0],[6,22,31,48,85,0],[0,0,0,0,0,0]];
  k int; n int; ang double precision; d int; tix int;
begin
  for i in 1..6 loop
    insert into competitions (number, slug, title, status, opens_at, closes_at, archived_at)
      values ('N°0' || rounds[i] || ' MOCK', 'mock-rewards-' || rounds[i], 'MOCK round ' || rounds[i], 'draft',
              now() - make_interval(days => (7 - i) * 30 + 30), now() - make_interval(days => (7 - i) * 30), now())
      returning id into c;
    insert into competition_prizes (competition_id, prize_id, ticket_price_cents) values (c, prize, 2000);
    insert into game_images (competition_id, public_image_path, width_px, height_px, sha256_public, mobile_focus_x, mobile_focus_y)
      values (c, '/game/n042-master.jpg', 3200, 2133, 'mock', 1625, 1215);
    tix := case when i = 6 then 3 else (select count(*) from unnest(offs[i:i]) x where x > 0) end;
    insert into orders (user_id, competition_id, provider, idempotency_key, subtotal_cents, total_cents, status, paid_at, created_at)
      values (p, c, 'test', 'mock-rewards-' || rounds[i], tix * 2000, tix * 2000, 'paid', now() - make_interval(days => (7 - i) * 30 + 10), now() - make_interval(days => (7 - i) * 30 + 10))
      returning id into o;
    insert into points_ledger (user_id, delta, reason, order_id, competition_id, expires_at, is_mock, note, created_at)
      values (p, tix * 2000 / 200, 'play', o, c, now() + interval '12 months' - make_interval(days => (7 - i) * 30 + 10), true, 'MOCK', now() - make_interval(days => (7 - i) * 30 + 10));
    if i >= 2 then
      insert into points_ledger (user_id, delta, reason, order_id, competition_id, expires_at, is_mock, note, created_at)
        values (p, case when i >= 5 then 100 when i >= 3 then 50 else 20 end, 'streak', o, c, now() + interval '12 months' - make_interval(days => (7 - i) * 30 + 10), true, 'MOCK', now() - make_interval(days => (7 - i) * 30 + 9));
    end if;
    for k in 1..tix loop
      d := case when i = 6 then 40 * k else offs[i][k] end;
      ang := k * 1.3 + i;
      insert into tickets (competition_id, prize_id, user_id, order_id, number, pick_x, pick_y, locked_at, row_hash, prev_hash)
        values (c, prize, p, o, 'MOCK-' || rounds[i] || '-' || k, jx + round(d * cos(ang)), jy + round(d * sin(ang)), now(), 'mock', 'mock');
    end loop;
    -- a field of other (mock) players in the latest judged round, for the "Top X%" badge
    if i = 5 then
      for n in 1..40 loop
        insert into tickets (competition_id, prize_id, user_id, order_id, number, pick_x, pick_y, locked_at, row_hash, prev_hash)
          values (c, prize, f, null, 'MOCK-F-' || n, jx + round((10 + n * 9) * cos(n)), jy + round((10 + n * 9) * sin(n)), now(), 'mock', 'mock');
      end loop;
    end if;
    if i < 6 then
      insert into results (competition_id, prize_id, judged_x, judged_y, published_at) values (c, prize, jx, jy, now() - make_interval(days => (6 - i) * 30 + 25));
    end if;
  end loop;
  -- referrals (3 friends), one redemption, one expiring batch
  insert into points_ledger (user_id, delta, reason, expires_at, is_mock, note, created_at) values
    (p, 200, 'referral_referrer', now() + interval '10 months', true, 'MOCK friend 1', now() - interval '60 days'),
    (p, 200, 'referral_referrer', now() + interval '11 months', true, 'MOCK friend 2', now() - interval '30 days'),
    (p, 200, 'referral_referrer', now() + interval '12 months' - interval '4 days', true, 'MOCK friend 3', now() - interval '4 days'),
    (p, 150, 'admin_adjust', now() + interval '20 days', true, 'MOCK launch bonus', now() - interval '345 days'),
    (p, -300, 'redeem', null, true, 'MOCK ticket discount', now() - interval '20 days');
  -- accuracy points are inserted by the results trigger (rewards_award_accuracy); tag them as mock
end $$;`;
  await sql(q);
  // tag trigger-created rows so removal is trivial
  console.log(await sql(`select (select count(*) from tickets where number like 'MOCK-%') tickets,
    (select coalesce(sum(delta),0) from points_ledger l join users u on u.id = l.user_id where u.email = '${MOCK.player}') balance`));
  console.log("Seeded. Sign in as", MOCK.player, "(populated) or", MOCK.empty, "(empty).");
}

async function remove(quiet = false) {
  await sql(`
do $$ begin
  perform set_config('rewards.allow_delete', 'on', true);
  delete from points_ledger where is_mock or user_id in (select id from users where email like '%@mock.edge-swiss.test')
    or competition_id in (select id from competitions where slug like 'mock-rewards-%');
  delete from results where competition_id in (select id from competitions where slug like 'mock-rewards-%');
  delete from tickets where competition_id in (select id from competitions where slug like 'mock-rewards-%');
  delete from orders where competition_id in (select id from competitions where slug like 'mock-rewards-%') or idempotency_key like 'mock-rewards-%';
  delete from game_images where competition_id in (select id from competitions where slug like 'mock-rewards-%');
  delete from competition_prizes where competition_id in (select id from competitions where slug like 'mock-rewards-%');
  delete from competitions where slug like 'mock-rewards-%';
end $$;`);
  if (!quiet) {
    const users = await sql(`select id from auth.users where email like '%@mock.edge-swiss.test'`);
    for (const u of users) await admin(`users/${u.id}`, { method: "DELETE" });
    await sql(`delete from public.users where email like '%@mock.edge-swiss.test'`);
    console.log("Removed mock rewards data and", users.length, "mock users.");
  }
}

async function link(email) {
  const r = await admin("generate_link", { method: "POST", body: JSON.stringify({ type: "magiclink", email, redirect_to: `${SITE}/auth/callback` }) });
  const j = await r.json();
  console.log(j.action_link ?? j.properties?.action_link ?? JSON.stringify(j));
}

const cmd = process.argv[2];
if (cmd === "seed") await seed();
else if (cmd === "remove") await remove();
else if (cmd === "link") await link(process.argv[3] ?? MOCK.player);
else console.log("usage: node scripts/rewards-mock.mjs seed|remove|link [email]");
