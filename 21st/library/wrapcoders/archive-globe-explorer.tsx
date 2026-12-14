"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { RotateCcw, Search, X } from "lucide-react";

/**
 * Merges conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Supported media format tabs in the floating globe dock.
 */
export type ArchiveMediaTab = "read" | "watch" | "listen" | "play";

/**
 * Topic pill positioned around the archive globe.
 */
export interface ArchiveTopicItem {
  /** Unique identifier for the topic pill. */
  id: string;
  /** Short lowercase display label. */
  label: string;
  /** Media tabs associated with this topic. */
  mediaTabs: ArchiveMediaTab[];
  /** Route identifier activated when the topic is selected. */
  routeId: string;
  /** Responsive positioning classes for desktop placement around the globe. */
  positionClass: string;
}

/**
 * Geographic story route rendered as a curved arc across the globe.
 */
export interface ArchiveRouteItem {
  /** Unique identifier for the route. */
  id: string;
  /** Origin city or region label. */
  fromLabel: string;
  /** Destination city or region label. */
  toLabel: string;
  /** Origin coordinates in the 600x600 SVG viewBox. */
  fromCoords: [number, number];
  /** Destination coordinates in the 600x600 SVG viewBox. */
  toCoords: [number, number];
  /** Number of archived records along this connection. */
  recordCount: number;
  /** Concise single-line editorial summary. */
  summary: string;
}

/**
 * Props for the ArchiveGlobeExplorer component.
 */
export interface ArchiveGlobeExplorerProps {
  /** Topic pills displayed around the sphere. */
  topics?: ArchiveTopicItem[];
  /** Geographic route arcs rendered across the globe surface. */
  routes?: ArchiveRouteItem[];
  /** Initially selected topic identifier. */
  defaultTopicId?: string;
  /** Initially active media filter tab. */
  defaultTab?: ArchiveMediaTab | "all";
  /** Optional class name applied to the outer section. */
  className?: string;
  /** Callback fired when a topic pill is clicked. */
  onSelectTopic?: (topic: ArchiveTopicItem) => void;
  /** Callback fired when a media tab is toggled. */
  onSelectTab?: (tab: ArchiveMediaTab | "all") => void;
  /** Callback fired when the inline search query changes. */
  onSearchChange?: (query: string) => void;
}

const MEDIA_TABS: ArchiveMediaTab[] = ["read", "watch", "listen", "play"];

const DEFAULT_ROUTES: ArchiveRouteItem[] = [
  {
    id: "maghreb-kyiv",
    fromLabel: "Casablanca",
    toLabel: "Kyiv",
    fromCoords: [112, 214],
    toCoords: [282, 146],
    recordCount: 42,
    summary: "Oral histories and cross-border resistance correspondence.",
  },
  {
    id: "dakar-paris",
    fromLabel: "Dakar",
    toLabel: "Paris",
    fromCoords: [84, 294],
    toCoords: [176, 132],
    recordCount: 31,
    summary: "Post-independence literary journals and broadcast transcripts.",
  },
  {
    id: "beirut-almaty",
    fromLabel: "Beirut",
    toLabel: "Almaty",
    fromCoords: [272, 212],
    toCoords: [404, 166],
    recordCount: 27,
    summary: "Field recordings, community radio tapes, and interview reels.",
  },
  {
    id: "nairobi-mumbai",
    fromLabel: "Nairobi",
    toLabel: "Mumbai",
    fromCoords: [288, 358],
    toCoords: [398, 286],
    recordCount: 19,
    summary: "Indian Ocean civic documentation and archival photography.",
  },
  {
    id: "johannesburg-tokyo",
    fromLabel: "Johannesburg",
    toLabel: "Tokyo",
    fromCoords: [248, 434],
    toCoords: [506, 206],
    recordCount: 36,
    summary: "Solidarity film reels, visual essays, and print editions.",
  },
];

