import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  ArrowUpRight,
  Rocket,
  Handshake,
  Globe,
  Scan,
  Sliders,
  TrendingUp,
  Workflow,
  Target,
} from "lucide-react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function renderIcon(
  icon: React.ReactNode | React.ComponentType<{ className?: string }> | undefined,
  defaultClassName: string
): React.ReactNode {
  if (!icon) return null;
  if (React.isValidElement(icon)) return icon;
  if (
    typeof icon === "function" ||
    (typeof icon === "object" && icon !== null && "$$typeof" in icon)
  ) {
    const Component = icon as React.ComponentType<{ className?: string }>;
    return <Component className={defaultClassName} />;
  }
  return null;
}

export interface MinimalPricingFeature {
  text: string;
  icon?: React.ReactNode | React.ComponentType<{ className?: string }>;
}

export interface MinimalPricingTierCTA {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "solid" | "outline";
}

export interface MinimalPricingTier {
  id: string;
  name: string;
  quote?: string;
  icon?: React.ReactNode | React.ComponentType<{ className?: string }>;
  price: number | string;
  period?: string;
  features: (MinimalPricingFeature | string)[];
  cta: MinimalPricingTierCTA;
  popular?: boolean;
}

export interface MinimalPricingPlanProps {
  badge?: string;
  badgeHref?: string;
  titlePrefix?: string;
  titleHighlight?: string;
  description?: string;
  tiers?: MinimalPricingTier[];
  footerNote?: React.ReactNode;
  footerHref?: string;
  className?: string;
  onSelectPlan?: (tierId: string) => void;
}

const REFERRAL_URL = "#";

export const defaultTiers: MinimalPricingTier[] = [
  {
    id: "accelerator",
    name: "Accelerator",
    quote: "Ideal for small teams aiming for steady expansion.",
    icon: Rocket,
    price: 2999,
    period: "/month",
    features: [
      { text: "Customized Sales Strategy", icon: Globe },
      { text: "Lead Generation Framework", icon: Scan },
      { text: "Sales Process Audit", icon: Sliders },
      { text: "Monthly Performance Review", icon: TrendingUp },
      { text: "CRM Integration & Automation", icon: Workflow },
      { text: "Intensive Sales Training Program", icon: Target },
    ],
    cta: { label: "Get Started", variant: "outline", href: REFERRAL_URL },
  },
  {
    id: "growth",
    name: "Growth",
    popular: true,
    quote: "Ideal for small teams aiming for steady expansion.",
    icon: Rocket,
    price: 2999,
    period: "/month",
    features: [
      { text: "Customized Sales Strategy", icon: Globe },
      { text: "Lead Generation Framework", icon: Scan },
      { text: "Sales Process Audit", icon: Sliders },
      { text: "Monthly Performance Review", icon: TrendingUp },
      { text: "CRM Integration & Automation", icon: Workflow },
      { text: "Intensive Sales Training Program", icon: Target },
    ],
    cta: { label: "Get Started", variant: "solid", href: REFERRAL_URL },
  },
  {
    id: "enterprise",
    name: "Enterprise",
    quote: "Ideal for small teams aiming for steady expansion.",
    icon: Handshake,
    price: 2999,
    period: "/month",
    features: [
      { text: "Customized Sales Strategy", icon: Globe },
      { text: "Lead Generation Framework", icon: Scan },
      { text: "Sales Process Audit", icon: Sliders },
      { text: "Monthly Performance Review", icon: TrendingUp },
      { text: "CRM Integration & Automation", icon: Workflow },
      { text: "Intensive Sales Training Program", icon: Target },
    ],
    cta: { label: "Get Started", variant: "outline", href: REFERRAL_URL },
  },
];

