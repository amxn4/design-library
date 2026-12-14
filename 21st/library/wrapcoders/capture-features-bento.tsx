"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import {
  Ban,
  Check,
  Code2,
  EyeOff,
  MessageSquareOff,
  SlidersHorizontal,
} from "lucide-react";

/**
 * Merges conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Supported capture output file formats.
 */
export type CaptureOutputFormat = "PDF" | "JPG" | "PNG" | "WEBP";

/**
 * Supported viewport presets in the responsive views card.
 */
export type CaptureViewportPreset = "mobile" | "desktop";

/**
 * Rule toggle item rendered in the center column of the bento grid.
 */
export interface CaptureRuleItem {
  /** Unique identifier for the cleanup rule. */
  id: string;
  /** Short rule title. */
  title: string;
  /** Concise single-sentence description. */
  description: string;
}

/**
 * Props for the CaptureFeaturesBento component.
 */
export interface CaptureFeaturesBentoProps {
  /** Centered section heading. */
  title?: string;
  /** Centered supporting subtitle below the heading. */
  description?: string;
  /** Center-column cleanup rule items. */
  rules?: CaptureRuleItem[];
  /** Initially enabled rule identifiers. */
  defaultActiveRuleIds?: string[];
  /** Initially selected output file format. */
  defaultFormat?: CaptureOutputFormat;
  /** Initial split percentage (0 to 100) for dark mode rendering preview. */
  defaultDarkSplit?: number;
  /** Optional class name applied to the outer section. */
  className?: string;
  /** Callback fired when a cleanup rule card is toggled. */
  onToggleRule?: (ruleId: string, active: boolean) => void;
  /** Callback fired when an output format card is selected. */
  onSelectFormat?: (format: CaptureOutputFormat) => void;
  /** Callback fired when the dark mode split position changes. */
  onDarkSplitChange?: (percent: number) => void;
}

const DEFAULT_RULES: CaptureRuleItem[] = [
  {
    id: "ad-blocking",
    title: "Ad and banner blocking",
    description: "Auto-removes ads, cookie banners, and overlays.",
  },
  {
    id: "widget-removal",
    title: "Widget removal",
    description: "Hide sticky chat bubbles and support widgets immediately.",
  },
  {
    id: "css-js-injection",
    title: "Custom CSS and JS injection",
    description: "Tweak or clean the page before capture.",
  },
  {
    id: "click-hide",
    title: "Click and hide elements",
    description: "Select and hide any unwanted parts.",
  },
];

const OUTPUT_FORMATS: CaptureOutputFormat[] = ["PDF", "JPG", "PNG", "WEBP"];

function DotGridBackdrop() {
  const patternId = React.useId();

  return (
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
  );
}

function RuleIcon({ id }: { id: string }) {
  switch (id) {
    case "ad-blocking":
      return <Ban className="h-4 w-4" aria-hidden="true" />;
    case "widget-removal":
      return <MessageSquareOff className="h-4 w-4" aria-hidden="true" />;
    case "css-js-injection":
      return <Code2 className="h-4 w-4" aria-hidden="true" />;
    default:
      return <EyeOff className="h-4 w-4" aria-hidden="true" />;
  }
}

/**
 * Three-column architectural bento showcasing full-page captures,
 * responsive viewports, toggleable cleanup rules, export formats,
 * and an interactive light/dark rendering split preview.
 */
