"use client";

import type * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/* Table skeleton family: 5 table and row layouts (rows, columns, grid, table with a header, dense list). The difference is not in the ANIMATION but in the STRUCTURE - the row and column layout changes; the pulse is the same calm token pulse in all of them. The cell widths are picked by index from a fixed list (NO Math.random, deterministic SSR). Colour comes ONLY from tokens. Skeletons are decorative: the root is aria-hidden. The pulse stops under reduced motion. */

export type StyledSize = "sm" | "md" | "lg" | "xl";

type Props = React.ComponentProps<"div"> & { size?: StyledSize };

/* Shared calm pulse (framer-motion, NO keyframes). */
function Block({
  className,
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={cn("block rounded-md bg-secondary", className)}
      animate={reduce ? undefined : { opacity: [0.5, 1, 0.5] }}
      transition={
        reduce
          ? undefined
          : { duration: 1.6, ease: "easeInOut", repeat: Infinity, delay }
      }
    />
  );
}

const cell: Record<StyledSize, string> = {
  sm: "h-2.5",
  md: "h-3",
  lg: "h-3.5",
  xl: "h-4",
};

const bar: Record<StyledSize, string> = {
  sm: "h-3",
  md: "h-4",
  lg: "h-5",
  xl: "h-6",
};

const gap: Record<StyledSize, string> = {
  sm: "gap-2",
  md: "gap-3",
  lg: "gap-3.5",
  xl: "gap-4",
};

const pad: Record<StyledSize, string> = {
  sm: "p-3",
  md: "p-4",
  lg: "p-5",
  xl: "p-6",
};

/* Hucre genisligi ritmi: sabit liste, index ile secilir. */
const cellWidths = ["w-full", "w-4/5", "w-2/3", "w-11/12", "w-3/4", "w-1/2"];

const frame = "flex w-full flex-col rounded-xl border border-border bg-card";

/* Rows: a full-width stack of rows of varying length. */
export function RowsSkeleton({
  className,
  size = "md",
  count = 5,
  ...props
}: Props & { count?: number }) {
  return (
    <div
      data-slot="styled-skeleton"
      aria-hidden="true"
      className={cn(frame, gap[size], pad[size], className)}
      {...props}
    >
      {Array.from({ length: count }, (_, i) => (
        <Block
          key={i}
          delay={i * 0.1}
          className={cn(bar[size], cellWidths[i % cellWidths.length])}
        />
      ))}
    </div>
  );
}

/* Columns: three columns, each with its own stack of cells. */
export function ColumnsSkeleton({
  className,
  size = "md",
  count = 3,
  ...props
}: Props & { count?: number }) {
  return (
    <div
      data-slot="styled-skeleton"
      aria-hidden="true"
      className={cn(frame, "flex-row", gap[size], pad[size], className)}
      {...props}
    >
      {Array.from({ length: count }, (_, col) => (
        <div
          key={col}
          className={cn("flex min-w-0 flex-1 flex-col", gap[size])}
        >
          <Block className={cn("w-2/3", bar[size])} delay={col * 0.1} />
          {[0, 1, 2, 3].map((r) => (
            <Block
              key={r}
              delay={col * 0.1 + (r + 1) * 0.08}
              className={cn(
                cell[size],
                cellWidths[(col + r) % cellWidths.length],
              )}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* TableGrid: a row-by-column cell grid, a bordered table body. */
export function TableGridSkeleton({
  className,
  size = "md",
  rows = 4,
  ...props
}: Props & { rows?: number }) {
  return (
    <div
      data-slot="styled-skeleton"
      aria-hidden="true"
      className={cn(frame, "overflow-hidden", className)}
      {...props}
    >
      {Array.from({ length: rows }, (_, r) => (
        <div
          key={r}
          className={cn(
            "grid grid-cols-4 items-center border-b border-border last:border-b-0",
            gap[size],
            pad[size],
          )}
        >
          {[0, 1, 2, 3].map((c) => (
            <Block
              key={c}
              delay={(r * 4 + c) * 0.05}
              className={cn(
                cell[size],
                cellWidths[(r + c) % cellWidths.length],
              )}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* Header: a pronounced header row (with its own surface) + body rows beneath it. */
export function HeaderSkeleton({
  className,
  size = "md",
  rows = 4,
  ...props
}: Props & { rows?: number }) {
  return (
    <div
      data-slot="styled-skeleton"
      aria-hidden="true"
      className={cn(frame, "overflow-hidden", className)}
      {...props}
    >
      <div
        className={cn(
          "grid grid-cols-4 items-center border-b border-border bg-muted",
          gap[size],
          pad[size],
        )}
      >
        {[0, 1, 2, 3].map((c) => (
          <Block
            key={c}
            delay={c * 0.08}
            className={cn(
              "bg-[color-mix(in_oklab,var(--color-foreground)_22%,transparent)]",
              cell[size],
              c === 0 ? "w-full" : "w-2/3",
            )}
          />
        ))}
      </div>
      <div className={cn("flex flex-col", gap[size], pad[size])}>
        {Array.from({ length: rows }, (_, r) => (
          <div
            key={r}
            className={cn("grid grid-cols-4 items-center", gap[size])}
          >
            {[0, 1, 2, 3].map((c) => (
              <Block
                key={c}
                delay={(r * 4 + c) * 0.05 + 0.3}
                className={cn(
                  cell[size],
                  cellWidths[(r + c) % cellWidths.length],
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* Compact: cerceve yok, yogun aralikli ince satirlar (dar panel listesi). */
export function CompactSkeleton({
  className,
  size = "md",
  count = 6,
  ...props
}: Props & { count?: number }) {
  return (
    <div
      data-slot="styled-skeleton"
      aria-hidden="true"
      className={cn("flex w-full flex-col gap-1.5", className)}
      {...props}
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex w-full items-center gap-2">
          <Block className="size-1.5 shrink-0 rounded-full" delay={i * 0.08} />
          <Block
            delay={i * 0.08 + 0.04}
            className={cn(cell[size], cellWidths[i % cellWidths.length])}
          />
        </div>
      ))}
    </div>
  );
}

export default RowsSkeleton;
