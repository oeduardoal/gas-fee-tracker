"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { COINGECKO_IDS } from "@/constants/chains";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

const ROWS = [
  {
    source: "Ethereum mainnet (PublicNode)",
    type: "JSON-RPC",
    endpoint: "https://ethereum.publicnode.com",
    refresh: "30s (client SWR → /api/gas)",
    limits:
      "Public rate limits; server falls back to LlamaNodes / 1RPC if this host errors.",
  },
  {
    source: "Base mainnet RPC",
    type: "JSON-RPC",
    endpoint: "https://mainnet.base.org",
    refresh: "30s",
    limits: "Public; best-effort only.",
  },
  {
    source: "Polygon PoS (PublicNode)",
    type: "JSON-RPC",
    endpoint: "https://polygon-bor.publicnode.com",
    refresh: "30s",
    limits: "Base + priority from node; not mempool simulation.",
  },
  {
    source: "Arbitrum One sequencer RPC",
    type: "JSON-RPC",
    endpoint: "https://arb1.arbitrum.io/rpc",
    refresh: "30s",
    limits: "Shared public endpoint; occasional latency spikes.",
  },
  {
    source: "Optimism mainnet RPC",
    type: "JSON-RPC",
    endpoint: "https://mainnet.optimism.io",
    refresh: "30s",
    limits: "Public; congestion possible.",
  },
  {
    source: "BNB Chain dataseed",
    type: "JSON-RPC",
    endpoint: "https://bsc-dataseed.binance.org",
    refresh: "30s",
    limits: "Legacy-style gas price only from this path.",
  },
  {
    source: "Avalanche C-Chain API",
    type: "JSON-RPC",
    endpoint: "https://api.avax.network/ext/bc/C/rpc",
    refresh: "30s",
    limits: "Uses eth_baseFee + priority estimate.",
  },
  {
    source: "CoinGecko",
    type: "REST",
    endpoint: `https://api.coingecko.com/api/v3/simple/price?ids=${COINGECKO_IDS.join(",")}&vs_currencies=usd`,
    refresh: "60s cache",
    limits: "~10 req/min free tier; USD hidden when throttled.",
  },
];

export function DataSources() {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-full">
      <CollapsibleTrigger className="flex w-full items-center justify-between border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-widest text-[var(--text-secondary)] transition-colors hover:bg-[var(--accent-low)]">
        <span>Data sources</span>
        <ChevronDown
          className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 space-y-4 border border-[var(--border)] bg-[var(--bg-card)] p-3">
        <Table>
          <TableHeader>
            <TableRow className="border-[var(--border)] hover:bg-transparent">
              <TableHead className="text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                Source
              </TableHead>
              <TableHead className="text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                Type
              </TableHead>
              <TableHead className="text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                Endpoint
              </TableHead>
              <TableHead className="text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                Refresh
              </TableHead>
              <TableHead className="text-[8px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                Limitations
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map((r) => (
              <TableRow
                key={r.source}
                className="border-[var(--border-sub)] hover:bg-[var(--accent-low)]"
              >
                <TableCell className="max-w-[140px] align-top text-xs text-[var(--text-primary)]">
                  {r.source}
                </TableCell>
                <TableCell className="align-top font-mono text-[11px] text-[var(--text-secondary)]">
                  {r.type}
                </TableCell>
                <TableCell className="max-w-[220px] break-all align-top font-mono text-[10px] text-[var(--text-tertiary)]">
                  {r.endpoint}
                </TableCell>
                <TableCell className="align-top font-mono text-[11px] text-[var(--text-secondary)]">
                  {r.refresh}
                </TableCell>
                <TableCell className="align-top text-xs text-[var(--text-secondary)]">
                  {r.limits}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          <p>
            Aggregator APIs bundle third-party data behind one key and one SLA.
            That is convenient for prototypes, but it adds hop latency, hides
            which node answered, and concentrates trust. For gas, a skewed or
            cached number is often still &quot;plausible&quot; — the failure mode is
            silent overpayment.
          </p>
          <p>
            This app calls each chain&apos;s public JSON-RPC directly with viem, so
            the numbers trace to a specific endpoint. You trade polish for
            transparency: when an RPC stalls, we surface stale samples instead
            of fabricating freshness. No API keys are required for the default
            deployment.
          </p>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
