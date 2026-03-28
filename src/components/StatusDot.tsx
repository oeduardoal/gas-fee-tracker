import type { GasStatus } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Three monochrome levels: normal = hollow ring, elevated = mid-gray fill, high = larger bright fill.
 */
export function StatusDot({
  status,
  className,
}: {
  status: GasStatus;
  className?: string;
}) {
  if (status === "high") {
    return (
      <span
        className={cn(
          "inline-block size-3 shrink-0 rounded-full bg-[var(--foreground)]",
          className,
        )}
        title="High vs. recent median on this chain"
      />
    );
  }
  if (status === "elevated") {
    return (
      <span
        className={cn(
          "inline-block size-2.5 shrink-0 rounded-full bg-[var(--muted-foreground)]",
          className,
        )}
        title="Elevated vs. recent median on this chain"
      />
    );
  }
  return (
    <span
      className={cn(
        "inline-block size-2.5 shrink-0 rounded-full border border-[var(--muted-foreground)] bg-transparent opacity-70",
        className,
      )}
      title="Within recent range on this chain"
    />
  );
}
