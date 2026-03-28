import type { ChainKey } from "@/types";
import { cn } from "@/lib/utils";
import {
  NetworkArbitrumOne,
  NetworkAvalanche,
  NetworkBase,
  NetworkBinanceSmartChain,
  NetworkEthereum,
  NetworkOptimism,
  NetworkPolygon,
} from "@web3icons/react";

/** All network icons share the same component props shape. */
type NetworkIcon = typeof NetworkEthereum;

const CHAIN_ICONS: Record<ChainKey, NetworkIcon> = {
  ethereum: NetworkEthereum,
  arbitrum: NetworkArbitrumOne,
  base: NetworkBase,
  optimism: NetworkOptimism,
  polygon: NetworkPolygon,
  bnb: NetworkBinanceSmartChain,
  avalanche: NetworkAvalanche,
};

export function ChainBadge({
  chainKey,
  label,
  className,
}: {
  chainKey: ChainKey;
  label: string;
  className?: string;
}) {
  const Icon = CHAIN_ICONS[chainKey];

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-card)] px-2 py-0.5",
        className,
      )}
    >
      <Icon
        size={18}
        variant="branded"
        className="size-[18px] shrink-0"
        aria-hidden
      />
      <span className="font-mono text-[13px] font-medium text-[var(--text-primary)]">
        {label}
      </span>
    </div>
  );
}
