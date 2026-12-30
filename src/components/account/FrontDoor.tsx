"use client";

import Link from "next/link";
import { JoinForm } from "@/components/auth/JoinForm";
import { JOIN } from "@/lib/copy";
import { DotTarget } from "./parts";

/** Signed out: join or sign in right here, next to an example of what the account holds. Used by /account and /join. */
export function FrontDoor({ google, title }: { google: boolean; title: [string, string] }) {
  return (
    <>
      <div className="ax-gd" data-auth="out">
        <section className="ax-c ax-bl ax-w7 ax-door" aria-label="Join or sign in">
          <h1><span>{title[0]}</span> <span>{title[1]}</span></h1>
          <p className="ax-lead">See your tickets, how close you were and the points you can spend. It costs nothing to join, and there is no password.</p>
          <JoinForm google={google} />
        </section>
        <section className="ax-c ax-aq ax-w5 ax-tg" aria-label="Example">
          <h2>How close would you be?</h2>
          <p>An example. Your own picks go here once they are judged.</p>
          <DotTarget picks={[{ px: 8.6, me: true, label: "Your pick" }, { px: 14.2 }, { px: 31 }, { px: 22 }, { px: 44 }]} title="Example target: the ball in the middle and five picks around it" />
          <div className="ax-rw ax-sp"><Link href="/free-play" className="ax-btn">Have a free go first</Link></div>
        </section>
      </div>
      <p className="ax-note">{JOIN.note}</p>
    </>
  );
}
