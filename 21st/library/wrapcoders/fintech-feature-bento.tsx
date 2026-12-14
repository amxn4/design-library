"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import { Check, Clock, Globe, Zap } from "lucide-react";

/**
 * Combines conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Regional settlement node displayed on the global network map card.
 */
export interface SettlementRegionNode {
  /** Unique identifier for the regional hub. */
  id: string;
  /** City or hub display name. */
  city: string;
  /** Simulated round-trip latency in milliseconds. */
  latencyMs: number;
  /** Horizontal coordinate percentage (0 to 100) inside the SVG viewBox. */
  x: number;
  /** Vertical coordinate percentage (0 to 100) inside the SVG viewBox. */
  y: number;
}

/**
 * Clearing speed tier options for the semi-circle settlement gauge card.
 */
export type SettlementSpeedTier = "Standard" | "Fast" | "Instant";

/**
 * Licensed jurisdiction option for the compliance seal card.
 */
export interface ComplianceJurisdiction {
  /** Short region code such as US, EU, UK, or SG. */
  code: string;
  /** Regulatory framework or license label. */
  framework: string;
}

/**
 * Currency row displayed inside the 24/7 desk converter card.
 */
export interface DeskCurrencyOption {
  /** ISO currency code. */
  code: string;
  /** Full currency name. */
  name: string;
  /** Currency symbol. */
  symbol: string;
  /** Conversion rate relative to 1,000 USD base. */
  ratePerThousand: number;
}

/**
 * Props for the FintechFeatureBento component.
 */
export interface FintechFeatureBentoProps {
  /** Small eyebrow label above the left-aligned heading. */
  eyebrow?: string;
  /** Main left-aligned section heading. */
  title?: string;
  /** Regional nodes displayed on the settlement network card. */
  regions?: SettlementRegionNode[];
  /** Compliance jurisdictions displayed on the licensed seal card. */
  jurisdictions?: ComplianceJurisdiction[];
  /** Currency options rendered inside the tilted phone converter card. */
  currencies?: DeskCurrencyOption[];
  /** Initial active regional node identifier. */
  defaultRegionId?: string;
  /** Initial active settlement speed tier. */
  defaultSpeed?: SettlementSpeedTier;
  /** Initial active compliance jurisdiction code. */
  defaultJurisdictionCode?: string;
  /** Initial active currency code in the mobile converter. */
  defaultCurrencyCode?: string;
  /** Additional class names applied to the outer section element. */
  className?: string;
  /** Callback invoked when a regional node is selected. */
  onSelectRegion?: (region: SettlementRegionNode) => void;
  /** Callback invoked when the settlement speed tier changes. */
  onSelectSpeed?: (speed: SettlementSpeedTier) => void;
  /** Callback invoked when a compliance jurisdiction pill is selected. */
  onSelectJurisdiction?: (jurisdiction: ComplianceJurisdiction) => void;
  /** Callback invoked when a currency row or Apply button is triggered. */
  onApplyCurrency?: (currency: DeskCurrencyOption) => void;
}

const DEFAULT_REGIONS: SettlementRegionNode[] = [
  { id: "new-york", city: "New York", latencyMs: 14, x: 42, y: 34 },
  { id: "london", city: "London", latencyMs: 16, x: 82, y: 22 },
  { id: "frankfurt", city: "Frankfurt", latencyMs: 18, x: 102, y: 36 },
  { id: "singapore", city: "Singapore", latencyMs: 24, x: 136, y: 64 },
  { id: "tokyo", city: "Tokyo", latencyMs: 29, x: 152, y: 32 },
];

const DEFAULT_JURISDICTIONS: ComplianceJurisdiction[] = [
  { code: "US", framework: "FinCEN MSB" },
  { code: "EU", framework: "MiCA EMI" },
  { code: "UK", framework: "FCA Auth" },
  { code: "SG", framework: "MAS MPI" },
];

