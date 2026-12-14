"use client";

import * as React from "react";

type ClassValue = string | number | boolean | null | undefined;

/** Minimal class merger: joins truthy values with space. */
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export interface CharCounterProps extends React.HTMLAttributes<HTMLSpanElement> {
  value: string;
  max: number;
  label?: string;
}

/** Character counter: threshold warning and limit clamp. */
export function CharCounter({
  value,
  max,
  label,
  className,
  ...props
}: CharCounterProps) {
  const count = value.length;
  const over = count > max;
  const near = !over && count >= max * 0.9;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-mono text-[10px] tabular-nums transition-colors duration-200 motion-reduce:transition-none",
        over
          ? "text-destructive"
          : near
            ? "text-warning"
            : "text-muted-foreground",
        over && "animate-pulse motion-reduce:animate-none",
        className,
      )}
      aria-live="polite"
      {...props}
    >
      {label && <span>{label}</span>}
      {count.toLocaleString("tr-TR")}/{max.toLocaleString("tr-TR")}
      {over && <span aria-hidden="true">⚠</span>}
    </span>
  );
}

export default CharCounter;
