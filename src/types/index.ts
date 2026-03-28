import type { Chain } from "viem";

export type GasStatus = "normal" | "elevated" | "high";

export type ChainKey =
  | "ethereum"
  | "arbitrum"
  | "base"
  | "optimism"
  | "polygon"
  | "bnb"
  | "avalanche";

export type FeaturedActionId =
  | "simple_transfer"
  | "erc20_transfer"
  | "dex_swap"
  | "nft_transfer"
  | "bridge"
  | "lp_change";

export interface ChainConfig {
  key: ChainKey;
  /** Short ticker-style label shown in mono (ETH, ARB, …). */
  label: string;
  /** Full chain name for display. */
  name: string;
  chainId: number;
  viemChain: Chain;
  rpcUrl: string;
  explorerUrl: string;
  /** CoinGecko API id for native token USD (ARB/Base/OP use `ethereum`). */
  coingeckoId: string;
}

/** One sample in the in-memory history ring. */
export interface GasHistoryPoint {
  t: number;
  /** Total effective gas price in gwei (base + priority). */
  totalGwei: number;
}

export interface GasData {
  chainKey: ChainKey;
  label: string;
  name: string;
  baseGwei: string;
  priorityGwei: string;
  totalGwei: string;
  totalGweiNum: number;
  /** null when price feed unavailable; still show gwei. */
  usdPerTx: string | null;
  /** USD estimates per typical action at current base + priority; null when unavailable. */
  featuredUsd: Record<FeaturedActionId, string | null>;
  status: GasStatus;
  stale: boolean;
  /** Epoch ms of last successful RPC sample for this chain. */
  lastGoodAt: number | null;
  blockNumber: string | null;
  /** Unix seconds from the block used for gas data. */
  blockTimeSec: number | null;
  rpcUrl: string;
  explorerUrl: string;
  /** Seconds since lastGoodAt; for HoverCard freshness. */
  dataFreshnessSec: number | null;
  trend: GasHistoryPoint[];
  chainId: number;
}

export type PriceMap = Partial<Record<string, number>>;

export interface GasApiResponse {
  updatedAt: number;
  chains: GasData[];
  /** Server-side ring buffer since process start (~24h cap at 30s polling). */
  historySeries: Record<ChainKey, GasHistoryPoint[]>;
}

export interface PricesApiResponse {
  updatedAt: number;
  prices: PriceMap;
  unavailable: boolean;
}
