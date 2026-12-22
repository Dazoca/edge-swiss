"use client";

import Link from "next/link";
import { useMember } from "@/lib/member";

/** Header account button: "Join" when signed out, "Account" when signed in. Sits beside the basket. */
export function AccountLink({ active }: { active?: boolean }) {
  const { member } = useMember();
  return (
    <Link
      href={member ? "/account" : "/join"}
      data-account-link
      aria-current={active ? "page" : undefined}
      className={`edge-press min-h-[44px] inline-flex items-center gap-2 whitespace-nowrap border border-ink px-[13px] py-[9px] text-[12px] sm:py-[13px] sm:text-[13px] font-medium uppercase leading-4 tracking-[0.06em] transition-colors hover:bg-ink hover:text-paper sm:px-5 ${
        active ? "bg-ink text-paper" : "text-ink"
      }`}
    >
      <span aria-hidden className={`inline-block h-[7px] w-[7px] rounded-full ${member ? "bg-cobalt" : "border border-current"}`} />
      <span className="sr-only sm:not-sr-only">{member ? "Account" : "Join"}</span>
    </Link>
  );
}
