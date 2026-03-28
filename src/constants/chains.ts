import {
  arbitrum,
  avalanche,
  base,
  bsc,
  mainnet,
  optimism,
  polygon,
} from "viem/chains";
import type { ChainConfig, ChainKey } from "@/types";

/**
 * RPC URLs are pinned to the public endpoints from the product spec.
 * viem `chain` objects still carry native currency + chain id for clients.
 *
 * Array order is the fixed UI/API row order (not sorted by gas).
 */
export const CHAINS: readonly ChainConfig[] = [
  {
    key: "ethereum",
    label: "ETH",
    name: "Ethereum",
    chainId: mainnet.id,
    viemChain: mainnet,
    // cloudflare-eth.com often returns -32603 on eth_getBlock; PublicNode is a stable open endpoint.
    rpcUrl: "https://ethereum.publicnode.com",
    explorerUrl: "https://etherscan.io",
    coingeckoId: "ethereum",
  },
  {
    key: "base",
    label: "BASE",
    name: "Base",
    chainId: base.id,
    viemChain: base,
    rpcUrl: "https://mainnet.base.org",
    explorerUrl: "https://basescan.org",
    coingeckoId: "ethereum",
  },
  {
    key: "polygon",
    label: "POL",
    name: "Polygon",
    chainId: polygon.id,
    viemChain: polygon,
    // polygon-rpc.com often returns 401 for unauthenticated traffic; PublicNode is open JSON-RPC.
    rpcUrl: "https://polygon-bor.publicnode.com",
    explorerUrl: "https://polygonscan.com",
    coingeckoId: "polygon-ecosystem-token",
  },
  {
    key: "arbitrum",
    label: "ARB",
    name: "Arbitrum",
    chainId: arbitrum.id,
    viemChain: arbitrum,
    rpcUrl: "https://arb1.arbitrum.io/rpc",
    explorerUrl: "https://arbiscan.io",
    coingeckoId: "ethereum",
  },
  {
    key: "optimism",
    label: "OP",
    name: "Optimism",
    chainId: optimism.id,
    viemChain: optimism,
    rpcUrl: "https://mainnet.optimism.io",
    explorerUrl: "https://optimistic.etherscan.io",
    coingeckoId: "ethereum",
  },
  {
    key: "bnb",
    label: "BNB",
    name: "BNB Chain",
    chainId: bsc.id,
    viemChain: bsc,
    rpcUrl: "https://bsc-dataseed.binance.org",
    explorerUrl: "https://bscscan.com",
    coingeckoId: "binancecoin",
  },
  {
    key: "avalanche",
    label: "AVAX",
    name: "Avalanche",
    chainId: avalanche.id,
    viemChain: avalanche,
    rpcUrl: "https://api.avax.network/ext/bc/C/rpc",
    explorerUrl: "https://snowtrace.io",
    coingeckoId: "avalanche-2",
  },
] as const;

const CHAIN_ORDER_INDEX = Object.fromEntries(
  CHAINS.map((c, i) => [c.key, i]),
) as Record<ChainKey, number>;

/** Stable row order: matches `CHAINS` order (not gas-ranked). */
export function compareChainsByDisplayOrder(a: ChainKey, b: ChainKey): number {
  return CHAIN_ORDER_INDEX[a] - CHAIN_ORDER_INDEX[b];
}

export const CHAIN_BY_KEY = Object.fromEntries(
  CHAINS.map((c) => [c.key, c]),
) as Record<ChainConfig["key"], ChainConfig>;

/** Distinct CoinGecko ids we batch-fetch (ARB/Base/OP share `ethereum`). */
export const COINGECKO_IDS = [
  "ethereum",
  "polygon-ecosystem-token",
  "binancecoin",
  "avalanche-2",
] as const;
