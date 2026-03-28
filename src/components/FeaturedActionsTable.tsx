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
    <div className="mt-2 space-y-3 border-t border-border-subtle p-2 pt-4">
      <h2 className="font-mono text-ui-compact font-medium uppercase tracking-widest text-muted-foreground">
        Featured actions (USD est.)
      </h2>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="min-w-app-chain-col text-ui-label font-medium uppercase tracking-widest text-muted-foreground">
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
                      className="border-border-subtle bg-popover px-1.5 py-0.5"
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
                className="border-b border-border-subtle hover:bg-muted"
              >
                <TableCell className="font-mono text-ui-body text-foreground">
                  {action.label}
                </TableCell>
                {sorted.map((c) => (
                  <TableCell
                    key={c.chainKey}
                    className="text-right font-mono text-ui-body text-foreground"
                  >
                    {c.featuredUsd[action.id] ?? "—"}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="max-w-3xl font-mono text-ui-caption leading-relaxed text-foreground-faint">
        Estimates use typical gas limits at the current base + priority fee; actual
        cost varies by contract and calldata. Explorers such as{" "}
        <a
          href="https://etherscan.io/gastracker"
          className="text-muted-foreground underline decoration-border underline-offset-2 hover:text-foreground"
        >
          Etherscan
        </a>{" "}
        and{" "}
        <a
          href="https://basescan.org/gastracker"
          className="text-muted-foreground underline decoration-border underline-offset-2 hover:text-foreground"
        >
          BaseScan
        </a>{" "}
        may show Standard / Fast / Rapid tiers from their own oracles.
      </p>
    </div>
  );
}
