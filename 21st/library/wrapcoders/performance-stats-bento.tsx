"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/**
 * Combines conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Supported reporting timeframes for the performance stats grid.
 */
export type PerformanceTimeframe = "30d" | "90d" | "12m";

/**
 * Single KPI metric card rendered in the right-hand bento grid.
 */
export interface PerformanceStatItem {
  /** Unique identifier for the KPI card. */
  id: string;
  /** Short metric label shown beside the top-left square badge. */
  label: string;
  /** Headline metric value displayed in large tabular numerals. */
  value: string;
  /** Concise single-line explanation displayed at the bottom of the card. */
  caption: string;
  /** Whether the card spans both columns on small+ screens. */
  wide?: boolean;
}

/**
 * Props for the PerformanceStatsBento component.
 */
export interface PerformanceStatsBentoProps {
  /** Pill badge text displayed above the main heading. */
  badgeLabel?: string;
  /** Main display heading in the left column. */
  heading?: string;
  /** Muted first half of the supporting summary below the heading. */
  summaryMuted?: string;
  /** Foreground-emphasized second half of the supporting summary. */
  summaryEmphasis?: string;
  /** Label for the demo action link below the summary. */
  ctaLabel?: string;
  /** Emphasized lead-in text for the bottom-left real-time note. */
  realtimePrefix?: string;
  /** Muted continuation of the bottom-left real-time note. */
  realtimeBody?: string;
  /** Rating summary shown beside the overlapping avatar stack. */
  ratingLabel?: string;
  /** Five two-letter monograms rendered inside the overlapping SVG avatars. */
  avatarMonograms?: string[];
  /** Initial timeframe selected on mount. */
  defaultTimeframe?: PerformanceTimeframe;
  /** Optional custom KPI metrics overriding the default timeframe values. */
  metrics?: PerformanceStatItem[];
  /** Toggles the 30d / 90d / 12m timeframe switcher above the KPI grid. */
  showTimeframeSwitcher?: boolean;
  /** Callback invoked when the user switches timeframes. */
  onTimeframeChange?: (timeframe: PerformanceTimeframe) => void;
  /** Callback invoked when a KPI card is clicked. */
  onSelectMetric?: (metric: PerformanceStatItem) => void;
  /** Callback invoked when the "Explore the full demo" button is clicked. */
  onExploreDemo?: () => void;
  /** Additional Tailwind classes applied to the outer section. */
  className?: string;
}

const TIMEFRAME_LABELS: { id: PerformanceTimeframe; label: string }[] = [
  { id: "30d", label: "30d" },
  { id: "90d", label: "90d" },
  { id: "12m", label: "12m" },
];

const METRICS_BY_TIMEFRAME: Record<
  PerformanceTimeframe,
  PerformanceStatItem[]
> = {
  "30d": [
    {
      id: "higher-roi",
      label: "Higher ROI",
      value: "64%",
      caption: "Cut wasted ad spend via segmentation",
      wide: true,
    },
    {
      id: "faster-conversions",
      label: "Faster conversions",
      value: "83%",
      caption: "Removed duplicate workflow tools",
    },
    {
      id: "better-efficiency",
      label: "Better efficiency",
      value: "58%",
      caption: "Lowered manual bidding overhead",
    },
  ],
  "90d": [
    {
      id: "higher-roi",
      label: "Higher ROI",
      value: "76%",
      caption: "Cut wasted ad spend via segmentation",
      wide: true,
    },
    {
      id: "faster-conversions",
      label: "Faster conversions",
      value: "91%",
      caption: "Removed duplicate workflow tools",
    },
    {
      id: "better-efficiency",
      label: "Better efficiency",
      value: "69%",
      caption: "Lowered manual bidding overhead",
    },
  ],
  "12m": [
    {
      id: "higher-roi",
      label: "Higher ROI",
      value: "84%",
      caption: "Cut wasted ad spend via segmentation",
      wide: true,
    },
    {
      id: "faster-conversions",
      label: "Faster conversions",
      value: "95%",
      caption: "Removed duplicate workflow tools",
    },
    {
      id: "better-efficiency",
      label: "Better efficiency",
      value: "78%",
      caption: "Lowered manual bidding overhead",
    },
  ],
};

const DEFAULT_AVATARS = ["AL", "MK", "SR", "JD", "TC"];

function MiniBarsIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className={cn("h-3.5 w-3.5", className)}
    >
      <rect x="2" y="9" width="3" height="5" rx="0.75" />
      <rect x="6.5" y="6" width="3" height="8" rx="0.75" />
      <rect x="11" y="2.5" width="3" height="11.5" rx="0.75" />
    </svg>
  );
}

function MetricSquareBadgeIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] bg-primary text-primary-foreground",
        className
      )}
    >
      <svg viewBox="0 0 12 12" fill="none" className="h-2.5 w-2.5">
        <rect
          x="1.5"
          y="2.5"
          width="9"
          height="7"
          rx="1.25"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M1.5 5h9"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
    </span>
  );
}

