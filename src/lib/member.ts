"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabase";

const FLAG = "edge-suspended";

export function markSuspended() {
  try { sessionStorage.setItem(FLAG, "1"); } catch {}
}
function readFlag() {
  try { return sessionStorage.getItem(FLAG) === "1"; } catch { return false; }
}
/** Supabase auth refuses banned users with code "user_banned" (admin suspension). */
export function isBannedError(e: { code?: string; message?: string } | null | undefined) {
  return Boolean(e && (e.code === "user_banned" || /banned/i.test(e.message ?? "")));
}

/**
 * The signed-in member, or null. `ready` is false until the stored session has been read.
 * A member suspended by an admin (users.suspended_at) is signed out here and `suspended` is true;
 * the server also refuses them (auth ban + RLS via public.member_active()).
 */
export function useMember(): { member: User | null; ready: boolean; suspended: boolean } {
  const [member, setMember] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [suspended, setSuspended] = useState(false);

  useEffect(() => {
    const sb = supabase();
    if (!sb) {
      setReady(true);
      return;
    }
    let live = true;
    const accept = async (user: User | null) => {
      if (user) {
        const { data } = await sb.from("users").select("suspended_at").eq("id", user.id).maybeSingle();
        if (data?.suspended_at) {
          markSuspended();
          await sb.auth.signOut();
          user = null;
        } else {
          try { sessionStorage.removeItem(FLAG); } catch {}
        }
      }
      if (!live) return;
      setMember(user);
      setSuspended(!user && readFlag());
      setReady(true);
    };
    sb.auth.getSession().then(({ data }) => accept(data.session?.user ?? null));
    const { data } = sb.auth.onAuthStateChange((e, session) => {
      if (e === "SIGNED_IN" || e === "SIGNED_OUT") setTimeout(() => accept(session?.user ?? null), 0);
    });
    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return { member, ready, suspended };
}
