import { FEATURED_ACTIONS } from "@/constants/featured-actions";
import type {
  ChainConfig,
  FeaturedActionId,
  GasData,
  PriceMap,
} from "@/types";
import {
  classifyGasStatus,
  formatUsdForGasUnits,
  formatUsdPerSimpleTransfer,
  weiPairToTotalGweiNum,
  weiToGweiString,
} from "@/lib/normalize";
import { getLast30, getRecentTotalsGwei, pushHistorySample } from "@/lib/history";
import { getLastKnown, setLastKnown } from "@/lib/last-known";
import type { GasFetchResult } from "@/lib/rpc";

function nativeUsdForChain(
  config: ChainConfig,
  prices: PriceMap,
): number | undefined {
  return prices[config.coingeckoId];
}

function nullFeaturedUsd(): Record<FeaturedActionId, string | null> {
  return Object.fromEntries(
    FEATURED_ACTIONS.map((a) => [a.id, null]),
  ) as Record<FeaturedActionId, string | null>;
}

function buildFeaturedUsd(
  baseWei: bigint,
  priorityWei: bigint,
  nativeUsd: number | undefined,
  priceFeedUnavailable: boolean,
): Record<FeaturedActionId, string | null> {
  if (priceFeedUnavailable) return nullFeaturedUsd();
  const out = nullFeaturedUsd();
  for (const a of FEATURED_ACTIONS) {
    out[a.id] = formatUsdForGasUnits(
      baseWei,
      priorityWei,
      nativeUsd,
      a.gasUnits,
    );
  }
  return out;
}

export function buildGasRow(
  config: ChainConfig,
  fetchResult: GasFetchResult,
  prices: PriceMap,
  priceFeedUnavailable: boolean,
  nowMs: number,
): GasData {
  const recentBefore = getRecentTotalsGwei(config.key);

  if (fetchResult.ok) {
    const { baseWei, priorityWei, blockNumber, blockTimeSec } = fetchResult;
    const totalGweiNum = weiPairToTotalGweiNum(baseWei, priorityWei);
    const status = classifyGasStatus(recentBefore, totalGweiNum);

    setLastKnown(config.key, {
      baseWei,
      priorityWei,
      blockNumber,
      blockTimeSec,
      fetchedAt: nowMs,
    });
    pushHistorySample(config.key, totalGweiNum, nowMs);

    const nativeUsd = nativeUsdForChain(config, prices);
    const usdPerTx = priceFeedUnavailable
      ? null
      : formatUsdPerSimpleTransfer(baseWei, priorityWei, nativeUsd);
    const featuredUsd = buildFeaturedUsd(
      baseWei,
      priorityWei,
      nativeUsd,
      priceFeedUnavailable,
    );

    const lastGoodAt = nowMs;
    const trend = getLast30(config.key);

    return {
      chainKey: config.key,
      label: config.label,
      name: config.name,
      baseGwei: weiToGweiString(baseWei),
      priorityGwei: weiToGweiString(priorityWei),
      totalGwei: weiToGweiString(baseWei + priorityWei),
      totalGweiNum,
      usdPerTx,
      featuredUsd,
      status,
      stale: false,
      lastGoodAt,
      blockNumber: blockNumber.toString(),
      blockTimeSec,
      rpcUrl: config.rpcUrl,
      explorerUrl: config.explorerUrl,
      dataFreshnessSec: 0,
      trend,
      chainId: config.chainId,
    };
  }

  const last = getLastKnown(config.key);
  if (!last) {
    return {
      chainKey: config.key,
      label: config.label,
      name: config.name,
      baseGwei: "0",
      priorityGwei: "0",
      totalGwei: "0",
      totalGweiNum: 0,
      usdPerTx: null,
      featuredUsd: nullFeaturedUsd(),
      status: "normal",
      stale: true,
      lastGoodAt: null,
      blockNumber: null,
      blockTimeSec: null,
      rpcUrl: config.rpcUrl,
      explorerUrl: config.explorerUrl,
      dataFreshnessSec: null,
      trend: getLast30(config.key),
      chainId: config.chainId,
    };
  }

  const { baseWei, priorityWei, blockNumber, blockTimeSec, fetchedAt } = last;
  const totalGweiNum = weiPairToTotalGweiNum(baseWei, priorityWei);
  const status = classifyGasStatus(recentBefore, totalGweiNum);
  const nativeUsd = nativeUsdForChain(config, prices);
  const usdPerTx = priceFeedUnavailable
    ? null
    : formatUsdPerSimpleTransfer(baseWei, priorityWei, nativeUsd);
  const featuredUsd = buildFeaturedUsd(
    baseWei,
    priorityWei,
    nativeUsd,
    priceFeedUnavailable,
  );

  return {
    chainKey: config.key,
    label: config.label,
    name: config.name,
    baseGwei: weiToGweiString(baseWei),
    priorityGwei: weiToGweiString(priorityWei),
    totalGwei: weiToGweiString(baseWei + priorityWei),
    totalGweiNum,
    usdPerTx,
    featuredUsd,
    status,
    stale: true,
    lastGoodAt: fetchedAt,
    blockNumber: blockNumber.toString(),
    blockTimeSec,
    rpcUrl: config.rpcUrl,
    explorerUrl: config.explorerUrl,
    dataFreshnessSec: Math.max(0, Math.round((nowMs - fetchedAt) / 1000)),
    trend: getLast30(config.key),
    chainId: config.chainId,
  };
}
