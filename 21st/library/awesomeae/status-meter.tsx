import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

// Translucent fills keep the icon readable on top.
const tones = {
  primary: "bg-primary/35",
  success: "bg-success/35",
  warning: "bg-warning/35",
  destructive: "bg-destructive/35",
};

export function StatusMeter({
  label,
  value,
  max = 100,
  tone = "primary",
  lowAt = 0.2,
  className,
  children,
  ...props
}: ComponentProps<"div"> & {
  /** Vital name, for example "Hunger". */
  label: string;
  value: number;
  max?: number;
  tone?: keyof typeof tones;
  /** Fraction at or below which the fill turns destructive. */
  lowAt?: number;
  /** Icon. */
  children: ReactNode;
}) {
  const fraction = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const low = fraction <= lowAt;

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(Math.max(value, 0), Math.max(max, 0))}
      aria-valuetext={`${Math.round(fraction * 100)}%${low ? ", low" : ""}`}
      className={cn(
        "relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] shadow-[var(--crit-shadow,0_0_#0000)] bg-muted text-foreground [&_svg]:size-5",
        low ? "border-destructive" : "border-border",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 bottom-0 transition-[height] duration-300 ease-out motion-reduce:transition-none",
          low ? tones.destructive : tones[tone],
        )}
        style={{ height: `${fraction * 100}%` }}
      />
      <span aria-hidden className="relative flex">
        {children}
      </span>
    </div>
  );
}
