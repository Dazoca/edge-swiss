import { playRows } from "@/lib/data/rows";
import { catalogue } from "@/lib/data";
import { rand } from "@/lib/utils";
import { JolRuntime } from "@/components/jol/JolRuntime";

export const metadata = { title: "Jol home — preview", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** The Jol colour pairs, in order. */
const PAIRS = ["c-mielie", "c-protea", "c-sky", "c-naartjie", "c-jacaranda", "c-soda"] as const;
const pair = (i: number) => PAIRS[i % PAIRS.length];

/**
 * PREVIEW — the Edge Swiss home page rendered in the JOL design system.
 * Everything is a thing you could pick up: tickets for the facts, a Stack of spinning
 * drums for the one big moment, a tape of true facts, tickets for prizes, a race of the
 * biggest values, a dot chart of the categories, and a receipt for the basket.
 * Tokens: public/jol/tokens.css; components: public/jol/jol.css; behaviour: public/jol/jol.js.
 */
export default async function JolHomePreview() {
  const [rows] = await Promise.all([playRows()]);
  const { period: live } = await catalogue();
  if (!live || rows.length === 0) return null;

  const liveRows = rows.filter((r) => r.live);
  const byValue = [...liveRows].sort((a, b) => b.valueCents - a.valueCents);
  const biggest = byValue[0];
  const cheapest = Math.min(...liveRows.map((r) => r.priceCents));
  const pictured = byValue.filter((r) => r.photo || r.image).slice(0, 3);
  const closes = new Date(live.closesAt);
  const closesLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Africa/Johannesburg" }).format(closes);
  const closesTime = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Johannesburg" }).format(closes);
  const daysLeft = Math.max(0, Math.ceil((closes.getTime() - Date.now()) / 86400000));

  // The categories, counted for the dot chart.
  const cats = new Map<string, number>();
  for (const r of liveRows) cats.set(r.category, (cats.get(r.category) ?? 0) + 1);
  const catList = [...cats.entries()].sort((a, b) => b[1] - a[1]);
  const dotTotal = liveRows.length;

  return (
    <>
      <link rel="stylesheet" href="/jol/tokens.css" />
      <link rel="stylesheet" href="/jol/jol.css" />
      <JolRuntime />

      <div className="jol-page" data-theme="day">
        {/* header: jumping wordmark, up to four plain links, one button */}
        <header className="j-bar">
          <span className="small-number" data-jump="">Edge Swiss</span>
          <nav>
            <a href="#prizes">Prizes</a>
            <a href="/how-it-works">How it works</a>
            <a href="/winners">Winners</a>
            <button className="j-btn j-btn--sm c-jacaranda keep" type="button">Basket 0</button>
          </nav>
        </header>

        {/* hero: headline + one big button + the Stack */}
        <div className="jol-top">
          <div style={{ display: "grid", gap: 22 }}>
            <h1 className="headline jol-hero">
              Spot the ball.
              <br />
              Win the prize.
            </h1>
            <p className="lead jol-lead">
              {liveRows.length} prizes. {daysLeft} days left. You pick where the ball was.
            </p>
            <div>
              <button className="j-btn j-btn--big c-mielie" type="button">Play, from {rand(cheapest).replace(".00", "")}</button>
            </div>
          </div>
          <div className="jol-mid">
            <canvas
              className="j-stack"
              id="jol-stack"
              style={{ height: 520 }}
              role="img"
              aria-label={`A stack of spinning drums that read Spot the ball, ${liveRows.length} prizes and One winner`}
              data-drums={JSON.stringify([
                { text: "Spot the ball", bg: "sky", fg: "white", cap: "jacaranda", h: 1.25, r: 0.74, speed: 0.32 },
                { pattern: "check", bg: "white", fg: "plum", cap: "protea", h: 0.7, r: 0.92, speed: -0.5 },
                { text: `${liveRows.length} prizes`, bg: "mielie", fg: "plum", cap: "mielie", h: 1.55, r: 1, speed: 0.24 },
                { pattern: "wave", bg: "soda", fg: "veld", cap: "soda", h: 0.72, r: 0.8, speed: -0.42 },
                { text: "One winner", bg: "protea", fg: "plum", cap: "plum", h: 1.15, r: 0.94, speed: 0.3 },
              ])}
            ></canvas>
            <div className="jol-sticker-wrap">
              <div className="j-sticker j-sticker--burst c-naartjie" style={{ ["--r" as string]: "10deg", ["--w" as string]: "124px" }}>
                <span>Drag<br />me</span>
              </div>
            </div>
          </div>
        </div>

        {/* a row of three tickets: the biggest prize, the lowest price, the close */}
        <div className="jol-tix">
          <div className="j-ticket c-protea">
            <span className="j-ticket__body">
              <span className="small-number">{rand(biggest.valueCents).replace(".00", "")}</span>
              <span className="label">biggest prize</span>
            </span>
            <span className="j-ticket__stub"><span>{biggest.prizeName.split(" ")[0]}</span></span>
          </div>
          <div className="j-ticket c-soda">
            <span className="j-ticket__body">
              <span className="small-number">{rand(cheapest).replace(".00", "")}</span>
              <span className="label">lowest ticket price</span>
            </span>
            <span className="j-ticket__stub"><span>ticket</span></span>
          </div>
          <div className="j-ticket c-jacaranda">
            <span className="j-ticket__body">
              <span className="small-number">{closesLabel}</span>
              <span className="label">closes at {closesTime}</span>
            </span>
            <span className="j-ticket__stub"><span>closes</span></span>
          </div>
        </div>

        {/* the tape: a black strip of true facts */}
        <div className="j-tape">
          <div className="j-tape__run">
            <b className="t">{liveRows.length}</b><small>prizes<br />live now</small>
            <span className="j-pill c-mielie">{biggest.prizeName}</span>
            <b style={{ color: "var(--soda)" }}>{rand(biggest.valueCents).replace(".00", "")}</b><small>is the<br />biggest prize</small>
            <b style={{ color: "var(--mielie)" }}>{daysLeft}</b><small>days<br />left</small>
            <b style={{ color: "var(--jacaranda)" }}>{rand(cheapest).replace(".00", "")}</b><small>is the lowest<br />ticket price</small>
            <span className="j-pill c-sky">Spot the ball</span>
          </div>
        </div>

        {/* prizes as tickets (picture cards when they have a photo) */}
        <section className="jol-sec" id="prizes">
          <h2 className="headline">Take your pick</h2>
          <div className="jol-three">
            {pictured.map((r, i) => (
              <article key={r.slug} className={`j-pic ${pair(i)}`}>
                <div className="j-pic__box">
                  <div className="j-pic__img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.photo ?? r.image} alt={r.prizeName} />
                  </div>
                  <div className="j-pic__foot">
                    <div>
                      <h3>{r.prizeName}</h3>
                      <p>{rand(r.priceCents).replace(".00", "")} a ticket</p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* a pattern band */}
        <div className="p-check c-mielie" style={{ height: 84, ["--k" as string]: "42px", ["--o" as string]: "var(--protea)" }}></div>

        {/* race of the biggest values + a dot chart of the categories */}
        <section className="jol-sec jol-two">
          <div>
            <div className="j-title">Biggest prizes <span>value</span></div>
            <ol className="j-race">
              {byValue.slice(0, 5).map((r, i) => (
                <li key={r.slug} className={pair(i)} style={{ ["--v" as string]: Math.round((r.valueCents / biggest.valueCents) * 100), ["--n" as string]: i }}>
                  <i></i><span>{r.prizeName}</span><b>{rand(r.valueCents).replace(".00", "")}</b>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <div className="j-title">{dotTotal} prizes <span>one dot each</span></div>
            <div
              className="j-dots"
              role="img"
              aria-label={`${dotTotal} prizes: ${catList.map(([c, n]) => `${n} ${c}`).join(", ")}`}
            >
              {catList.flatMap(([cat, n], ci) =>
                Array.from({ length: n }, (_, k) => (
                  <i key={`${cat}-${k}`} className={pair(ci)} style={{ ["--n" as string]: catList.slice(0, ci).reduce((a, [, x]) => a + x, 0) + k }} />
                )),
              )}
            </div>
            <div className="j-key">
              {catList.map(([cat, n], ci) => (
                <span key={cat} className={pair(ci)}>{cat} <b>{n}</b></span>
              ))}
            </div>
          </div>
        </section>

        {/* closes: the sky field with the countdown and a receipt */}
        <section className="jol-sec jol-close" style={{ background: "var(--sky)", color: "var(--white)" }}>
          <div className="jol-two" style={{ alignItems: "center" }}>
            <div>
              <h2 className="headline" style={{ marginBottom: 28 }}>Closes {closesLabel}</h2>
              <div
                className="j-clock"
                data-to={live.closesAt}
                role="timer"
                aria-label={`Closes ${closesLabel} at ${closesTime}`}
              >
                <div className="c-mielie"><b>{daysLeft}</b><span>days</span></div>
                <div className="c-protea"><b>0</b><span>hours</span></div>
                <div className="c-soda"><b>0</b><span>minutes</span></div>
                <div className="c-jacaranda"><b>0</b><span>seconds</span></div>
              </div>
            </div>
            <div style={{ display: "grid", justifyItems: "center" }}>
              <div className="j-receipt">
                <div className="j-receipt__slot"></div>
                <div className="j-receipt__clip">
                  <div className="j-receipt__paper">
                    <h3>Your basket</h3>
                    <dl>
                      <div><dt>Pick a prize</dt><dd>from {rand(cheapest).replace(".00", "")}</dd></div>
                      <div><dt>One pick</dt><dd>one ticket</dd></div>
                    </dl>
                    <div className="j-receipt__total"><span>one winner</span><span>{closesLabel}</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <footer className="jol-foot">
          <span className="label">18+ · South Africa · <a href="/responsible-play">Play responsibly</a></span>
        </footer>
      </div>

      <style>{`
        .jol-page{overflow:hidden;position:relative;min-height:100vh}
        .jol-top{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,1fr);gap:20px 40px;padding:8px 28px 20px;align-items:center}
        .jol-hero{font-size:clamp(54px,8.4vw,104px);line-height:.9}
        .jol-lead{max-width:26ch}
        .jol-mid{position:relative}
        .jol-sticker-wrap{position:absolute;right:-8px;top:10px}
        .jol-tix{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;padding:0 28px 48px}
        .jol-sec{padding:72px 28px}
        .jol-three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:8px}
        .jol-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:56px}
        .jol-foot{padding:28px;border-top:2px solid var(--rule);color:var(--muted)}
        .jol-foot a{color:inherit}
        /* Our prize photos are rectangular studio shots, not cut-outs: keep them inside
           their colour block (rounded, contained) instead of letting them climb out. */
        .jol-page .j-pic__img{align-items:center;height:240px;overflow:hidden;border-radius:var(--radius-md);margin-bottom:16px}
        .jol-page .j-pic__img img{height:100%;width:100%;object-fit:cover;border-radius:var(--radius-md)}
        .jol-page .j-pic{padding-top:16px}
        @media(max-width:820px){.jol-top,.jol-three,.jol-two,.jol-tix{grid-template-columns:minmax(0,1fr)}.jol-tix{gap:12px;padding:0 20px 40px}.jol-sec{padding:56px 20px}.jol-top{padding:0 20px 32px}.jol-mid canvas{height:400px!important}}
      `}</style>
    </>
  );
}
