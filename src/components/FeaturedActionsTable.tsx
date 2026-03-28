"use client";

import { compareChainsByDisplayOrder } from "@/constants/chains";
import { FEATURED_ACTIONS } from "@/constants/featured-actions";
import { ChainBadge } from "@/components/ChainBadge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { GasData } from "@/types";

export function FeaturedActionsTable({ chains }: { chains: GasData[] }) {
  const sorted = [...chains].sort((a, b) =>
    compareChainsByDisplayOrder(a.chainKey, b.chainKey),
  );

  return (
    <div className="mt-2 space-y-3 border-t border-[var(--border-sub)] p-2 pt-4">
      <h2 className="font-mono text-[11px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
        Featured actions (USD est.)
      </h2>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-[var(--border)] hover:bg-transparent">
              <TableHead className="min-w-[140px] text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                Action
              </TableHead>
              {sorted.map((c) => (
                <TableHead
                  key={c.chainKey}
                  className="align-bottom whitespace-nowrap text-right"
                >
                  <div className="flex justify-end">
                    <ChainBadge
                      chainKey={c.chainKey}
                      label={c.label}
                      className="border-[var(--border-sub)] bg-[var(--bg-elevated)] px-1.5 py-0.5"
                    />
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {FEATURED_ACTIONS.map((action) => (
              <TableRow
                key={action.id}
                className="border-b border-[var(--border-sub)] hover:bg-[var(--accent-low)]"
              >
                <TableCell className="font-mono text-[12px] text-[var(--text-primary)]">
                  {action.label}
                </TableCell>
                {sorted.map((c) => (
                  <TableCell
                    key={c.chainKey}
                    className="text-right font-mono text-[12px] text-[var(--text-primary)]"
                  >
                    {c.featuredUsd[action.id] ?? "—"}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="max-w-3xl font-mono text-[10px] leading-relaxed text-[var(--text-tertiary)]">
        Estimates use typical gas limits at the current base + priority fee; actual
        cost varies by contract and calldata. Explorers such as{" "}
        <a
          href="https://etherscan.io/gastracker"
          className="text-[var(--text-secondary)] underline decoration-[var(--border)] underline-offset-2 hover:text-[var(--text-primary)]"
        >
          Etherscan
        </a>{" "}
        and{" "}
        <a
          href="https://basescan.org/gastracker"
          className="text-[var(--text-secondary)] underline decoration-[var(--border)] underline-offset-2 hover:text-[var(--text-primary)]"
        >
          BaseScan
        </a>{" "}
        may show Standard / Fast / Rapid tiers from their own oracles.
      </p>
    </div>
  );
}