const DEFAULT_CURRENCIES: DeskCurrencyOption[] = [
  { code: "USD", name: "US Dollar", symbol: "$", ratePerThousand: 1000 },
  { code: "EUR", name: "Euro", symbol: "€", ratePerThousand: 924 },
  { code: "GBP", name: "Pound", symbol: "£", ratePerThousand: 788 },
];

const SPEED_OPTIONS: {
  tier: SettlementSpeedTier;
  angleDeg: number;
  etaLabel: string;
}[] = [
  { tier: "Standard", angleDeg: -56, etaLabel: "1 to 2 days" },
  { tier: "Fast", angleDeg: 6, etaLabel: "Under 15m" },
  { tier: "Instant", angleDeg: 58, etaLabel: "Under 10s" },
];

const MAP_DOT_POINTS: [number, number][] = [
  // North America cluster
  [18, 22], [26, 20], [34, 20], [42, 22], [50, 24],
  [22, 28], [30, 28], [38, 30], [46, 30],
  [26, 36], [34, 36], [42, 38], [36, 44],
  // South America cluster
  [44, 54], [52, 56], [48, 62], [56, 64], [50, 70], [46, 76],
  // Europe cluster
  [78, 20], [86, 18], [94, 20], [102, 20],
  [82, 26], [90, 26], [98, 26], [106, 28], [92, 34], [100, 34],
  // Africa cluster
  [84, 44], [92, 44], [100, 48], [88, 52], [96, 56], [92, 64],
  // Asia cluster
  [114, 22], [122, 20], [130, 20], [138, 22], [146, 24], [154, 26],
  [118, 28], [126, 28], [134, 28], [142, 30], [150, 32],
  [122, 36], [130, 36], [138, 38], [146, 40], [132, 46], [138, 54], [136, 64],
  // Oceania cluster
  [146, 66], [154, 70], [144, 74],
];

/**
 * Asymmetric 2x2 fintech feature bento grid with interactive settlement network, speed gauge, compliance seal, and 24/7 desk stages.
 */
