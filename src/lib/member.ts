"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabase";

/** The signed-in member, or null. `ready` is false until the stored session has been read. */
export function useMember(): { member: User | null; ready: boolean } {
  const [member, setMember] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sb = supabase();
    if (!sb) {
      setReady(true);
      return;
    }
    let live = true;
    sb.auth.getSession().then(({ data }) => {
      if (!live) return;
      setMember(data.session?.user ?? null);
      setReady(true);
    });
    const { data } = sb.auth.onAuthStateChange((_e, session) => {
      if (live) setMember(session?.user ?? null);
    });
    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return { member, ready };
}
