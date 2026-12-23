"use client";

import { usePathname } from "next/navigation";
import { useMember } from "@/lib/member";
import { quietPath } from "@/lib/notify/activity";
import { WelcomeBack } from "./WelcomeBack";
import { ActivityFeed } from "./ActivityFeed";
import { PushAsk } from "./PushAsk";

/** Site-wide retention UI. Nothing renders on game views, money flow or admin. */
export function Notifiers() {
  const path = usePathname() ?? "/";
  const { member, ready } = useMember();
  const quiet = quietPath(path);
  return (
    <>
      {!quiet && ready && member ? <WelcomeBack uid={member.id} /> : null}
      <ActivityFeed quiet={quiet} />
      {ready && member && !path.startsWith("/admin") ? <PushAsk quiet={quiet} /> : null}
    </>
  );
}
