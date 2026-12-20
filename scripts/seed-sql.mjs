// Prints SQL that loads the fixture catalogue into Postgres. Safe to run again: rows are matched on slug.
// Usage: node scripts/seed-sql.mjs > drizzle/seed.sql
import { PRIZES, COMPETITIONS } from "../src/lib/data/store.ts";

const q = (v) => (v === null || v === undefined ? "NULL" : `'${String(v).replace(/'/g, "''")}'`);
const out = [];

for (const p of PRIZES) {
  out.push(
    `INSERT INTO prizes (slug, brand, model, body_type, category, rrp_cents, cash_alternative_cents, cash_alternative_pct, images, description) VALUES (${q(p.slug)}, ${q(p.brand)}, ${q(p.model)}, ${q(p.bodyType)}, ${q(p.category)}, ${p.rrpCents}, ${p.cashAlternativeCents}, ${p.cashAlternativePct}, ${q(JSON.stringify([p.image]))}::jsonb, ${q(p.description)}) ON CONFLICT (slug) DO UPDATE SET brand = EXCLUDED.brand, model = EXCLUDED.model, body_type = EXCLUDED.body_type, category = EXCLUDED.category, rrp_cents = EXCLUDED.rrp_cents, cash_alternative_cents = EXCLUDED.cash_alternative_cents, cash_alternative_pct = EXCLUDED.cash_alternative_pct, images = EXCLUDED.images, description = EXCLUDED.description;`,
  );
}
for (const c of COMPETITIONS) {
  const p = PRIZES.find((x) => x.slug === c.prizeSlug);
  out.push(
    `INSERT INTO competitions (number, slug, lane, status, opens_at, closes_at, ticket_price_cents, max_paid_tickets_per_person, game_type, rules_version) VALUES (${q(c.number)}, ${q(c.slug)}, ${q(c.lane)}, ${q(c.status)}, ${q(c.opensAt)}, ${q(c.closesAt)}, ${c.ticketPriceCents}, ${c.maxPaidTicketsPerPerson}, ${q(c.gameType)}, ${q(c.rulesVersion)}) ON CONFLICT (slug) DO UPDATE SET number = EXCLUDED.number, lane = EXCLUDED.lane, status = EXCLUDED.status, opens_at = EXCLUDED.opens_at, closes_at = EXCLUDED.closes_at, ticket_price_cents = EXCLUDED.ticket_price_cents, max_paid_tickets_per_person = EXCLUDED.max_paid_tickets_per_person, game_type = EXCLUDED.game_type, rules_version = EXCLUDED.rules_version;`,
    `INSERT INTO competition_prizes (competition_id, prize_id, ticket_price_cents) SELECT c.id, p.id, ${c.ticketPriceCents} FROM competitions c, prizes p WHERE c.slug = ${q(c.slug)} AND p.slug = ${q(c.prizeSlug)} AND NOT EXISTS (SELECT 1 FROM competition_prizes cp WHERE cp.competition_id = c.id);`,
    `INSERT INTO game_images (competition_id, public_image_path, width_px, height_px) SELECT c.id, ${q(p.image)}, ${c.imageWidth}, ${c.imageHeight} FROM competitions c WHERE c.slug = ${q(c.slug)} AND NOT EXISTS (SELECT 1 FROM game_images g WHERE g.competition_id = c.id);`,
  );
}
console.log(out.join("\n"));
