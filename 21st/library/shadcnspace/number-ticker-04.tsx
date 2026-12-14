"use client";

import NumberFlow, { type Value } from "@number-flow/react";
import { cn } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

type NumberTickerProps = {
  value: Value;
  decimals?: number;
  className?: string;
  showSign?: boolean;
};

/**
 * NumberTicker 04 - Growth Indicator
 * Specialized in color-shifting and dynamic icons based on value.
 */
function NumberTicker({
  value,
  decimals = 1,
  className,
  showSign = true,
}: NumberTickerProps) {
  const isPositive = Number(value) >= 0;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 transition-colors duration-500",
        isPositive ? "text-emerald-500" : "text-rose-500",
        className,
      )}
    >
      {isPositive ? (
        <ArrowUpRight className="w-[1em] h-[1em]" />
      ) : (
        <ArrowDownRight className="w-[1em] h-[1em]" />
      )}
      <NumberFlow
        value={value}
        format={{
          style: "percent",
          signDisplay: showSign ? "always" : "auto",
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }}
      />
    </div>
  );
}

export default NumberTicker;
