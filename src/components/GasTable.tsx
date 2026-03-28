"use client";

import type { GasData } from "@/types";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ChainBadge } from "@/components/ChainBadge";
import { GasSparkline } from "@/components/GasSparkline";
import { StatusDot } from "@/components/StatusDot";
import { compareChainsByDisplayOrder } from "@/constants/chains";
import { DISPLAY_LOCALE } from "@/lib/locale";
import { cn } from "@/lib/utils";
import { ExternalLink } from "lucide-react";
import type { ComponentPropsWithRef } from "react";

function sortRows(rows: GasData[]): GasData[] {
  return [...rows].sort((a, b) =>
    compareChainsByDisplayOrder(a.chainKey, b.chainKey),
  );
}

function formatTs(ms: number | null): string {
  if (ms == null) return "";
  return new Date(ms).toLocaleTimeString(DISPLAY_LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

type TrProps = ComponentPropsWithRef<"tr">;

export function GasTable({ chains }: { chains: GasData[] }) {
  const sorted = sortRows(chains);
  const maxTotal = Math.max(...sorted.map((c) => c.totalGweiNum), 0);

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-[var(--border)] hover:bg-transparent">
          <TableHead className="w-[140px] text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
            Chain
          </TableHead>
          <TableHead className="text-right text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
            Base fee
          </TableHead>
          <TableHead className="text-right text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
            Priority fee
          </TableHead>
          <TableHead className="text-right text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
            Total
          </TableHead>
          <TableHead className="text-right text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
            USD / tx
          </TableHead>
          <TableHead className="text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
            Trend
          </TableHead>
          <TableHead className="w-[72px] text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
            Status
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((row) => {
          const isHighest =
            row.totalGweiNum > 0 && row.totalGweiNum === maxTotal;
          return (
            <HoverCard key={row.chainKey}>
              <HoverCardTrigger
                delay={200}
                render={(triggerProps: TrProps) => (
                  <tr
                    {...triggerProps}
                    data-slot="table-row"
                    className={cn(
                      "border-b border-[var(--border-sub)] transition-colors hover:bg-[var(--accent-low)] data-[state=selected]:bg-[var(--accent-low)]",
                      isHighest &&
                        "border-l border-l-[var(--border-sub)] hover:border-l-[var(--text-primary)]",
                      triggerProps.className,
                    )}
                  >
                    <TableCell className="align-middle">
                      <ChainBadge chainKey={row.chainKey} label={row.label} />
                      {row.stale && row.lastGoodAt != null && (
                        <div className="mt-1 font-mono text-[10px] text-[var(--text-tertiary)]">
                          {formatTs(row.lastGoodAt)}{" "}
                          <span className="text-[var(--text-secondary)]">
                            (stale)
                          </span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono text-[13px] text-[var(--text-primary)]">
                      {row.baseGwei}
                    </TableCell>
                    <TableCell className="text-right font-mono text-[13px] text-[var(--text-secondary)]">
                      {row.priorityGwei}
                    </TableCell>
                    <TableCell className="text-right font-mono text-[13px] font-medium text-[var(--text-primary)]">
                      {row.totalGwei}
                    </TableCell>
                    <TableCell className="text-right font-mono text-[13px] text-[var(--text-primary)]">
                      {row.usdPerTx == null ? (
                        <Tooltip>
                          <TooltipTrigger
                            delay={0}
                            render={(p) => (
                              <span
                                {...p}
                                className={cn(
                                  "cursor-help text-[var(--text-secondary)]",
                                  p.className,
                                )}
                              >
                                --
                              </span>
                            )}
                          />
                          <TooltipContent className="border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-none">
                            Price feed unavailable
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        row.usdPerTx
                      )}
                    </TableCell>
                    <TableCell>
                      <GasSparkline trend={row.trend} />
                    </TableCell>
                    <TableCell>
                      <StatusDot status={row.status} />
                    </TableCell>
                  </tr>
                )}
              />
              <HoverCardContent
                side="bottom"
                align="start"
                className="w-72 border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-none ring-0"
              >
                <div className="space-y-2 text-xs">
                  <a
                    href={`${row.explorerUrl}/block/${row.blockNumber ?? ""}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 font-mono text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Block explorer
                    <ExternalLink className="size-3" />
                  </a>
                  <div className="break-all font-mono text-[10px] leading-relaxed text-[var(--text-tertiary)]">
                    RPC: {row.rpcUrl}
                  </div>
                  <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                    Last block: {row.blockNumber ?? "—"}
                  </div>
                  <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                    Block time:{" "}
                    {row.blockTimeSec != null
                      ? new Date(row.blockTimeSec * 1000).toISOString()
                      : "—"}
                  </div>
                  <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                    Data age:{" "}
                    {row.stale
                      ? `${row.dataFreshnessSec ?? "?"}s (stale)`
                      : "live"}
                  </div>
                </div>
              </HoverCardContent>
            </HoverCard>
          );
        })}
      </TableBody>
    </Table>
  );
}
