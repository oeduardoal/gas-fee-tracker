import { getCachedTokenPricesUsd } from "@/lib/coingecko";

export const revalidate = 60;

export async function GET() {
  const { prices, unavailable } = await getCachedTokenPricesUsd();
  const body = {
    updatedAt: Date.now(),
    prices,
    unavailable,
  };

  return Response.json(body, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
    },
  });
}
