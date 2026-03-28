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
        <TableRow className="border-border hover:bg-transparent">
          <TableHead className="min-w-app-chain-col w-app-chain-col text-ui-label font-medium uppercase tracking-widest text-muted-foreground">
            Chain
          </TableHead>
          <TableHead className="text-right text-ui-label font-medium uppercase tracking-widest text-muted-foreground">
            Base fee
          </TableHead>
          <TableHead className="text-right text-ui-label font-medium uppercase tracking-widest text-muted-foreground">
            Priority fee
          </TableHead>
          <TableHead className="text-right text-ui-label font-medium uppercase tracking-widest text-muted-foreground">
            Total
          </TableHead>
          <TableHead className="text-right text-ui-label font-medium uppercase tracking-widest text-muted-foreground">
            USD / tx
          </TableHead>
          <TableHead className="text-ui-label font-medium uppercase tracking-widest text-muted-foreground">
            Trend
          </TableHead>
          <TableHead className="min-w-app-status-col w-app-status-col text-ui-label font-medium uppercase tracking-widest text-muted-foreground">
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
                      "border-b border-border-subtle transition-colors hover:bg-muted data-[state=selected]:bg-muted",
                      isHighest &&
                        "border-l border-l-border-subtle hover:border-l-foreground",
                      triggerProps.className,
                    )}
                  >
                    <TableCell className="align-middle">
                      <ChainBadge chainKey={row.chainKey} label={row.label} />
                      {row.stale && row.lastGoodAt != null && (
                        <div className="mt-1 font-mono text-ui-caption text-foreground-faint">
                          {formatTs(row.lastGoodAt)}{" "}
                          <span className="text-muted-foreground">(stale)</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono text-ui-data text-foreground">
                      {row.baseGwei}
                    </TableCell>
                    <TableCell className="text-right font-mono text-ui-data text-muted-foreground">
                      {row.priorityGwei}
                    </TableCell>
                    <TableCell className="text-right font-mono text-ui-data font-medium text-foreground">
                      {row.totalGwei}
                    </TableCell>
                    <TableCell className="text-right font-mono text-ui-data text-foreground">
                      {row.usdPerTx == null ? (
                        <Tooltip>
                          <TooltipTrigger
                            delay={0}
                            render={(p) => (
                              <span
                                {...p}
                                className={cn(
                                  "cursor-help text-muted-foreground",
                                  p.className,
                                )}
                              >
                                --
                              </span>
                            )}
                          />
                          <TooltipContent className="border border-border bg-popover text-foreground shadow-none">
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
                className="w-72 border border-border bg-popover text-foreground shadow-none ring-0"
              >
                <div className="space-y-2 text-xs">
                  <a
                    href={`${row.explorerUrl}/block/${row.blockNumber ?? ""}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 font-mono text-ui-compact text-muted-foreground hover:text-foreground"
                  >
                    Block explorer
                    <ExternalLink className="size-3" />
                  </a>
                  <div className="break-all font-mono text-ui-caption leading-relaxed text-foreground-faint">
                    RPC: {row.rpcUrl}
                  </div>
                  <div className="font-mono text-ui-compact text-muted-foreground">
                    Last block: {row.blockNumber ?? "—"}
                  </div>
                  <div className="font-mono text-ui-compact text-muted-foreground">
                    Block time:{" "}
                    {row.blockTimeSec != null
                      ? new Date(row.blockTimeSec * 1000).toISOString()
                      : "—"}
                  </div>
                  <div className="font-mono text-ui-compact text-muted-foreground">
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