function MonogramAvatar({
  initials,
  index,
}: {
  initials: string;
  index: number;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-background ring-1 ring-border text-[10px] font-semibold tracking-tight",
        index % 2 === 0
          ? "bg-muted text-foreground"
          : "bg-card text-card-foreground"
      )}
    >
      <svg
        viewBox="0 0 28 28"
        aria-hidden="true"
        className="h-full w-full"
      >
        <text
          x="50%"
          y="53%"
          dominantBaseline="middle"
          textAnchor="middle"
          fill="currentColor"
          fontSize="10"
          fontWeight="600"
        >
          {initials.slice(0, 2).toUpperCase()}
        </text>
      </svg>
    </span>
  );
}

/**
 * Asymmetric 12-column performance statistics layout pairing a team proof column with three KPI cards.
 */
export function PerformanceStatsBento({
  badgeLabel = "Performance stats",
  heading = "Proven by active revenue teams",
  summaryMuted = "Increase lead quality and close deals",
  summaryEmphasis = "faster through structured workflows.",
  ctaLabel = "Explore the full demo",
  realtimePrefix = "All in real time,",
  realtimeBody = "capture leads, track performance, and scale winning playbooks.",
  ratingLabel = "rated 4.8/5",
  avatarMonograms = DEFAULT_AVATARS,
  defaultTimeframe = "90d",
  metrics,
  showTimeframeSwitcher = true,
  onTimeframeChange,
  onSelectMetric,
  onExploreDemo,
  className,
}: PerformanceStatsBentoProps) {
  const [timeframe, setTimeframe] =
    React.useState<PerformanceTimeframe>(defaultTimeframe);
  const [selectedMetricId, setSelectedMetricId] = React.useState<string | null>(
    null
  );

  React.useEffect(() => {
    setTimeframe(defaultTimeframe);
  }, [defaultTimeframe]);

  const activeMetrics = metrics ?? METRICS_BY_TIMEFRAME[timeframe];

  const handleTimeframeClick = (next: PerformanceTimeframe) => {
    setTimeframe(next);
    onTimeframeChange?.(next);
  };

  const handleMetricClick = (item: PerformanceStatItem) => {
    setSelectedMetricId((prev) => (prev === item.id ? null : item.id));
    onSelectMetric?.(item);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="performance-stats-heading"
        className={cn(
          "w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20",
          className
        )}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left column: Narrative, CTA, and real-time team rating */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8 py-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-foreground">
                <MiniBarsIcon className="text-primary" />
                <span>{badgeLabel}</span>
              </span>

              <h2
                id="performance-stats-heading"
                className="mt-5 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground leading-[1.12] max-w-sm"
              >
                {heading}
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-muted-foreground max-w-sm">
                {summaryMuted}{" "}
                <span className="font-medium text-foreground">
                  {summaryEmphasis}
                </span>
              </p>

              <button
                type="button"
                onClick={onExploreDemo}
                className={cn(
                  "mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors rounded-sm",
                  FOCUS_RING
                )}
              >
                <span>{ctaLabel}</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="pt-4">
              <p className="text-xs leading-relaxed text-muted-foreground max-w-xs">
                <span className="font-medium text-foreground">
                  {realtimePrefix}
                </span>{" "}
                {realtimeBody}
              </p>

              <div className="mt-4 flex items-center gap-3">
                <div
                  className="flex items-center -space-x-2"
                  aria-label="Customer team avatars"
                >
                  {avatarMonograms.slice(0, 5).map((initials, index) => (
                    <MonogramAvatar
                      key={`${initials}-${index}`}
                      initials={initials}
                      index={index}
                    />
                  ))}
                </div>

                <span
                  aria-hidden="true"
                  className="h-px w-4 bg-border shrink-0"
                />

                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {ratingLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Right column: Timeframe switcher + 3 KPI cards */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {showTimeframeSwitcher && !metrics && (
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs text-muted-foreground">
                  Window
                </span>
                <div
                  role="group"
                  aria-label="Reporting window"
                  className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-1"
                >
                  {TIMEFRAME_LABELS.map((option) => {
                    const isCurrent = timeframe === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleTimeframeClick(option.id)}
                        aria-pressed={isCurrent}
                        className={cn(
                          "px-2.5 py-1 text-xs font-medium rounded-md transition-colors tabular-nums",
                          FOCUS_RING,
                          isCurrent
                            ? "bg-background text-foreground shadow-sm border border-border"
                            : "text-muted-foreground hover:text-foreground border border-transparent"
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              {activeMetrics.map((metric, index) => {
                const isWide = metric.wide ?? index === 0;
                const isSelected = selectedMetricId === metric.id;

                return (
                  <motion.article
                    key={metric.id}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.18 }}
                    className={cn(
                      "rounded-2xl border bg-card text-card-foreground p-7 flex flex-col justify-between min-h-[200px] transition-colors",
                      isWide && "sm:col-span-2",
                      isSelected
                        ? "border-primary ring-1 ring-primary/25"
                        : "border-border hover:border-foreground/25"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => handleMetricClick(metric)}
                      aria-pressed={isSelected}
                      className={cn(
                        "flex h-full w-full flex-col justify-between text-left rounded-xl",
                        FOCUS_RING
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <MetricSquareBadgeIcon />
                        <span className="text-sm font-medium text-muted-foreground">
                          {metric.label}
                        </span>
                      </div>

                      <div className="mt-8">
                        <div className="text-4xl sm:text-5xl font-semibold tracking-tight tabular-nums text-card-foreground">
                          {metric.value}
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                          {metric.caption}
                        </p>
                      </div>
                    </button>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default PerformanceStatsBento;
