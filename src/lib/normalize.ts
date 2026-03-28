import type { GasStatus } from "@/types";

const GWEI = BigInt(1_000_000_000);
/** Simple ETH transfer — spec assumes 21k gas for USD column. */
export const TRANSFER_GAS_UNITS = BigInt(21_000);

export function weiToGweiString(wei: bigint): string {
  const whole = wei / GWEI;
  const frac = wei % GWEI;
  if (frac === BigInt(0)) return whole.toString();
  const s = (frac * 1_000_000n) / GWEI;
  const trimmed = s.toString().replace(/0+$/, "");
  return trimmed ? `${whole}.${trimmed}` : whole.toString();
}

export function weiPairToTotalGweiNum(baseWei: bigint, priorityWei: bigint): number {
  const total = baseWei + priorityWei;
  return Number(total) / 1e9;
}

function formatUsdForEffectiveGasPrice(
  baseWei: bigint,
  priorityWei: bigint,
  nativeUsd: number | undefined,
  gasUnits: number,
): string | null {
  if (nativeUsd == null || !Number.isFinite(nativeUsd)) return null;
  if (!Number.isFinite(gasUnits) || gasUnits <= 0) return null;
  const totalWei = baseWei + priorityWei;
  const ethFloat = Number(totalWei) / 1e18;
  const usd = ethFloat * nativeUsd * gasUnits;
  if (!Number.isFinite(usd)) return null;
  const sign = usd < 0 ? "-" : "";
  const v = Math.abs(usd);
  return sign + "$" + v.toPrecision(4);
}

/**
 * USD for a simple ETH transfer (21k gas).
 * 4 significant figures, always with $ prefix.
 */
export function formatUsdPerSimpleTransfer(
  baseWei: bigint,
  priorityWei: bigint,
  nativeUsd: number | undefined,
): string | null {
  return formatUsdForEffectiveGasPrice(
    baseWei,
    priorityWei,
    nativeUsd,
    Number(TRANSFER_GAS_UNITS),
  );
}

/** Same pricing as `formatUsdPerSimpleTransfer`, for an arbitrary gas limit (estimate). */
export function formatUsdForGasUnits(
  baseWei: bigint,
  priorityWei: bigint,
  nativeUsd: number | undefined,
  gasUnits: number,
): string | null {
  return formatUsdForEffectiveGasPrice(
    baseWei,
    priorityWei,
    nativeUsd,
    gasUnits,
  );
}

/**
 * Bands are per-chain only, from recent local history — not absolute gwei thresholds.
 * (Ethereum "normal" can be 30 gwei while Arbitrum "high" might be 0.1 gwei.)
 */
export function classifyGasStatus(
  recentTotalsGwei: number[],
  currentTotalGwei: number,
): GasStatus {
  const usable = recentTotalsGwei.filter((x) => Number.isFinite(x) && x > 0);
  // Need a tiny window of prior samples (current point excluded) before comparing to median.
  if (usable.length < 2) return "normal";
  const sorted = [...usable].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 1
      ? sorted[mid]!
      : (sorted[mid - 1]! + sorted[mid]!) / 2;
  if (median <= 0) return "normal";
  const ratio = currentTotalGwei / median;
  if (ratio >= 2.2) return "high";
  if (ratio >= 1.4) return "elevated";
  return "normal";
}
