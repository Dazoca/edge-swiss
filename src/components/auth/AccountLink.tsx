"use client";

import Link from "next/link";
import { useMember } from "@/lib/member";
import { useRewards } from "@/lib/use-rewards";

/** Header account button: "Join" when signed out, "Account" when signed in. Sits beside the basket. */
export function AccountLink({ active }: { active?: boolean }) {
  const { member } = useMember();
  const { data } = useRewards();
  const pts = member && data?.settings.enabled && data.balance > 0 ? data.balance : 0;
  return (
    <Link
      href={member ? "/account" : "/join"}
      data-account-link
      aria-current={active ? "page" : undefined}
      className={`edge-press min-h-[44px] inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-ink px-[13px] py-[9px] text-[12px] sm:py-[13px] sm:text-[13px] font-medium uppercase leading-4 tracking-[0.06em] transition-colors hover:bg-ink hover:text-paper sm:px-5 ${
        active ? "bg-ink text-paper" : "text-ink"
      }`}
    >
      <span aria-hidden className={`inline-block h-[7px] w-[7px] rounded-full ${member ? "bg-cobalt" : "border border-current"}`} />
      <span className="sr-only sm:not-sr-only">{member ? "Account" : "Join"}</span>
      {pts ? <span className="tabular font-mono text-[11px] normal-case tracking-normal opacity-70" data-points-badge title={`${pts} points`}>{pts >= 10000 ? `${Math.floor(pts / 1000)}k` : pts.toLocaleString("en-ZA").replace(/\u00a0/g, ",")} pts</span> : null}
    </Link>
  );
}
