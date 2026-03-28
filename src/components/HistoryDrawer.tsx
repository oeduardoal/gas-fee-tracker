"use client";

import { CHAINS } from "@/constants/chains";
import type { ChainKey, GasHistoryPoint } from "@/types";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { ChevronDown } from "lucide-react";
import { DISPLAY_LOCALE } from "@/lib/locale";
import { chartUi } from "@/theme/chart";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";

/** One color per chain, cycling theme chart tokens (matches shadcn chart examples). */
const MULTI_CHART_CONFIG: ChartConfig = CHAINS.reduce((acc, c, i) => {
  acc[c.key] = {
    label: c.label,
    color: `var(--chart-${(i % 5) + 1})`,
  };
  return acc;
}, {} as ChartConfig);

function singleSeriesConfig(chainIndex: number): ChartConfig {
  const n = (chainIndex % 5) + 1;
  return {
    v: {
      label: "Gwei",
      color: `var(--chart-${n})`,
    },
  };
}

function mergeSeries(
  historySeries: Record<ChainKey, GasHistoryPoint[]>,
): { t: number; [k: string]: number | undefined }[] {
  const times = new Set<number>();
  for (const c of CHAINS) {
    for (const p of historySeries[c.key] ?? []) times.add(p.t);
  }
  const sorted = [...times].sort((a, b) => a - b);
  return sorted.map((t) => {
    const row: { t: number; [k: string]: number | undefined } = { t };
    for (const c of CHAINS) {
      const pts = historySeries[c.key] ?? [];
      const hit = pts.find((p) => p.t === t);
      row[c.key] = hit?.totalGwei;
    }
    return row;
  });
}

function formatTick(ts: number): string {
  return new Date(ts).toLocaleTimeString(DISPLAY_LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function HistoryDrawer({
  historySeries,
}: {
  historySeries: Record<ChainKey, GasHistoryPoint[]>;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<ChainKey | "all">("all");

  const merged = useMemo(() => mergeSeries(historySeries), [historySeries]);

  const xTicks = useMemo(() => {
    if (merged.length === 0) return [];
    const start = merged[0]!.t;
    const end = merged[merged.length - 1]!.t;
    const span = end - start;
    const step = Math.max(span / 6, 1);
    const ticks: number[] = [];
    for (let x = start; x <= end; x += step) ticks.push(Math.floor(x));
    if (ticks[ticks.length - 1] !== end) ticks.push(end);
    return ticks;
  }, [merged]);

  const chartShellClass =
    "aspect-auto w-full [&_.recharts-cartesian-grid_line]:stroke-border/40";

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-full">
      <CollapsibleTrigger className="flex w-full items-center justify-between border border-border bg-card px-3 py-2 font-mono text-ui-compact font-medium uppercase tracking-widest text-muted-foreground transition-colors hover:bg-muted">
        <span>24h history</span>
        <ChevronDown
          className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 border border-border bg-card p-3">
        <p className="mb-3 text-ui-compact leading-relaxed text-muted-foreground">
          History available since server start — see README for persistent
          storage options.
        </p>
        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as ChainKey | "all")}
          className="w-full"
        >
          <TabsList
            variant="line"
            className="mb-3 flex h-auto w-full flex-wrap gap-1 border-0 bg-transparent p-0"
          >
            <TabsTrigger
              value="all"
              className="font-mono text-ui-caption uppercase tracking-wide data-[state=active]:bg-popover data-[state=active]:text-foreground"
            >
              All
            </TabsTrigger>
            {CHAINS.map((c) => (
              <TabsTrigger
                key={c.key}
                value={c.key}
                className="font-mono text-ui-caption uppercase tracking-wide data-[state=active]:bg-popover data-[state=active]:text-foreground"
              >
                {c.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="all" className="mt-0">
            <div style={{ height: chartUi.drawerHeightPx }}>
              {merged.length === 0 ? (
                <p className="font-mono text-xs text-foreground-faint">
                  No samples yet.
                </p>
              ) : (
                <ChartContainer
                  config={MULTI_CHART_CONFIG}
                  className={chartShellClass}
                  style={{ height: chartUi.drawerHeightPx, width: "100%" }}
                  initialDimension={{
                    width: 800,
                    height: chartUi.drawerHeightPx,
                  }}
                >
                  <LineChart
                    data={merged}
                    margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      type="number"
                      dataKey="t"
                      domain={["dataMin", "dataMax"]}
                      ticks={xTicks}
                      tickFormatter={(v) => formatTick(v as number)}
                      tick={{ fontSize: chartUi.tickFontPx }}
                    />
                    <YAxis
                      tick={{ fontSize: chartUi.tickFontPx }}
                      width={48}
                      label={{
                        value: "gwei",
                        angle: -90,
                        position: "insideLeft",
                        fontSize: chartUi.tickFontPx,
                      }}
                    />
                    <ChartTooltip
                      cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
                      labelFormatter={(v) =>
                        new Date(v as number).toLocaleString(DISPLAY_LOCALE)
                      }
                      content={<ChartTooltipContent indicator="line" />}
                    />
                    {CHAINS.map((c) => (
                      <Line
                        key={c.key}
                        type="monotone"
                        dataKey={c.key}
                        name={c.label}
                        stroke={`var(--color-${c.key})`}
                        strokeWidth={2}
                        dot={false}
                        connectNulls
                        isAnimationActive={false}
                      />
                    ))}
                  </LineChart>
                </ChartContainer>
              )}
            </div>
          </TabsContent>
          {CHAINS.map((c, chainIndex) => {
            const series = (historySeries[c.key] ?? []).map((p) => ({
              t: p.t,
              v: p.totalGwei,
            }));
            const gradientId = `gas-area-${c.key}`;
            const cfg = singleSeriesConfig(chainIndex);

            return (
              <TabsContent key={c.key} value={c.key} className="mt-0">
                <div style={{ height: chartUi.drawerHeightPx }}>
                  {series.length === 0 ? (
                    <p className="font-mono text-xs text-foreground-faint">
                      No samples yet.
                    </p>
                  ) : (
                    <ChartContainer
                      config={cfg}
                      className={chartShellClass}
                      style={{ height: chartUi.drawerHeightPx, width: "100%" }}
                      initialDimension={{
                        width: 800,
                        height: chartUi.drawerHeightPx,
                      }}
                    >
                      <AreaChart
                        data={series}
                        margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id={gradientId}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="var(--color-v)"
                              stopOpacity={0.35}
                            />
                            <stop
                              offset="95%"
                              stopColor="var(--color-v)"
                              stopOpacity={0.02}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis
                          type="number"
                          dataKey="t"
                          domain={["dataMin", "dataMax"]}
                          tickFormatter={(v) => formatTick(v as number)}
                          tick={{ fontSize: chartUi.tickFontPx }}
                        />
                        <YAxis
                          tick={{ fontSize: chartUi.tickFontPx }}
                          width={48}
                        />
                        <ChartTooltip
                          cursor={{
                            stroke: "var(--border)",
                            strokeWidth: 1,
                          }}
                          labelFormatter={(v) =>
                            new Date(v as number).toLocaleString(DISPLAY_LOCALE)
                          }
                          content={<ChartTooltipContent indicator="line" />}
                        />
                        <Area
                          type="natural"
                          dataKey="v"
                          name={c.label}
                          stroke="var(--color-v)"
                          strokeWidth={2}
                          fill={`url(#${gradientId})`}
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ChartContainer>
                  )}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </CollapsibleContent>
    </Collapsible>
  );
}