export function FintechFeatureBento({
  eyebrow = "Settlement infrastructure",
  title = "Move funds across borders faster",
  regions = DEFAULT_REGIONS,
  jurisdictions = DEFAULT_JURISDICTIONS,
  currencies = DEFAULT_CURRENCIES,
  defaultRegionId = "frankfurt",
  defaultSpeed = "Instant",
  defaultJurisdictionCode = "EU",
  defaultCurrencyCode = "EUR",
  className,
  onSelectRegion,
  onSelectSpeed,
  onSelectJurisdiction,
  onApplyCurrency,
}: FintechFeatureBentoProps) {
  const safeRegions = regions.length > 0 ? regions : DEFAULT_REGIONS;
  const safeJurisdictions =
    jurisdictions.length > 0 ? jurisdictions : DEFAULT_JURISDICTIONS;
  const safeCurrencies =
    currencies.length > 0 ? currencies : DEFAULT_CURRENCIES;

  const [activeRegionId, setActiveRegionId] = React.useState<string>(
    () =>
      safeRegions.find((r) => r.id === defaultRegionId)?.id ?? safeRegions[0].id
  );
  const [activeSpeed, setActiveSpeed] =
    React.useState<SettlementSpeedTier>(defaultSpeed);
  const [activeJurisdictionCode, setActiveJurisdictionCode] =
    React.useState<string>(
      () =>
        safeJurisdictions.find((j) => j.code === defaultJurisdictionCode)
          ?.code ?? safeJurisdictions[0].code
    );
  const [activeCurrencyCode, setActiveCurrencyCode] = React.useState<string>(
    () =>
      safeCurrencies.find((c) => c.code === defaultCurrencyCode)?.code ??
      safeCurrencies[0].code
  );
  const [appliedCurrency, setAppliedCurrency] = React.useState<string | null>(
    null
  );

  React.useEffect(() => {
    if (safeRegions.some((r) => r.id === defaultRegionId)) {
      setActiveRegionId(defaultRegionId);
    }
  }, [defaultRegionId, safeRegions]);

  React.useEffect(() => {
    setActiveSpeed(defaultSpeed);
  }, [defaultSpeed]);

  React.useEffect(() => {
    if (safeJurisdictions.some((j) => j.code === defaultJurisdictionCode)) {
      setActiveJurisdictionCode(defaultJurisdictionCode);
    }
  }, [defaultJurisdictionCode, safeJurisdictions]);

  React.useEffect(() => {
    if (safeCurrencies.some((c) => c.code === defaultCurrencyCode)) {
      setActiveCurrencyCode(defaultCurrencyCode);
    }
  }, [defaultCurrencyCode, safeCurrencies]);

  React.useEffect(() => {
    if (!appliedCurrency) return;
    const timer = window.setTimeout(() => setAppliedCurrency(null), 1200);
    return () => window.clearTimeout(timer);
  }, [appliedCurrency]);

  const activeRegion =
    safeRegions.find((r) => r.id === activeRegionId) ?? safeRegions[0];
  const activeSpeedConfig =
    SPEED_OPTIONS.find((s) => s.tier === activeSpeed) ?? SPEED_OPTIONS[2];
  const activeJurisdiction =
    safeJurisdictions.find((j) => j.code === activeJurisdictionCode) ??
    safeJurisdictions[0];
  const activeCurrency =
    safeCurrencies.find((c) => c.code === activeCurrencyCode) ??
    safeCurrencies[0];

  const handleSelectRegion = (region: SettlementRegionNode) => {
    setActiveRegionId(region.id);
    onSelectRegion?.(region);
  };

  const handleSelectSpeed = (tier: SettlementSpeedTier) => {
    setActiveSpeed(tier);
    onSelectSpeed?.(tier);
  };

  const handleSelectJurisdiction = (jurisdiction: ComplianceJurisdiction) => {
    setActiveJurisdictionCode(jurisdiction.code);
    onSelectJurisdiction?.(jurisdiction);
  };

  const handleSelectCurrency = (currency: DeskCurrencyOption) => {
    setActiveCurrencyCode(currency.code);
  };

  const handleApplyCurrency = () => {
    setAppliedCurrency(activeCurrency.code);
    onApplyCurrency?.(activeCurrency);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        className={cn(
          "w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16",
          className
        )}
      >
        <header className="mb-8 max-w-2xl space-y-2 text-left">
          {eyebrow && (
            <p className="text-xs font-medium text-primary">{eyebrow}</p>
          )}
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            {title}
          </h2>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Card 1: Global settlement network */}
          <article className="lg:col-span-7 rounded-2xl border border-border bg-card text-card-foreground p-7 flex flex-col justify-between gap-5 min-h-[290px] transition-colors duration-200 hover:border-foreground/20">
            <div className="relative h-44 w-full overflow-hidden rounded-xl border border-border/70 bg-muted/25 px-3 py-2.5 flex flex-col justify-between gap-1.5">
              <div className="relative h-28 w-full shrink-0">
                <svg
                  viewBox="0 0 180 84"
                  preserveAspectRatio="xMidYMid meet"
                  aria-hidden="true"
                  className="h-full w-full"
                >
                  {MAP_DOT_POINTS.map(([cx, cy], idx) => (
                    <circle
                      key={idx}
                      cx={cx}
                      cy={cy}
                      r="1.35"
                      className="fill-border"
                    />
                  ))}

                  {safeRegions.map((node) => {
                    const isActive = node.id === activeRegion.id;
                    const midX = (90 + node.x) / 2;
                    const midY = Math.min(42, node.y) - 10;
                    return (
                      <g key={node.id}>
                        <path
                          d={`M 90 42 Q ${midX} ${midY} ${node.x} ${node.y}`}
                          fill="none"
                          className={cn(
                            "transition-colors duration-200",
                            isActive ? "stroke-primary" : "stroke-border"
                          )}
                          strokeWidth={isActive ? "1.2" : "0.7"}
                          strokeDasharray={isActive ? undefined : "2 2"}
                        />
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={isActive ? "2.8" : "2"}
                          className={cn(
                            "transition-colors duration-200",
                            isActive
                              ? "fill-primary"
                              : "fill-card stroke-muted-foreground"
                          )}
                          strokeWidth="0.8"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Central Globe Hub */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-primary/30 bg-primary text-primary-foreground shadow-sm"
                >
                  <Globe className="h-4 w-4" />
                </div>
              </div>

              {/* Regional Latency Chips */}
              <div className="flex shrink-0 flex-wrap items-center justify-center gap-1">
                {safeRegions.map((node) => {
                  const isActive = node.id === activeRegion.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectRegion(node)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        isActive
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span>{node.city}</span>
                      <span className="opacity-75">{node.latencyMs}ms</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Global settlement network
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Route transfers across regional clearing hubs with real-time node visibility.
              </p>
            </div>
          </article>

          {/* Card 2: Fast settlement gauge */}
          <article className="lg:col-span-5 rounded-2xl border border-border bg-card text-card-foreground p-7 flex flex-col justify-between gap-5 min-h-[290px] transition-colors duration-200 hover:border-foreground/20">
            <div className="relative h-44 w-full overflow-hidden rounded-xl border border-border/70 bg-muted/25 p-3 flex flex-col items-center justify-between">
              <div className="relative flex w-full flex-1 items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute left-3 top-1 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm"
                >
                  <Zap className="h-4 w-4" />
                </div>

                <svg
                  viewBox="0 0 200 110"
                  fill="none"
                  aria-hidden="true"
                  className="h-28 w-48"
                >
                  {/* Base semi-circle arc */}
                  <path
                    d="M 26 92 A 74 74 0 0 1 174 92"
                    className="stroke-border"
                    strokeWidth="16"
                    strokeLinecap="round"
                  />
                  {/* Active speed arc */}
                  <motion.path
                    initial={false}
                    d="M 26 92 A 74 74 0 0 1 174 92"
                    className="stroke-primary"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeDasharray="232"
                    animate={{
                      strokeDashoffset:
                        activeSpeed === "Standard"
                          ? 156
                          : activeSpeed === "Fast"
                            ? 86
                            : 18,
                    }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  />
                  {/* Animated gauge needle */}
                  <g transform="translate(100, 92)">
                    <motion.g
                      initial={false}
                      animate={{ rotate: activeSpeedConfig.angleDeg }}
                      transition={{ type: "spring", stiffness: 220, damping: 22 }}
                    >
                      <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="-58"
                        className="stroke-foreground"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </motion.g>
                  </g>
                  <circle cx="100" cy="92" r="5" className="fill-primary" />
                </svg>
              </div>

              <div className="flex items-center gap-1.5">
                {SPEED_OPTIONS.map((option) => {
                  const isActive = option.tier === activeSpeed;
                  return (
                    <button
                      key={option.tier}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectSpeed(option.tier)}
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        isActive
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {option.tier}
                    </button>
                  );
                })}
                <span className="ml-1 font-mono text-[10px] text-muted-foreground">
                  {activeSpeedConfig.etaLabel}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Fast settlement, predictable rates
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Select clearing speed per transfer with transparent settlement windows.
              </p>
            </div>
          </article>

          {/* Card 3: Multi-region compliance */}
          <article className="lg:col-span-5 rounded-2xl border border-border bg-card text-card-foreground p-7 flex flex-col justify-between gap-5 min-h-[290px] transition-colors duration-200 hover:border-foreground/20">
            <div className="relative h-44 w-full overflow-hidden rounded-xl border border-border/70 bg-muted/25 p-3 flex flex-col items-center justify-between">
              <div className="relative flex flex-1 items-center justify-center">
                <svg
                  viewBox="0 0 160 120"
                  fill="none"
                  aria-hidden="true"
                  className="h-28 w-36"
                >
                  {/* Rosette seal outer silhouette */}
                  <path
                    d="M80 12 L91 19 L104 16 L110 28 L123 31 L122 44 L132 54 L125 65 L130 78 L118 84 L117 97 L104 97 L95 107 L80 102 L65 107 L56 97 L43 97 L42 84 L30 78 L35 65 L28 54 L38 44 L37 31 L50 28 L56 16 L69 19 Z"
                    className="fill-muted stroke-border"
                    strokeWidth="1.5"
                  />
                  {/* Inner licensed badge circle */}
                  <circle
                    cx="80"
                    cy="59"
                    r="28"
                    className="fill-primary stroke-card"
                    strokeWidth="2.5"
                  />
                  {/* Ribbon banner */}
                  <polygon
                    points="38,84 122,84 116,96 122,106 38,106 44,96"
                    className="fill-card stroke-border"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                  <text
                    x="80"
                    y="98"
                    textAnchor="middle"
                    className="fill-foreground font-sans text-[10px] font-semibold tracking-wide"
                  >
                    Licensed
                  </text>
                </svg>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[58%] flex h-8 w-8 items-center justify-center rounded-full text-primary-foreground"
                >
                  <Check className="h-5 w-5 stroke-[2.5]" />
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {safeJurisdictions.map((item) => {
                  const isActive = item.code === activeJurisdiction.code;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectJurisdiction(item)}
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        isActive
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {item.code}
                    </button>
                  );
                })}
                <span className="ml-1 font-mono text-[10px] text-muted-foreground">
                  {activeJurisdiction.framework}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Multi-region compliance
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Operate across regulated jurisdictions with localized clearing permissions.
              </p>
            </div>
          </article>

          {/* Card 4: Desk availability */}
          <article className="lg:col-span-7 rounded-2xl border border-border bg-card text-card-foreground p-7 flex flex-col justify-between gap-5 min-h-[290px] transition-colors duration-200 hover:border-foreground/20">
            <div className="relative h-44 w-full overflow-hidden rounded-xl border border-border/70 bg-muted/25 p-4 flex items-center justify-between gap-4">
              {/* Left 24/7 watermark + clock status */}
              <div className="relative flex flex-col items-start justify-center pl-2">
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground shadow-sm">
                  <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>Desk open</span>
                </div>
                <span
                  aria-hidden="true"
                  className="text-5xl sm:text-6xl font-bold tracking-tight text-muted-foreground/25 select-none leading-none"
                >
                  24/7
                </span>
              </div>

              {/* Right tilted mobile currency converter */}
              <div className="relative mr-1 sm:mr-3 w-48 shrink-0 -rotate-2 rounded-xl border border-border bg-card p-2.5 shadow-md">
                <div className="mb-1.5 flex items-center justify-between border-b border-border/80 pb-1">
                  <span className="text-[10px] font-semibold text-foreground">
                    Exchange
                  </span>
                  <span className="font-mono text-[9px] text-muted-foreground">
                    1,000 USD
                  </span>
                </div>

                <div className="space-y-0.5">
                  {safeCurrencies.map((currency) => {
                    const isSelected = currency.code === activeCurrency.code;
                    return (
                      <button
                        key={currency.code}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectCurrency(currency)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-md border px-2 py-0.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          isSelected
                            ? "border-primary/50 bg-muted/70 text-foreground"
                            : "border-transparent hover:bg-muted/40 text-muted-foreground"
                        )}
                      >
                        <span className="text-[10px] font-medium text-foreground">
                          {currency.code}
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                          {currency.symbol}
                          {currency.ratePerThousand.toLocaleString()}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleApplyCurrency}
                  className="mt-1.5 w-full rounded-md bg-primary px-2 py-1 text-[10px] font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {appliedCurrency === activeCurrency.code
                    ? `Converted to ${activeCurrency.code}`
                    : `Apply ${activeCurrency.code}`}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Available 24/7 on every desk
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Convert currencies and schedule payouts anytime from web or mobile.
              </p>
            </div>
          </article>
        </div>
      </section>
    </MotionConfig>
  );
}
