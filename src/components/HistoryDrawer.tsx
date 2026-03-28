"use client";

import { CHAINS } from "@/constants/chains";
import type { ChainKey, GasHistoryPoint } from "@/types";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronDown } from "lucide-react";
import { DISPLAY_LOCALE } from "@/lib/locale";
import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";

const OPACITIES = [0.95, 0.82, 0.68, 0.55, 0.45, 0.35, 0.28];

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

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-full">
      <CollapsibleTrigger className="flex w-full items-center justify-between border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-widest text-[var(--text-secondary)] transition-colors hover:bg-[var(--accent-low)]">
        <span>24h history</span>
        <ChevronDown
          className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 border border-[var(--border)] bg-[var(--bg-card)] p-3">
        <p className="mb-3 text-[11px] leading-relaxed text-[var(--text-secondary)]">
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
              className="font-mono text-[10px] uppercase tracking-wide data-[state=active]:bg-[var(--bg-elevated)] data-[state=active]:text-[var(--text-primary)]"
            >
              All
            </TabsTrigger>
            {CHAINS.map((c) => (
              <TabsTrigger
                key={c.key}
                value={c.key}
                className="font-mono text-[10px] uppercase tracking-wide data-[state=active]:bg-[var(--bg-elevated)] data-[state=active]:text-[var(--text-primary)]"
              >
                {c.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="all" className="mt-0">
            <div className="h-[280px] w-full">
              {merged.length === 0 ? (
                <p className="font-mono text-xs text-[var(--text-tertiary)]">
                  No samples yet.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={merged} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid
                      stroke="var(--border-sub)"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      type="number"
                      dataKey="t"
                      domain={["dataMin", "dataMax"]}
                      ticks={xTicks}
                      tickFormatter={(v) => formatTick(v as number)}
                      stroke="var(--text-tertiary)"
                      tick={{ fill: "var(--text-tertiary)", fontSize: 10 }}
                    />
                    <YAxis
                      stroke="var(--text-tertiary)"
                      tick={{ fill: "var(--text-tertiary)", fontSize: 10 }}
                      width={48}
                      label={{
                        value: "gwei",
                        angle: -90,
                        position: "insideLeft",
                        fill: "var(--text-secondary)",
                        fontSize: 10,
                      }}
                    />
                    <RTooltip
                      contentStyle={{
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border)",
                        fontSize: 11,
                        fontFamily: "var(--font-geist-mono)",
                      }}
                      labelFormatter={(v) =>
                        new Date(v as number).toLocaleString(DISPLAY_LOCALE)
                      }
                    />
                    {CHAINS.map((c, i) => (
                      <Line
                        key={c.key}
                        type="monotone"
                        dataKey={c.key}
                        name={c.label}
                        stroke="var(--text-primary)"
                        strokeOpacity={OPACITIES[i % OPACITIES.length]}
                        dot={false}
                        strokeWidth={1}
                        connectNulls
                        isAnimationActive={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </TabsContent>
          {CHAINS.map((c) => (
            <TabsContent key={c.key} value={c.key} className="mt-0">
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={(historySeries[c.key] ?? []).map((p) => ({
                      t: p.t,
                      v: p.totalGwei,
                    }))}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="var(--border-sub)"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      type="number"
                      dataKey="t"
                      domain={["dataMin", "dataMax"]}
                      tickFormatter={(v) => formatTick(v as number)}
                      stroke="var(--text-tertiary)"
                      tick={{ fill: "var(--text-tertiary)", fontSize: 10 }}
                    />
                    <YAxis
                      stroke="var(--text-tertiary)"
                      tick={{ fill: "var(--text-tertiary)", fontSize: 10 }}
                      width={48}
                    />
                    <Line
                      type="monotone"
                      dataKey="v"
                      stroke="var(--text-secondary)"
                      dot={false}
                      strokeWidth={1}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CollapsibleContent>
    </Collapsible>
  );
}
