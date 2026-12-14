"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  Box,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Gem,
  ListFilter,
  Minus,
  Plus,
  Search,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Individual feature linked under a product capability.
 */
export interface DependencyFeatureItem {
  /** Unique feature identifier. */
  id: string;
  /** Visible feature name. */
  name: string;
  /** Current open issue count. */
  issues: number;
  /** Short customer and engineering summary shown in the inspector. */
  summary?: string;
  /** Priority classification used by the feature filter control. */
  priority?: "core" | "elevated";
}

/**
 * Product capability grouping linked features and aggregated issue counts.
 */
export interface DependencyCapabilityItem {
  /** Unique capability identifier. */
  id: string;
  /** Visible capability title. */
  name: string;
  /** Base issue count for this capability. */
  issues: number;
  /** Short capability summary shown when inspected. */
  summary?: string;
  /** Features belonging to this capability. */
  features: DependencyFeatureItem[];
}

/**
 * Props for the CapabilityDependencyTree component.
 */
export interface CapabilityDependencyTreeProps {
  /** Section heading displayed above the graph. */
  heading?: string;
  /** Supporting subtitle under the heading. */
  subheading?: string;
  /** Header action button label. */
  actionLabel?: string;
  /** Root product card label. */
  productName?: string;
  /** Capability list with nested features. */
  capabilities?: DependencyCapabilityItem[];
  /** Controlled active capability ID. */
  selectedCapabilityId?: string;
  /** Initial active capability ID when uncontrolled. */
  defaultCapabilityId?: string;
  /** Controlled active feature ID. */
  selectedFeatureId?: string;
  /** Initial active feature ID when uncontrolled. */
  defaultFeatureId?: string;
  /** Additional Tailwind classes on the outer container. */
  className?: string;
  /** Callback fired when the header action button is clicked. */
  onActionClick?: () => void;
  /** Callback fired when a capability is selected. */
  onSelectCapability?: (capability: DependencyCapabilityItem) => void;
  /** Callback fired when a feature is selected. */
  onSelectFeature?: (
    feature: DependencyFeatureItem,
    capability: DependencyCapabilityItem
  ) => void;
  /** Callback fired when a feature issue count changes. */
  onIssueChange?: (
    capabilityId: string,
    featureId: string,
    nextIssues: number
  ) => void;
}

interface BezierCurve {
  key: string;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  isActive: boolean;
}

type IssueFilterMode = "all" | "high";

/**
 * Default product capability-to-feature dataset matching the software development view.
 */
export const DEFAULT_CAPABILITIES: DependencyCapabilityItem[] = [
  {
    id: "payments",
    name: "Payments",
    issues: 67,
    summary: "Checkout flows, invoicing webhooks, and payout settlement checks.",
    features: [
      {
        id: "checkout-intents",
        name: "Checkout Intents",
        issues: 28,
        summary: "Card authorization retries and 3DS challenge recovery.",
        priority: "elevated",
      },
      {
        id: "invoice-sync",
        name: "Invoice Sync",
        issues: 22,
        summary: "Automated tax line items and PDF receipt generation.",
        priority: "core",
      },
      {
        id: "refund-ledger",
        name: "Refund Ledger",
        issues: 17,
        summary: "Partial refund reconciliation across multi-currency accounts.",
        priority: "core",
      },
    ],
  },
  {
    id: "social",
    name: "Social",
    issues: 34,
    summary: "Direct messaging, media attachments, and cross-workspace sharing.",
    features: [
      {
        id: "messages",
        name: "Messages",
        issues: 12,
        summary: "Threaded replies, mention notifications, and read receipts.",
        priority: "core",
      },
      {
        id: "attachments",
        name: "Attachments",
        issues: 8,
        summary: "Inline image previews, upload progress, and quota guards.",
        priority: "core",
      },
      {
        id: "share",
        name: "Share",
        issues: 14,
        summary: "Public link permissions, expiry controls, and embed previews.",
        priority: "elevated",
      },
    ],
  },
  {
    id: "community-engine",
    name: "Community Engine",
    issues: 55,
    summary: "Moderation queues, member reputation rules, and topic feeds.",
    features: [
      {
        id: "moderation-queue",
        name: "Moderation Queue",
        issues: 24,
        summary: "Flag triage workflows and automated spam holding rules.",
        priority: "elevated",
      },
      {
        id: "member-badges",
        name: "Member Badges",
        issues: 16,
        summary: "Milestone awards and contributor role assignments.",
        priority: "core",
      },
      {
        id: "digest-feed",
        name: "Digest Feed",
        issues: 15,
        summary: "Weekly ranked thread summaries for subscribed topics.",
        priority: "core",
      },
    ],
  },
  {
    id: "revenue",
    name: "Revenue",
    issues: 43,
    summary: "Subscription tiers, usage metering, and upgrade conversion funnels.",
    features: [
      {
        id: "seat-metering",
        name: "Seat Metering",
        issues: 19,
        summary: "Prorated mid-cycle seat additions and billing previews.",
        priority: "elevated",
      },
      {
        id: "plan-upgrades",
        name: "Plan Upgrades",
        issues: 14,
        summary: "Self-serve tier transitions with instant entitlement sync.",
        priority: "core",
      },
      {
        id: "churn-alerts",
        name: "Churn Alerts",
        issues: 10,
        summary: "Failed renewal notifications and grace-period banners.",
        priority: "core",
      },
    ],
  },
];

