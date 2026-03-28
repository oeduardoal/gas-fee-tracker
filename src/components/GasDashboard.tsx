"use client";

import { useGasPrices } from "@/hooks/useGasPrices";
import { useTokenPrices } from "@/hooks/useTokenPrices";
import { FeaturedActionsTable } from "@/components/FeaturedActionsTable";
import { GasTable } from "@/components/GasTable";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { DataSources } from "@/components/DataSources";
import { RefreshRing } from "@/components/RefreshRing";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { DISPLAY_LOCALE } from "@/lib/locale";
import type { GasData } from "@/types";

function parseUsd(s: string | null): number | null {
  if (!s) return null;
  const n = Number.parseFloat(s.replace(/[$,]/g, ""));
  return Number.isFinite(n) ? n : null;
}

function pickCheapest(rows: GasData[]): GasData | undefined {
  const ranked = [...rows].sort((a, b) => {
    const ua = parseUsd(a.usdPerTx);
    const ub = parseUsd(b.usdPerTx);
    if (ua != null && ub != null) return ua - ub;
    if (ua != null) return -1;
    if (ub != null) return 1;
    return a.totalGweiNum - b.totalGweiNum;
  });
  return ranked[0];
}

function pickExpensive(rows: GasData[]): GasData | undefined {
  const ranked = [...rows].sort((a, b) => {
    const ua = parseUsd(a.usdPerTx);
    const ub = parseUsd(b.usdPerTx);
    if (ua != null && ub != null) return ub - ua;
    if (ua != null) return 1;
    if (ub != null) return -1;
    return b.totalGweiNum - a.totalGweiNum;
  });
  return ranked[0];
}

function formatHeaderTime(ms: number): string {
  return new Date(ms).toLocaleString(DISPLAY_LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export function GasDashboard() {
  useTokenPrices();
  const { data, error, isLoading, isValidating } = useGasPrices();

  const chains = data?.chains ?? [];
  const updatedAt = data?.updatedAt ?? 0;
  const historySeries = data?.historySeries;

  const cheapest = pickCheapest(chains);
  const expensive = pickExpensive(chains);
  const avgGwei =
    chains.length === 0
      ? 0
      : chains.reduce((s, c) => s + c.totalGweiNum, 0) / chains.length;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-mono text-ui-title font-medium tracking-tight text-foreground">
            gas.watch
          </h1>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          <ThemeToggle />
          <div className="flex items-center gap-2 font-mono text-ui-body text-muted-foreground">
            {updatedAt > 0 ? (
              <RefreshRing key={updatedAt} updatedAt={updatedAt} />
            ) : null}
            <span>
              {isValidating && !isLoading ? "updating" : "updated"}{" "}
              {updatedAt > 0 ? formatHeaderTime(updatedAt) : "—"}
            </span>
          </div>
        </div>
      </header>
      <p className="text-ui-body font-normal text-muted-foreground">
        real-time gas fees across 7 EVM chains · prices in gwei and USD
      </p>

      <Separator className="bg-border" />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card size="sm" className="gap-2 py-3">
          <CardHeader className="px-3 pb-0">
            <span className="text-ui-label font-medium uppercase tracking-widest text-foreground-faint">
              Cheapest chain
            </span>
          </CardHeader>
          <CardContent className="px-3 pt-1">
            {isLoading && !data ? (
              <Skeleton className="h-8 w-32 bg-muted" />
            ) : (
              <p className="font-mono text-sm font-medium text-foreground">
                {cheapest ? `${cheapest.label} · ${cheapest.totalGwei}` : "—"}
              </p>
            )}
          </CardContent>
        </Card>
        <Card size="sm" className="gap-2 py-3">
          <CardHeader className="px-3 pb-0">
            <span className="text-ui-label font-medium uppercase tracking-widest text-foreground-faint">
              Average
            </span>
          </CardHeader>
          <CardContent className="px-3 pt-1">
            {isLoading && !data ? (
              <Skeleton className="h-8 w-24 bg-muted" />
            ) : (
              <p className="font-mono text-sm font-medium text-foreground">
                {avgGwei >= 1 || avgGwei === 0
                  ? avgGwei.toFixed(4)
                  : avgGwei.toPrecision(4)}{" "}
                gwei
              </p>
            )}
          </CardContent>
        </Card>
        <Card size="sm" className="gap-2 py-3">
          <CardHeader className="px-3 pb-0">
            <span className="text-ui-label font-medium uppercase tracking-widest text-foreground-faint">
              Most expensive
            </span>
          </CardHeader>
          <CardContent className="px-3 pt-1">
            {isLoading && !data ? (
              <Skeleton className="h-8 w-32 bg-muted" />
            ) : (
              <p className="font-mono text-sm font-medium text-foreground">
                {expensive ? `${expensive.label} · ${expensive.totalGwei}` : "—"}
              </p>
            )}
          </CardContent>
        </Card>
        <Card size="sm" className="gap-2 py-3">
          <CardHeader className="px-3 pb-0">
            <span className="text-ui-label font-medium uppercase tracking-widest text-foreground-faint">
              Last update
            </span>
          </CardHeader>
          <CardContent className="px-3 pt-1">
            {isLoading && !data ? (
              <Skeleton className="h-8 w-28 bg-muted" />
            ) : (
              <p className="font-mono text-sm font-medium text-foreground">
                {updatedAt > 0 ? formatHeaderTime(updatedAt) : "—"}
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="border border-border bg-card p-2">
        {error && !data ? (
          <p className="p-4 font-mono text-xs text-muted-foreground">
            Could not load gas data. Check your connection and try again.
          </p>
        ) : isLoading && !data ? (
          <div className="space-y-2 p-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-10 w-full bg-muted"
              />
            ))}
          </div>
        ) : (
          <>
            <GasTable chains={chains} />
            <FeaturedActionsTable chains={chains} />
          </>
        )}
      </section>

      {historySeries && !error ? (
        <HistoryDrawer historySeries={historySeries} />
      ) : null}

      <DataSources />
    </div>
  );
}
