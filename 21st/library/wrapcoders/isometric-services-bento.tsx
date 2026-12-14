"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";

/**
 * Combines conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported isometric illustration variants for each service card.
 */
export type IsometricIllustrationKind =
  | "ai-systems"
  | "frontend-interfaces"
  | "backend-services"
  | "mobile-applications"
  | "technical-advisory";

/**
 * Service item definition rendered inside the IsometricServicesBento grid.
 */
export interface IsometricServiceItem {
  /** Unique identifier for the service card. */
  id: string;
  /** Left-aligned sentence-case heading. */
  title: string;
  /** Concise technical summary displayed under the heading. */
  description: string;
  /** Custom isometric SVG illustration rendered in the upper stage. */
  illustration: IsometricIllustrationKind;
  /** Optional chip label shown inside the technical advisory stage. */
  chipLabel?: string;
}

/**
 * Props for the IsometricServicesBento component.
 */
export interface IsometricServicesBentoProps {
  /** Five service cards rendered in the 2 + 3 asymmetric bento layout. */
  items?: IsometricServiceItem[];
  /** Identifier of the card emphasized on initial render. */
  defaultActiveId?: string;
  /** Additional class names applied to the outer section element. */
  className?: string;
  /** Callback invoked when a service card is clicked. */
  onSelectService?: (item: IsometricServiceItem) => void;
}

const DEFAULT_ITEMS: IsometricServiceItem[] = [
  {
    id: "ai-systems",
    title: "AI systems",
    description:
      "Custom models and retrieval pipelines built to fit existing workflows and production data.",
    illustration: "ai-systems",
  },
  {
    id: "frontend-interfaces",
    title: "Front-end interfaces",
    description:
      "Accessible, responsive web interfaces engineered for fast interaction across desktop and mobile.",
    illustration: "frontend-interfaces",
  },
  {
    id: "backend-services",
    title: "Back-end services",
    description:
      "Fault-tolerant APIs, job queues, and data stores structured for predictable throughput.",
    illustration: "backend-services",
  },
  {
    id: "mobile-applications",
    title: "Mobile applications",
    description:
      "Native and cross-platform mobile apps built with offline sync and shared design tokens.",
    illustration: "mobile-applications",
  },
  {
    id: "technical-advisory",
    title: "Technical advisory",
    description:
      "Architecture reviews, system audits, and engineering guidance for growing product teams.",
    illustration: "technical-advisory",
    chipLabel: "Architecture review",
  },
];

