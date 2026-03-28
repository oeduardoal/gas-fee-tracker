import { COINGECKO_IDS } from "@/constants/chains";
import type { PriceMap } from "@/types";

const TTL_MS = 60_000;

type Cache = {
  at: number;
  prices: PriceMap;
  unavailable: boolean;
};

let cache: Cache | null = null;

/**
 * Single in-process cache for ~60s — matches `/api/prices` revalidation and avoids hammering CoinGecko.
 */
export async function getCachedTokenPricesUsd(): Promise<{
  prices: PriceMap;
  unavailable: boolean;
}> {
  const now = Date.now();
  if (cache && now - cache.at < TTL_MS) {
    return { prices: cache.prices, unavailable: cache.unavailable };
  }

  const ids = [...COINGECKO_IDS].join(",");
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`;

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      console.error("[coingecko] HTTP", res.status);
      cache = {
        at: now,
        prices: cache?.prices ?? {},
        unavailable: true,
      };
      return { prices: cache.prices, unavailable: true };
    }
    const json = (await res.json()) as Record<
      string,
      { usd?: number } | undefined
    >;
    const prices: PriceMap = {};
    for (const id of COINGECKO_IDS) {
      const u = json[id]?.usd;
      if (typeof u === "number" && Number.isFinite(u)) prices[id] = u;
    }
    cache = { at: now, prices, unavailable: false };
    return { prices, unavailable: false };
  } catch (e) {
    console.error("[coingecko] fetch failed", e);
    cache = {
      at: now,
      prices: cache?.prices ?? {},
      unavailable: true,
    };
    return { prices: cache.prices, unavailable: true };
  }
}
