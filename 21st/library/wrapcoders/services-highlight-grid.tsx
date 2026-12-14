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
 * Geometric SVG mark variant rendered at the top of each service card.
 */
export type ServiceMarkVariant =
  | "diagonal-squares"
  | "stepped-blocks"
  | "opposed-triangles"
  | "starburst"
  | "cross-grid"
  | "eight-spoke";

/**
 * Service item rendered inside the ServicesHighlightGrid.
 */
export interface ServiceHighlightItem {
  /** Unique identifier for the service item. */
  id: string;
  /** Short card heading displayed above the description. */
  title: string;
  /** Concise single-line or two-line summary of the service. */
  description: string;
  /** Action label rendered at the bottom of the card. */
  actionLabel?: string;
  /** Geometric mark variant rendered in the top-left corner. */
  mark: ServiceMarkVariant;
}

/**
 * Props for the ServicesHighlightGrid component.
 */
export interface ServicesHighlightGridProps {
  /** Mono eyebrow label rendered in the left header column. */
  eyebrow?: string;
  /** Leading plain text segment of the two-line display heading. */
  headingPrefix?: string;
  /** Accent-colored segment of the display heading. */
  headingAccent?: string;
  /** Trailing plain text segment of the display heading. */
  headingSuffix?: string;
  /** Six service definitions rendered in the 3x2 grid. */
  services?: ServiceHighlightItem[];
  /** Identifier of the initially active highlighted card. */
  defaultActiveId?: string;
  /** Controlled active card identifier. */
  activeId?: string;
  /** Callback invoked when a card is selected. */
  onSelectService?: (service: ServiceHighlightItem) => void;
  /** Callback invoked when the card action button is clicked. */
  onLearnMore?: (service: ServiceHighlightItem) => void;
  /** Additional Tailwind classes applied to the outer section. */
  className?: string;
}

const DEFAULT_SERVICES: ServiceHighlightItem[] = [
  {
    id: "it-products",
    title: "Core IT products",
    description: "Systems built for daily operations",
    actionLabel: "Learn more",
    mark: "diagonal-squares",
  },
  {
    id: "software-platforms",
    title: "Software platforms",
    description: "Reliable architecture for team scale",
    actionLabel: "Learn more",
    mark: "stepped-blocks",
  },
  {
    id: "mobile-applications",
    title: "Mobile applications",
    description: "Native tools for iOS and Android",
    actionLabel: "Learn more",
    mark: "opposed-triangles",
  },
  {
    id: "dedicated-specialists",
    title: "Dedicated specialists",
    description: "Senior engineers embedded in your squad",
    actionLabel: "Learn more",
    mark: "starburst",
  },
  {
    id: "remote-team",
    title: "Remote team",
    description: "Structured delivery across time zones",
    actionLabel: "Learn more",
    mark: "cross-grid",
  },
  {
    id: "web-solutions",
    title: "Web solutions",
    description: "Fast interfaces built with clean markup",
    actionLabel: "Learn more",
    mark: "eight-spoke",
  },
];

function ServiceGeometricMark({
  variant,
  className,
}: {
  variant: ServiceMarkVariant;
  className?: string;
}) {
  switch (variant) {
    case "diagonal-squares":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={cn("h-6 w-6", className)}
        >
          <rect x="3" y="15" width="6" height="6" />
          <rect x="9" y="9" width="6" height="6" />
          <rect x="15" y="3" width="6" height="6" />
        </svg>
      );
    case "stepped-blocks":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={cn("h-6 w-6", className)}
        >
          <rect x="3" y="11" width="9" height="9" />
          <rect x="12" y="4" width="8" height="7" />
        </svg>
      );
    case "opposed-triangles":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={cn("h-6 w-6", className)}
        >
          <polygon points="10,4 20,4 15,12" />
          <polygon points="9,12 14,20 4,20" />
        </svg>
      );
    case "starburst":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={cn("h-6 w-6", className)}
        >
          <polygon points="12,2 14.3,5.1 17.9,3.9 17.6,7.6 21.3,8.9 19,12 21.3,15.1 17.6,16.4 17.9,20.1 14.3,18.9 12,22 9.7,18.9 6.1,20.1 6.4,16.4 2.7,15.1 5,12 2.7,8.9 6.4,7.6 6.1,3.9 9.7,5.1" />
        </svg>
      );
    case "cross-grid":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={cn("h-6 w-6", className)}
        >
          <rect x="10" y="3" width="4" height="5" />
          <rect x="10" y="16" width="4" height="5" />
          <rect x="3" y="5" width="4" height="4" />
          <rect x="17" y="5" width="4" height="4" />
          <rect x="7" y="9" width="4" height="6" />
          <rect x="13" y="9" width="4" height="6" />
          <rect x="3" y="15" width="4" height="4" />
          <rect x="17" y="15" width="4" height="4" />
        </svg>
      );
    case "eight-spoke":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={cn("h-6 w-6", className)}
        >
          <rect x="10.25" y="2" width="3.5" height="20" rx="0.75" />
          <rect x="2" y="10.25" width="20" height="3.5" rx="0.75" />
          <rect
            x="10.25"
            y="2"
            width="3.5"
            height="20"
            rx="0.75"
            transform="rotate(45 12 12)"
          />
          <rect
            x="10.25"
            y="2"
            width="3.5"
            height="20"
            rx="0.75"
            transform="rotate(-45 12 12)"
          />
        </svg>
      );
  }
}

