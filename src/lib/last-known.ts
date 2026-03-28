import type { ChainKey } from "@/types";

export interface LastKnownGas {
  baseWei: bigint;
  priorityWei: bigint;
  blockNumber: bigint;
  blockTimeSec: number;
  fetchedAt: number;
}

const store = new Map<ChainKey, LastKnownGas>();

export function getLastKnown(key: ChainKey): LastKnownGas | undefined {
  return store.get(key);
}

export function setLastKnown(key: ChainKey, v: LastKnownGas): void {
  store.set(key, v);
}
