"use client";

import Link from "next/link";
import { useMember } from "@/lib/member";

/** Header link: "Join" when signed out, "Account" when signed in. */
export function AccountLink({ active }: { active?: boolean }) {
  const { member } = useMember();
  return (
    <Link
      href={member ? "/account" : "/join"}
      aria-current={active ? "page" : undefined}
      className={`meta inline-block border-b py-[11px] transition-colors hover:text-cobalt md:py-[15px] ${active ? "border-ink" : "border-transparent"}`}
    >
      <span className="mr-1 hidden text-ink-muted sm:inline">{"{05}"}</span>
      {member ? "Account" : "Join"}
    </Link>
  );
}
