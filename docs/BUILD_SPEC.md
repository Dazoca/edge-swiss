# Edge competition platform: full build prompt

> Paste everything below this line into Claude Code (or your coding agent of choice) at the root of an empty repo. Keep it in the repo as `docs/BUILD_SPEC.md` so every later session works from the same spec. Anything in [BRACKETS] is a decision still open: build it as configuration, never hard-code it.

---

## 0. Your role and how to work

You are the lead engineer building **Edge**, a South African skill-based prize competition platform. One founder (Dario) owns product, design and engineering, so the codebase must be simple to run alone: one Next.js app, one Postgres database, managed services for everything else.

Work in this order and do not skip ahead:

1. Read this whole spec first. Ask me up to five questions only if something blocks the data model; otherwise make the sensible choice, write it in `docs/DECISIONS.md`, and continue.
2. Build milestone by milestone (section 17). At the end of each milestone: run the tests, seed data, and give me a short list of what works, what is stubbed, and what I must configure.
3. Keep commits small with clear messages. Never commit secrets. All keys go in `.env.local` with an `.env.example` listing every variable.

Quality bar: typed end to end, server-side validation on every input, no business logic in client components, every money or entry change written to an append-only ledger, tests for every rule in sections 8–10.

---

## 1. What we are building

A web platform where adults in South Africa:

1. Choose a prize (usually a car, with a cash alternative).
2. Buy tickets. Each ticket gives one pick in a skill game.
3. Play **Spot the Ball**: study a football match photo with the ball removed, and place a pick where they believe the centre of the ball is.
4. After the competition closes, a **panel of football experts** marks the ball's position, under **independent legal oversight**.
5. The pick with the **shortest straight-line distance** to the judges' position wins. Ties follow a fixed three-step process.
6. The winner is verified (ID), chooses car or cash, and the result is published with the judging evidence.

The reference competitor is Dream Drive (dreamdrive.co.za). It runs on a Shopify store plus a separate game service, and writes picks into cart line items from the browser. **We do not copy that architecture.** We build our own stack so that:

- picks are locked on the server against paid tickets (never trusted from the browser),
- the 100-ticket cap is enforced at checkout, by verified person, not after the fact,
- we can add more skill games, a subscription model, members' draws and referral tracking without fighting a store platform.

The platform must also absorb **Edge Phase 1**: the free members' site (sign-up, monthly members' draw, referral leaderboard) that Instagram followers reach through ManyChat. Phase 1 members become platform accounts with no second sign-up.

---

## 2. Non-negotiable rules (legal and trust)

These are product requirements, not legal advice. Every rule must exist in code and have a test.

