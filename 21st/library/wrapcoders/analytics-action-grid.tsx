"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import {
  BarChart3,
  Code2,
  Database,
  GripVertical,
  LayoutGrid,
  Plus,
} from "lucide-react";

/**
 * Combines conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported wireframe stage kinds for the analytics action grid.
 */
export type AnalyticsActionStageKind =
  | "explore-data"
  | "sql-runner"
  | "new-dashboard"
  | "chart-builder"
  | "query-console"
  | "board-view";

/**
 * Configuration for a single card in the AnalyticsActionGrid component.
 */
export interface AnalyticsActionItem {
  /** Unique identifier for the action card. */
  id: string;
  /** Card title rendered in sentence case. */
  title: string;
  /** Concise two-line description explaining the workflow action. */
  description: string;
  /** Outlined action button label. */
  ctaLabel: string;
  /** Visual wireframe stage rendered on the right half of the card. */
  stage: AnalyticsActionStageKind;
  /** Optional wireframe header tag such as CHART 001 or DASHBOARD 01. */
  badgeLabel?: string;
}

/**
 * Props for the AnalyticsActionGrid component.
 */
export interface AnalyticsActionGridProps {
  /** Array of six action cards rendered in the 2x3 horizontal split grid. */
  items?: AnalyticsActionItem[];
  /** Identifier of the card stage highlighted on initial render. */
  defaultActiveId?: string;
  /** Additional class names applied to the outer section container. */
  className?: string;
  /** Callback invoked when a card action button or stage is triggered. */
  onAction?: (item: AnalyticsActionItem) => void;
}

const DEFAULT_ITEMS: AnalyticsActionItem[] = [
  {
    id: "explore-data",
    title: "Explore data",
    description: "Browse schemas and build charts from existing datasets.",
    ctaLabel: "Start exploring",
    stage: "explore-data",
  },
  {
    id: "sql-runner",
    title: "SQL runner",
    description: "Connect to your database and run ad-hoc SQL queries.",
    ctaLabel: "Write SQL",
    stage: "sql-runner",
  },
  {
    id: "new-dashboard",
    title: "New dashboard",
    description: "Arrange your saved charts into a single unified view.",
    ctaLabel: "Build a dashboard",
    stage: "new-dashboard",
  },
  {
    id: "chart-builder",
    title: "Chart builder",
    description: "Configure dimensions, metrics, and series visually.",
    ctaLabel: "Open chart",
    stage: "chart-builder",
    badgeLabel: "CHART 001",
  },
  {
    id: "query-console",
    title: "Query console",
    description: "Inspect raw query plans and preview result rows inline.",
    ctaLabel: "Run query",
    stage: "query-console",
  },
  {
    id: "board-view",
    title: "Board view",
    description: "Organize metrics and live tiles into shareable layouts.",
    ctaLabel: "Arrange view",
    stage: "board-view",
    badgeLabel: "DASHBOARD 01",
  },
];

interface PointerGlyphProps {
  active: boolean;
  className?: string;
}

function PointerGlyph({ active, className }: PointerGlyphProps) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 drop-shadow-sm", className)}
      animate={
        active
          ? { x: [0, -3, 0], y: [0, -3, 0], scale: [1, 1.08, 1] }
          : { x: 0, y: 0, scale: 1 }
      }
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <path
        d="M5.5 3.5L19 11.2L12.6 13.2L10.4 19.5L5.5 3.5Z"
        className="fill-primary stroke-primary-foreground"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}

interface DotGridStageProps {
  children: React.ReactNode;
}

function DotGridStage({ children }: DotGridStageProps) {
  const patternId = React.useId();

  return (
    <div className="relative h-36 w-full overflow-hidden rounded-xl border border-border/60 bg-muted/25">
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full text-border"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={patternId}
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="7" cy="7" r="0.9" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
      <div className="relative z-10 flex h-full w-full items-center justify-center p-3">
        {children}
      </div>
    </div>
  );
}