export function CaptureFeaturesBento({
  title = "Smart tools for clean captures",
  description = "Everything you need from full-page capture to custom tweaks and clean outputs.",
  rules = DEFAULT_RULES,
  defaultActiveRuleIds = ["ad-blocking", "widget-removal"],
  defaultFormat = "PNG",
  defaultDarkSplit = 50,
  className,
  onToggleRule,
  onSelectFormat,
  onDarkSplitChange,
}: CaptureFeaturesBentoProps) {
  const [scrollOffset, setScrollOffset] = React.useState(false);
  const [activeViewport, setActiveViewport] =
    React.useState<CaptureViewportPreset>("desktop");
  const [activeRules, setActiveRules] =
    React.useState<string[]>(defaultActiveRuleIds);
  const [selectedFormat, setSelectedFormat] =
    React.useState<CaptureOutputFormat>(defaultFormat);
  const [splitPercent, setSplitPercent] =
    React.useState<number>(defaultDarkSplit);

  React.useEffect(() => {
    setSelectedFormat(defaultFormat);
  }, [defaultFormat]);

  React.useEffect(() => {
    setSplitPercent(defaultDarkSplit);
  }, [defaultDarkSplit]);

  const handleToggleRule = (ruleId: string) => {
    setActiveRules((prev) => {
      const exists = prev.includes(ruleId);
      const next = exists
        ? prev.filter((id) => id !== ruleId)
        : [...prev, ruleId];
      onToggleRule?.(ruleId, !exists);
      return next;
    });
  };

  const handleSelectFormat = (format: CaptureOutputFormat) => {
    setSelectedFormat(format);
    onSelectFormat?.(format);
  };

  const handleSplitUpdate = (nextValue: number) => {
    const clamped = Math.max(10, Math.min(90, nextValue));
    setSplitPercent(clamped);
    onDarkSplitChange?.(clamped);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Capture features"
        className={cn(
          "w-full bg-background px-4 py-14 text-foreground sm:px-6 lg:px-8",
          className
        )}
      >
        <div className="mx-auto max-w-6xl space-y-10">
          {/* Centered header */}
          <header className="mx-auto max-w-2xl space-y-3 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {title}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {description}
            </p>
          </header>

          {/* 3-column architectural bento */}
          <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
            {/* Column 1: Full-page screenshots + Responsive views */}
            <div className="flex flex-col gap-5">
              {/* Top tall card: Full-page screenshots */}
              <div className="flex flex-1 flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
                <button
                  type="button"
                  onClick={() => setScrollOffset((prev) => !prev)}
                  aria-label="Preview full-page scroll capture"
                  className={cn(
                    "group relative h-48 w-full overflow-hidden rounded-xl border border-border bg-muted/25 text-left",
                    FOCUS_RING
                  )}
                >
                  <DotGridBackdrop />
                  <div className="relative z-10 flex h-full w-full items-center justify-center">
                    {/* Back angled page frame */}
                    <motion.div
                      animate={{ y: scrollOffset ? -12 : 0 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="absolute right-10 top-3 h-40 w-32 -skew-y-12 rounded-lg border border-border bg-card p-2.5 shadow-sm"
                    >
                      <div className="mb-2 flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-border" />
                        <span className="h-1.5 w-1.5 rounded-full bg-border" />
                        <span className="h-1.5 w-1.5 rounded-full bg-border" />
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        <div className="h-8 rounded bg-muted" />
                        <div className="h-8 rounded bg-muted" />
                        <div className="h-8 rounded bg-muted" />
                      </div>
                      <div className="mt-2 h-14 rounded border border-border/70 bg-muted/40" />
                    </motion.div>

                    {/* Front angled hero frame */}
                    <motion.div
                      animate={{ y: scrollOffset ? 10 : 0 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="relative -translate-x-8 translate-y-2 -skew-y-12 rounded-lg border border-border bg-card p-3 shadow-md transition-colors group-hover:border-foreground/30"
                    >
                      <div className="w-28 space-y-2">
                        <div className="mx-auto h-2 w-16 rounded-full bg-muted-foreground/25" />
                        <div className="mx-auto h-1.5 w-12 rounded-full bg-border" />
                        <div className="mx-auto h-3 w-10 rounded bg-primary" />
                        <div className="mt-2 h-16 w-full rounded border border-border/70 bg-muted/50" />
                      </div>
                    </motion.div>
                  </div>
                </button>

                <div className="space-y-1">
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    Full-page screenshots
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Capture the entire webpage with scroll-free framing.
                  </p>
                </div>
              </div>

              {/* Bottom tall card: Responsive views */}
              <div className="flex flex-1 flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/25 p-4">
                  <DotGridBackdrop />
                  <div className="relative z-10 flex items-end justify-center gap-3">
                    {/* Mobile frame */}
                    <button
                      type="button"
                      onClick={() => setActiveViewport("mobile")}
                      aria-pressed={activeViewport === "mobile"}
                      className={cn(
                        "flex h-28 w-16 flex-col justify-between rounded-lg border bg-card p-2 text-center shadow-sm transition-colors",
                        FOCUS_RING,
                        activeViewport === "mobile"
                          ? "border-primary ring-1 ring-primary/20"
                          : "border-border hover:border-foreground/30"
                      )}
                    >
                      <span className="block text-[7px] font-medium leading-tight text-foreground">
                        Clean page capture
                      </span>
                      <span className="mx-auto h-2 w-6 rounded-sm bg-primary" />
                      <span className="block h-10 w-full rounded border border-border bg-muted/60" />
                    </button>

                    {/* Desktop frame */}
                    <button
                      type="button"
                      onClick={() => setActiveViewport("desktop")}
                      aria-pressed={activeViewport === "desktop"}
                      className={cn(
                        "flex h-32 w-40 flex-col justify-between rounded-lg border bg-card p-3 text-center shadow-sm transition-colors",
                        FOCUS_RING,
                        activeViewport === "desktop"
                          ? "border-primary ring-1 ring-primary/20"
                          : "border-border hover:border-foreground/30"
                      )}
                    >
                      <span className="block text-[9px] font-medium text-foreground">
                        Clean page capture view
                      </span>
                      <span className="mx-auto h-2.5 w-8 rounded-sm bg-primary" />
                      <span className="block h-14 w-full rounded border border-border bg-muted/60" />
                    </button>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                      Responsive views
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Capture in desktop, tablet, or mobile view.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 font-mono text-[11px] capitalize text-foreground">
                    {activeViewport}
                  </span>
                </div>
              </div>
            </div>

            {/* Column 2: 4 compact stacked clickable rule cards */}
            <div className="grid grid-cols-1 grid-rows-4 gap-4">
              {rules.map((rule) => {
                const isActive = activeRules.includes(rule.id);
                return (
                  <button
                    key={rule.id}
                    type="button"
                    onClick={() => handleToggleRule(rule.id)}
                    aria-pressed={isActive}
                    className={cn(
                      "flex flex-col justify-between gap-2.5 rounded-2xl border bg-card p-5 text-left shadow-sm transition-colors",
                      FOCUS_RING,
                      isActive
                        ? "border-primary/60 bg-primary/5"
                        : "border-border hover:border-foreground/25"
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className={cn(
                          "inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors",
                          isActive
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-muted/40 text-foreground"
                        )}
                      >
                        <RuleIcon id={rule.id} />
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] transition-colors",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "border border-border bg-muted/50 text-muted-foreground"
                        )}
                      >
                        {isActive && (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        )}
                        {isActive ? "Active" : "Off"}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-base font-semibold tracking-tight text-foreground">
                        {rule.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {rule.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Column 3: Multiple output formats + Dark mode rendering */}
            <div className="flex flex-col gap-5">
              {/* Top tall card: Multiple output formats */}
              <div className="flex flex-1 flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/25 px-4">
                  <DotGridBackdrop />
                  <div className="relative z-10 flex items-center justify-center gap-2">
                    {OUTPUT_FORMATS.map((format, index) => {
                      const isSelected = selectedFormat === format;
                      return (
                        <button
                          key={format}
                          type="button"
                          onClick={() => handleSelectFormat(format)}
                          aria-pressed={isSelected}
                          className={cn(
                            "relative flex h-24 w-14 -skew-y-12 flex-col items-center justify-end rounded-xl border p-2 shadow-sm transition-transform hover:-translate-y-1",
                            FOCUS_RING,
                            isSelected
                              ? "z-20 -translate-y-1.5 border-primary bg-card shadow-md"
                              : "border-border bg-card/95"
                          )}
                          style={{ zIndex: isSelected ? 20 : 10 - index }}
                        >
                          <span
                            className={cn(
                              "rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-tight transition-colors",
                              isSelected
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-foreground"
                            )}
                          >
                            {format}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                      Multiple output formats
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Export files as PNG, JPEG, WEBP, and PDF.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-primary px-2.5 py-0.5 font-mono text-[11px] font-medium text-primary-foreground">
                    {selectedFormat}
                  </span>
                </div>
              </div>

              {/* Bottom tall card: Dark mode rendering */}
              <div className="flex flex-1 flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="relative flex h-48 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-muted/25 p-4">
                  <DotGridBackdrop />
                  <div className="relative z-10 h-28 w-56 overflow-hidden rounded-lg border border-border shadow-sm">
                    {/* Light base layer */}
                    <div className="flex h-full w-full flex-col justify-between bg-card p-3 text-center text-foreground">
                      <span className="text-[10px] font-medium">
                        Clean theme preview
                      </span>
                      <span className="mx-auto h-2.5 w-8 rounded-sm bg-primary" />
                      <span className="block h-12 w-full rounded border border-border bg-muted/60" />
                    </div>

                    {/* Inverted dark overlay clipped by splitPercent */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-foreground p-3 text-center text-background"
                      style={{
                        clipPath: `inset(0 0 0 ${splitPercent}%)`,
                      }}
                    >
                      <span className="text-[10px] font-medium">
                        Clean theme preview
                      </span>
                      <span className="mx-auto h-2.5 w-8 rounded-sm bg-background" />
                      <span className="block h-12 w-full rounded border border-background/20 bg-background/15" />
                    </div>

                    {/* Split handle line */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 w-px bg-border"
                      style={{ left: `${splitPercent}%` }}
                    >
                      <span className="absolute left-1/2 top-1/2 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm">
                        <SlidersHorizontal
                          className="h-2.5 w-2.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </div>

                  {/* Interactive split preset pills */}
                  <div className="relative z-10 flex items-center gap-1.5 rounded-full border border-border bg-card/95 px-2 py-1 shadow-sm">
                    {[
                      { label: "Light", value: 85 },
                      { label: "Split", value: 50 },
                      { label: "Dark", value: 15 },
                    ].map((preset) => {
                      const active = Math.abs(splitPercent - preset.value) < 15;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => handleSplitUpdate(preset.value)}
                          className={cn(
                            "rounded-full px-2.5 py-0.5 font-mono text-[10px] transition-colors",
                            FOCUS_RING,
                            active
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    Dark mode rendering
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Auto-detect and capture dark UI themes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default CaptureFeaturesBento;