export function MinimalPricingPlan({
  badge = "Our Plans",
  badgeHref = REFERRAL_URL,
  titlePrefix = "Transparent",
  titleHighlight = "Pricing",
  description = "We understand the critical role a seamless digital storefront plays in driving success, which is why our service is meticulously crafted.",
  tiers = defaultTiers,
  footerNote,
  footerHref = REFERRAL_URL,
  className,
  onSelectPlan,
}: MinimalPricingPlanProps) {
  return (
    <section
      aria-label="Pricing plans"
      className={cn("w-full py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto", className)}
    >
      {/* Header section with brand accent link */}
      <div className="flex flex-col items-start text-left mb-12 sm:mb-14">
        {badgeHref ? (
          <a
            href={badgeHref}
            target={badgeHref.startsWith("http") ? "_blank" : undefined}
            rel={badgeHref.startsWith("http") ? "noopener noreferrer" : undefined}
            className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-purple-600 dark:text-purple-400 tracking-normal mb-3 transition-colors hover:text-purple-700 dark:hover:text-purple-300"
          >
            {badge}
            <ArrowUpRight className="h-4 w-4 stroke-[2] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-purple-600 dark:text-purple-400 tracking-normal mb-3">
            {badge}
            <ArrowUpRight className="h-4 w-4 stroke-[2]" />
          </span>
        )}

        <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-foreground leading-[1.15]">
          <span className="text-muted-foreground/60 font-medium mr-2.5 sm:mr-3">
            {titlePrefix}
          </span>
          <span className="text-foreground font-bold">{titleHighlight}</span>
        </h2>

        {description && (
          <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-lg leading-relaxed font-normal">
            {description}
          </p>
        )}
      </div>

      {/* Pricing cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
        {tiers.map((tier) => {
          const isSolid = tier.cta.variant === "solid";
          const targetHref = tier.cta.href ?? REFERRAL_URL;

          return (
            <article
              key={tier.id}
              className={cn(
                "group relative flex flex-col justify-between rounded-[24px] bg-muted/60 dark:bg-muted/20 p-2 sm:p-2.5 border border-border/70 transition-shadow duration-300 hover:shadow-lg",
                tier.popular && "ring-1 ring-border/80"
              )}
            >
              <div className="flex flex-col flex-1">
                {/* Floating Top Inset Box */}
                <div className="relative rounded-[18px] bg-card p-6 sm:p-7 shadow-sm border border-border/40">
                  <div className="flex h-8 w-8 items-center justify-start text-foreground mb-4">
                    {renderIcon(tier.icon, "h-6 w-6 stroke-[1.75]")}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                    {tier.name}
                  </h3>
                  {tier.quote && (
                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground font-normal leading-relaxed">
                      "{tier.quote}"
                    </p>
                  )}
                </div>

                {/* Features list */}
                <div className="px-5 sm:px-6 pt-7 pb-4 flex-1">
                  <ul className="space-y-3.5" role="list">
                    {tier.features.map((feat, idx) => {
                      const item = typeof feat === "string" ? { text: feat } : feat;
                      return (
                        <li
                          key={idx}
                          className="flex items-center gap-3 text-xs sm:text-sm text-foreground/80 font-normal"
                        >
                          <span
                            className="flex h-4 w-4 shrink-0 items-center justify-center text-muted-foreground"
                            aria-hidden="true"
                          >
                            {renderIcon(item.icon, "h-4 w-4 stroke-[1.75]")}
                          </span>
                          <span className="leading-snug">{item.text}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* Price & CTA action footer */}
              <footer className="px-5 sm:px-6 pt-3 pb-4 flex items-center justify-between gap-4 border-t border-border/30">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                    {typeof tier.price === "number" ? `$${tier.price}` : tier.price}
                  </span>
                  {tier.period && (
                    <span className="text-xs sm:text-sm font-medium text-muted-foreground">
                      {tier.period}
                    </span>
                  )}
                </div>

                <a
                  href={targetHref}
                  target={targetHref.startsWith("http") ? "_blank" : undefined}
                  rel={targetHref.startsWith("http") ? "noopener noreferrer" : undefined}
                  onClick={() => {
                    if (tier.cta.onClick || onSelectPlan) {
                      tier.cta.onClick?.();
                      onSelectPlan?.(tier.id);
                    }
                  }}
                  className={cn(
                    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-xs sm:text-sm font-medium transition-colors transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    isSolid
                      ? "bg-foreground text-background hover:bg-foreground/90 shadow-sm"
                      : "border border-border bg-card/90 hover:bg-card text-foreground shadow-2xs"
                  )}
                >
                  {tier.cta.label}
                </a>
              </footer>
            </article>
          );
        })}
      </div>

      {/* Footer referral discovery link */}
      <div className="mt-12 text-center text-xs text-muted-foreground">
        {footerNote ?? (
          <>
            Looking for more verified components or custom templates?{" "}
            <a
              href={footerHref}
              target={footerHref.startsWith("http") ? "_blank" : undefined}
              rel={footerHref.startsWith("http") ? "noopener noreferrer" : undefined}
              className="font-medium text-foreground underline underline-offset-4 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
            >
              Explore the component directory on 21st.dev ↗
            </a>
          </>
        )}
      </div>
    </section>
  );
}

export default MinimalPricingPlan;