function ExploreDataStage({
  active,
  selectedRow,
  onSelectRow,
}: {
  active: boolean;
  selectedRow: number;
  onSelectRow: (index: number) => void;
}) {
  const rows = [
    { width: "w-14", inset: false },
    { width: "w-20", inset: true },
    { width: "w-12", inset: false },
  ];

  return (
    <DotGridStage>
      <div className="relative flex w-full max-w-[168px] flex-col items-center gap-2">
        {rows.map((row, idx) => {
          const isRowActive = selectedRow === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectRow(idx)}
              aria-label={`Preview dataset table ${idx + 1}`}
              aria-pressed={isRowActive}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                row.inset ? "-translate-x-1.5" : "translate-x-1",
                isRowActive
                  ? "border-primary/60 bg-card text-foreground"
                  : "border-border bg-card/90 text-muted-foreground hover:border-foreground/30"
              )}
            >
              <Database
                className={cn(
                  "h-3 w-3 shrink-0 transition-colors",
                  isRowActive ? "text-primary" : "text-muted-foreground"
                )}
                aria-hidden="true"
              />
              <span
                className={cn(
                  "h-1.5 rounded-full transition-colors",
                  row.width,
                  isRowActive ? "bg-foreground/25" : "bg-muted"
                )}
              />
            </button>
          );
        })}
        <PointerGlyph
          active={active}
          className={cn(
            "pointer-events-none absolute right-2 transition-transform duration-300",
            selectedRow === 0
              ? "top-3"
              : selectedRow === 1
                ? "top-11"
                : "top-[74px]"
          )}
        />
      </div>
    </DotGridStage>
  );
}

function SqlRunnerStage({ active }: { active: boolean }) {
  return (
    <DotGridStage>
      <div className="relative w-full max-w-[164px] rounded-xl border border-border bg-card p-2.5 shadow-sm">
        <div className="mb-2.5 flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-primary/70" />
          <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
          <span className="h-1.5 w-1.5 rounded-full bg-border" />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-10 rounded-full bg-muted" />
            <span className="h-1.5 w-14 rounded-full bg-muted" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-16 rounded-full bg-muted" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-11 rounded-full bg-muted" />
            <span className="h-1.5 w-9 rounded-full bg-muted" />
          </div>
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-6 rounded-full bg-muted" />
            <motion.span
              className="inline-block h-3 w-0.5 rounded-full bg-primary"
              animate={active ? { opacity: [1, 0.2, 1] } : { opacity: 0.85 }}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
          </div>
        </div>
        <PointerGlyph
          active={active}
          className="pointer-events-none absolute bottom-1 right-6"
        />
      </div>
    </DotGridStage>
  );
}

