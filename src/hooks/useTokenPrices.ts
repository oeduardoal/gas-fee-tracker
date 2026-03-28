"use client";

import useSWR from "swr";
import type { PricesApiResponse } from "@/types";

async function fetcher(url: string): Promise<PricesApiResponse> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("prices fetch failed");
  return res.json();
}

export function useTokenPrices() {
  return useSWR<PricesApiResponse>("/api/prices", fetcher, {
    refreshInterval: 60_000,
    revalidateOnFocus: true,
    dedupingInterval: 10_000,
    keepPreviousData: true,
  });
}
