"use client";

import { useEffect, useState } from "react";
import { MetaLabel } from "@/components/raster/MetaLabel";
import { Ticket } from "@/components/graphics/Ticket";
import { TextLink } from "@/components/raster/Button";
import { useMember } from "@/lib/member";
import { memberFetch, prizeLabel } from "@/lib/api-client";
import { num } from "@/lib/utils";

type T = { id: string; number: string; pick_x: number; pick_y: number; voided: boolean; prizes: { brand?: string; model?: string } | null; competitions: { number: string } | null };

/** The member's real locked tickets from the ledger. */
export function MyTickets() {
  const { member, ready } = useMember();
  const [tickets, setTickets] = useState<T[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !member) return;
    memberFetch<{ tickets: T[] }>("/api/me/tickets").then((r) => setTickets(r.tickets), (e) => setErr(e.message));
  }, [ready, member]);

  const head = (n: string) => (
    <div className="col-span-4 flex items-baseline justify-between border-b border-rule pb-2 md:col-span-6 lg:col-span-12">
      <MetaLabel className="text-ink">{"{02} Locked tickets"}</MetaLabel>
      <MetaLabel>{n}</MetaLabel>
    </div>
  );
  if (ready && !member) return <>{head("")}<p className="col-span-4 mt-8 md:col-span-6 lg:col-span-12">Sign in to see your tickets. <TextLink href="/join?next=/account/entries">Sign in →</TextLink></p></>;
  if (err) return <>{head("")}<p className="col-span-4 mt-8 md:col-span-6 lg:col-span-12" role="alert">{err}</p></>;
  if (!tickets) return <>{head("…")}</>;
  if (tickets.length === 0) return <>{head("0 tickets")}<p className="col-span-4 mt-8 md:col-span-6 lg:col-span-12 text-ink-muted">No tickets yet. <TextLink href="/prizes">Pick a prize →</TextLink></p></>;
  return (
    <>
      {head(`${tickets.length} ${tickets.length === 1 ? "ticket" : "tickets"}`)}
      {tickets.map((t) => (
        <div key={t.id} className="col-span-4 mt-8 md:col-span-3 lg:col-span-6" data-ticket={t.number}>
          <Ticket
            meta={`Ticket ${t.number} · ${prizeLabel(t.prizes)} · ${t.competitions?.number ?? ""}`}
            value={`X ${num(t.pick_x)} / Y ${num(t.pick_y)}`}
            sideLabel={t.voided ? "Void" : "Locked"}
            sideValue={t.voided ? "—" : "Paid"}
          />
        </div>
      ))}
    </>
  );
}
