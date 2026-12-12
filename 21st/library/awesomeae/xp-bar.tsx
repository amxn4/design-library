import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function XpBar({
  value,
  max,
  level,
  className,
  ...props
}: ComponentProps<"div"> & { value: number; max: number; level?: number }) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const text = `${value.toLocaleString("en-US")} / ${max.toLocaleString("en-US")} XP`;

  return (
    <div className={cn("grid gap-1.5", className)} {...props}>
      <div className="flex items-baseline justify-between font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)] text-xs uppercase">
        {level !== undefined && (
          <span className="font-semibold tracking-wide text-foreground">
            Lvl {level}
          </span>
        )}
        <span className="ml-auto text-muted-foreground tabular-nums">{text}</span>
      </div>
      <div
        role="progressbar"
        aria-label="Experience"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(Math.max(value, 0), Math.max(max, 0))}
        aria-valuetext={text}
        className="h-[var(--crit-bar,0.5rem)] overflow-hidden rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] shadow-[var(--crit-shadow,0_0_#0000)] border-border bg-muted [transform:skewX(var(--crit-skew,0deg))]"
      >
        <div
          className="h-full bg-primary [background-image:var(--crit-fill,none)] transition-[width] duration-700 ease-out motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
