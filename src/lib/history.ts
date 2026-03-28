import type { ChainKey, GasHistoryPoint } from "@/types";

/** ~24h of samples at 30s polling; ring overwrites oldest when full. */
const CAPACITY = 2880;

/** Sparkline length in the spec (~15m at 30s cadence). */
const SPARKLINE_N = 30;

const buffers = new Map<ChainKey, GasHistoryPoint[]>();

function getBuffer(key: ChainKey): GasHistoryPoint[] {
  let b = buffers.get(key);
  if (!b) {
    b = [];
    buffers.set(key, b);
  }
  return b;
}

/**
 * In-memory only: history is lost on server restart / cold start.
 * The 24h chart fills gradually as the process runs; until then the UI explains "since server start".
 */
export function pushHistorySample(
  key: ChainKey,
  totalGwei: number,
  t = Date.now(),
): void {
  const buf = getBuffer(key);
  buf.push({ t, totalGwei });
  while (buf.length > CAPACITY) buf.shift();
}

export function getLast30(key: ChainKey): GasHistoryPoint[] {
  return getBuffer(key).slice(-SPARKLINE_N);
}

/** Full series since process start (capped by CAPACITY). */
export function getSeries(key: ChainKey): GasHistoryPoint[] {
  return [...getBuffer(key)];
}

export function getRecentTotalsGwei(key: ChainKey, n = 60): number[] {
  const buf = getBuffer(key);
  return buf.slice(-n).map((p) => p.totalGwei);
}