function NewDashboardStage({ active }: { active: boolean }) {
  return (
    <DotGridStage>
      <div className="relative flex w-full max-w-[168px] flex-col gap-2">
        <div className="rounded-lg border border-border bg-card p-2 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="h-6 w-3 rounded-sm bg-muted" />
            <div className="space-y-1">
              <span className="block h-1.5 w-14 rounded-full bg-muted" />
              <span className="block h-1.5 w-9 rounded-full bg-muted" />
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-2 shadow-sm">
          <div className="flex items-end justify-end gap-1.5 h-6">
            <span className="h-3 w-2 rounded-t-sm bg-muted" />
            <span className="h-5 w-2 rounded-t-sm bg-muted" />
            <span className="h-4 w-2 rounded-t-sm bg-muted" />
            <span className="h-6 w-2 rounded-t-sm bg-primary/25" />
          </div>
        </div>

        <motion.div
          className={cn(
            "absolute left-2 top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-xl border bg-card shadow-sm transition-colors",
            active ? "border-primary/60" : "border-border"
          )}
          animate={active ? { scale: 1.05 } : { scale: 1 }}
          transition={{ duration: 0.25 }}
        >
          <svg
            viewBox="0 0 36 36"
            className="h-7 w-7 -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="18"
              cy="18"
              r="13"
              fill="none"
              className="stroke-muted"
              strokeWidth="3"
            />
            <motion.circle
              cx="18"
              cy="18"
              r="13"
              fill="none"
              className="stroke-primary"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="82"
              animate={{ strokeDashoffset: active ? 18 : 28 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            />
          </svg>
        </motion.div>
        <PointerGlyph
          active={active}
          className="pointer-events-none absolute left-10 top-14"
        />
      </div>
    </DotGridStage>
  );
}

function ChartBuilderStage({
  active,
  badgeLabel,
}: {
  active: boolean;
  badgeLabel: string;
}) {
  return (
    <DotGridStage>
      <div className="relative flex w-full max-w-[172px] flex-col items-center">
        <div className="h-3 w-px bg-border" aria-hidden="true" />
        <div
          className={cn(
            "relative w-full rounded-xl border bg-card p-3 shadow-sm transition-colors",
            active ? "border-primary/60" : "border-border"
          )}
        >
          <div className="mb-2 font-mono text-[10px] font-medium tracking-wider text-muted-foreground">
            {badgeLabel}
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-muted text-foreground">
              <BarChart3 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            </span>
            <span className="h-1.5 w-16 rounded-full bg-muted" />
          </div>
          <span
            className={cn(
              "absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border bg-card flex items-center justify-center transition-colors",
              active ? "border-primary" : "border-border"
            )}
            aria-hidden="true"
          >
            <span className="h-1 w-1 rounded-full bg-primary" />
          </span>
        </div>
        <div className="flex w-full items-center justify-end pr-4 pt-2">
          <motion.span
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-sm transition-colors",
              active ? "border-primary text-primary" : "border-border"
            )}
            animate={active ? { rotate: 90 } : { rotate: 0 }}
            transition={{ duration: 0.25 }}
            aria-hidden="true"
          >
            <Plus className="h-3 w-3" />
          </motion.span>
        </div>
      </div>
    </DotGridStage>
  );
}

function QueryConsoleStage({ active }: { active: boolean }) {
  const binaryRows = [
    "0 1 0 1 1 0 0 1 0 1",
    "1 0 1 0 0 1 1 0 1 0",
    "0 0 1 1 0 1 0 1 1 0",
    "1 1 0 0 1 0 1 0 0 1",
    "0 1 1 0 1 1 0 0 1 1",
  ];

  return (
    <DotGridStage>
      <div className="relative flex h-full w-full items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 flex flex-col justify-between font-mono text-[9px] leading-none tracking-[0.3em] text-muted-foreground/30 select-none overflow-hidden"
        >
          {binaryRows.map((line, i) => (
            <div key={i} className="whitespace-nowrap">
              {line}
            </div>
          ))}
        </div>

        <div
          className={cn(
            "relative z-10 w-full max-w-[160px] rounded-xl border bg-card p-2.5 shadow-sm transition-colors",
            active ? "border-primary/60" : "border-border"
          )}
        >
          <div className="mb-2 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-primary/70" />
            <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
            <span className="h-1.5 w-1.5 rounded-full bg-border" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60">
              <Code2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            </span>
            <div className="flex-1 space-y-1.5">
              <span className="block h-1.5 w-10 rounded-full bg-primary/70" />
              <span className="block h-1.5 w-full rounded-full bg-muted" />
              <span className="block h-1.5 w-14 rounded-full bg-muted" />
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <span className="h-1 w-4 rounded-full bg-muted" />
            <motion.span
              className="h-2 w-0.5 rounded-full bg-primary"
              animate={active ? { opacity: [1, 0.2, 1] } : { opacity: 0.7 }}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
          </div>
        </div>
      </div>
    </DotGridStage>
  );
}

