"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

/**
 * Combines conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Line-art SVG icon variant rendered in the top-right of each feature card.
 */
export type PlatformFeatureIconVariant =
  | "diamond"
  | "fence"
  | "banknote"
  | "propensity";

/**
 * Feature card item rendered in the PlatformOffsetBento grid.
 */
export interface PlatformFeatureItem {
  /** Unique identifier for the feature card. */
  id: string;
  /** Short feature heading rendered in the top-left of the card. */
  title: string;
  /** Concise two-to-three line summary rendered at the bottom of the card. */
  description: string;
  /** Line-art icon variant rendered in the top-right of the card. */
  icon: PlatformFeatureIconVariant;
}

/**
 * Props for the PlatformOffsetBento component.
 */
export interface PlatformOffsetBentoProps {
  /** Open section heading rendered in the top-left grid cell. */
  title?: string;
  /** Supporting summary rendered below the open heading. */
  description?: string;
  /** Four feature cards filling cells 2 through 5. */
  features?: PlatformFeatureItem[];
  /** Label rendered on the bottom-right primary CTA tile. */
  ctaLabel?: string;
  /** Optional identifier of a highlighted feature card. */
  activeFeatureId?: string;
  /** Callback invoked when a feature card is clicked. */
  onSelectFeature?: (feature: PlatformFeatureItem) => void;
  /** Callback invoked when the primary CTA tile is clicked. */
  onViewPricing?: () => void;
  /** Additional Tailwind classes applied to the outer section. */
  className?: string;
}

const DEFAULT_FEATURES: PlatformFeatureItem[] = [
  {
    id: "exclusive",
    title: "Exclusive",
    description: "200 exclusive prospects pushed to your platform monthly.",
    icon: "diamond",
  },
  {
    id: "local-radius",
    title: "In your backyard",
    description:
      "Radius-based leads within 50 miles, prioritizing contacts nearest your office.",
    icon: "fence",
  },
  {
    id: "high-net-worth",
    title: "High net worth",
    description: "Verified households with average investable assets of $1.5M.",
    icon: "banknote",
  },
  {
    id: "high-propensity",
    title: "High propensity",
    description:
      "Event signals, historical records, and live behavioral data surface ready buyers.",
    icon: "propensity",
  },
];

