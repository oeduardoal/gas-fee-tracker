"use client";

import useSWR from "swr";
import type { GasApiResponse } from "@/types";

async function fetcher(url: string): Promise<GasApiResponse> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("gas fetch failed");
  return res.json();
}

export function useGasPrices() {
  return useSWR<GasApiResponse>("/api/gas", fetcher, {
    refreshInterval: 30_000,
    revalidateOnFocus: true,
    dedupingInterval: 5_000,
    keepPreviousData: true,
  });
}
