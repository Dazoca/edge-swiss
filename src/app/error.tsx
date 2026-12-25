"use client";

import { useEffect } from "react";

/**
 * Last-resort boundary for a client-side exception (e.g. a stale chunk after a deploy,
 * or a hook-order slip). Without this Next shows its bare "Application error" screen;
 * here the reader gets the house voice and a way back in.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Keep the error visible in the console for debugging, but stop it from bubbling.
    console.error("Edge Swiss client error:", error);
  }, [error]);

  return (
    <main className="page flex min-h-[70vh] flex-col justify-center py-16">
      <p className="meta text-ink-muted">Something went wrong</p>
      <h1 className="h-l mt-3 max-w-[18ch]">
        A slip on our side.<br />
        <span className="accent">Let&rsquo;s get you back.</span>
      </h1>
      <p className="mt-6 max-w-[46ch] text-[17px] leading-[26px] text-ink-muted">
        The page hit an unexpected error. Your basket and picks are safe.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => reset()}
          className="edge-btn inline-flex h-[52px] items-center justify-center gap-2 border border-ink bg-ink px-7 text-[16px] font-medium leading-none tracking-[-0.01em] text-bone"
        >
          Try again
        </button>
        <a href="/" className="text-[15px] underline underline-offset-4">Back to the prizes →</a>
      </div>
    </main>
  );
}
