import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Presentational: drive the counts from your game state. */
export function AmmoCounter({
  magazine,
  magazineSize,
  reserve,
  label = "Ammo",
  reloading,
  className,
  ...props
}: ComponentProps<"div"> & {
  /** Rounds loaded. */
  magazine: number;
  magazineSize: number;
  /** Rounds carried outside the magazine. */
  reserve?: number;
  /** Weapon name. */
  label?: string;
  reloading?: boolean;
}) {
  const percent = magazineSize > 0 ? Math.min(100, Math.max(0, (magazine / magazineSize) * 100)) : 0;
  const tone = magazine <= 0 ? "text-destructive" : percent <= 25 ? "text-warning" : "text-foreground";
  const text = `${label}: ${magazine} of ${magazineSize}${reserve !== undefined ? `, ${reserve} in reserve` : ""}${reloading ? ", reloading" : ""}`;

  return (
    <div
      role="img"
      aria-label={text}
      className={cn("grid w-40 gap-1 font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)]", className)}
      {...props}
    >
      <span className="truncate text-xs tracking-wide text-muted-foreground uppercase">
        {reloading ? "Reloading" : label}
      </span>
      <span className="flex items-baseline gap-1 tabular-nums">
        <span className={cn("text-3xl leading-none font-semibold", tone)}>{magazine}</span>
        {reserve !== undefined && <span className="text-sm text-muted-foreground">/ {reserve}</span>}
      </span>
      <span className="h-[var(--crit-bar,0.5rem)] overflow-hidden rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] shadow-[var(--crit-shadow,0_0_#0000)] border-border bg-muted [transform:skewX(var(--crit-skew,0deg))]">
        <span
          className={cn(
            "block h-full [background-image:var(--crit-fill,none)] transition-[width] duration-150 ease-out motion-reduce:transition-none",
            magazine <= 0 ? "bg-destructive" : percent <= 25 ? "bg-warning" : "bg-primary",
          )}
          style={{ width: `${percent}%` }}
        />
      </span>
    </div>
  );
}
