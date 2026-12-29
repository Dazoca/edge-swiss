"use client";

import { useEffect, useState } from "react";

/** For long reading pages: a list of the headings, and on /help a search box that narrows the questions. */
export function ReadingTools({ search = false }: { search?: boolean }) {
  const [items, setItems] = useState<{ id: string; text: string }[]>([]);
  const [q, setQ] = useState("");
  const [found, setFound] = useState<number | null>(null);

  useEffect(() => {
    const hs = Array.from(document.querySelectorAll<HTMLElement>(".edge-prose h2"));
    setItems(hs.map((h) => { if (!h.id) h.id = (h.textContent ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); return { id: h.id, text: (h.textContent ?? "").replace(/^\d+\.\s*/, "") }; }));
  }, []);

  useEffect(() => {
    if (!search) return;
    const words = q.toLowerCase().split(/\s+/).filter(Boolean), all = Array.from(document.querySelectorAll<HTMLDetailsElement>(".edge-prose details"));
    let n = 0;
    all.forEach((d) => { const hit = words.every((w) => (d.textContent ?? "").toLowerCase().includes(w)); d.hidden = !hit; d.open = hit && words.length > 0; if (hit) n++; });
    /* a heading with nothing left under it goes too */
    document.querySelectorAll<HTMLElement>(".edge-prose h2").forEach((h) => {
      let el = h.nextElementSibling as HTMLElement | null, has = false, any = false;
      while (el && el.tagName !== "H2") { if (el.tagName === "DETAILS") { any = true; if (!el.hidden) has = true; } el = el.nextElementSibling as HTMLElement | null; }
      h.hidden = any && !has;
    });
    setFound(words.length ? n : null);
  }, [q, search]);

  return (
    <div className="rt">
      {search ? (
        <div className="rt-search">
          <label htmlFor="help-q">Search the answers</label>
          <input id="help-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Refund, ID, age" autoComplete="off" />
          <p role="status">{found === null ? "" : found === 0 ? "No answer found. Email us and we will help." : `${found} ${found === 1 ? "answer" : "answers"}`}</p>
        </div>
      ) : null}
      {items.length > 2 ? <nav aria-label="On this page"><ul>{items.map((x) => <li key={x.id}><a href={`#${x.id}`}>{x.text}</a></li>)}</ul></nav> : null}
    </div>
  );
}