const DEFAULT_TOPICS: ArchiveTopicItem[] = [
  {
    id: "hope",
    label: "hope",
    mediaTabs: ["read", "watch"],
    routeId: "dakar-paris",
    positionClass: "sm:top-[4%] sm:left-[42%]",
  },
  {
    id: "resistance",
    label: "resistance",
    mediaTabs: ["read", "listen"],
    routeId: "maghreb-kyiv",
    positionClass: "sm:top-[16%] sm:left-[14%]",
  },
  {
    id: "audio",
    label: "audio",
    mediaTabs: ["listen", "play"],
    routeId: "beirut-almaty",
    positionClass: "sm:top-[16%] sm:right-[24%]",
  },
  {
    id: "culture",
    label: "culture",
    mediaTabs: ["read", "watch", "play"],
    routeId: "johannesburg-tokyo",
    positionClass: "sm:top-[13%] sm:right-[2%]",
  },
  {
    id: "interview",
    label: "interview",
    mediaTabs: ["listen", "read"],
    routeId: "beirut-almaty",
    positionClass: "sm:top-[23%] sm:right-[9%]",
  },
  {
    id: "text",
    label: "text",
    mediaTabs: ["read"],
    routeId: "dakar-paris",
    positionClass: "sm:top-[50%] sm:left-[0%]",
  },
  {
    id: "memory",
    label: "memory",
    mediaTabs: ["read", "listen"],
    routeId: "maghreb-kyiv",
    positionClass: "sm:top-[58%] sm:left-[5%]",
  },
  {
    id: "human-rights",
    label: "human rights",
    mediaTabs: ["read", "watch"],
    routeId: "nairobi-mumbai",
    positionClass: "sm:bottom-[27%] sm:right-[24%]",
  },
  {
    id: "video",
    label: "video",
    mediaTabs: ["watch", "play"],
    routeId: "johannesburg-tokyo",
    positionClass: "sm:bottom-[16%] sm:right-[12%]",
  },
  {
    id: "history",
    label: "history",
    mediaTabs: ["read", "watch"],
    routeId: "nairobi-mumbai",
    positionClass: "sm:bottom-[9%] sm:right-[24%]",
  },
];

interface MapNode {
  id: string;
  x: number;
  y: number;
}

const ARCHIVE_NODES: MapNode[] = [
  { id: "lisbon", x: 136, y: 176 },
  { id: "london", x: 158, y: 122 },
  { id: "stockholm", x: 238, y: 90 },
  { id: "berlin", x: 214, y: 134 },
  { id: "cairo", x: 256, y: 232 },
  { id: "dakar", x: 84, y: 294 },
  { id: "lagos", x: 176, y: 318 },
  { id: "tehran", x: 326, y: 206 },
  { id: "almaty", x: 404, y: 166 },
  { id: "mumbai", x: 398, y: 286 },
  { id: "bangkok", x: 454, y: 294 },
  { id: "beijing", x: 472, y: 184 },
];

function computeArcPath(
  from: [number, number],
  to: [number, number]
): string {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  const lift = Math.min(90, dist * 0.28);
  const cx = mx - (dy / dist) * lift * 0.45;
  const cy = my - Math.abs(dx / dist) * lift - 18;
  return `M ${x1} ${y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`;
}

/**
 * Editorial 3D-shaded SVG archive globe with floating topic pills,
 * media filter tabs, inline search, and interactive geographic route arcs.
 */
