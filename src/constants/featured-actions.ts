import type { FeaturedActionId } from "@/types";

export interface FeaturedActionDef {
  id: FeaturedActionId;
  label: string;
  /** Typical gas units; rough estimate only. */
  gasUnits: number;
}

/** Ordered rows for the featured-actions cost table. */
export const FEATURED_ACTIONS: readonly FeaturedActionDef[] = [
  { id: "simple_transfer", label: "Simple transfer", gasUnits: 21_000 },
  { id: "erc20_transfer", label: "ERC-20 transfer", gasUnits: 65_000 },
  { id: "dex_swap", label: "DEX swap", gasUnits: 200_000 },
  { id: "nft_transfer", label: "NFT transfer / sale", gasUnits: 120_000 },
  { id: "bridge", label: "Bridge", gasUnits: 250_000 },
  { id: "lp_change", label: "Add / remove LP", gasUnits: 180_000 },
] as const;
