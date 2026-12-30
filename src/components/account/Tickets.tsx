"use client";

import Link from "next/link";
import { PickMap } from "@/components/game/PickMap";
import { PrizeArt } from "@/components/prizes/PrizeArt";
import { roundName } from "@/lib/account";
import { ENTRIES } from "@/lib/copy";
import type { PlayRow } from "@/lib/data/rows";
import { shortName } from "@/lib/home-prizes";
import { useAccount, useLatestResult, useTickets } from "@/lib/use-account";
import { worldOf } from "@/lib/worlds";
import { AccountTabs, Card } from "./parts";
import { closing, inPlay, Loading, Suspended } from "./Overview";

const STEPS = ["Picks locked", "Round closes", "Judges mark", "Result"], DONE: Record<string, number> = { live: 1, closed: 2, judging: 2, verifying: 3 };

export function Tickets({ rows, round }: { rows: PlayRow[]; round: string | null }) {
  const { member, ready, suspended, rewards } = useAccount(), { tickets, failed } = useTickets(member), result = useLatestResult(member);
  if (!ready) return <Loading />;
  if (!member) return suspended ? <Suspended /> : <><Title a="Your" b="tickets" note="Sign in to see your picks and results." /><Link href="/join?next=/account/entries" className="ax-btn">Sign in</Link></>;
  const mine = (tickets ?? []).filter(inPlay), numbers = [...new Set(mine.map((t) => t.competitions!.number))], hide = result.latest && !result.seen ? result.latest.competition_id : null;
  const past = [...(rewards?.stats.rounds ?? [])].reverse().filter((x) => x.judged), best = Math.min(...past.filter((x) => x.competition_id !== hide).map((x) => Number(x.best_distance)));
  const first = mine[0]?.competitions, none = !!tickets && !mine.length;
  return (
    <div data-auth="in">
      <AccountTabs current="/account/entries" tickets={mine.length} />
      {failed ? <Title a="Your" b="tickets" note="We could not load your tickets. Refresh the page to try again." />
        : none ? <Title a={past.length ? "Nothing" : "No tickets"} b={past.length ? "in play" : "yet"} note="Your picks and results are kept here, for every round you play." />
        : <Title a="Your" b="tickets" note={!first ? "" : first.status === "live" ? `${roundName(first.number)} closes ${closing(first.closes_at)}. Locked picks cannot be changed.` : `${roundName(first.number)} is closed. Five judges are marking the ball.`} />}
      {none ? <div className="ax-rw ax-gap"><Link href="/prizes" className="ax-btn">See the prizes</Link></div> : null}
      <div className="ax-gd">
        {numbers.map((num) => {
          const group = mine.filter((t) => t.competitions!.number === num), c = group[0].competitions!, slugs = [...new Set(group.map((t) => t.prizes?.slug ?? ""))];
          return [
            <section key={num} className="ax-c ax-w12" aria-label={`${roundName(num)} so far`}>
              {numbers.length > 1 ? <h2 style={{ marginBottom: 18 }}>{roundName(num)}</h2> : null}
              <ol className="ax-steps">{STEPS.map((s, i) => <li key={s} data-on={i < (DONE[c.status] ?? 1) ? "" : undefined}><i aria-hidden="true" />{s}{i < (DONE[c.status] ?? 1) ? <span className="sr-only">, done</span> : null}</li>)}</ol>
            </section>,
            ...slugs.map((slug, k) => {
              const q = group.filter((t) => (t.prizes?.slug ?? "") === slug), row = rows.find((r) => r.prizeSlug === slug), name = row ? shortName(row) : [q[0].prizes?.brand, q[0].prizes?.model].filter(Boolean).join(" ") || "Prize", map = row && num === round;
              return (
                <article key={num + slug} className={`ax-c ax-pz ${slugs.length % 2 && k === slugs.length - 1 ? "ax-w12" : "ax-w6"}`} data-world={row ? worldOf(rows, row.slug) : "teal"}>
                  <div>
                    <h2>{row ? <Link href={`/prizes/${row.prizeSlug}`}>{name}</Link> : name}</h2>
                    {row?.photo ? <div className="ax-pic"><PrizeArt photo={row.photo} alt="" word="" sizes="260px" /></div> : null}
                    <ul className="ax-nm tabular">{q.slice(0, 6).map((t) => <li key={t.id} data-ticket={t.number}><i aria-hidden="true" />Ticket {t.number}</li>)}</ul>
                    {q.length > 6 ? <details><summary>{q.length - 6} more</summary><ul className="ax-nm tabular">{q.slice(6).map((t) => <li key={t.id} data-ticket={t.number}><i aria-hidden="true" />Ticket {t.number}</li>)}</ul></details> : null}
                  </div>
                  {map ? <div className="ax-mp"><PickMap image={row.image} width={row.imageWidth} height={row.imageHeight} picks={q.map((t) => ({ x: Number(t.pick_x), y: Number(t.pick_y) }))} /><span>{q.length === 1 ? "1 pick" : `${q.length} picks`} on the photo</span></div> : null}
                </article>
              );
            }),
          ];
        })}
        {past.length ? (
          <Card span={12} title="Earlier rounds">
            <ul className="ax-ls">{past.map((x) => { const wait = x.competition_id === hide, d = Number(x.best_distance); return <li key={x.competition_id}><span><strong>{roundName(x.round)}</strong><small>{x.picks} {x.picks === 1 ? "ticket" : "tickets"}{wait || x.avg_accuracy == null ? "" : `, ${x.avg_accuracy.toFixed(1)}% accuracy`}</small></span>{wait ? <Link href="/account" className="ax-lk">Show my result</Link> : <b className="tabular" data-up={d === best ? "" : undefined}>{d.toFixed(1)} px</b>}</li>; })}</ul>
          </Card>
        ) : null}
      </div>
      {mine.length ? <p className="ax-note">{ENTRIES.note}</p> : null}
    </div>
  );
}

export function Title({ a, b, note }: { a: string; b: string; note?: string }) {
  return <div className="ax-ti"><h1>{a} <em>{b}</em></h1>{note ? <p>{note}</p> : null}</div>;
}