export function ArchiveGlobeExplorer({
  topics = DEFAULT_TOPICS,
  routes = DEFAULT_ROUTES,
  defaultTopicId = "resistance",
  defaultTab = "all",
  className,
  onSelectTopic,
  onSelectTab,
  onSearchChange,
}: ArchiveGlobeExplorerProps) {
  const sphereGradId = React.useId();
  const rimGradId = React.useId();
  const clipId = React.useId();

  const [activeTopicId, setActiveTopicId] = React.useState<string>(defaultTopicId);
  const [activeTab, setActiveTab] = React.useState<ArchiveMediaTab | "all">(
    defaultTab
  );
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setActiveTopicId(defaultTopicId);
  }, [defaultTopicId]);

  React.useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  React.useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const topicMatches = React.useCallback(
    (topic: ArchiveTopicItem) => {
      const matchesTab =
        activeTab === "all" || topic.mediaTabs.includes(activeTab);
      const matchesQuery =
        normalizedQuery.length === 0 ||
        topic.label.toLowerCase().includes(normalizedQuery);
      return matchesTab && matchesQuery;
    },
    [activeTab, normalizedQuery]
  );

  const activeTopic = React.useMemo(() => {
    const selected = topics.find((item) => item.id === activeTopicId);
    if (selected && topicMatches(selected)) {
      return selected;
    }
    return topics.find((item) => topicMatches(item)) ?? selected ?? topics[0];
  }, [topics, activeTopicId, topicMatches]);

  const activeRoute = React.useMemo(() => {
    if (!activeTopic) return routes[0];
    return routes.find((r) => r.id === activeTopic.routeId) ?? routes[0];
  }, [routes, activeTopic]);

  const matchingCount = React.useMemo(
    () => topics.filter((item) => topicMatches(item)).length,
    [topics, topicMatches]
  );

  const handleTopicClick = (topic: ArchiveTopicItem) => {
    setActiveTopicId(topic.id);
    onSelectTopic?.(topic);
  };

  const handleTabClick = (tab: ArchiveMediaTab) => {
    const nextTab = activeTab === tab ? "all" : tab;
    setActiveTab(nextTab);
    onSelectTab?.(nextTab);
  };

  const handleSearchInput = (value: string) => {
    setSearchQuery(value);
    onSearchChange?.(value);
  };

  const handleReset = () => {
    setActiveTab("all");
    setSearchQuery("");
    setSearchOpen(false);
    setActiveTopicId(defaultTopicId);
    onSelectTab?.("all");
    onSearchChange?.("");
  };

  const isFiltered = activeTab !== "all" || normalizedQuery.length > 0;
  const activeArcPath = activeRoute
    ? computeArcPath(activeRoute.fromCoords, activeRoute.toCoords)
    : "";

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Archive globe explorer"
        className={cn(
          "w-full bg-background px-4 py-12 text-foreground sm:px-6 lg:px-8",
          className
        )}
      >
        <div className="mx-auto flex max-w-2xl flex-col items-center">
          <div className="relative mx-auto aspect-square w-full max-w-xl">
            {/* Circular 3D-shaded editorial SVG globe */}
            <svg
              viewBox="0 0 600 600"
              className="h-full w-full select-none drop-shadow-sm"
              role="img"
              aria-label="Interactive archive world globe"
            >
              <defs>
                <radialGradient
                  id={sphereGradId}
                  cx="38%"
                  cy="28%"
                  r="68%"
                  fx="38%"
                  fy="28%"
                >
                  <stop
                    offset="0%"
                    className="text-card"
                    stopColor="currentColor"
                  />
                  <stop
                    offset="58%"
                    className="text-muted"
                    stopColor="currentColor"
                  />
                  <stop
                    offset="100%"
                    className="text-border"
                    stopColor="currentColor"
                  />
                </radialGradient>

                <radialGradient id={rimGradId} cx="50%" cy="50%" r="50%">
                  <stop
                    offset="84%"
                    className="text-card"
                    stopColor="currentColor"
                    stopOpacity="0"
                  />
                  <stop
                    offset="100%"
                    className="text-foreground"
                    stopColor="currentColor"
                    stopOpacity="0.08"
                  />
                </radialGradient>

                <clipPath id={clipId}>
                  <circle cx="300" cy="300" r="284" />
                </clipPath>
              </defs>

              {/* Base shaded sphere */}
              <circle
                cx="300"
                cy="300"
                r="284"
                fill={`url(#${sphereGradId})`}
                className="stroke-border"
                strokeWidth="1.25"
              />

              {/* Clipped landmasses, country contours, and graticule */}
              <g clipPath={`url(#${clipId})`}>
                {/* Subtle spherical graticule arcs */}
                <g
                  fill="none"
                  className="stroke-border"
                  strokeOpacity="0.45"
                  strokeWidth="0.75"
                >
                  <ellipse cx="300" cy="300" rx="284" ry="96" />
                  <ellipse cx="300" cy="300" rx="284" ry="198" />
                  <ellipse cx="300" cy="300" rx="115" ry="284" />
                  <ellipse cx="300" cy="300" rx="212" ry="284" />
                  <line x1="16" y1="300" x2="584" y2="300" />
                  <line x1="300" y1="16" x2="300" y2="584" />
                </g>

                {/* Greenland / North Atlantic fringe */}
                <path
                  d="M 142 36 L 194 26 L 236 42 L 222 68 L 176 74 L 146 60 Z"
                  className="fill-muted-foreground/20 stroke-border"
                  strokeWidth="1"
                />

                {/* British Isles */}
                <path
                  d="M 146 112 L 162 104 L 169 124 L 154 134 L 142 128 Z"
                  className="fill-muted-foreground/20 stroke-border"
                  strokeWidth="1"
                />

                {/* Scandinavia */}
                <path
                  d="M 206 102 L 224 72 L 258 64 L 274 84 L 254 114 L 228 118 Z"
                  className="fill-muted-foreground/20 stroke-border"
                  strokeWidth="1"
                />

                {/* Continental Europe */}
                <path
                  d="M 122 174 L 138 150 L 172 138 L 214 128 L 254 122 L 296 126 L 314 152 L 294 176 L 266 184 L 236 182 L 214 196 L 190 182 L 160 188 L 132 188 Z"
                  className="fill-muted-foreground/20 stroke-border"
                  strokeWidth="1"
                />

                {/* Europe internal country contours */}
                <g
                  fill="none"
                  className="stroke-border"
                  strokeWidth="0.85"
                >
                  <path d="M 164 142 L 170 184" />
                  <path d="M 196 134 L 200 180" />
                  <path d="M 228 126 L 230 176" />
                  <path d="M 262 124 L 260 178" />
                  <path d="M 140 162 L 288 156" />
                  <path d="M 214 158 L 246 184" />
                </g>

                {/* Africa */}
                <path
                  d="M 102 224 L 136 202 L 184 204 L 224 214 L 258 222 L 276 248 L 298 288 L 328 308 L 312 346 L 290 382 L 276 426 L 246 462 L 216 458 L 202 414 L 188 362 L 164 334 L 122 332 L 86 306 L 78 266 Z"
                  className="fill-muted-foreground/20 stroke-border"
                  strokeWidth="1"
                />

                {/* Africa internal country contours */}
                <g
                  fill="none"
                  className="stroke-border"
                  strokeWidth="0.85"
                >
                  <path d="M 96 254 L 266 252" />
                  <path d="M 142 206 L 146 326" />
                  <path d="M 198 210 L 194 358" />
                  <path d="M 244 220 L 242 448" />
                  <path d="M 106 292 L 298 296" />
                  <path d="M 186 346 L 298 346" />
                  <path d="M 204 398 L 276 398" />
                </g>

                {/* Madagascar */}
                <path
                  d="M 310 388 L 324 374 L 328 408 L 314 426 L 304 410 Z"
                  className="fill-muted-foreground/20 stroke-border"
                  strokeWidth="1"
                />

                {/* Middle East and Arabian Peninsula */}
                <path
                  d="M 268 198 L 312 186 L 348 206 L 352 246 L 316 276 L 284 272 L 266 232 Z"
                  className="fill-muted-foreground/20 stroke-border"
                  strokeWidth="1"
                />

                {/* Eurasia, Central Asia, India, East Asia */}
                <path
                  d="M 294 126 L 348 92 L 424 88 L 496 116 L 542 158 L 534 214 L 502 248 L 474 282 L 456 322 L 432 296 L 404 316 L 386 286 L 354 248 L 336 206 L 308 184 Z"
                  className="fill-muted-foreground/20 stroke-border"
                  strokeWidth="1"
                />

                {/* Asia internal contours */}
                <g
                  fill="none"
                  className="stroke-border"
                  strokeWidth="0.85"
                >
                  <path d="M 342 114 L 348 202" />
                  <path d="M 392 98 L 394 276" />
                  <path d="M 452 104 L 448 292" />
                  <path d="M 314 156 L 530 168" />
                  <path d="M 352 214 L 508 224" />
                </g>

                {/* Japan / Pacific islands */}
                <path
                  d="M 526 184 L 542 174 L 546 204 L 530 222 L 520 208 Z"
                  className="fill-muted-foreground/20 stroke-border"
                  strokeWidth="1"
                />

                {/* Southeast Asia / Maritime edge */}
                <path
                  d="M 468 338 L 496 326 L 518 344 L 498 364 L 474 356 Z"
                  className="fill-muted-foreground/20 stroke-border"
                  strokeWidth="1"
                />

                {/* Subtle atmospheric rim shadow */}
                <circle
                  cx="300"
                  cy="300"
                  r="284"
                  fill={`url(#${rimGradId})`}
                  pointerEvents="none"
                />
              </g>

              {/* Static subtle city marker dots */}
              {ARCHIVE_NODES.map((node) => (
                <circle
                  key={node.id}
                  cx={node.x}
                  cy={node.y}
                  r="2.8"
                  className="fill-card stroke-border"
                  strokeWidth="1"
                />
              ))}

              {/* Active curved story route arc */}
              {activeRoute && (
                <g key={activeRoute.id}>
                  {/* Soft glow path */}
                  <motion.path
                    d={activeArcPath}
                    fill="none"
                    className="stroke-primary/25"
                    strokeWidth="6"
                    strokeLinecap="round"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                  />
                  {/* Crisp dashed primary arc */}
                  <motion.path
                    d={activeArcPath}
                    fill="none"
                    className="stroke-primary"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    strokeLinecap="round"
                    initial={{ opacity: 0, strokeDashoffset: 16 }}
                    animate={{ opacity: 1, strokeDashoffset: 0 }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                  />

                  {/* Origin endpoint */}
                  <motion.circle
                    cx={activeRoute.fromCoords[0]}
                    cy={activeRoute.fromCoords[1]}
                    r="12"
                    className="fill-primary/20"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: [1, 1.25, 1], opacity: [0.45, 0.2, 0.45] }}
                    transition={{
                      duration: 2.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  <circle
                    cx={activeRoute.fromCoords[0]}
                    cy={activeRoute.fromCoords[1]}
                    r="6"
                    className="fill-primary stroke-card"
                    strokeWidth="1.5"
                  />

                  {/* Destination endpoint */}
                  <motion.circle
                    cx={activeRoute.toCoords[0]}
                    cy={activeRoute.toCoords[1]}
                    r="12"
                    className="fill-primary/20"
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: [1, 1.25, 1], opacity: [0.45, 0.2, 0.45] }}
                    transition={{
                      duration: 2.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.4,
                    }}
                  />
                  <circle
                    cx={activeRoute.toCoords[0]}
                    cy={activeRoute.toCoords[1]}
                    r="6"
                    className="fill-primary stroke-card"
                    strokeWidth="1.5"
                  />
                </g>
              )}
            </svg>

            {/* Central floating dock + interactive Search toggle */}
            <div className="absolute left-1/2 top-[41%] z-20 flex w-max max-w-[92%] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div
                  role="tablist"
                  aria-label="Archive media formats"
                  className="flex items-center gap-0.5 rounded-full border border-border bg-card/95 px-2 py-1.5 shadow-sm backdrop-blur-md"
                >
                  {MEDIA_TABS.map((tab) => {
                    const isActive = activeTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleTabClick(tab)}
                        className={cn(
                          "rounded-full px-3 py-1 font-mono text-xs transition-colors",
                          FOCUS_RING,
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                        )}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  aria-expanded={searchOpen}
                  onClick={() => setSearchOpen((prev) => !prev)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-xs shadow-sm backdrop-blur-md transition-colors",
                    FOCUS_RING,
                    searchOpen || normalizedQuery.length > 0
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card/95 text-foreground hover:border-foreground/30 hover:bg-card"
                  )}
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Search</span>
                </button>
              </div>

              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                    className="flex w-64 items-center gap-2 rounded-full border border-border bg-card/95 px-3.5 py-1.5 shadow-md backdrop-blur-md"
                  >
                    <Search
                      className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => handleSearchInput(e.target.value)}
                      placeholder="Filter topics..."
                      aria-label="Filter archive topics"
                      className={cn(
                        "w-full bg-transparent font-mono text-xs text-foreground placeholder:text-muted-foreground",
                        FOCUS_RING
                      )}
                    />
                    {searchQuery.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleSearchInput("")}
                        aria-label="Clear topic filter"
                        className={cn(
                          "rounded-full p-0.5 text-muted-foreground hover:text-foreground",
                          FOCUS_RING
                        )}
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Desktop floating topic pills around the sphere */}
            <div className="hidden sm:block">
              {topics.map((topic) => {
                const matches = topicMatches(topic);
                const isSelected = activeTopic?.id === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleTopicClick(topic)}
                    aria-pressed={isSelected}
                    className={cn(
                      "absolute z-10 rounded-full border px-3.5 py-1.5 font-mono text-xs tracking-tight shadow-sm backdrop-blur-sm transition-colors",
                      FOCUS_RING,
                      topic.positionClass,
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground shadow-md"
                        : matches
                          ? "border-border bg-card/95 text-foreground hover:border-foreground/30 hover:bg-card"
                          : "border-border/50 bg-card/60 text-muted-foreground/45 opacity-45 hover:opacity-80"
                    )}
                  >
                    {topic.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile wrapping topic pills */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:hidden">
            {topics.map((topic) => {
              const matches = topicMatches(topic);
              const isSelected = activeTopic?.id === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => handleTopicClick(topic)}
                  aria-pressed={isSelected}
                  className={cn(
                    "rounded-full border px-3 py-1.5 font-mono text-xs transition-colors",
                    FOCUS_RING,
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : matches
                        ? "border-border bg-card text-foreground"
                        : "border-border/50 bg-card/60 text-muted-foreground opacity-45"
                  )}
                >
                  {topic.label}
                </button>
              );
            })}
          </div>

          {/* Compact active route indicator */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 rounded-full border border-border bg-card px-4 py-2 text-xs shadow-sm">
            {activeRoute ? (
              <>
                <span className="inline-flex items-center gap-2 font-mono font-medium text-foreground">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  {activeRoute.fromLabel} -&gt; {activeRoute.toLabel}
                </span>
                <span className="text-border" aria-hidden="true">
                  |
                </span>
                <span className="text-muted-foreground">
                  {activeRoute.summary}
                </span>
                <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] tabular-nums text-foreground">
                  {activeRoute.recordCount} entries
                </span>
              </>
            ) : (
              <span className="text-muted-foreground">
                {matchingCount} matching topics
              </span>
            )}
            {isFiltered && (
              <button
                type="button"
                onClick={handleReset}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground",
                  FOCUS_RING
                )}
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default ArchiveGlobeExplorer;
