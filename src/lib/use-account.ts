"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { memberFetch } from "@/lib/api-client";
import { useMember } from "@/lib/member";
import { useRewards, type MyRewards } from "@/lib/use-rewards";
import { useGame, type MyGame } from "@/lib/use-game";

export type Profile = { first_name: string | null; last_name: string | null; marketing_consent_at: string | null; created_at: string };
export type MyTicket = { id: string; number: string; pick_x: number; pick_y: number; voided: boolean; prizes: { brand?: string; model?: string; slug?: string } | null; competitions: { number: string; status: string; closes_at: string } | null };
export type Latest = { competition_id: string; round: string; number: string; x: number; y: number; jx: number; jy: number; distance: number; image: string | null; w: number | null; h: number | null };

const COLS = "first_name,last_name,marketing_consent_at,created_at";
export const revealKey = (uid: string, competition: string) => `edge-reveal-seen:${uid}:${competition}`;

export function useProfile(member: User | null) {
  const [profile, setProfile] = useState<Profile | null>(null);
  useEffect(() => {
    if (!member) return;
    let live = true;
    supabase()?.from("users").select(COLS).eq("id", member.id).maybeSingle().then(({ data }) => { if (live && data) setProfile(data as Profile); });
    return () => { live = false; };
  }, [member]);
  const save = useCallback(async (change: Partial<Profile>) => {
    const sb = supabase();
    if (!sb || !member) return false;
    const { data, error } = await sb.from("users").update(change).eq("id", member.id).select(COLS).maybeSingle();
    if (error || !data) return false;
    setProfile(data as Profile);
    return true;
  }, [member]);
  return { profile, save };
}

export function useTickets(member: User | null) {
  const [tickets, setTickets] = useState<MyTicket[] | null>(null), [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!member) return;
    let live = true;
    memberFetch<{ tickets: MyTicket[] }>("/api/me/tickets").then((r) => { if (live) setTickets(r.tickets); }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [member]);
  return { tickets, failed };
}

/** The newest judged round, and whether this member has opened its result on this device. */
export function useLatestResult(member: User | null) {
  const [latest, setLatest] = useState<Latest | null>(null), [seen, setSeen] = useState(true), [done, setDone] = useState(false);
  useEffect(() => {
    const sb = supabase();
    if (!member || !sb) return;
    let live = true;
    sb.rpc("my_latest_reveal").then(({ data }) => {
      if (!live) return;
      const l = data as Latest | null;
      if (l) { let was = false; try { was = !!localStorage.getItem(revealKey(member.id, l.competition_id)); } catch { /* no storage: show it again */ } setSeen(was); setLatest(l); }
      setDone(true);
    }, () => { if (live) setDone(true); });
    return () => { live = false; };
  }, [member]);
  const open = () => {
    setSeen(true);
    if (member && latest) try { localStorage.setItem(revealKey(member.id, latest.competition_id), new Date().toISOString()); } catch { /* shown again next time */ }
  };
  return { latest, seen, done, open };
}

export type Account = { member: User | null; ready: boolean; suspended: boolean; rewards: MyRewards | null; loading: boolean; game: MyGame | null };

export function useAccount(): Account {
  const { member, ready, suspended } = useMember(), { data: rewards, loading } = useRewards();
  return { member, ready, suspended, rewards, loading, game: useGame(rewards, !!member && !!rewards) };
}
