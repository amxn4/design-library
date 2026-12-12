import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function BossHealthBar({
  name,
  value,
  max,
  phases = 1,
  subtitle,
  className,
  ...props
}: ComponentProps<"div"> & {
  name: string;
  value: number;
  max: number;
  /** Number of health phases; draws `phases - 1` dividers over the bar. */
  phases?: number;
  subtitle?: string;
}) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const ticks = Math.max(0, Math.floor(phases) - 1);

  return (
    <div
      role="meter"
      aria-label={name}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(Math.max(value, 0), Math.max(max, 0))}
      aria-valuetext={`${Math.round(percent)}%`}
      className={cn("grid w-full max-w-xl gap-1.5", className)}
      {...props}
    >
      <div className="flex min-w-0 items-baseline justify-between gap-3 font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)]">
        <span className="truncate text-sm font-semibold tracking-widest text-foreground uppercase">{name}</span>
        <span aria-hidden className="text-xs text-muted-foreground tabular-nums">
          {Math.round(percent)}%
        </span>
      </div>
      <div className="relative h-[calc(var(--crit-bar,0.5rem)*2)] overflow-hidden rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] shadow-[var(--crit-shadow,0_0_#0000)] border-border bg-muted [transform:skewX(var(--crit-skew,0deg))]">
        <div
          className="h-full bg-destructive [background-image:var(--crit-fill,none)] transition-[width] duration-300 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
        {Array.from({ length: ticks }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-background"
            style={{ left: `${((i + 1) / (ticks + 1)) * 100}%` }}
          />
        ))}
      </div>
      {subtitle && (
        <span className="truncate text-xs text-muted-foreground">{subtitle}</span>
      )}
    </div>
  );
}
