import Link from "next/link";
import { playRows, discountTiers } from "@/lib/data/rows";
import { catalogue } from "@/lib/data";
import { getBrand } from "@/lib/skin";
import { Countdown } from "@/components/raster/Countdown";
import { JolStack } from "@/components/jol/JolStack";

/** The Jol home: a full artboard rebuild (hero, tape, stack + tiles, steps, close band, footer). */
export async function JolHome() {
  const brand = await getBrand();
  const [rows, _tiers] = await Promise.all([playRows(), discountTiers()]);
  const { period: live } = await catalogue();
  const entries = rows.filter((r) => r.live);
  const featured = entries.find((r) => r.slug === "vespa") ?? entries[0];
  const others = entries.filter((r) => r.slug !== featured?.slug).slice(0, 4);
  const randShort = (cents: number) =>
    "R" + (cents / 100).toLocaleString("en-ZA", { maximumFractionDigits: 0 });

  const FEATURED_PRICE = featured ? Math.round((featured.priceCents ?? 0) / 100) : 20;

  return (
    <div className="jol-home">
      {/* hero: the picture fills the screen, the headline chips on top */}
      <section className="jol-hero">
        <div className="jol-hero__pic">
          <img src="/jol/home-hero.svg" alt="A match with the ball removed. Tap where the ball was." />
        </div>
        <div className="jol-hero__ui">
          <header className="jol-bar">
            <Link href="/" className="jol-logo" aria-label={`${brand.name} home`}>
              <svg width="32" height="32" viewBox="0 0 100 100" aria-hidden="true">
                <path d="M0 0H60V20H20V60H0zM100 100H40V80H80V40H100z" fill="currentColor" />
                <circle cx="50" cy="50" r="13" fill="#ff6a1a" />
              </svg>
              <span>{brand.name}</span>
            </Link>
            <nav>
              <Link href="/#prizes" className="w-hide">Prizes</Link>
              <Link href="/how-it-works" className="w-hide">How it works</Link>
              <Link href="/winners" className="w-hide">Winners</Link>
              <Link href="/account" className="w-hide">My pins</Link>
              <Link href="/#prizes" className="j-btn j-btn--sm c-mielie keep" style={{ color: "var(--plum)" }}>Pick a prize</Link>
            </nav>
          </header>

          <div className="jol-hero__title">
            <h1 className="jol-blocks">
              <span>Where’s</span>
              <span>the ball?</span>
            </h1>
          </div>

          <div className="jol-hero__out">
            <p className="jol-tip">Read the players, then tap where the ball was. This go is free.</p>
          </div>
        </div>
      </section>

      {/* tape: the true facts */}
      <div className="jol-tape">
        <div className="jol-tape__run">
          <b>27</b><small>prizes this<br />month</small>
          <span className="jol-pill c-mielie">Krugerrand, R25</span>
          <b style={{ color: "var(--soda)" }}>R620,000</b><small>is the biggest<br />prize</small>
          <span className="jol-pill c-protea">Paris to Venice, R30</span>
          <b style={{ color: "var(--mielie)" }}>1</b><small>winner a<br />month</small>
          <span className="jol-pill c-soda">Vespa, R20</span>
          <b style={{ color: "var(--jacaranda)" }}>R10</b><small>is the lowest<br />ticket price</small>
          <span className="jol-pill c-sky">Defender, R30</span>
        </div>
      </div>

      {/* what would you play for? */}
      <section className="jol-sec">
        <div className="jol-in jol-sec__grid">
          <div className="jol-stage c-jacaranda">
            <div className="jol-stage__disc" />
            <JolStack />
            {featured?.photo ? <img src={featured.photo} alt={featured.prizeName} /> : null}
          </div>
          <div className="jol-sec__grid" style={{ display: "grid", gap: "26px" }}>
            <h2 className="jol-mid">What would you play for?</h2>
            <p className="jol-lead">
              Now showing: <b>{featured?.prizeName}</b>. Take the prize, or 80% of its value in cash.
            </p>
            <div className="jol-tiles">
              {others.map((r, i) => (
                <Link key={r.slug} href={`/prizes/${r.prizeSlug}`} className={`jol-tile c-${["protea", "naartjie", "soda", "sky"][i % 4]}`}>
                  <em>{`R${Math.round((r.priceCents ?? 0) / 100)}`}</em>
                  {r.photo ? <img src={r.photo} alt={r.prizeName} /> : null}
                  <strong>{r.prizeName}</strong>
                  <span>{randShort(r.valueCents ?? 0)}</span>
                </Link>
              ))}
            </div>
            <Link href="/#prizes" className="j-link">See all {entries.length} prizes</Link>
          </div>
        </div>
      </section>

      {/* One pin. One winner. */}
      <section className="jol-sec">
        <div className="jol-in">
          <h2 className="jol-mid">One pin.<br />One winner.</h2>
          <ol className="jol-steps">
            <li className="jol-step">
              <div className="jol-step__pic c-jacaranda" />
              <h3>Pick a prize</h3>
              <p>Your ticket plays for that prize only. From R10.</p>
            </li>
            <li className="jol-step">
              <div className="jol-step__pic c-sky" />
              <h3>Place your pin</h3>
              <p>Study the players. Put it where you think the ball was.</p>
            </li>
            <li className="jol-step">
              <div className="jol-step__pic c-mielie" />
              <h3>Closest pin wins</h3>
              <p>Judges mark the ball after 15 January. The nearest pin of all wins its prize.</p>
            </li>
          </ol>
        </div>
      </section>

      {/* Closes 15 January — the blue band */}
      <section className="jol-close">
        <div className="jol-in jol-close__grid">
          <div>
            <h2>Closes 15 January</h2>
            <div className="jol-clock">
              <Countdown to={live?.closesAt ?? new Date(Date.now() + 15 * 864e5).toISOString()} variant="blocks" />
            </div>
            <Link href="/#prizes" className="j-btn c-mielie" style={{ color: "var(--plum)" }}>Pick a prize</Link>
          </div>
          <div className="jol-close__facts">
            <div className="jol-ticket c-mielie"><b>27</b><small>prizes<br />to choose from</small></div>
            <div className="jol-ticket c-protea"><b>1</b><small>winner<br />this month</small></div>
            <div className="jol-ticket c-jacaranda"><b>R10</b><small>lowest ticket price</small></div>
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="jol-foot">
        <div className="jol-in jol-foot__grid">
          <div>
            <p className="jol-foot__brand">{brand.name}</p>
            <p>18+ only. South African residents. Play responsibly. Company name, registration number and address go here.</p>
          </div>
          <ul>
            <li><Link href="/#prizes">Prizes</Link></li>
            <li><Link href="/how-it-works">How it works</Link></li>
            <li><Link href="/winners">Winners</Link></li>
            <li><Link href="/account">My pins</Link></li>
          </ul>
          <ul>
            <li><Link href="/terms">Competition rules</Link></li>
            <li><Link href="/terms">Privacy</Link></li>
            <li><Link href="/responsible-play">Play responsibly</Link></li>
            <li><Link href="/help">Contact us</Link></li>
          </ul>
        </div>
      </footer>
      {/* price is only used by the button above */}
      <span hidden>{FEATURED_PRICE}</span>
    </div>
  );
}
