import { CHAINS } from "@/constants/chains";
import { buildGasRow } from "@/lib/build-gas-data";
import { getCachedTokenPricesUsd } from "@/lib/coingecko";
import { getSeries } from "@/lib/history";
import { fetchGasForChain } from "@/lib/rpc";
import type { ChainKey, GasHistoryPoint } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const nowMs = Date.now();
  const { prices, unavailable: priceFeedUnavailable } =
    await getCachedTokenPricesUsd();

  const rows = await Promise.all(
    CHAINS.map(async (config) => {
      const result = await fetchGasForChain(config);
      if (!result.ok) {
        console.error(`[gas] RPC failed for ${config.key}`, result.error);
      }
      return buildGasRow(
        config,
        result,
        prices,
        priceFeedUnavailable,
        nowMs,
      );
    }),
  );

  const historySeries = Object.fromEntries(
    CHAINS.map((c) => [c.key, getSeries(c.key)]),
  ) as Record<ChainKey, GasHistoryPoint[]>;

  return Response.json(
    { updatedAt: nowMs, chains: rows, historySeries },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
