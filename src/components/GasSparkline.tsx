"use client";

import type { GasHistoryPoint } from "@/types";
import { chartUi } from "@/theme/chart";
import { Line, LineChart, YAxis } from "recharts";

const { width: sparkW, height: sparkH } = chartUi.sparkline;

export function GasSparkline({ trend }: { trend: GasHistoryPoint[] }) {
  const data = trend.map((p) => ({ v: p.totalGwei }));
  if (data.length === 0) {
    return (
      <div
        className="inline-block bg-popover"
        style={{ width: sparkW, height: sparkH }}
      />
    );
  }
  const vals = data.map((d) => d.v);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const pad = max === min ? 1 : (max - min) * 0.08;

  return (
    <div style={{ width: sparkW, height: sparkH }} className="overflow-hidden">
      <LineChart
        width={sparkW}
        height={sparkH}
        data={data}
        margin={{ top: 2, right: 0, bottom: 2, left: 0 }}
      >
        <YAxis domain={[min - pad, max + pad]} hide width={0} />
        <Line
          type="monotone"
          dataKey="v"
          stroke="var(--foreground)"
          strokeWidth={1}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </div>
  );
}