/**
 * Three-column product capability-to-feature dependency graph with live Bezier path highlights,
 * column search and filtering, inline item creation, and an interactive issue counter bar.
 */
export function CapabilityDependencyTree({
  heading = "Software development",
  subheading = "A shared view to build software and support customers as one",
  actionLabel = "Learn More",
  productName = "My Product",
  capabilities: controlledCapabilities,
  selectedCapabilityId: controlledCapId,
  defaultCapabilityId = "social",
  selectedFeatureId: controlledFeatId,
  defaultFeatureId = "share",
  className,
  onActionClick,
  onSelectCapability,
  onSelectFeature,
  onIssueChange,
}: CapabilityDependencyTreeProps) {
  const layoutIdCap = useId();
  const layoutIdFeat = useId();
  const capSearchInputId = useId();
  const featSearchInputId = useId();
  const addCapInputId = useId();
  const addFeatInputId = useId();

  const [internalCapabilities, setInternalCapabilities] = useState<
    DependencyCapabilityItem[]
  >(controlledCapabilities ?? DEFAULT_CAPABILITIES);

  useEffect(() => {
    if (controlledCapabilities) {
      setInternalCapabilities(controlledCapabilities);
    }
  }, [controlledCapabilities]);

  const capabilitiesList = controlledCapabilities ?? internalCapabilities;

  const [internalCapId, setInternalCapId] = useState<string>(defaultCapabilityId);
  const [internalFeatId, setInternalFeatId] = useState<string>(defaultFeatureId);

  useEffect(() => {
    setInternalCapId(defaultCapabilityId);
  }, [defaultCapabilityId]);

  useEffect(() => {
    setInternalFeatId(defaultFeatureId);
  }, [defaultFeatureId]);

  const activeCapId = controlledCapId ?? internalCapId;
  const activeCapability = useMemo(
    () =>
      capabilitiesList.find((cap) => cap.id === activeCapId) ??
      capabilitiesList[0],
    [capabilitiesList, activeCapId]
  );

  const activeFeatId = controlledFeatId ?? internalFeatId;
  const activeFeature = useMemo(() => {
    if (!activeCapability) return undefined;
    return (
      activeCapability.features.find((feat) => feat.id === activeFeatId) ??
      activeCapability.features[0]
    );
  }, [activeCapability, activeFeatId]);

  const [capSearchOpen, setCapSearchOpen] = useState(false);
  const [capSearchQuery, setCapSearchQuery] = useState("");
  const [capFilterMode, setCapFilterMode] = useState<IssueFilterMode>("all");
  const [capAddOpen, setCapAddOpen] = useState(false);
  const [newCapName, setNewCapName] = useState("");

  const [featSearchOpen, setFeatSearchOpen] = useState(false);
  const [featSearchQuery, setFeatSearchQuery] = useState("");
  const [featFilterMode, setFeatFilterMode] = useState<IssueFilterMode>("all");
  const [featAddOpen, setFeatAddOpen] = useState(false);
  const [newFeatName, setNewFeatName] = useState("");

  const [infoExpanded, setInfoExpanded] = useState(false);
  const [curves, setCurves] = useState<BezierCurve[]>([]);
  const [svgBounds, setSvgBounds] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const visibleCapabilities = useMemo(() => {
    const q = capSearchQuery.trim().toLowerCase();
    return capabilitiesList.filter((cap) => {
      const matchesQuery = !q || cap.name.toLowerCase().includes(q);
      const matchesFilter = capFilterMode === "all" || cap.issues >= 45;
      return matchesQuery && matchesFilter;
    });
  }, [capabilitiesList, capSearchQuery, capFilterMode]);

  const visibleFeatures = useMemo(() => {
    if (!activeCapability) return [];
    const q = featSearchQuery.trim().toLowerCase();
    return activeCapability.features.filter((feat) => {
      const matchesQuery = !q || feat.name.toLowerCase().includes(q);
      const matchesFilter = featFilterMode === "all" || feat.issues >= 12;
      return matchesQuery && matchesFilter;
    });
  }, [activeCapability, featSearchQuery, featFilterMode]);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const rootCardRef = useRef<HTMLDivElement | null>(null);
  const capRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const featRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const recomputeCurves = useCallback(() => {
    const canvasEl = canvasRef.current;
    const rootEl = rootCardRef.current;
    if (!canvasEl || !rootEl) {
      setCurves([]);
      return;
    }

    const canvasRect = canvasEl.getBoundingClientRect();
    const rootRect = rootEl.getBoundingClientRect();
    if (canvasRect.width === 0 || rootRect.width === 0) return;

    const nextCurves: BezierCurve[] = [];
    const rootX = rootRect.right - canvasRect.left;
    const rootY = rootRect.top + rootRect.height / 2 - canvasRect.top;

    for (const cap of visibleCapabilities) {
      const capEl = capRefs.current[cap.id];
      if (!capEl) continue;
      const capRect = capEl.getBoundingClientRect();
      const capLeftX = capRect.left - canvasRect.left;
      const capCenterY = capRect.top + capRect.height / 2 - canvasRect.top;
      const dx = Math.max(28, (capLeftX - rootX) * 0.55);

      nextCurves.push({
        key: `root->${cap.id}`,
        d: `M ${rootX} ${rootY} C ${rootX + dx} ${rootY}, ${capLeftX - dx} ${capCenterY}, ${capLeftX} ${capCenterY}`,
        x1: rootX,
        y1: rootY,
        x2: capLeftX,
        y2: capCenterY,
        isActive: cap.id === activeCapability?.id,
      });
    }

    if (activeCapability) {
      const activeCapEl = capRefs.current[activeCapability.id];
      if (activeCapEl) {
        const capRect = activeCapEl.getBoundingClientRect();
        const capRightX = capRect.right - canvasRect.left;
        const capCenterY = capRect.top + capRect.height / 2 - canvasRect.top;

        for (const feat of visibleFeatures) {
          const featEl = featRefs.current[feat.id];
          if (!featEl) continue;
          const featRect = featEl.getBoundingClientRect();
          const featLeftX = featRect.left - canvasRect.left;
          const featCenterY = featRect.top + featRect.height / 2 - canvasRect.top;
          const dx = Math.max(28, (featLeftX - capRightX) * 0.55);

          nextCurves.push({
            key: `${activeCapability.id}->${feat.id}`,
            d: `M ${capRightX} ${capCenterY} C ${capRightX + dx} ${capCenterY}, ${featLeftX - dx} ${featCenterY}, ${featLeftX} ${featCenterY}`,
            x1: capRightX,
            y1: capCenterY,
            x2: featLeftX,
            y2: featCenterY,
            isActive: feat.id === activeFeature?.id,
          });
        }
      }
    }

    setSvgBounds({
      width: Math.ceil(canvasEl.scrollWidth),
      height: Math.ceil(canvasEl.scrollHeight),
    });
    setCurves(nextCurves);
  }, [visibleCapabilities, visibleFeatures, activeCapability, activeFeature]);

  useLayoutEffect(() => {
    recomputeCurves();
    const timer = window.setTimeout(recomputeCurves, 220);
    return () => window.clearTimeout(timer);
  }, [recomputeCurves]);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      recomputeCurves();
    });
    observer.observe(canvasEl);
    return () => observer.disconnect();
  }, [recomputeCurves]);

  const handleSelectCapability = useCallback(
    (cap: DependencyCapabilityItem) => {
      if (controlledCapId === undefined) {
        setInternalCapId(cap.id);
      }
      if (controlledFeatId === undefined && cap.features.length > 0) {
        const preferred =
          cap.features.find((f) => f.priority === "elevated") ?? cap.features[0];
        setInternalFeatId(preferred.id);
      }
      onSelectCapability?.(cap);
    },
    [controlledCapId, controlledFeatId, onSelectCapability]
  );

  const handleSelectFeature = useCallback(
    (feat: DependencyFeatureItem) => {
      if (!activeCapability) return;
      if (controlledFeatId === undefined) {
        setInternalFeatId(feat.id);
      }
      onSelectFeature?.(feat, activeCapability);
    },
    [activeCapability, controlledFeatId, onSelectFeature]
  );

  const handleAdjustIssues = useCallback(
    (delta: number) => {
      if (!activeCapability || !activeFeature) return;
      const nextFeatIssues = Math.max(0, activeFeature.issues + delta);
      const actualDelta = nextFeatIssues - activeFeature.issues;
      if (actualDelta === 0) return;

      if (!controlledCapabilities) {
        setInternalCapabilities((prev) =>
          prev.map((cap) =>
            cap.id !== activeCapability.id
              ? cap
              : {
                  ...cap,
                  issues: Math.max(0, cap.issues + actualDelta),
                  features: cap.features.map((feat) =>
                    feat.id !== activeFeature.id
                      ? feat
                      : { ...feat, issues: nextFeatIssues }
                  ),
                }
          )
        );
      }
      onIssueChange?.(activeCapability.id, activeFeature.id, nextFeatIssues);
    },
    [activeCapability, activeFeature, controlledCapabilities, onIssueChange]
  );

  const handleAddCapability = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = newCapName.trim();
      if (!trimmed || controlledCapabilities) return;
      const id = `${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
      const created: DependencyCapabilityItem = {
        id,
        name: trimmed,
        issues: 5,
        summary: `Newly tracked capability module for ${trimmed}.`,
        features: [
          {
            id: `${id}-core`,
            name: `${trimmed} Core`,
            issues: 5,
            summary: `Initial implementation scope for ${trimmed}.`,
            priority: "core",
          },
        ],
      };
      setInternalCapabilities((prev) => [...prev, created]);
      setInternalCapId(created.id);
      setInternalFeatId(created.features[0].id);
      setNewCapName("");
      setCapAddOpen(false);
    },
    [controlledCapabilities, newCapName]
  );

  const handleAddFeature = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = newFeatName.trim();
      if (!trimmed || !activeCapability || controlledCapabilities) return;
      const id = `${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`;
      const createdFeat: DependencyFeatureItem = {
        id,
        name: trimmed,
        issues: 4,
        summary: `Feature deliverable tracked under ${activeCapability.name}.`,
        priority: "core",
      };
      setInternalCapabilities((prev) =>
        prev.map((cap) =>
          cap.id !== activeCapability.id
            ? cap
            : {
                ...cap,
                issues: cap.issues + createdFeat.issues,
                features: [...cap.features, createdFeat],
              }
        )
      );
      setInternalFeatId(createdFeat.id);
      setNewFeatName("");
      setFeatAddOpen(false);
    },
    [activeCapability, controlledCapabilities, newFeatName]
  );

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={heading}
        className={cn(
          "w-full max-w-full overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        {/* Top header matching reference layout */}
        <div className="flex flex-col gap-4 border-b border-border bg-background/60 p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-1.5 min-w-0">
              <h2 className="text-xl sm:text-2xl font-semibold leading-normal tracking-tight text-foreground">
                {heading}
              </h2>
              <p className="text-base leading-normal text-muted-foreground">
                {subheading}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setInfoExpanded((prev) => !prev);
                onActionClick?.();
              }}
              aria-expanded={infoExpanded}
              className="inline-flex h-10 min-h-10 shrink-0 items-center justify-center rounded-full border border-border bg-card px-4 text-sm font-medium leading-normal text-foreground shadow-sm transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {actionLabel}
            </button>
          </div>

          <AnimatePresence initial={false}>
            {infoExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden"
              >
                <div className="rounded-2xl border border-border bg-muted/40 p-4 text-sm leading-normal text-muted-foreground">
                  Select a capability in the middle column to trace its linked customer-facing features and issue backlog. Use the toolbar controls on either column to search, filter high-volume items, or add new nodes.
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile stacked flow (<md) */}
        <div className="flex flex-col gap-6 p-4 md:hidden">
          <div className="flex items-center gap-4 rounded-2xl border border-border bg-background p-4 shadow-sm">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Gem className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium leading-normal text-muted-foreground">
                Product root
              </p>
              <p className="truncate text-base font-semibold leading-normal text-foreground">
                {productName}
              </p>
            </div>
          </div>

          {/* Mobile Capabilities */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium leading-normal text-foreground">
                <span>Capabilities</span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-sm font-semibold text-secondary-foreground">
                  {visibleCapabilities.length}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {!controlledCapabilities && (
                  <button
                    type="button"
                    onClick={() => setCapAddOpen((prev) => !prev)}
                    aria-label="Add capability"
                    className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setCapFilterMode((prev) => (prev === "all" ? "high" : "all"))
                  }
                  aria-label="Filter capabilities"
                  aria-pressed={capFilterMode === "high"}
                  className={cn(
                    "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    capFilterMode === "high" && "border-primary bg-primary/10"
                  )}
                >
                  <ListFilter className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setCapSearchOpen((prev) => !prev)}
                  aria-label="Search capabilities"
                  aria-expanded={capSearchOpen}
                  className={cn(
                    "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    capSearchOpen && "border-primary bg-primary/10"
                  )}
                >
                  <Search className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>

            {capSearchOpen && (
              <input
                type="text"
                value={capSearchQuery}
                onChange={(e) => setCapSearchQuery(e.target.value)}
                placeholder="Search capabilities..."
                aria-label="Search capabilities"
                className="min-h-10 w-full rounded-xl border border-input bg-background px-4 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              />
            )}

            {capAddOpen && !controlledCapabilities && (
              <form onSubmit={handleAddCapability} className="flex gap-2">
                <input
                  type="text"
                  value={newCapName}
                  onChange={(e) => setNewCapName(e.target.value)}
                  placeholder="New capability name..."
                  aria-label="New capability name"
                  className="min-h-10 flex-1 min-w-0 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 min-h-10 shrink-0 items-center rounded-full bg-primary px-4 text-sm font-medium leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Add
                </button>
              </form>
            )}

            <div className="flex flex-col gap-2">
              {visibleCapabilities.map((cap) => {
                const isSelected = cap.id === activeCapability?.id;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => handleSelectCapability(cap)}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex min-h-10 w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isSelected
                        ? "border-primary bg-primary/10"
                        : "border-border bg-background hover:bg-muted/50"
                    )}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Box className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base font-medium leading-normal text-foreground">
                        {cap.name}
                      </span>
                      <span className="block text-sm leading-normal text-muted-foreground">
                        {cap.issues} Issues
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Features */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium leading-normal text-foreground">
                <span>Features</span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-sm font-semibold text-secondary-foreground">
                  {visibleFeatures.length}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {!controlledCapabilities && (
                  <button
                    type="button"
                    onClick={() => setFeatAddOpen((prev) => !prev)}
                    aria-label="Add feature"
                    className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setFeatFilterMode((prev) => (prev === "all" ? "high" : "all"))
                  }
                  aria-label="Filter features"
                  aria-pressed={featFilterMode === "high"}
                  className={cn(
                    "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    featFilterMode === "high" && "border-primary bg-primary/10"
                  )}
                >
                  <ListFilter className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setFeatSearchOpen((prev) => !prev)}
                  aria-label="Search features"
                  aria-expanded={featSearchOpen}
                  className={cn(
                    "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    featSearchOpen && "border-primary bg-primary/10"
                  )}
                >
                  <Search className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>

            {featSearchOpen && (
              <input
                type="text"
                value={featSearchQuery}
                onChange={(e) => setFeatSearchQuery(e.target.value)}
                placeholder="Search features..."
                aria-label="Search features"
                className="min-h-10 w-full rounded-xl border border-input bg-background px-4 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              />
            )}

            {featAddOpen && !controlledCapabilities && (
              <form onSubmit={handleAddFeature} className="flex gap-2">
                <input
                  type="text"
                  value={newFeatName}
                  onChange={(e) => setNewFeatName(e.target.value)}
                  placeholder="New feature name..."
                  aria-label="New feature name"
                  className="min-h-10 flex-1 min-w-0 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 min-h-10 shrink-0 items-center rounded-full bg-primary px-4 text-sm font-medium leading-normal text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Add
                </button>
              </form>
            )}

            <div className="flex flex-col gap-2">
              {visibleFeatures.map((feat) => {
                const isSelected = feat.id === activeFeature?.id;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => handleSelectFeature(feat)}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex min-h-10 w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isSelected
                        ? "border-primary bg-primary/10"
                        : "border-border bg-background hover:bg-muted/50"
                    )}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                      <CircleDot className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base font-medium leading-normal text-foreground">
                        {feat.name}
                      </span>
                      <span className="block text-sm leading-normal text-muted-foreground">
                        {feat.issues} Issues
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Desktop 3-column connected node graph (md+) */}
        <div className="hidden md:block w-full max-w-full overflow-x-auto p-6">
          <div
            ref={canvasRef}
            className="relative flex min-w-full items-center justify-between gap-8 lg:gap-12 py-4"
          >
            <svg
              aria-hidden="true"
              width={svgBounds.width || undefined}
              height={svgBounds.height || undefined}
              className="pointer-events-none absolute left-0 top-0 overflow-visible"
            >
              {curves
                .filter((curve) => !curve.isActive)
                .map((curve) => (
                  <g key={curve.key}>
                    <path
                      d={curve.d}
                      fill="none"
                      strokeWidth={1.5}
                      className="stroke-border transition-colors"
                    />
                    <circle cx={curve.x1} cy={curve.y1} r={3} className="fill-border" />
                    <circle cx={curve.x2} cy={curve.y2} r={3} className="fill-border" />
                  </g>
                ))}
              {curves
                .filter((curve) => curve.isActive)
                .map((curve) => (
                  <g key={curve.key}>
                    <path
                      d={curve.d}
                      fill="none"
                      strokeWidth={2}
                      className="stroke-primary transition-colors"
                    />
                    <circle cx={curve.x1} cy={curve.y1} r={3.5} className="fill-primary" />
                    <circle cx={curve.x2} cy={curve.y2} r={3.5} className="fill-primary" />
                  </g>
                ))}
            </svg>

            {/* Column 1: Product Root Card */}
            <div className="relative z-10 flex shrink-0 items-center justify-center">
              <div
                ref={rootCardRef}
                className="flex w-44 flex-col items-center justify-center gap-3 rounded-3xl border border-border bg-background p-6 text-center shadow-sm"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
                  <Gem className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </div>
                <span className="text-base font-medium leading-normal text-foreground">
                  {productName}
                </span>
              </div>
            </div>

            {/* Column 2: Capabilities */}
            <div className="relative z-10 flex min-w-72 flex-1 flex-col gap-3">
              <div className="flex items-center justify-between gap-1 rounded-2xl border border-border bg-background p-1.5 shadow-sm">
                <div className="inline-flex items-center gap-1.5 px-2 text-sm font-medium leading-normal text-foreground whitespace-nowrap">
                  <span>Capabilities</span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-sm font-semibold text-secondary-foreground">
                    {visibleCapabilities.length}
                  </span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  {!controlledCapabilities && (
                    <button
                      type="button"
                      onClick={() => setCapAddOpen((prev) => !prev)}
                      aria-label="Add capability"
                      aria-expanded={capAddOpen}
                      className={cn(
                        "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        capAddOpen && "bg-primary/10 text-foreground"
                      )}
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setCapFilterMode((prev) => (prev === "all" ? "high" : "all"))
                    }
                    aria-label="Filter high-issue capabilities"
                    aria-pressed={capFilterMode === "high"}
                    className={cn(
                      "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      capFilterMode === "high" && "bg-primary/10 text-foreground"
                    )}
                  >
                    <ListFilter className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCapSearchOpen((prev) => !prev)}
                    aria-label="Search capabilities"
                    aria-expanded={capSearchOpen}
                    className={cn(
                      "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      capSearchOpen && "bg-primary/10 text-foreground"
                    )}
                  >
                    <Search className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {capSearchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="relative"
                  >
                    <label htmlFor={capSearchInputId} className="sr-only">
                      Filter capabilities by name
                    </label>
                    <input
                      id={capSearchInputId}
                      type="text"
                      value={capSearchQuery}
                      onChange={(e) => setCapSearchQuery(e.target.value)}
                      placeholder="Filter capabilities..."
                      className="min-h-10 w-full rounded-xl border border-input bg-background pl-3.5 pr-10 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                    {capSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setCapSearchQuery("")}
                        aria-label="Clear capability search"
                        className="absolute right-0.5 top-1/2 inline-flex h-10 min-h-10 min-w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence initial={false}>
                {capAddOpen && !controlledCapabilities && (
                  <motion.form
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    onSubmit={handleAddCapability}
                    className="flex items-center gap-2"
                  >
                    <label htmlFor={addCapInputId} className="sr-only">
                      New capability name
                    </label>
                    <input
                      id={addCapInputId}
                      type="text"
                      value={newCapName}
                      onChange={(e) => setNewCapName(e.target.value)}
                      placeholder="Capability name..."
                      className="min-h-10 flex-1 min-w-0 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                    <button
                      type="submit"
                      disabled={!newCapName.trim()}
                      className="inline-flex h-10 min-h-10 shrink-0 items-center rounded-full bg-primary px-4 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      Add
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>

              <div className="flex flex-col gap-3">
                {visibleCapabilities.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-4 text-center text-sm leading-normal text-muted-foreground">
                    No matching capabilities
                  </div>
                ) : (
                  visibleCapabilities.map((cap) => {
                    const isSelected = cap.id === activeCapability?.id;
                    return (
                      <motion.button
                        key={cap.id}
                        ref={(el) => {
                          capRefs.current[cap.id] = el;
                        }}
                        type="button"
                        onClick={() => handleSelectCapability(cap)}
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.99 }}
                        aria-pressed={isSelected}
                        className={cn(
                          "relative flex min-h-10 w-full items-center gap-3 rounded-2xl border bg-background p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          isSelected
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "border-border hover:bg-muted/40"
                        )}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId={`cap-active-${layoutIdCap}`}
                            className="absolute inset-0 rounded-2xl border-2 border-primary pointer-events-none"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          />
                        )}
                        <span
                          className={cn(
                            "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "bg-primary/10 text-primary"
                          )}
                        >
                          <Box className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                        </span>
                        <span className="relative z-10 min-w-0 flex-1">
                          <span
                            className={cn(
                              "block truncate text-base leading-normal",
                              isSelected
                                ? "font-semibold text-foreground"
                                : "font-medium text-foreground"
                            )}
                          >
                            {cap.name}
                          </span>
                          <span className="block text-sm leading-normal text-muted-foreground">
                            {cap.issues} Issues
                          </span>
                        </span>
                      </motion.button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Column 3: Features */}
            <div className="relative z-10 flex min-w-72 flex-1 flex-col gap-3">
              <div className="flex items-center justify-between gap-1 rounded-2xl border border-border bg-background p-1.5 shadow-sm">
                <div className="inline-flex items-center gap-1.5 px-2 text-sm font-medium leading-normal text-foreground whitespace-nowrap">
                  <span>Features</span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-sm font-semibold text-secondary-foreground">
                    {visibleFeatures.length}
                  </span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  {!controlledCapabilities && (
                    <button
                      type="button"
                      onClick={() => setFeatAddOpen((prev) => !prev)}
                      aria-label="Add feature"
                      aria-expanded={featAddOpen}
                      className={cn(
                        "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        featAddOpen && "bg-primary/10 text-foreground"
                      )}
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setFeatFilterMode((prev) => (prev === "all" ? "high" : "all"))
                    }
                    aria-label="Filter high-issue features"
                    aria-pressed={featFilterMode === "high"}
                    className={cn(
                      "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      featFilterMode === "high" && "bg-primary/10 text-foreground"
                    )}
                  >
                    <ListFilter className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeatSearchOpen((prev) => !prev)}
                    aria-label="Search features"
                    aria-expanded={featSearchOpen}
                    className={cn(
                      "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      featSearchOpen && "bg-primary/10 text-foreground"
                    )}
                  >
                    <Search className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <AnimatePresence initial={false}>
                {featSearchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="relative"
                  >
                    <label htmlFor={featSearchInputId} className="sr-only">
                      Filter features by name
                    </label>
                    <input
                      id={featSearchInputId}
                      type="text"
                      value={featSearchQuery}
                      onChange={(e) => setFeatSearchQuery(e.target.value)}
                      placeholder="Filter features..."
                      className="min-h-10 w-full rounded-xl border border-input bg-background pl-3.5 pr-10 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                    {featSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setFeatSearchQuery("")}
                        aria-label="Clear feature search"
                        className="absolute right-0.5 top-1/2 inline-flex h-10 min-h-10 min-w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence initial={false}>
                {featAddOpen && !controlledCapabilities && (
                  <motion.form
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    onSubmit={handleAddFeature}
                    className="flex items-center gap-2"
                  >
                    <label htmlFor={addFeatInputId} className="sr-only">
                      New feature name
                    </label>
                    <input
                      id={addFeatInputId}
                      type="text"
                      value={newFeatName}
                      onChange={(e) => setNewFeatName(e.target.value)}
                      placeholder="Feature name..."
                      className="min-h-10 flex-1 min-w-0 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                    <button
                      type="submit"
                      disabled={!newFeatName.trim()}
                      className="inline-flex h-10 min-h-10 shrink-0 items-center rounded-full bg-primary px-4 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      Add
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>

              <div className="flex flex-col gap-3">
                {visibleFeatures.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-4 text-center text-sm leading-normal text-muted-foreground">
                    No matching features
                  </div>
                ) : (
                  visibleFeatures.map((feat) => {
                    const isSelected = feat.id === activeFeature?.id;
                    return (
                      <motion.button
                        key={feat.id}
                        ref={(el) => {
                          featRefs.current[feat.id] = el;
                        }}
                        type="button"
                        onClick={() => handleSelectFeature(feat)}
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.99 }}
                        aria-pressed={isSelected}
                        className={cn(
                          "relative flex min-h-10 w-full items-center gap-3 rounded-2xl border bg-background p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          isSelected
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "border-border hover:bg-muted/40"
                        )}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId={`feat-active-${layoutIdFeat}`}
                            className="absolute inset-0 rounded-2xl border-2 border-primary pointer-events-none"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          />
                        )}
                        <span
                          className={cn(
                            "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary text-secondary-foreground"
                          )}
                        >
                          <CircleDot className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                        </span>
                        <span className="relative z-10 min-w-0 flex-1">
                          <span
                            className={cn(
                              "block truncate text-base leading-normal",
                              isSelected
                                ? "font-semibold text-foreground"
                                : "font-medium text-foreground"
                            )}
                          >
                            {feat.name}
                          </span>
                          <span className="block text-sm leading-normal text-muted-foreground">
                            {feat.issues} Issues
                          </span>
                        </span>
                      </motion.button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom feature issue inspector & counter controls */}
        {activeCapability && activeFeature && (
          <div className="border-t border-border bg-muted/30 p-4 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-sm font-medium leading-normal text-muted-foreground">
                  <span className="text-foreground font-semibold">{productName}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="text-foreground font-semibold">
                    {activeCapability.name}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="rounded-full bg-primary/10 px-3 py-0.5 font-semibold text-foreground">
                    {activeFeature.name}
                  </span>
                </div>
                {activeFeature.summary && (
                  <p className="text-sm leading-normal text-muted-foreground">
                    {activeFeature.summary}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
                  <span>{activeFeature.issues} open issues</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleAdjustIssues(-1)}
                  disabled={activeFeature.issues === 0}
                  aria-label={`Resolve one issue in ${activeFeature.name}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Minus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Resolve</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAdjustIssues(1)}
                  aria-label={`Log one issue in ${activeFeature.name}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Log issue</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </MotionConfig>
  );
}