function PlatformLineArtIcon({
  variant,
  className,
}: {
  variant: PlatformFeatureIconVariant;
  className?: string;
}) {
  switch (variant) {
    case "diamond":
      return (
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className={cn("h-9 w-9 shrink-0", className)}
        >
          <path
            d="M8.5 11.5h15l4 5.5L16 30 4.5 17l4-5.5Z"
            className="stroke-foreground"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 17h23M12 11.5l4 18.5 4-18.5M12 11.5L16 17l4-5.5"
            className="stroke-foreground"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M28.5 5.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2ZM31.5 12.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5.5-1.2Z"
            className="fill-primary"
          />
        </svg>
      );
    case "fence":
      return (
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className={cn("h-9 w-9 shrink-0", className)}
        >
          <path
            d="M7.5 12l2-3 2 3v16h-4V12ZM16 12l2-3 2 3v16h-4V12ZM24.5 12l2-3 2 3v16h-4V12Z"
            className="stroke-foreground"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M5.5 17h25M5.5 23h25"
            className="stroke-primary"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "banknote":
      return (
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className={cn("h-9 w-9 shrink-0", className)}
        >
          <path
            d="M7.5 12.5l18-4.2 1.1 4.2"
            className="stroke-foreground"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="5.5"
            y="12.5"
            width="25"
            height="15"
            rx="2.5"
            className="stroke-foreground"
            strokeWidth="1.6"
          />
          <rect
            x="8.5"
            y="15.5"
            width="19"
            height="9"
            rx="1"
            className="stroke-foreground/60"
            strokeWidth="1.2"
          />
          <circle cx="18" cy="20" r="3" className="fill-primary" />
        </svg>
      );
    case "propensity":
      return (
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className={cn("h-9 w-9 shrink-0", className)}
        >
          <circle
            cx="18"
            cy="18"
            r="12"
            className="stroke-foreground"
            strokeWidth="1.6"
          />
          <path
            d="M14 22l8-8"
            className="stroke-primary"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="14" cy="14" r="1.75" className="fill-primary" />
          <circle cx="22" cy="22" r="1.75" className="fill-primary" />
        </svg>
      );
  }
}

function CtaTilePattern() {
  const patternId = React.useId();

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full text-primary-foreground opacity-15"
    >
      <defs>
        <pattern
          id={patternId}
          width="88"
          height="88"
          patternUnits="userSpaceOnUse"
        >
          <g
            transform="translate(22 22) rotate(-22)"
            stroke="currentColor"
            strokeWidth="1.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M0 -10v20M4.5 -6.5c0-2-2-3.5-4.5-3.5s-4.5 1.4-4.5 3.4c0 2.1 2.1 2.9 4.5 3.5s4.5 1.4 4.5 3.6c0 2-2 3.5-4.5 3.5s-4.5-1.5-4.5-3.5" />
          </g>
          <g
            transform="translate(66 26) rotate(24)"
            stroke="currentColor"
            strokeWidth="1.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M0 -10v20M4.5 -6.5c0-2-2-3.5-4.5-3.5s-4.5 1.4-4.5 3.4c0 2.1 2.1 2.9 4.5 3.5s4.5 1.4 4.5 3.6c0 2-2 3.5-4.5 3.5s-4.5-1.5-4.5-3.5" />
          </g>
          <g
            transform="translate(46 66) rotate(12)"
            stroke="currentColor"
            strokeWidth="1.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M0 -10v20M4.5 -6.5c0-2-2-3.5-4.5-3.5s-4.5 1.4-4.5 3.4c0 2.1 2.1 2.9 4.5 3.5s4.5 1.4 4.5 3.6c0 2-2 3.5-4.5 3.5s-4.5-1.5-4.5-3.5" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

/**
 * Offset three-column platform bento grid with an open heading cell, four feature cards, and a patterned CTA tile.
 */
export function PlatformOffsetBento({
  title = "Our platform",
  description = "Qualified local prospects, asset filters, and live intent signals in one place.",
  features = DEFAULT_FEATURES,
  ctaLabel = "View pricing",
  activeFeatureId: controlledActiveId,
  onSelectFeature,
  onViewPricing,
  className,
}: PlatformOffsetBentoProps) {
  const [internalActiveId, setInternalActiveId] = React.useState<string | null>(
    null
  );
  const activeId =
    controlledActiveId !== undefined ? controlledActiveId : internalActiveId;

  const handleFeatureSelect = (feature: PlatformFeatureItem) => {
    if (controlledActiveId === undefined) {
      setInternalActiveId((prev) => (prev === feature.id ? null : feature.id));
    }
    onSelectFeature?.(feature);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="platform-offset-heading"
        className={cn(
          "w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20",
          className
        )}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Cell 1: Open heading block without card container */}
          <div className="flex flex-col justify-start pt-2 pb-4 lg:pr-6">
            <h2
              id="platform-offset-heading"
              className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground leading-[1.12]"
            >
              {title}
            </h2>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-[260px]">
              {description}
            </p>
          </div>

          {/* Cells 2-5: Four uniform feature cards */}
          {features.slice(0, 4).map((feature) => {
            const isSelected = activeId === feature.id;
            return (
              <motion.article
                key={feature.id}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.18 }}
                className={cn(
                  "rounded-2xl border bg-card text-card-foreground p-7 flex flex-col justify-between min-h-[236px] transition-colors",
                  isSelected
                    ? "border-primary ring-1 ring-primary/25"
                    : "border-border hover:border-foreground/25"
                )}
              >
                <button
                  type="button"
                  onClick={() => handleFeatureSelect(feature)}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex h-full w-full flex-col justify-between text-left rounded-xl",
                    FOCUS_RING
                  )}
                >
                  <div className="flex w-full items-start justify-between gap-4">
                    <h3 className="text-lg font-semibold tracking-tight text-card-foreground max-w-[160px] leading-snug">
                      {feature.title}
                    </h3>
                    <PlatformLineArtIcon variant={feature.icon} />
                  </div>

                  <p className="mt-10 text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </button>
              </motion.article>
            );
          })}

          {/* Cell 6: High-contrast primary CTA tile with repeating geometric SVG pattern */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.18 }}
            className="rounded-2xl bg-primary text-primary-foreground p-7 flex flex-col justify-end min-h-[236px] relative overflow-hidden group"
          >
            <CtaTilePattern />
            <button
              type="button"
              onClick={onViewPricing}
              className={cn(
                "relative z-10 flex w-full items-center justify-between gap-4 text-left rounded-lg py-1",
                FOCUS_RING
              )}
            >
              <span className="text-base font-medium tracking-tight">
                {ctaLabel}
              </span>
              <ArrowRight
                aria-hidden="true"
                className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1"
              />
            </button>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default PlatformOffsetBento;
