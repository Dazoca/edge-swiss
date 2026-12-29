import { Masthead } from "@/components/raster/Masthead";
import { Footer } from "@/components/raster/Footer";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Button } from "@/components/raster/Button";
import { supabaseService } from "@/lib/supabase-server";
import { displayName, relTime, type ActivityEvent } from "@/lib/notify/activity";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Events",
  description: "What is happening on Edge Swiss right now — entries, daily challenge results and ticket milestones, as they land.",
  alternates: { canonical: "/events" },
  openGraph: {
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Edge Swiss · Spot the Ball prize competitions in South Africa" }],
    title: "Events · Edge Swiss",
    description: "What is happening on Edge Swiss right now — entries, daily challenge results and ticket milestones, as they land.",
    url: "/events",
    siteName: "Edge Swiss",
    locale: "en_ZA",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

/** A human sentence for one event, or null when it carries nothing worth showing. */
function eventLine(e: ActivityEvent, now: number, today: string): string | null {
  const who = displayName(e.first, e.initial);
  if (e.kind === "order" && e.round && e.tickets && e.tickets > 0) {
    return `${who} entered ${e.round} with ${e.tickets} ${e.tickets === 1 ? "ticket" : "tickets"}`;
  }
  if (e.kind === "daily" && e.distance != null) {
    return `${who} got within ${e.distance}px in ${e.day === today ? "today's daily" : "a daily challenge"}`;
  }
  if (e.kind === "milestone" && e.round && e.milestone) {
    return `${e.round} just passed ${e.milestone.toLocaleString("en-ZA")} tickets`;
  }
  return null;
}

export default async function EventsPage() {
  let events: ActivityEvent[] = [];
  let today = new Date().toISOString().slice(0, 10);
  try {
    const { data, error } = await supabaseService().rpc("public_activity");
    if (error) throw error;
    const payload = (data ?? {}) as { events?: ActivityEvent[]; today?: string };
    events = payload.events ?? [];
    if (payload.today) today = payload.today;
  } catch {
    events = [];
  }

  const now = Date.now();
  type Row = { line: string; when: string; kind: string };
  const rows: Row[] = [];
  for (const e of events) {
    const line = eventLine(e, now, today);
    if (line) rows.push({ line, when: relTime(e.at, now), kind: e.kind });
  }

  return (
    <div className="min-h-screen">
      <Masthead current="/events" />

      <section className="page border-b border-rule">
        <div className="grid-12 pb-10 pt-8">
          <p className="label col-span-4 text-ink md:col-span-6 lg:col-span-12">Events</p>
          <h1 className="display-l col-span-4 mt-4 md:col-span-6 lg:col-span-8">
            Live
            <br />
            <span className="accent">on the site.</span>
          </h1>
          <div className="col-span-4 mt-5 md:col-span-6 lg:col-span-4 lg:flex lg:items-end">
            <p className="max-w-[42ch] text-[16px] leading-[1.55] text-taupe">
              Entries, daily challenge results and ticket milestones as they land. Names are first names and an initial only.
            </p>
          </div>
        </div>
      </section>

      <section className="page">
        <div className="grid-12 py-10 lg:py-16">
          <div className="col-span-4 md:col-span-6 lg:col-span-12">
            <MetaLabel>{rows.length ? `Last 7 days · ${rows.length} events` : "Last 7 days"}</MetaLabel>
          </div>

          {rows.length ? (
            <ol className="col-span-4 mt-8 border-t border-rule md:col-span-6 lg:col-span-8">
              {rows.map((r, i) => (
                <li key={`${r.kind}-${i}-${r.when}`} className="flex items-baseline justify-between gap-6 border-b border-rule py-4">
                  <p className="text-[15px] leading-snug text-ink">{r.line}</p>
                  <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-taupe">{r.when}</span>
                </li>
              ))}
            </ol>
          ) : (
            <div className="col-span-4 mt-8 md:col-span-6 lg:col-span-12">
              <p className="max-w-[42ch] text-[16px] leading-[1.55] text-taupe">
                Nothing to show yet. Activity appears here as tickets are bought and the daily challenge is played.
              </p>
              <div className="mt-8">
                <Button href="/#prizes" variant="ink">See the prizes</Button>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