function AiSystemsIllustration({ lifted }: { lifted: boolean }) {
  return (
    <svg
      viewBox="0 0 280 176"
      fill="none"
      aria-hidden="true"
      className="h-full w-full max-w-[260px]"
    >
      {/* Lower stacked isometric plane */}
      <motion.g
        animate={{ y: lifted ? 3 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="140,48 214,92 140,136 66,92"
          className="fill-muted stroke-border"
          strokeWidth="1.25"
        />
      </motion.g>

      {/* Primary circuit plane with corner brackets */}
      <motion.g
        animate={{ y: lifted ? -2 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="140,34 214,78 140,122 66,78"
          className="fill-card stroke-border"
          strokeWidth="1.25"
        />
        <polyline
          points="126,42 140,34 154,42"
          className="stroke-primary"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="200,70 214,78 200,86"
          className="stroke-primary"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="154,114 140,122 126,114"
          className="stroke-primary"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="80,86 66,78 80,70"
          className="stroke-primary"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.g>

      {/* Satellite micro-nodes */}
      <g className="stroke-border fill-card" strokeWidth="1.1">
        <polygon points="62,42 70,47 62,52 54,47" />
        <polygon points="218,42 226,47 218,52 210,47" />
      </g>

      {/* Floating processor cube */}
      <motion.g
        animate={{ y: lifted ? -7 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="140,54 176,75 140,96 104,75"
          className="fill-muted stroke-border"
          strokeWidth="1.25"
        />
        <path
          d="M140 48 L174 68 C178 70 178 76 174 78 L140 98 C136 100 132 100 128 98 L104 84 C100 82 100 76 104 74 L128 60"
          className="fill-card stroke-primary"
          strokeWidth="2.25"
          strokeLinejoin="round"
        />
        <polygon
          points="140,51 171,69 140,87 109,69"
          className="fill-card stroke-primary"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Core antenna pin */}
        <line
          x1="126"
          y1="56"
          x2="118"
          y2="47"
          className="stroke-primary"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Processor core slits */}
        <line
          x1="133"
          y1="66"
          x2="133"
          y2="72"
          className="stroke-foreground"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <line
          x1="147"
          y1="66"
          x2="147"
          y2="72"
          className="stroke-foreground"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </motion.g>
    </svg>
  );
}

function FrontendInterfacesIllustration({ lifted }: { lifted: boolean }) {
  return (
    <svg
      viewBox="0 0 320 176"
      fill="none"
      aria-hidden="true"
      className="h-full w-full max-w-[300px]"
    >
      {/* Background tab silhouette */}
      <motion.g
        animate={{ y: lifted ? 3 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <path
          d="M74 90 L132 56 L190 90 L132 124 Z"
          className="fill-card stroke-border"
          strokeWidth="1.2"
        />
      </motion.g>

      {/* Bottom layered browser sheet */}
      <motion.g
        animate={{ y: lifted ? 4 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="196,46 278,94 188,146 106,98"
          className="fill-muted stroke-border"
          strokeWidth="1.25"
        />
      </motion.g>

      {/* Middle layered browser sheet */}
      <motion.g
        animate={{ y: lifted ? 0 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="196,36 278,84 188,136 106,88"
          className="fill-muted stroke-border"
          strokeWidth="1.25"
        />
      </motion.g>

      {/* Top interactive browser sheet */}
      <motion.g
        animate={{ y: lifted ? -6 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="196,24 278,72 188,124 106,76"
          className="fill-card stroke-foreground"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        {/* Browser window header divider */}
        <line
          x1="122"
          y1="85"
          x2="210"
          y2="34"
          className="stroke-border"
          strokeWidth="1.1"
        />
        {/* Window controls */}
        <circle cx="120" cy="76" r="1.8" className="fill-foreground" />
        <circle cx="127" cy="72" r="1.8" className="fill-muted-foreground" />
        <circle cx="134" cy="68" r="1.8" className="fill-border" />
        {/* Wireframe content blocks */}
        <polygon
          points="158,72 198,49 216,59 176,82"
          className="fill-muted stroke-border"
          strokeWidth="1"
        />
        <line
          x1="168"
          y1="94"
          x2="232"
          y2="57"
          className="stroke-border"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line
          x1="180"
          y1="101"
          x2="244"
          y2="64"
          className="stroke-border"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line
          x1="192"
          y1="108"
          x2="236"
          y2="82"
          className="stroke-border"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </motion.g>

      {/* Floating code badge */}
      <motion.g
        animate={{ y: lifted ? -9 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="154,28 174,40 154,52 134,40"
          className="fill-card stroke-primary"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <polyline
          points="149,38 145,40 149,42"
          className="stroke-foreground"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="159,38 163,40 159,42"
          className="stroke-foreground"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.g>
    </svg>
  );
}

function BackendServicesIllustration({ lifted }: { lifted: boolean }) {
  return (
    <svg
      viewBox="0 0 240 176"
      fill="none"
      aria-hidden="true"
      className="h-full w-full max-w-[220px]"
    >
      {/* Vertical alignment guide lines */}
      <g
        className="stroke-border"
        strokeWidth="1"
        strokeDasharray="3 3"
      >
        <line x1="60" y1="74" x2="60" y2="122" />
        <line x1="118" y1="108" x2="118" y2="154" />
        <line x1="176" y1="74" x2="176" y2="122" />
      </g>

      {/* Base translucent slab */}
      <motion.g
        animate={{ y: lifted ? 3 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="118,88 176,122 118,156 60,122"
          className="fill-muted stroke-border"
          strokeWidth="1.2"
        />
      </motion.g>

      {/* Middle large compute slab */}
      <motion.g
        animate={{ y: lifted ? -2 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="60,64 118,98 118,108 60,74"
          className="fill-muted stroke-border"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <polygon
          points="176,64 118,98 118,108 176,74"
          className="fill-muted stroke-border"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <polygon
          points="118,30 176,64 118,98 60,64"
          className="fill-card stroke-foreground"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </motion.g>

      {/* Upper offset slab */}
      <motion.g
        animate={{ y: lifted ? -6 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="94,46 136,70 136,78 94,54"
          className="fill-muted stroke-border"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <polygon
          points="178,46 136,70 136,78 178,54"
          className="fill-muted stroke-border"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <polygon
          points="136,22 178,46 136,70 94,46"
          className="fill-card stroke-foreground"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </motion.g>

      {/* Top primary node slab */}
      <motion.g
        animate={{ y: lifted ? -10 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="84,32 114,50 114,57 84,39"
          className="fill-muted stroke-primary"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <polygon
          points="144,32 114,50 114,57 144,39"
          className="fill-muted stroke-primary"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <polygon
          points="114,14 144,32 114,50 84,32"
          className="fill-card stroke-primary"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </motion.g>
    </svg>
  );
}

function MobileApplicationsIllustration({ lifted }: { lifted: boolean }) {
  return (
    <svg
      viewBox="0 0 240 176"
      fill="none"
      aria-hidden="true"
      className="h-full w-full max-w-[220px]"
    >
      {/* Lower phone shadow plane */}
      <motion.g
        animate={{ y: lifted ? 3 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="94,44 176,92 128,120 46,72"
          className="fill-muted stroke-border"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </motion.g>

      {/* Primary isometric phone frame */}
      <motion.g
        animate={{ y: lifted ? -6 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <path
          d="M88 32 Q94 28 102 32 L172 73 Q178 77 172 82 L134 104 Q126 108 120 104 L50 63 Q44 59 50 54 Z"
          className="fill-card stroke-foreground"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        {/* Status notch */}
        <line
          x1="76"
          y1="52"
          x2="92"
          y2="43"
          className="stroke-muted-foreground"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Wireframe blocks inside screen */}
        <polygon
          points="84,64 114,47 136,60 106,77"
          className="fill-muted stroke-border"
          strokeWidth="1"
        />
        <line
          x1="108"
          y1="82"
          x2="146"
          y2="60"
          className="stroke-border"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <line
          x1="120"
          y1="89"
          x2="156"
          y2="68"
          className="stroke-border"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </motion.g>

      {/* Component orbital badge */}
      <motion.g
        animate={{ y: lifted ? -9 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <ellipse
          cx="126"
          cy="34"
          rx="14"
          ry="9"
          className="fill-card stroke-primary"
          strokeWidth="1.3"
        />
        <circle cx="126" cy="34" r="2.2" className="fill-primary" />
        <ellipse
          cx="126"
          cy="34"
          rx="9"
          ry="4"
          transform="rotate(-24 126 34)"
          className="stroke-foreground"
          strokeWidth="0.9"
        />
        <ellipse
          cx="126"
          cy="34"
          rx="9"
          ry="4"
          transform="rotate(24 126 34)"
          className="stroke-foreground"
          strokeWidth="0.9"
        />
      </motion.g>

      {/* Isometric UI chip label */}
      <motion.g
        animate={{ y: lifted ? -4 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="156,64 190,44 202,51 168,71"
          className="fill-card stroke-border"
          strokeWidth="1.1"
        />
        <text
          x="170"
          y="63"
          transform="rotate(-30 170 63)"
          className="fill-foreground font-mono text-[8px] font-semibold tracking-wider"
        >
          SDK
        </text>
      </motion.g>
    </svg>
  );
}

function TechnicalAdvisoryIllustration({
  lifted,
  chipLabel,
}: {
  lifted: boolean;
  chipLabel: string;
}) {
  return (
    <svg
      viewBox="0 0 240 176"
      fill="none"
      aria-hidden="true"
      className="h-full w-full max-w-[220px]"
    >
      {/* Outer isometric target ring */}
      <ellipse
        cx="120"
        cy="82"
        rx="82"
        ry="48"
        className="fill-muted stroke-border"
        strokeWidth="1.15"
      />
      {/* Middle isometric target ring */}
      <ellipse
        cx="120"
        cy="82"
        rx="54"
        ry="31"
        className="fill-card stroke-border"
        strokeWidth="1.2"
      />

      {/* Inner core hub */}
      <motion.g
        animate={{ y: lifted ? -4 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <ellipse
          cx="120"
          cy="82"
          rx="26"
          ry="15"
          className="fill-muted stroke-primary"
          strokeWidth="1.5"
        />
        {/* Team glyph dots */}
        <circle cx="114" cy="81" r="2" className="fill-foreground" />
        <circle cx="120" cy="79" r="2.4" className="fill-primary" />
        <circle cx="126" cy="81" r="2" className="fill-foreground" />
        <path
          d="M111 86 C113 83 117 83 118 86 M117 86 C119 82 121 82 123 86 M122 86 C123 83 127 83 129 86"
          className="stroke-foreground"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </motion.g>

      {/* Orbit satellite nodes */}
      <g>
        <ellipse
          cx="52"
          cy="76"
          rx="11"
          ry="7"
          className="fill-card stroke-foreground"
          strokeWidth="1.1"
        />
        <circle cx="52" cy="76" r="2" className="fill-primary" />
        <ellipse
          cx="166"
          cy="44"
          rx="11"
          ry="7"
          className="fill-card stroke-foreground"
          strokeWidth="1.1"
        />
        <circle cx="166" cy="44" r="2" className="fill-primary" />
      </g>

      {/* Tilted Architecture review chip */}
      <motion.g
        animate={{ y: lifted ? -5 : 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <polygon
          points="120,122 206,72 220,82 134,132"
          className="fill-card stroke-border"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <text
          x="133"
          y="122"
          transform="rotate(-30 133 122)"
          className="fill-foreground font-sans text-[8px] font-medium"
        >
          {chipLabel}
        </text>
      </motion.g>
    </svg>
  );
}

/**
 * Five-card asymmetric 2 + 3 architectural bento with custom semantic-token isometric SVG illustrations.
 */
export function IsometricServicesBento({
  items = DEFAULT_ITEMS,
  defaultActiveId = "ai-systems",
  className,
  onSelectService,
}: IsometricServicesBentoProps) {
  const safeItems = items.length > 0 ? items : DEFAULT_ITEMS;
  const [activeId, setActiveId] = React.useState<string>(defaultActiveId);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setActiveId(defaultActiveId);
  }, [defaultActiveId]);

  const handleSelect = (item: IsometricServiceItem) => {
    setActiveId(item.id);
    onSelectService?.(item);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        className={cn(
          "w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16",
          className
        )}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
          {safeItems.map((item, index) => {
            const isTopRow = index < 2;
            const isLifted = hoveredId === item.id || activeId === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={activeId === item.id}
                onClick={() => handleSelect(item)}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={cn(
                  "text-left rounded-xl border bg-card text-card-foreground p-7 flex flex-col justify-between gap-6 min-h-[300px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  isTopRow
                    ? "md:col-span-1 lg:col-span-3"
                    : "md:col-span-1 lg:col-span-2",
                  isLifted
                    ? "border-foreground/25"
                    : "border-border hover:border-foreground/20"
                )}
              >
                <div className="flex h-44 w-full items-center justify-center overflow-hidden">
                  {item.illustration === "ai-systems" && (
                    <AiSystemsIllustration lifted={isLifted} />
                  )}
                  {item.illustration === "frontend-interfaces" && (
                    <FrontendInterfacesIllustration lifted={isLifted} />
                  )}
                  {item.illustration === "backend-services" && (
                    <BackendServicesIllustration lifted={isLifted} />
                  )}
                  {item.illustration === "mobile-applications" && (
                    <MobileApplicationsIllustration lifted={isLifted} />
                  )}
                  {item.illustration === "technical-advisory" && (
                    <TechnicalAdvisoryIllustration
                      lifted={isLifted}
                      chipLabel={item.chipLabel ?? "Architecture review"}
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </MotionConfig>
  );
}