1. **Two competition lanes, enforced by a `lane` field on every competition:**
 - `skill` (paid): winner chosen only by distance to the judges' position. No randomness anywhere in winner selection.
 - `promo` (free, e.g. the members' draw): free entry, random draw, no payment of any kind can create or increase entries, independent overseer sign-off, records kept 3 years.
 The code must refuse to attach a payment to a `promo` entry, and refuse to use randomness in a `skill` result.
2. **Eligibility:** 18+ and South African resident. Validate SA ID numbers (format, date of birth, Luhn check digit) and derive age from the ID. Exclude staff and their immediate family (admin flag).
3. **One person, one account.** The verified SA ID number (stored hashed plus encrypted, see 16) is unique across accounts. Phone is unique and OTP-verified.
4. **Ticket cap:** max **100 paid tickets per person per competition** (configurable per competition). Enforced at add-to-cart, at checkout creation, and again atomically when payment confirms. Free or bonus tickets are counted separately and configured per competition.
5. **Picks lock on payment.** A pick can be changed until its ticket is paid. After payment confirms, the pick is written to the append-only entry ledger and can never be edited or deleted.
6. **Close time is absolute.** No ticket is sold or pick locked after `closes_at` (server time, SAST shown, UTC stored). Payments that confirm after close are refunded to credit automatically.
7. **The answer image never leaks.** The public game image has the ball removed. The original and the judges' position are not reachable by any player-facing route until the result is published.
8. **Winner verification** before any prize: ID document upload, a selfie match done by an admin, and confirmation that the paying card or account belongs to the winner.
9. **Publicity is optional.** Winners can refuse photos, video and name use; store the consent separately and respect it everywhere.
10. **No betting language anywhere** in UI copy, code names, emails or metadata: never "bet", "wager", "odds", "jackpot", "gamble", "lottery". Use "ticket", "pick", "competition", "prize", "play".
11. **POPIA:** consent records, a privacy notice, data export and deletion requests (deletion keeps ledger rows but strips personal data), and an Information Officer contact on every page footer.

---

## 3. Tech stack

Use exactly this unless a choice is impossible; if so, log the change in `docs/DECISIONS.md`.

| Layer | Choice |
| --- | --- |
| App | Next.js 15 (App Router, React Server Components, Server Actions), TypeScript strict |
| Hosting | Vercel (Preview per branch, Production on `main`), region closest to Johannesburg available |
| Database | Postgres (Neon or Supabase Postgres), Drizzle ORM and migrations |
| Auth | Email magic link plus phone OTP (Auth.js with a custom OTP provider, or Supabase Auth). Sessions in HTTP-only cookies |
| Cache and rate limits | Upstash Redis |
| File storage | Cloudflare R2 or S3, private buckets with signed URLs (ID documents never public) |
| Payments | PayFast (once-off payments now; tokenised recurring for subscriptions later). Provider behind an interface so Peach Payments or Ozow can be added |
| Payouts | Stitch (cash alternatives and refunds to bank), behind an interface |
| Email and lifecycle | Customer.io (transactional and campaigns) |
| WhatsApp | WhatsApp Business Cloud API, direct to Meta |
| Instagram linking | ManyChat webhooks (DM keyword "GIFT" → signed sign-up link carrying the Instagram user ID) |
| Analytics | PostHog (product events, funnels); Meta Pixel and Conversions API for paid social |
| Errors | Sentry |
| Jobs and schedules | Vercel Cron plus a jobs table (or Inngest if needed) for close, reminders, payouts |
| Styling | Tailwind CSS v4 with Raster tokens as CSS variables (section 5). No component library that brings rounded corners or shadows |
| Game rendering | HTML Canvas or SVG over the image, written in plain TypeScript (no game engine for Spot the Ball) |
| Testing | Vitest (unit), Playwright (end to end), a seeded test database |
| Mobile later | Expo, using the same API routes. Not in scope now, but keep all logic in server routes so the app can reuse it |

---

## 4. Users and roles

| Role | Can do |
| --- | --- |
| Visitor | Browse prizes, rules, results; start sign-up |
| Member | Free account (Phase 1). Members' draw entry, referrals, leaderboard. Must verify phone, email, SA ID |
| Player | A member who has bought tickets |
| Judge | Sees the judging image for assigned competitions only, places their independent mark, sees nothing about players |
| Overseer (attorney) | Read-only view of a competition's rules, entry ledger hash, judge marks, consensus, ranking output and draw logs; signs off and uploads the validation letter |
| Admin | Manage competitions, prizes, images, users, refunds, winners, content. Every admin action is audit-logged |
| Super admin | Roles, payouts, configuration |

Use role-based access checks in one server-side helper; test that each role is denied everything outside its row.

---

## 5. Design system: Raster with the Edge Media brand layer

The UI follows **Raster**, a Swiss editorial design system, with Edge's logo and colour roles on top. A clickable prototype of the five core screens exists (Home, Play, Checkout, My entries, Result) plus three e-commerce directions (Catalogue prize page, Prize shop grid, Campaign drop). Match its look exactly.

### Tokens (put in `styles/tokens.css` and map into Tailwind)

Tokens live in `styles/tokens.css` (imported by `src/app/globals.css`) and `styles/tokens.json` — the full Raster pack, including fonts in `public/fonts`, component references in `docs/raster-components`, and layout recipes in `docs/raster-layouts.md`.

### Type (self-host the woff2 files; all are SIL Open Font License)

| Token | Face | Use |
| --- | --- | --- |
| display | Inter Tight 500–600, tracking −0.02 to −0.06em, leading 0.85–1.0 | Headlines, prize names, big numbers |
| text | Inter 400–500 | Body, buttons, tables |
| mono | JetBrains Mono 400–500, UPPERCASE, +0.04em | Metadata, indices, coordinates, timers |
| poster | Anton, uppercase only | Vertical spines and giant background words |

Scale: 160 / 120 / 112 / 72 / 44 / 28 / 20 / 16 / 13 / 11 px. Use `clamp()` for 112 and 160 on small screens. Tabular figures for every price, timer and coordinate.

### Rules

- Square corners everywhere. Pill radius only for tags, filter chips and the round arrow button.
- No shadows, no gradients, no rounded cards, no cards inside a dark box. Separate regions with 1 px hairlines and a 2 px ink rule at section starts.
- Vermilion (`signal`) is used once per view: the primary call to action or one key number. Lime only on dark grounds. Cobalt is the node and data colour on paper. Never more than two accent colours in one view.
- Every section carries an index in mono (`{01}`, `N°001`, `02 / 04`). Headlines are two-tone: the first clause in ink, the turn in `ink-faint` (or lime on dark).
- Headlines flush left, never centred. Body text max 62ch, lead text max 48ch.
- Images: monochrome with grain by default; captions in a mono hairline row (`{01} Volkswagen Polo GTI · Prize value R…`).
- Icons are glyphs: → ↗ ← + − ✕ ●. No icon font.
- Motion: headline line reveals (600 ms, `cubic-bezier(0.16,1,0.3,1)`), hard cuts, instant hover colour swaps. Everything stops under `prefers-reduced-motion`.

### Logo ("In frame" mark)

96-unit square: two L-shaped crop corners 20 thick and 60 long (top-left and bottom-right), and a 20 × 20 square node in the centre. See `src/components/raster/Logo.tsx`.

Node colour: vermilion on paper, lime on graphite and cobalt, paper on vermilion. Wordmark "Edge" in Inter Tight 600, tracking −0.05em. Product name is configurable (`NEXT_PUBLIC_BRAND_NAME`, default "Edge Swiss") because the final consumer name is [OPEN].

### Components to build (in `components/raster/`)

Masthead, Button (ink, signal, ghost, link, round arrow), MetaLabel, SpecTable, Stat, Stepper (done in ink, current in cobalt), Field (input, select, checkbox, radio with mono labels and inline errors), Toast (ink block with lime or vermilion marker), Leaderboard (ranked table, tabular figures, own row tinted), TabBar (mobile bottom nav, 56 px targets), ScorePanel (game status on dark: three big numbers, live values in lime), Ticker band, VerticalType spine, ImageFrame with caption row, PicturePlaceholder (sunk fill with crossed hairlines), Countdown.

Build a `/design` route (admin only) that renders every component in both themes.

### Copy voice

Earnest, honest, direct, confident, active. Lead with the point. Short sentences (under 25 words). Verbs on buttons ("Play", "Pay and lock picks", "View result →"), nouns in navigation. British and South African spelling. Money as `R1,250.00`, large numbers as `R300,000`. No hype words (exciting, seamless, game-changing, unlock), no exclamation marks, no emoji, no betting words.

---

## 6. Routes

### Public

| Route | Content |
| --- | --- |
| `/` | Home: live competition hero (two-tone headline, prize image, countdown, ticket price, 100-ticket limit), prize grid, how it works (4 steps), judging and rules spec table, latest results, footer |
| `/prizes` | Prize shop grid: filter by ticket price band (R10–R20, R20–R40, R40+) and body type, quick "+ Ticket", cart total in header |
| `/prizes/[slug]` | Catalogue prize page: vertical name spine, spec table (ticket price, car value, cash alternative, limit), ticket bundles (1, 5, 10, 25) and a quantity stepper, gallery |
| `/drop/[slug]` | Campaign landing page for paid social: full-bleed colour field (cobalt, lilac, ink or vermilion, set per drop), giant countdown, one call to action |
| `/how-it-works`, `/judging`, `/faq` | Content pages (MDX) |
| `/results`, `/results/[competition]` | Result page (section 8.7) |
| `/rules/[competition]` | Versioned competition rules; each competition stores the exact rules version players accepted |
| `/legal/terms`, `/legal/privacy`, `/legal/cookies`, `/legal/paia` | Legal pages (content supplied later) |
| `/join` | Phase 1 member sign-up (section 8.1); accepts a signed ManyChat token and a referral code |

### Signed-in player

| Route | Content |
| --- | --- |
| `/play/[competition]` | The game (section 9) with the ticket panel |
| `/cart`, `/checkout` | Order summary with every pick, payment method, credit toggle, rules confirmation |
| `/checkout/return` | Waiting state until the payment webhook confirms; then success or failure |
| `/account/entries` | Status stepper (Entered → Open → Judging → Result), locked tickets with picks and lock time, past competitions with "your closest pick · N px" |
| `/account/credit` | Credit balance and history |
| `/account/invite` | Referral link, friends joined, credit earned, monthly leaderboard |
| `/account/profile` | Details, verification status, surprise contact, publicity consent, POPIA requests |

### Back office (separate layout, role-gated, `noindex`)

`/admin` (competitions, prizes, images, orders, users, refunds, winners, members' draws, referrals, content, audit log), `/judge` (assigned judging tasks), `/overseer` (oversight and sign-off).

### API and webhooks

`/api/payfast/itn`, `/api/manychat/webhook`, `/api/cron/*` (close competitions, reminders, expire carts, scheduled draws), `/api/health`. Verify every webhook's signature and source.

---

## 7. Data model (Drizzle schema)

Use UUID v7 ids, `timestamptz` in UTC, money as integer cents (`bigint`). Soft-delete nothing in the ledgers.

- **users**: id, email (unique), phone (unique, E.164), first_name, last_name, sa_id_hash (unique, HMAC-SHA256 with a server pepper), sa_id_encrypted (AES-GCM, key in KMS or env), date_of_birth (derived), is_excluded, roles[], instagram_user_id (nullable, unique), instagram_handle, referral_code (unique), referred_by_user_id, marketing_consent_at, publicity_consent (enum), created_at
- **verifications**: user_id, type (email, phone, id_number, id_document, selfie), status, evidence_path (private bucket), reviewed_by, reviewed_at
- **prizes**: id, slug, brand, model, body_type, rrp_cents, cash_alternative_cents, cash_alternative_pct (default 80, configurable), images[], description
- **competitions**: id, number (N°001), slug, lane (skill or promo), status (draft, scheduled, live, closed, judging, verifying, published, cancelled), opens_at, closes_at, ticket_price_cents (per prize), max_paid_tickets_per_person (default 100), max_free_tickets_per_person, rules_version_id, game_type (spot_the_ball now; later others), created_by
- **competition_prizes**: competition_id, prize_id, ticket_price_cents (each car can have its own price, as at Dream Drive)
- **game_images**: competition_id, public_image_path (ball removed), answer_image_path (private), width_px, height_px, sha256 of both files (recorded before opening)
- **carts** and **cart_items**: user_id, competition_id, prize_id, pick_x, pick_y (integers in original image pixels), created_at, updated_at. Picks are editable here only
- **orders**: user_id, status (pending, paid, failed, refunded, expired), subtotal_cents, credit_applied_cents, total_cents, provider, provider_ref, idempotency_key, created_at, paid_at
- **tickets** (the entry ledger, append-only): id, number (per competition, N°000001), competition_id, prize_id, user_id, order_id, pick_x, pick_y, locked_at, prev_hash, row_hash. Rule: `row_hash = sha256(prev_hash || canonical_json(row))`. Revoke UPDATE and DELETE on this table for the app role
- **ticket_receipts**: ticket_id, receipt_code shown to the player so they can check their pick against the published ledger hash
- **credit_ledger** (append-only): user_id, amount_cents (+/−), reason (refund, referral, promo, spend, conversion), ref_id, created_at. Balance is always the sum, never a stored number
- **judging_sessions**: competition_id, status, opened_at, closed_at
- **judge_marks**: session_id, judge_user_id, x, y, marked_at, notes. Each judge sees only their own mark until all are in
- **consensus**: session_id, x, y, method (agreed or median), agreed_at, overseer_user_id, overseer_signed_at, validation_letter_path
- **results**: competition_id, winning_ticket_id, distance_px (decimal), tie_break_stage (none, next_best, panel_vote, sudden_death), ranking_snapshot_path (CSV of every ticket's distance), ledger_head_hash, published_at
- **tie_breaks**: competition_id, stage, participants[], data (JSON), decided_at
- **winners**: result_id, user_id, verification_status, prize_choice (car or cash), contact_deadline, fulfilment_status, surprise_contact (encrypted), publicity_consent
- **member_draws** (promo lane): id, period (YYYY-MM), prize_cents, eligibility_rule, seed_commitment (sha256 published before the draw), seed_reveal, winner_user_id, overseer_signed_at
- **member_draw_entries**: draw_id, user_id, created_at (one per eligible member; never linked to payment)
- **referrals**: referrer_user_id, referred_user_id, instagram_follow_verified_at, member_verified_at, qualified_at, period
- **subscriptions** (behind a feature flag, section 8.10): user_id, plan, provider_token, status, current_period_end
- **content** (results stories, FAQs): MDX in the repo, or a simple table
- **audit_log** (append-only): actor_user_id, action, entity, entity_id, before, after, ip, user_agent, created_at
- **consents**: user_id, type, version, granted_at, withdrawn_at

Write migrations, a seed script (3 prizes, 1 live competition with a placeholder image, 1 published result, 50 fake players with picks), and database-level constraints for every rule you can express (unique, check, foreign keys, the cap via a trigger or a serialisable transaction).

---

## 8. Core flows

### 8.1 Member sign-up (Phase 1, `/join`)

1. A visitor arrives from Instagram: they DM "GIFT", ManyChat calls our webhook, and we reply with a link carrying a signed, single-use token (HMAC, 24 h expiry) holding their Instagram user ID and handle. The link can also carry `?ref=CODE`.
2. Welcome screen: free Edge membership, eligibility for the monthly members' draw ([R10,000], configurable).
3. Steps (Stepper component, one field group per screen on mobile): email → phone with OTP → SA ID number (validated, age 18+) → first name and surname → consents (terms, privacy, optional marketing).
4. On completion: create the user, link the Instagram ID from the token, mark the referral as pending, enter the current members' draw, show the referral screen with their share link and the leaderboard.
5. A member is "verified" for referral and draw purposes only when phone is OTP-verified, the SA ID passes validation, and ManyChat confirms they follow the Edge account.

### 8.2 Choosing a prize and playing

Prize grid → prize page → Play. Not signed in: prompt sign-in, then return to the same place. Not verified: finish the missing verification steps inline.

### 8.3 Cart and picks

- Each pick in the game creates a `cart_item` immediately (server action) so nothing is lost on refresh. The cart lives on the server, keyed to the user.
- Show the ticket count, tickets left under the cap (counting paid tickets already held), and the running total.
- Reject a pick outside the image bounds, a pick after close, and any pick that would exceed the cap.
- Carts expire 24 h after the last change (cron).

### 8.4 Checkout and payment

1. `/checkout` lists every ticket with prize, pick and price; credit toggle; payment method; "I am 18 or older, I live in South Africa and I have read the rules" (links the exact rules version).
2. Create an `order` in a transaction that re-checks: competition live, before close, cap not exceeded, user verified. Freeze the cart items into the order.
3. Redirect to PayFast with the order id as `m_payment_id` and a signature.
4. `/api/payfast/itn`: verify signature, source IP, amount and merchant; call PayFast's validation endpoint; process idempotently.
5. On a valid payment, in one serialisable transaction: mark the order paid, re-check cap and close time, then write one `tickets` row per pick to the hash-chained ledger and set `locked_at`. Issue receipts. Fire the confirmation email and WhatsApp message, and PostHog and Meta Conversions API purchase events.
6. If the cap or close check fails at this moment: refund the excess to credit (or to card via the provider, admin choice), and tell the user exactly which tickets were not entered and why.
7. Credit can pay part or all of an order; a fully credit-paid order skips the provider but follows the same lock transaction.
8. Payment methods shown are driven by the provider's configuration. Design for: card, instant EFT, Capitec Pay, vouchers (OTT) later.

### 8.5 Closing a competition

A cron job at `closes_at`: set status to `closed`, stop all sales, expire carts, compute and store the **ledger head hash** and the total ticket count, and publish both on the competition page immediately (so nothing can be added later without breaking the chain).

### 8.6 Judging and ranking

1. Admin opens a judging session and assigns [5] judges.
2. Each judge, on `/judge`, sees the public image (ball removed) at full resolution with the same zoom, pan and grid tools as players, and places one mark. They cannot see other marks, any player data or any ticket heat map.
3. When all marks are in, the panel agrees a consensus position (entered by admin, or the median of marks if the rules say so). The overseer reviews on `/overseer` and signs off.
4. Ranking (pure function, unit-tested, deterministic): for every ticket in the ledger, `distance = sqrt((x − jx)² + (y − jy)²)` as a decimal. Sort ascending by distance. Store the full ranking as a CSV snapshot and its hash.
5. **Tie-break**, exactly as configured in the rules:
 - Stage 1, next-best pick: if every tied player has more tickets, compare each player's next-closest pick, repeating down the list until one is closer or someone runs out.
 - Stage 2, panel vote: the judges review the tied picks and vote; simple majority wins.
 - Stage 3, sudden death: tied players get a new image with no further payment; repeat until one winner. A tied player who does not respond within 72 h is out.
 Store every stage in `tie_breaks`. Optional runner-up rewards (never a car) are credited through the credit ledger.
6. Target: ranking complete within 48 h of close.

### 8.7 Winner, fulfilment and result page

- Winner flow: notify by phone, WhatsApp and email, using the surprise contact if they set one. Collect ID document and selfie, confirm the payment method belongs to them, then the car or cash choice (cash alternative at the configured percentage, rounded to the nearest R1,000, paid within the configured period). Track fulfilment.
- If verification fails or the winner is ineligible: the next-closest eligible ticket wins, logged in `audit_log`.
- Result page (published by admin after overseer sign-off): two-tone headline (winner first name and town, only with publicity consent; otherwise "Ticket N°… won"), the photo with the ball restored, the judges' position and the winning pick marked, a "show my pick" toggle with the signed-in player's closest pick and its distance, judging details (positions, distance, tickets judged, players, tie-break stage, prize taken), the panel with photos and roles, the validation letter (PDF), the ledger head hash, the full ranking (ticket numbers and distances only, no names), and the handover video.

### 8.8 Members' draw (promo lane)

Monthly, free, members only. Before the draw, publish `seed_commitment = sha256(seed)`. On the draw date, with the overseer present, reveal the seed and select the winner deterministically from the ordered list of eligible entries (`index = HMAC(seed, draw_id) mod n`). Anyone can verify it. No purchase, subscription or ticket can add entries. Store the retention pack (rules, entry list hash, seed, winner, overseer sign-off, prize proof) for 3 years.

### 8.9 Referrals and leaderboard

Each member has a code and link. A referral qualifies when the referred person becomes a verified member who follows Edge (confirmed through ManyChat). Monthly leaderboard of qualified referrals; the first member each month to reach [20] qualified referrals wins [R5,000] (configurable, paid by the cash payout flow). Rewards for paid players (credit per referred player who buys tickets) are configurable. Block self-referral and referral rings: same device, same payment fingerprint, or same ID hash.

### 8.10 Subscription (feature flag `subscriptions`, off by default)

Dario is weighing a flat monthly plan instead of pay-per-ticket. Build the data model and an admin toggle now, the flow later: a plan grants a fixed number of tickets per competition each month, through PayFast tokenised recurring billing. Subscriber tickets are normal paid tickets in the skill lane and count towards the cap. A subscription never adds entries to a promo draw.

### 8.11 Notifications

Customer.io for email; WhatsApp Cloud API templates for: OTP fallback, order confirmed, 24 h before close, competition closed, result published, you won, verification reminders. Every message honours the user's channel consent.

---

## 9. The Spot the Ball game (core quality focus)

This is where players spend their time. It must feel precise and calm on a phone.

- **Coordinates:** every pick is stored as integers in the original image's pixel space (e.g. 0–3999 × 0–2666). The client converts screen position to image position through the current zoom and pan transform. Show live `X ____ / Y ____` in mono.
- **Image delivery:** serve the public image as resized versions (1280, 2560 and full) with `srcset`; at zoom 3× and above, load full resolution. Never ship the answer image.
- **Interaction:**
 - Desktop: click to place a pick; scroll to zoom around the cursor; drag to pan; keyboard arrows nudge the active pick by 1 px (Shift: 10 px); Enter confirms.
 - Mobile: tap to place; pinch to zoom; two-finger pan; a loupe (magnified circle) above the finger while placing; a large "Confirm pick" button so a stray tap never adds a ticket.
 - Tools: zoom − and +, grid overlay (12 × 8 faint lines), undo, clear all, select a pick to move or delete it before payment.
- **Markers:** each pick is a 1 px crosshair with a small square node and its ticket label (N°001). Lime on the dark game surface. The currently selected pick shows the selection-handle style.
- **Side panel (ScorePanel):** prize name, ticket price, tickets / left / total in big tabular numbers, the list of picks with coordinates and ✕, and a "Checkout · R… →" button.
- **Accessibility:** the game must be usable by keyboard alone, with an accessible list of picks and live-region announcements ("Pick 3 placed at X 2296, Y 1063").
- **Performance:** first contentful paint under 1.5 s on a mid-range Android phone on 4G for the game page; image tiles lazy-loaded; no layout shift.
- **Later games** (e.g. a Flappy Bird-style game): put Spot the Ball behind a `GameEngine` interface (`renderBoard`, `validateEntry`, `score`). For any game scored on the client, the server must replay the player's recorded inputs against a server-issued seed to confirm the score before it counts. Never accept a client-reported score.

---

## 10. Fraud and abuse controls

- One account per verified SA ID hash and per phone; flag reused devices (a cookie plus a fingerprint hash), payment cards (provider token) and IP clusters for admin review.
- Rate-limit sign-up, OTP, pick placement and checkout (Upstash).
- Block automation: Cloudflare Turnstile on sign-up and checkout; reject picks arriving faster than humanly possible.
- Cap enforcement at three points (section 2, rule 4), including the final payment transaction.
- Chargebacks: an order with a chargeback voids its tickets before ranking (logged), and the account is frozen pending review.
- Admin tools: user risk view (linked accounts, devices, cards, IPs), void tickets with a reason (writes a void row to the ledger; never deletes), ban.

---

## 11. Admin console

Competitions (create, schedule, upload images and record their hashes, set prices per prize, open, close early with a reason), prizes, orders (search, refund to card or credit), users (verification review, exclusions, roles), judging (assign judges, enter consensus, run ranking, run tie-break stages), winners (verification, choice, fulfilment, payouts), members' draws (commit seed, run, reveal), referrals (leaderboard, approve rewards), content (results stories, FAQs), reports (sales by day and by prize, tickets per player, conversion funnel), audit log viewer, and configuration (cap, cash-alternative percentage, draw prize, referral rules, feature flags).

---

## 12. Judge and overseer portals

- **Judge:** a list of assigned sessions; the marking screen (same game canvas, one mark, confirm, locked); confirmation of submission. No player data anywhere.
- **Overseer:** for each competition: the rules version, image hashes recorded before opening, ledger head hash at close, ticket count, every judge's mark, the consensus, the ranking snapshot and its hash, the tie-break record; buttons to sign off and upload the validation letter. For members' draws: the seed commitment, the reveal, the entry list hash and the result. Everything read-only except sign-off.

---

## 13. Payments detail (PayFast first)

- Implement a `PaymentProvider` interface: `createCheckout(order)`, `verifyNotification(req)`, `refund(order, amount)`, `createSubscription()`, `cancelSubscription()`. PayFast implements it first.
- Sandbox in development and preview environments; production keys only in Production.
- Idempotency key on every order; ITN handler safe to receive the same notification many times.
- Reconciliation job each night: compare provider transactions with paid orders and alert on any mismatch.
- [OPEN] PayFast (or another provider) must approve the skill-competition merchant category in writing before launch. Keep the provider swappable.

---

## 14. SEO, sharing and analytics

- Metadata and Open Graph images per prize, competition and result, generated with `next/og` in Raster style (paper ground, two-tone headline, mono meta row, logo).
- Structured data: Organization, FAQ; avoid Product schema with "offers" for tickets.
- PostHog events: `signup_started`, `signup_step_completed`, `member_verified`, `pick_placed`, `cart_viewed`, `checkout_started`, `order_paid` (value), `result_viewed`, `referral_shared`, `referral_qualified`. UTM and ManyChat source captured at first visit and stored on the user.
- Meta Pixel plus Conversions API for `CompleteRegistration` and `Purchase`, deduplicated by event id. Respect cookie consent.

---

## 15. Accessibility and responsiveness

WCAG 2.2 AA: contrast (the Raster tokens pass when used as specified: `ink-faint` only at 24 px and above), focus rings in `signal-ink`, 44 px minimum touch targets, labelled form fields with inline errors, skip link, reduced-motion support. Mobile-first: most traffic comes from Instagram on phones. The mobile game page and checkout are the priority screens.

---

## 16. Security and privacy

- SA ID numbers: store only an HMAC for uniqueness and an AES-GCM-encrypted copy for verification; decrypt only in the verification and winner flows, and log every decryption.
- ID documents and selfies in a private bucket, signed URLs valid for 5 minutes, admin-only, deleted [12 months] after verification unless the person won (then kept per retention rules).
- CSP headers, secure cookies, CSRF protection on server actions, input validation with Zod everywhere, parameterised queries only.
- Daily database backups with point-in-time recovery; a restore test documented in `docs/RUNBOOK.md`.
- POPIA: privacy notice, consent records, data export (JSON) and deletion requests handled from `/account/profile` and the admin console.

---

## 17. Milestones and acceptance criteria

**M0. Foundations (week 1).** Repo, CI (typecheck, lint, tests), Vercel environments, database and migrations, Raster tokens, fonts, logo, the components and `/design`, auth with email plus phone OTP, roles, audit log.
*Done when:* I can sign up, verify my phone and see `/design` in both themes.

**M1. Members site, Edge Phase 1 (weeks 2–3).** `/join` flow, SA ID validation, ManyChat webhook and signed links, referral codes, leaderboard, members' draw with seed commitment, admin for members and draws, Customer.io and WhatsApp notifications.
*Done when:* a test DM in ManyChat leads to a verified member, linked to an Instagram ID, entered into the current draw, with a working referral link.

**M2. Catalogue and game (weeks 3–5).** Prizes, competitions, public pages (Home, Prizes, Prize page, Campaign drop, How it works), the Spot the Ball game with server-side cart picks on desktop and mobile.
*Done when:* I can place, move and delete picks on a phone with pinch-zoom and a loupe, and they persist after a refresh.

**M3. Checkout and the entry ledger (weeks 5–6).** Orders, PayFast sandbox, ITN handling, lock transaction, hash-chained tickets, credit ledger, receipts, cap enforcement, refunds, My entries.
*Done when:* tests prove: no pick can change after payment; the cap holds under concurrent checkouts; a payment after close goes to credit; the ledger hash chain verifies.

**M4. Close, judging, ranking and results (weeks 6–8).** Close cron, judge and overseer portals, consensus, ranking, all three tie-break stages, winner verification, result page generator, ranking CSV, validation letter upload.
*Done when:* on seeded data I can run a full cycle from close to a published result, and the overseer view shows every hash.

**M5. Hardening (weeks 8–9).** Fraud tools, rate limits, Turnstile, Sentry, PostHog funnels, Meta Conversions API, Open Graph images, accessibility audit, performance budget, backups, runbook, Playwright end-to-end tests for: join, play, pay, close, judge, publish.

**M6. Later (behind flags).** Subscriptions, voucher payments, a second skill game with server replay, the Expo app.

---

## 18. Deliverables in the repo

`README.md` (setup in under 10 minutes), `.env.example`, `docs/BUILD_SPEC.md` (this file), `docs/DECISIONS.md`, `docs/RUNBOOK.md` (deploy, rollback, restore, closing a competition, running a draw, refunds), `docs/COMPLIANCE.md` (where each rule in section 2 is enforced in code and which test proves it), seed scripts, and the test suite.

---

## 19. Open decisions (build as configuration)

- Consumer brand name ([Edge] / [Astra Alta]) and domain.
- Payment provider approval and fees; whether vouchers and crypto are needed at launch.
- Ticket prices per prize, the cap (default 100) and the cash-alternative percentage (default 80%, rounded to R1,000).
- Judges, the overseeing law firm, and whether consensus is agreed or the median.
- Members' draw prize ([R10,000] a month) and the referral challenge ([20] referrals, [R5,000]).
- Pay-per-ticket or subscription at launch.
- Final legal texts (terms, competition rules, privacy, PAIA manual) from the lawyers.

## Competition periods (owner decision, 2026-12-21; supersedes one-competition-per-prize)
- One competition PERIOD is live at a time (`competitions` row; partial unique index `competitions_one_live`). Admin "Set active" calls `set_active_period` and closes any other live period atomically.
- All prizes on offer live under the period in `competition_prizes` (per-prize `ticket_price_cents`, optional per-prize cap; the period cap always applies).
- One game image per period; five judges mark it once; the judged point is the mean of the 5 marks.
- Each ticket is bought for one prize in the period (`tickets.prize_id` NOT NULL, FK to the period's prize) and carries an X/Y pick on the period image.
- One ranking spans every ticket in the period. The single closest ticket wins (tie rules 8.6 unchanged, also across prizes); the prize won is that ticket's prize (`results.prize_id`, `winners.prize_id`). The owner confirms.
