-- Row level security. Supabase exposes the public schema over its REST API, so every table is locked.
-- Only the catalogue is readable with the publishable key. Everything else needs the secret key (server only).
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE prizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE competition_prizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE judge_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "catalogue read" ON prizes;
CREATE POLICY "catalogue read" ON prizes FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "catalogue read" ON competitions;
CREATE POLICY "catalogue read" ON competitions FOR SELECT TO anon, authenticated USING (status <> 'draft');
DROP POLICY IF EXISTS "catalogue read" ON competition_prizes;
CREATE POLICY "catalogue read" ON competition_prizes FOR SELECT TO anon, authenticated USING (true);

-- game_images holds the answer image and the judges' position, so it stays locked. This view shows the public half only.
CREATE OR REPLACE VIEW game_images_public AS
  SELECT competition_id, public_image_path, width_px, height_px, sha256_public FROM game_images;
GRANT SELECT ON game_images_public TO anon, authenticated;

-- Tickets stay locked. This view gives the public count per competition and nothing else.
CREATE OR REPLACE VIEW competition_ticket_counts AS
  SELECT competition_id, count(*)::int AS tickets_sold FROM tickets WHERE NOT voided GROUP BY competition_id;
GRANT SELECT ON competition_ticket_counts TO anon, authenticated;