function BoardViewStage({
  active,
  badgeLabel,
}: {
  active: boolean;
  badgeLabel: string;
}) {
  return (
    <DotGridStage>
      <div className="relative flex w-full max-w-[172px] flex-col items-center">
        <div
          className={cn(
            "relative w-full rounded-xl border bg-card p-3 shadow-sm transition-colors",
            active ? "border-primary/60" : "border-border"
          )}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[10px] font-medium tracking-wider text-muted-foreground">
              {badgeLabel}
            </span>
            <span
              className={cn(
                "flex h-3 w-3 items-center justify-center rounded-full border bg-card transition-colors",
                active ? "border-primary" : "border-border"
              )}
              aria-hidden="true"
            >
              <span className="h-1 w-1 rounded-full bg-primary" />
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-muted text-foreground">
                <LayoutGrid className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              </span>
              <span className="h-1.5 w-14 rounded-full bg-muted" />
            </div>
            <GripVertical
              className="h-3.5 w-3.5 text-muted-foreground/60"
              aria-hidden="true"
            />
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <motion.span
              className={cn(
                "flex h-4 w-4 items-center justify-center rounded-full border bg-card text-muted-foreground transition-colors",
                active ? "border-primary text-primary" : "border-border"
              )}
              animate={active ? { rotate: 90 } : { rotate: 0 }}
              transition={{ duration: 0.25 }}
              aria-hidden="true"
            >
              <Plus className="h-2.5 w-2.5" />
            </motion.span>
            <span className="h-1.5 w-10 rounded-full bg-muted" />
          </div>
        </div>
        <div className="h-2.5 w-px bg-border" aria-hidden="true" />
      </div>
    </DotGridStage>
  );
}

/**
 * Six-card horizontal split action grid with dot-grid wireframe stages and interactive pointer highlights.
 */
export function AnalyticsActionGrid({
  items = DEFAULT_ITEMS,
  defaultActiveId = "explore-data",
  className,
  onAction,
}: AnalyticsActionGridProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [activeId, setActiveId] = React.useState<string>(defaultActiveId);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const [exploreRow, setExploreRow] = React.useState<number>(1);

  React.useEffect(() => {
    setActiveId(defaultActiveId);
  }, [defaultActiveId]);

  const handleCardAction = (item: AnalyticsActionItem) => {
    setActiveId(item.id);
    if (item.stage === "explore-data") {
      setExploreRow((prev) => (prev + 1) % 3);
    }
    onAction?.(item);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        className={cn(
          "w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16",
          className
        )}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {safeItems.map((item) => {
            const isStageActive = hoveredId === item.id || activeId === item.id;

            return (
              <article
                key={item.id}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={cn(
                  "rounded-2xl border bg-card text-card-foreground p-6 grid grid-cols-12 items-center gap-4 min-h-[200px] transition-colors duration-200",
                  isStageActive
                    ? "border-foreground/25"
                    : "border-border hover:border-foreground/20"
                )}
              >
                <div className="col-span-6 flex flex-col items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCardAction(item)}
                    className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {item.ctaLabel}
                  </button>
                </div>

                <div className="col-span-6">
                  {item.stage === "explore-data" && (
                    <ExploreDataStage
                      active={isStageActive}
                      selectedRow={exploreRow}
                      onSelectRow={(idx) => {
                        setExploreRow(idx);
                        setActiveId(item.id);
                      }}
                    />
                  )}
                  {item.stage === "sql-runner" && (
                    <SqlRunnerStage active={isStageActive} />
                  )}
                  {item.stage === "new-dashboard" && (
                    <NewDashboardStage active={isStageActive} />
                  )}
                  {item.stage === "chart-builder" && (
                    <ChartBuilderStage
                      active={isStageActive}
                      badgeLabel={item.badgeLabel ?? "CHART 001"}
                    />
                  )}
                  {item.stage === "query-console" && (
                    <QueryConsoleStage active={isStageActive} />
                  )}
                  {item.stage === "board-view" && (
                    <BoardViewStage
                      active={isStageActive}
                      badgeLabel={item.badgeLabel ?? "DASHBOARD 01"}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </MotionConfig>
  );
}
