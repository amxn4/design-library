"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

export type BillingCycle = "monthly" | "annual";

export interface PricingTier {
  id: string;
  name: string;
  description?: string;
  monthlyPrice: number;
  annualPrice: number;
  ctaLabel: string;
  badge?: string;
  highlighted?: boolean;
  features: string[];
}

export interface PrismPricingMonolithsProps {
  /** Pricing tiers rendered as optical monolith slabs. */
  tiers?: PricingTier[];
  /** Initial billing cycle. */
  defaultBilling?: BillingCycle;
  /** Initially focused / prism-framed tier id. */
  defaultSelectedId?: string;
  /** Small annual discount badge shown next to the Annual label. */
  annualBadge?: string;
  /** Optional eyebrow caption above toggle. */
  eyebrow?: string;
  /** Callback fired when a tier CTA button is clicked. */
  onSelectTier?: (tier: PricingTier, billing: BillingCycle) => void;
  /** Optional container classes. */
  className?: string;
}

const DEFAULT_TIERS: PricingTier[] = [
  {
    id: "starter",
    name: "Starter",
    description: "For solo experiments & prototypes",
    monthlyPrice: 0,
    annualPrice: 0,
    ctaLabel: "Select Starter",
    features: [
      "Up to 3 active scenes",
      "Core React & Tailwind components",
      "Light & dark theme tokens",
      "MIT personal license",
    ],
  },
  {
    id: "studio",
    name: "Studio",
    description: "For product teams shipping flagship UI",
    monthlyPrice: 59,
    annualPrice: 49,
    ctaLabel: "Select Studio",
    badge: "Popular",
    highlighted: true,
    features: [
      "Unlimited production scenes",
      "Custom WebGL2 & GLSL shaders",
      "Framer Motion physics presets",
      "Commercial team license",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For design systems at scale",
    monthlyPrice: 229,
    annualPrice: 189,
    ctaLabel: "Select Enterprise",
    features: [
      "Private component registry",
      "Dedicated shader architecture audit",
      "Priority engineering SLA",
      "SSO & annual invoice billing",
    ],
  },
];

export function PrismPricingMonoliths({
  tiers = DEFAULT_TIERS,
  defaultBilling = "annual",
  defaultSelectedId,
  annualBadge = "Save 17%",
  eyebrow,
  onSelectTier,
  className = "",
}: PrismPricingMonolithsProps): React.ReactElement {
  const initialFocus =
    defaultSelectedId ??
    tiers.find((t) => t.highlighted)?.id ??
    tiers[Math.min(1, tiers.length - 1)]?.id ??
    "";

  const [billing, setBilling] = useState<BillingCycle>(defaultBilling);
  const [activePlanId, setActivePlanId] = useState<string>(initialFocus);
  const [selectedNotice, setSelectedNotice] = useState<string | null>(null);
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0.4, y: -0.35 });

  const handleSelectPlan = (tier: PricingTier) => {
    setActivePlanId(tier.id);
    const price = billing === "annual" ? tier.annualPrice : tier.monthlyPrice;
    setSelectedNotice(`${tier.name} · $${price}/mo (${billing})`);
    onSelectTier?.(tier, billing);
    window.setTimeout(() => {
      setSelectedNotice(null);
    }, 2400);
  };

  return (
    <div
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        setTilt({ x: nx, y: ny });
      }}
      className={`relative flex min-h-[620px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-border bg-background px-4 py-6 text-foreground select-none sm:px-6 md:py-8 ${className}`}
    >
      {/* Sun-drenched architectural skylight bands (light mode) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 dark:opacity-10"
        style={{
          background:
            "linear-gradient(126deg, rgba(226,223,214,0.68) 0%, rgba(246,245,241,0.1) 24%, rgba(215,212,202,0.52) 41%, rgba(252,251,248,0.85) 58%, rgba(220,217,208,0.55) 79%, rgba(247,246,242,0.2) 100%)",
        }}
      />
      {/* Subtle dark architectural ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden dark:block"
        style={{
          background:
            "radial-gradient(circle at 50% 25%, rgba(56,189,248,0.12) 0%, rgba(167,139,250,0.06) 38%, rgba(9,11,16,0) 74%)",
        }}
      />

      {eyebrow && (
        <div className="pointer-events-none absolute top-4 left-6 font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          {eyebrow}
        </div>
      )}

      {selectedNotice && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-4 right-6 z-30 rounded-full border border-border bg-primary px-3.5 py-1.5 font-mono text-[11px] font-medium text-primary-foreground shadow-lg"
        >
          Selected: {selectedNotice}
        </motion.div>
      )}

      {/* Segmented frosted-glass MONTHLY / ANNUAL toggle */}
      <div
        role="group"
        aria-label="Billing cycle"
        className="relative z-20 mb-5 inline-flex items-center rounded-full border border-border bg-card/70 p-1 shadow-sm backdrop-blur-xl"
      >
        {(["monthly", "annual"] as BillingCycle[]).map((cycle) => {
          const isCurrent = billing === cycle;
          return (
            <button
              key={cycle}
              type="button"
              aria-pressed={isCurrent}
              onClick={() => setBilling(cycle)}
              className="relative flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isCurrent && (
                <motion.span
                  layoutId="prism-billing-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="absolute inset-0 rounded-full border border-border/60 bg-background shadow-sm dark:bg-primary"
                />
              )}
              <span
                className={`relative z-10 ${
                  isCurrent
                    ? "text-foreground dark:text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {cycle}
              </span>
              {cycle === "annual" && annualBadge && (
                <span className="relative z-10 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9.5px] font-bold tracking-normal text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-600">
                  {annualBadge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Frosted-vellum & optical-prism pricing monoliths */}
      <div className="relative z-20 grid w-full max-w-[940px] grid-cols-1 items-center gap-4 md:grid-cols-3 lg:gap-6">
        {tiers.map((tier) => {
          const isHero = activePlanId === tier.id;
          const price = billing === "annual" ? tier.annualPrice : tier.monthlyPrice;
          const prismAngle = Math.round(125 + tilt.x * 38 + tilt.y * 24);

          return (
            <motion.div
              key={tier.id}
              tabIndex={0}
              role="button"
              aria-pressed={isHero}
              aria-label={`Highlight ${tier.name} plan`}
              onClick={() => setActivePlanId(tier.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActivePlanId(tier.id);
                }
              }}
              animate={{
                y: isHero ? -8 : 4,
                scale: isHero ? 1.02 : 0.97,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              style={{
                transformPerspective: 1000,
                rotateY: isHero ? tilt.x * 4 : tilt.x * 1.4,
                rotateX: isHero ? -tilt.y * 3 : -tilt.y * 1.1,
              }}
              className="relative cursor-pointer rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {/* Soft rainbow prism floor caustic beneath elevated monolith */}
              {isHero && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute -bottom-5 left-1/2 h-12 w-[90%] -translate-x-1/2 rounded-full opacity-85 blur-xl dark:opacity-50"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(125,211,252,0.68), rgba(244,114,182,0.58), rgba(251,191,36,0.65), rgba(56,189,248,0.62))",
                  }}
                />
              )}

              {/* Thick crystal chamfered optical-prism frame for active tier */}
              <div
                className={`relative rounded-[20px] transition-all duration-300 ${isHero ? "p-[8px]" : "p-0"}`}
                style={
                  isHero
                    ? {
                        background: `linear-gradient(${prismAngle}deg, rgba(255,255,255,0.96) 0%, rgba(186,230,253,0.78) 22%, rgba(253,224,71,0.68) 44%, rgba(244,114,182,0.68) 68%, rgba(103,232,249,0.78) 88%, rgba(255,255,255,0.95) 100%)`,
                        boxShadow:
                          "0 24px 52px rgba(24, 22, 18, 0.16), inset 0 1px 1px rgba(255,255,255,0.95), inset 0 -1px 2px rgba(255,255,255,0.8)",
                      }
                    : {
                        boxShadow: "0 14px 34px rgba(24, 22, 18, 0.08)",
                      }
                }
              >
                <div
                  className={`relative flex flex-col justify-between overflow-hidden rounded-[14px] border px-5 text-card-foreground backdrop-blur-2xl ${
                    isHero
                      ? "min-h-[340px] border-border/80 bg-card/90 py-6"
                      : "min-h-[312px] border-border bg-card/70 py-5 hover:bg-card/85"
                  }`}
                >
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-white/50 blur-xl dark:bg-white/10"
                  />

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sans text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                        {tier.name}
                      </span>
                      {tier.badge && (
                        <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[10px] font-semibold text-secondary-foreground">
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex items-baseline gap-1.5">
                      <motion.span
                        key={`${tier.id}-${billing}`}
                        initial={{ opacity: 0.4, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="font-sans text-[40px] leading-none font-semibold tracking-[-0.04em] text-foreground lg:text-[44px]"
                      >
                        ${price}
                      </motion.span>
                      <span className="text-xs font-medium text-muted-foreground">/mo</span>
                    </div>

                    {tier.description && (
                      <p className="mt-1.5 text-xs text-muted-foreground">{tier.description}</p>
                    )}

                    <div className="my-3.5 h-px w-full bg-border" />

                    <ul className="space-y-2">
                      {tier.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-center gap-2 text-[12.5px] font-medium leading-snug text-foreground/90"
                        >
                          <Check className="h-3.5 w-3.5 shrink-0 text-primary dark:text-emerald-400" strokeWidth={2.2} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5">
                    <button
                      type="button"
                      aria-label={`${tier.ctaLabel} (${tier.name}, $${price} per month)`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPlan(tier);
                      }}
                      className={`w-full cursor-pointer rounded-full py-2 text-[12px] font-semibold tracking-wide transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isHero
                          ? "bg-primary text-primary-foreground shadow-md hover:opacity-90"
                          : "border border-border bg-secondary/80 text-secondary-foreground hover:bg-primary hover:text-primary-foreground"
                      }`}
                    >
                      {tier.ctaLabel}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default PrismPricingMonoliths;