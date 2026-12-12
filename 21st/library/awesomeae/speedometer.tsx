import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const percent = (value: number, max: number) =>
  max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

export function Speedometer({
  speed,
  maxSpeed = 240,
  unit = "km/h",
  gear,
  fuel,
  className,
  ...props
}: ComponentProps<"div"> & {
  speed: number;
  /** Full scale of the bar. Higher speeds still show in the digits. */
  maxSpeed?: number;
  unit?: string;
  /** "N", "R", 3 … */
  gear?: string | number;
  /** 0–100. Warning at 25, destructive at 10. */
  fuel?: number;
}) {
  const shown = Math.max(0, Math.round(speed));
  const level = fuel === undefined ? undefined : Math.min(100, Math.max(0, fuel));
  const track =
    "overflow-hidden rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] shadow-[var(--crit-shadow,0_0_#0000)] border-border bg-muted [transform:skewX(var(--crit-skew,0deg))]";
  const fill = "h-full [background-image:var(--crit-fill,none)] transition-[width] duration-300 ease-out motion-reduce:transition-none";

  return (
    <div
      role="img"
      aria-label={`Speed ${shown} ${unit}${gear !== undefined ? `, gear ${gear}` : ""}${level !== undefined ? `, fuel ${Math.round(level)}%` : ""}`}
      className={cn(
        "grid w-64 max-w-full grid-cols-1 gap-2 rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] shadow-[var(--crit-shadow,0_0_#0000)] border-border bg-card/90 p-3 font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)] text-card-foreground",
        className,
      )}
      {...props}
    >
      <div aria-hidden className="flex items-end justify-between gap-3">
        <p className="flex min-w-0 items-baseline gap-1.5">
          <span className="text-5xl leading-none font-semibold tabular-nums">{shown}</span>
          <span className="truncate text-xs tracking-widest text-muted-foreground uppercase">{unit}</span>
        </p>
        {gear !== undefined && (
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] border-primary bg-muted text-xl font-semibold text-primary">
            {gear}
          </span>
        )}
      </div>
      <div aria-hidden className={cn(track, "h-[calc(var(--crit-bar,0.5rem)*1.5)]")}>
        <div className={cn(fill, "bg-primary")} style={{ width: `${percent(shown, maxSpeed)}%` }} />
      </div>
      {level !== undefined && (
        <div aria-hidden className="flex items-center gap-2 text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
          Fuel
          <div className={cn(track, "h-[calc(var(--crit-bar,0.5rem)*0.75)] flex-1")}>
            <div
              className={cn(fill, level <= 10 ? "bg-destructive" : level <= 25 ? "bg-warning" : "bg-success")}
              style={{ width: `${level}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
