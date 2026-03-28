"use client";

import type { GasHistoryPoint } from "@/types";
import { Line, LineChart, YAxis } from "recharts";

export function GasSparkline({ trend }: { trend: GasHistoryPoint[] }) {
  const data = trend.map((p) => ({ v: p.totalGwei }));
  if (data.length === 0) {
    return (
      <div
        className="inline-block bg-[var(--bg-elevated)]"
        style={{ width: 80, height: 28 }}
      />
    );
  }
  const vals = data.map((d) => d.v);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const pad = max === min ? 1 : (max - min) * 0.08;

  return (
    <div style={{ width: 80, height: 28 }} className="overflow-hidden">
      <LineChart
        width={80}
        height={28}
        data={data}
        margin={{ top: 2, right: 0, bottom: 2, left: 0 }}
      >
        <YAxis domain={[min - pad, max + pad]} hide width={0} />
        <Line
          type="monotone"
          dataKey="v"
          stroke="var(--text-secondary)"
          strokeWidth={1}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </div>
  );
}