/**
 * Six-card services grid with an asymmetric header and interactive active-card highlighting.
 */
export function ServicesHighlightGrid({
  eyebrow = "// Services",
  headingPrefix = "We build reliable",
  headingAccent = "software systems",
  headingSuffix = "for growing teams",
  services = DEFAULT_SERVICES,
  defaultActiveId = "it-products",
  activeId: controlledActiveId,
  onSelectService,
  onLearnMore,
  className,
}: ServicesHighlightGridProps) {
  const [internalActiveId, setInternalActiveId] = React.useState<string>(() => {
    const exists = services.some((item) => item.id === defaultActiveId);
    return exists ? defaultActiveId : services[0]?.id ?? "";
  });

  React.useEffect(() => {
    if (controlledActiveId !== undefined) return;
    if (services.some((item) => item.id === defaultActiveId)) {
      setInternalActiveId(defaultActiveId);
    }
  }, [controlledActiveId, defaultActiveId, services]);

  const activeId = controlledActiveId ?? internalActiveId;

  const handleSelect = (item: ServiceHighlightItem) => {
    if (controlledActiveId === undefined) {
      setInternalActiveId(item.id);
    }
    onSelectService?.(item);
  };

  const handleLearnMore = (item: ServiceHighlightItem) => {
    handleSelect(item);
    onLearnMore?.(item);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="services-highlight-heading"
        className={cn(
          "w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20",
          className
        )}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10 items-start">
          <div className="lg:col-span-3 pt-1">
            <span className="font-mono text-xs text-muted-foreground tracking-tight">
              {eyebrow}
            </span>
          </div>

          <div className="lg:col-span-9">
            <h2
              id="services-highlight-heading"
              className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground leading-[1.15] max-w-2xl"
            >
              {headingPrefix}{" "}
              <span className="text-primary">{headingAccent}</span>{" "}
              {headingSuffix}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((item) => {
            const isActive = item.id === activeId;
            return (
              <motion.article
                key={item.id}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.18 }}
                className={cn(
                  "group relative rounded-xl border p-7 flex flex-col justify-between min-h-[216px] transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-card text-card-foreground border-border hover:border-foreground/25"
                )}
              >
                <div className="flex items-start justify-between">
                  <ServiceGeometricMark
                    variant={item.mark}
                    className={cn(
                      "transition-colors",
                      isActive ? "text-primary-foreground" : "text-primary"
                    )}
                  />
                </div>

                <div className="mt-10 flex flex-col items-start">
                  <h3 className="text-base font-semibold tracking-tight">
                    <button
                      type="button"
                      onClick={() => handleSelect(item)}
                      aria-pressed={isActive}
                      className={cn(
                        "text-left rounded-sm after:absolute after:inset-0 after:rounded-xl",
                        FOCUS_RING,
                        isActive
                          ? "text-primary-foreground"
                          : "text-card-foreground"
                      )}
                    >
                      {item.title}
                    </button>
                  </h3>

                  <p
                    className={cn(
                      "mt-1.5 text-sm leading-relaxed",
                      isActive
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground"
                    )}
                  >
                    {item.description}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleLearnMore(item)}
                    className={cn(
                      "relative z-10 mt-4 inline-flex items-center gap-1.5 text-xs font-medium rounded-sm transition-colors",
                      FOCUS_RING,
                      isActive
                        ? "text-primary-foreground hover:text-primary-foreground/85"
                        : "text-primary hover:text-primary/80"
                    )}
                  >
                    <span>{item.actionLabel ?? "Learn more"}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>
    </MotionConfig>
  );
}

export default ServicesHighlightGrid;
