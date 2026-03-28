"use client";

import { useEffect, useState } from "react";

const CYCLE_MS = 30_000;

/**
 * Visual sync with gas polling: arc grows from last `/api/gas` `updatedAt` timestamp.
 * Parent should pass `key={updatedAt}` so the ring resets when a new sample lands.
 */
export function RefreshRing({ updatedAt }: { updatedAt: number }) {
  const [nowMs, setNowMs] = useState(() => updatedAt);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 200);
    return () => window.clearInterval(id);
  }, []);

  const r = 7;
  const c = 2 * Math.PI * r;
  const elapsed = Math.min(CYCLE_MS, Math.max(0, nowMs - updatedAt));
  const progress = elapsed / CYCLE_MS;
  const dash = c * (1 - progress);

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      aria-hidden
      className="shrink-0 text-muted-foreground"
    >
      <circle
        cx="10"
        cy="10"
        r={r}
        fill="none"
        className="stroke-current opacity-40"
        strokeWidth={1.5}
      />
      <circle
        cx="10"
        cy="10"
        r={r}
        fill="none"
        className="stroke-current"
        strokeWidth={1.5}
        strokeDasharray={c}
        strokeDashoffset={dash}
        transform="rotate(-90 10 10)"
        strokeLinecap="round"
      />
    </svg>
  );
}
