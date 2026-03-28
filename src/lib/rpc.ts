import { createPublicClient, http, type PublicClient } from "viem";
import type { ChainConfig } from "@/types";

const RPC_TIMEOUT_MS = 12_000;

export type GasFetchOk = {
  ok: true;
  baseWei: bigint;
  priorityWei: bigint;
  blockNumber: bigint;
  /** Unix seconds (from block header). */
  blockTimeSec: number;
};

export type GasFetchErr = { ok: false; error: unknown };

export type GasFetchResult = GasFetchOk | GasFetchErr;

function clientFor(config: ChainConfig) {
  return createPublicClient({
    chain: config.viemChain,
    transport: http(config.rpcUrl, { timeout: RPC_TIMEOUT_MS }),
  });
}

/**
 * EIP-1559 from latest header + node tip estimate. Works on any full node that
 * exposes baseFeePerGas (avoids eth_feeHistory, which Cloudflare often errors on).
 */
async function readEip1559FromLatestBlock(
  client: PublicClient,
): Promise<GasFetchOk> {
  const block = await client.getBlock({ blockTag: "latest" });
  const baseWei = block.baseFeePerGas ?? 0n;
  let priorityWei = 0n;
  try {
    priorityWei = await client.estimateMaxPriorityFeePerGas();
  } catch {
    const gp = await client.getGasPrice();
    priorityWei = gp > baseWei ? gp - baseWei : 0n;
  }
  return {
    ok: true,
    baseWei,
    priorityWei,
    blockNumber: block.number!,
    blockTimeSec: Number(block.timestamp),
  };
}

/** Extra L1 endpoints if `chains.ts` primary is down (e.g. regional Cloudflare -32603). */
const ETHEREUM_RPC_FALLBACKS = [
  "https://eth.llamarpc.com",
  "https://1rpc.io/eth",
] as const;

function ethereumRpcCandidates(primary: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const u of [primary, ...ETHEREUM_RPC_FALLBACKS]) {
    if (!seen.has(u)) {
      seen.add(u);
      out.push(u);
    }
  }
  return out;
}

/**
 * Prefer fee history when it works; otherwise latest block + maxPriority.
 * Tries multiple public RPCs — Cloudflare gateway often fails every method with -32603.
 */
async function tryEthereumOnUrl(
  viemChain: ChainConfig["viemChain"],
  rpcUrl: string,
): Promise<GasFetchOk> {
  const client = createPublicClient({
    chain: viemChain,
    transport: http(rpcUrl, { timeout: RPC_TIMEOUT_MS }),
  });
  try {
    const history = await client.getFeeHistory({
      blockCount: 6,
      blockTag: "latest",
      rewardPercentiles: [50],
    });
    const n = history.baseFeePerGas.length;
    const baseWei = history.baseFeePerGas[n - 1] ?? 0n;
    const rewards = history.reward?.[n - 1];
    let priorityWei = rewards?.[0] ?? 0n;
    if (priorityWei === 0n) {
      const gp = await client.getGasPrice();
      priorityWei = gp > baseWei ? gp - baseWei : 0n;
    }
    const block = await client.getBlock({ blockTag: "latest" });
    return {
      ok: true,
      baseWei,
      priorityWei,
      blockNumber: block.number!,
      blockTimeSec: Number(block.timestamp),
    };
  } catch {
    return await readEip1559FromLatestBlock(client);
  }
}

async function fetchEthereum(config: ChainConfig): Promise<GasFetchResult> {
  const urls = ethereumRpcCandidates(config.rpcUrl);
  let lastError: unknown;
  for (const url of urls) {
    try {
      return await tryEthereumOnUrl(config.viemChain, url);
    } catch (e) {
      lastError = e;
    }
  }
  return { ok: false, error: lastError };
}

/**
 * Many L2 / BSC public RPCs only expose a legacy-style `eth_gasPrice`.
 * We attribute the full quote to base fee and show zero priority so TOTAL still matches the node suggestion.
 */
async function fetchLegacyStyleGasPrice(config: ChainConfig): Promise<GasFetchResult> {
  const client = clientFor(config);
  try {
    const [gasPrice, block] = await Promise.all([
      client.getGasPrice(),
      client.getBlock({ blockTag: "latest" }),
    ]);
    return {
      ok: true,
      baseWei: gasPrice,
      priorityWei: 0n,
      blockNumber: block.number!,
      blockTimeSec: Number(block.timestamp),
    };
  } catch (error) {
    return { ok: false, error };
  }
}

async function fetchPolygon(config: ChainConfig): Promise<GasFetchResult> {
  const client = clientFor(config);
  try {
    return await readEip1559FromLatestBlock(client);
  } catch (error) {
    return { ok: false, error };
  }
}

/**
 * Avalanche documents `eth_baseFee`; combine with max priority for a comparable EIP-1559-style total.
 */
async function fetchAvalanche(config: ChainConfig): Promise<GasFetchResult> {
  const client = clientFor(config);
  try {
    const block = await client.getBlock({ blockTag: "latest" });
    const baseHex = await client.transport.request({
      method: "eth_baseFee",
      params: [],
    });
    const baseWei = BigInt(baseHex as string);
    let priorityWei = 0n;
    try {
      priorityWei = await client.estimateMaxPriorityFeePerGas();
    } catch {
      const gp = await client.getGasPrice();
      priorityWei = gp > baseWei ? gp - baseWei : 0n;
    }
    return {
      ok: true,
      baseWei,
      priorityWei,
      blockNumber: block.number!,
      blockTimeSec: Number(block.timestamp),
    };
  } catch (error) {
    return { ok: false, error };
  }
}

export async function fetchGasForChain(config: ChainConfig): Promise<GasFetchResult> {
  switch (config.key) {
    case "ethereum":
      return fetchEthereum(config);
    case "polygon":
      return fetchPolygon(config);
    case "avalanche":
      return fetchAvalanche(config);
    default:
      return fetchLegacyStyleGasPrice(config);
  }
}
