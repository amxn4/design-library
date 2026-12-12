import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Four signal bars: good under 60 ms, fair under 120 ms, poor under 200 ms, bad above. */
export function PingIndicator({
  ms,
  showValue = true,
  className,
  ...props
}: ComponentProps<"span"> & {
  /** Round-trip time in milliseconds. Omit when there is no connection. */
  ms?: number;
  showValue?: boolean;
}) {
  const bars = ms === undefined ? 0 : ms < 60 ? 4 : ms < 120 ? 3 : ms < 200 ? 2 : 1;
  const quality = ["No connection", "Bad", "Poor", "Fair", "Good"][bars];
  const tone = bars >= 4 ? "bg-success" : bars === 3 ? "bg-warning" : "bg-destructive";
  const text = ms === undefined ? "–" : `${Math.round(ms)} ms`;

  return (
    <span
      role="img"
      aria-label={ms === undefined ? "Ping: no connection" : `Ping: ${Math.round(ms)} ms, ${quality.toLowerCase()}`}
      className={cn(
        "inline-flex items-center gap-1.5 font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)] text-xs font-semibold tabular-nums",
        className,
      )}
      {...props}
    >
      <span aria-hidden className="flex h-3.5 items-end gap-0.5 [transform:skewX(var(--crit-skew,0deg))]">
        {[1, 2, 3, 4].map((bar) => (
          <span
            key={bar}
            className={cn("w-1 rounded-[calc(var(--crit-radius,var(--radius-sm))/4)]", bar <= bars ? tone : "bg-muted-foreground/30")}
            style={{ height: `${bar * 25}%` }}
          />
        ))}
      </span>
      {showValue && (
        <span aria-hidden className={ms === undefined ? "text-muted-foreground" : undefined}>
          {text}
        </span>
      )}
    </span>
  );
}
