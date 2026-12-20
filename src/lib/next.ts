"use client";

/** Where to send a member after sign-in. Kept in the browser so it survives the trip through email or Google. */
const KEY = "edge-next";

const safe = (v: string | null) => (v && v.startsWith("/") && !v.startsWith("//") ? v : null);

export function nextFromUrl(): string | null {
  return safe(new URLSearchParams(window.location.search).get("next"));
}

export function rememberNext(v: string | null) {
  try {
    if (safe(v)) window.localStorage.setItem(KEY, v as string);
  } catch {
    /* storage unavailable: member lands on the account page */
  }
}

export function takeNext(): string | null {
  try {
    const v = safe(window.localStorage.getItem(KEY));
    window.localStorage.removeItem(KEY);
    return v;
  } catch {
    return null;
  }
}
