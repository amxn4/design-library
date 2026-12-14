import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  ArrowUpRight,
  Star,
  Rocket,
  CreditCard,
  Lock,
  Coins,
  TrendingUp,
  QrCode,
  Users,
  Zap,
  Cloud,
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

export interface SplitHeroFeature {
  text: string;
  icon?: React.ReactNode | React.ComponentType<{ className?: string }>;
}

export interface ClientProof {
  avatars: string[];
  rating: number;
  label: string;
}

export interface SplitHeroPricingProps {
  badge?: string;
  badgeHref?: string;
  title?: string;
  description?: string;
  clientProof?: ClientProof;
  tag?: string;
  planName?: string;
  planDescription?: string;
  monthlyPrice?: number | string;
  yearlyPrice?: number | string;
  defaultYearly?: boolean;
  discountBadge?: string;
  features?: (SplitHeroFeature | string)[];
  ctaLabel?: string;
  ctaHref?: string;
  footerNote?: React.ReactNode;
  footerHref?: string;
  className?: string;
  onSelectPlan?: (billingPeriod: "monthly" | "yearly") => void;
}

const defaultAvatars = [
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23f3e8ff'/%3E%3Cpath d='M20 80c0-14 11-22 20-22s20 8 20 22' fill='%237c3aed'/%3E%3Crect x='34' y='46' width='12' height='14' rx='4' fill='%23fcd34d'/%3E%3Cpath d='M22 36c0-12 8-20 18-20s18 8 18 20c0 14-6 24-6 24H28s-6-10-6-24z' fill='%23451a03'/%3E%3Ccircle cx='40' cy='36' r='16' fill='%23fde68a'/%3E%3Cpath d='M24 32c4-10 12-14 24-12 6 1 8 4 8 4s-6-2-12 0c-8 3-12 6-20 8z' fill='%23451a03'/%3E%3Ccircle cx='34' cy='36' r='2' fill='%231f2937'/%3E%3Ccircle cx='46' cy='36' r='2' fill='%231f2937'/%3E%3Cpath d='M36 43q4 3 8 0' stroke='%231f2937' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E",
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23e0f2fe'/%3E%3Cpath d='M18 80c0-14 12-22 22-22s22 8 22 22' fill='%230284c7'/%3E%3Crect x='34' y='46' width='12' height='14' rx='4' fill='%23fed7aa'/%3E%3Ccircle cx='40' cy='35' r='17' fill='%23fed7aa'/%3E%3Cpath d='M23 32c0-11 8-18 17-18s17 7 17 18c0 2-1 4-2 4-2-8-6-13-15-13s-13 5-15 13c-1 0-2-2-2-4z' fill='%231e293b'/%3E%3Crect x='28' y='32' width='10' height='7' rx='2' stroke='%231e293b' stroke-width='1.5' fill='none'/%3E%3Crect x='42' y='32' width='10' height='7' rx='2' stroke='%231e293b' stroke-width='1.5' fill='none'/%3E%3Cline x1='38' y1='35' x2='42' y2='35' stroke='%231e293b' stroke-width='1.5'/%3E%3Ccircle cx='33' cy='35.5' r='1.5' fill='%231e293b'/%3E%3Ccircle cx='47' cy='35.5' r='1.5' fill='%231e293b'/%3E%3Cpath d='M32 42c2 5 14 5 16 0' stroke='%23334155' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E",
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23fef3c7'/%3E%3Cpath d='M18 80c0-14 12-22 22-22s22 8 22 22' fill='%23ea580c'/%3E%3Crect x='34' y='46' width='12' height='14' rx='4' fill='%23fcd34d'/%3E%3Ccircle cx='40' cy='32' r='22' fill='%2378350f'/%3E%3Ccircle cx='40' cy='36' r='16' fill='%23fcd34d'/%3E%3Ccircle cx='30' cy='22' r='5' fill='%2378350f'/%3E%3Ccircle cx='39' cy='20' r='5' fill='%2378350f'/%3E%3Ccircle cx='48' cy='22' r='5' fill='%2378350f'/%3E%3Ccircle cx='34' cy='36' r='2' fill='%231f2937'/%3E%3Ccircle cx='46' cy='36' r='2' fill='%231f2937'/%3E%3Cpath d='M36 43q4 3 8 0' stroke='%231f2937' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E",
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23dcfce7'/%3E%3Cpath d='M18 80c0-14 12-22 22-22s22 8 22 22' fill='%23059669'/%3E%3Crect x='34' y='46' width='12' height='14' rx='4' fill='%23fed7aa'/%3E%3Ccircle cx='40' cy='35' r='17' fill='%23fed7aa'/%3E%3Cpath d='M23 30c2-12 9-16 17-16s17 5 17 14c0 3-1 4-3 4-2-7-5-10-14-10s-13 4-15 10c-1 0-2-1-2-2z' fill='%23292524'/%3E%3Ccircle cx='33' cy='35' r='2' fill='%231c1917'/%3E%3Ccircle cx='47' cy='35' r='2' fill='%231c1917'/%3E%3Cpath d='M35 43q5 3 10 0' stroke='%231c1917' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E",
];

const defaultFeatures: SplitHeroFeature[] = [
  { text: "Card Processing", icon: CreditCard },
  { text: "Data Encryption", icon: Lock },
  { text: "Currency Exchange", icon: Coins },
  { text: "Sales Insights", icon: TrendingUp },
  { text: "QR Payments", icon: QrCode },
  { text: "Multi-User Access", icon: Users },
  { text: "Payment Alerts", icon: Zap },
  { text: "Cloud Backup", icon: Cloud },
];

export function SplitHeroPricing({
  badge = "Our Plans",
  badgeHref = "#plans",
  title = "Flexible plans built for every stage of growth",
  description = "Get the features you need to process faster and operate smarter.",
  clientProof = {
    avatars: defaultAvatars,
    rating: 5,
    label: "Trusted by 1,200+ finance teams",
  },
  tag = "All In One",
  planName = "Payment Suite",
  planDescription = "Ideal for small teams aiming for steady expansion.",
  monthlyPrice = 29,
  yearlyPrice = 23,
  defaultYearly = false,
  discountBadge = "Save 20%",
  features = defaultFeatures,
  ctaLabel = "Get Started",
  ctaHref = "#get-started",
  footerNote,
  footerHref = "#contact",
  className,
  onSelectPlan,
}: SplitHeroPricingProps) {
  const [isYearly, setIsYearly] = React.useState(defaultYearly);

  React.useEffect(() => {
    setIsYearly(defaultYearly);
  }, [defaultYearly]);

  const activePrice = isYearly ? yearlyPrice : monthlyPrice;

  return (
    <section
      aria-label="Flexible pricing plans"
      className={cn("w-full py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto", className)}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Headline and Social Proof */}
        <div className="lg:col-span-5 flex flex-col items-start text-left">
          {badgeHref ? (
            <a
              href={badgeHref}
              className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary tracking-normal mb-3 transition-colors hover:text-primary/80"
            >
              <span>{badge}</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary tracking-normal mb-3">
              <span>{badge}</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2]" />
            </span>
          )}

          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-foreground leading-[1.15]">
            {title}
          </h2>

          {description && (
            <p className="mt-4 text-sm sm:text-base text-muted-foreground leading-relaxed font-normal">
              {description}
            </p>
          )}

          {clientProof && (
            <div className="mt-7 flex items-center gap-3">
              <div className="flex -space-x-2">
                {clientProof.avatars.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`Customer ${i + 1}`}
                    className="h-8 w-8 rounded-full border-2 border-background object-cover"
                  />
                ))}
              </div>
              <div>
                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: clientProof.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground font-medium">
                  {clientProof.label}
                </span>
              </div>
            </div>
          )}

          {footerNote !== null && (
            <div className="mt-7 text-xs text-muted-foreground">
              {footerNote ?? (
                <>
                  Need custom volume pricing or dedicated SLA?{" "}
                  <a
                    href={footerHref}
                    className="font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors"
                  >
                    Talk to sales
                  </a>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Billing Toggle + Wide Suite Card */}
        <div className="lg:col-span-7 flex flex-col items-end">
          {/* Billing Switch */}
          <div className="mb-5 flex items-center gap-2.5 text-xs font-medium">
            <span className={isYearly ? "text-muted-foreground" : "text-foreground font-semibold"}>
              Monthly
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={isYearly}
              onClick={() => setIsYearly((prev) => !prev)}
              aria-label="Toggle annual billing"
              className={cn(
                "relative inline-flex h-6 w-11 items-center rounded-full border border-border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                isYearly ? "bg-primary border-primary" : "bg-muted"
              )}
            >
              <span
                className={cn(
                  "inline-block h-4 w-4 rounded-full shadow-xs transition-transform duration-200",
                  isYearly ? "translate-x-6 bg-primary-foreground" : "translate-x-1 bg-background"
                )}
              />
            </button>
            <span className={isYearly ? "text-foreground font-semibold" : "text-muted-foreground"}>
              Yearly
            </span>
            {discountBadge && (
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary border border-primary/20">
                {discountBadge}
              </span>
            )}
          </div>

          {/* Wide Feature Card */}
          <article className="w-full rounded-3xl bg-card text-card-foreground border border-border p-6 sm:p-8 shadow-lg">
            {tag && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-foreground mb-4">
                <Rocket className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>{tag}</span>
              </div>
            )}

            <h3 className="text-2xl font-bold tracking-tight text-foreground">{planName}</h3>
            {planDescription && (
              <p className="mt-1.5 text-sm text-muted-foreground">{planDescription}</p>
            )}

            {/* 2-Column Feature Grid */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-6 border-t border-border">
              {features.map((feat, i) => {
                const item = typeof feat === "string" ? { text: feat } : feat;
                return (
                  <div key={i} className="flex items-center gap-2.5 text-xs sm:text-sm text-foreground/85">
                    <span
                      className="flex h-4 w-4 shrink-0 items-center justify-center text-muted-foreground"
                      aria-hidden="true"
                    >
                      {renderIcon(item.icon, "h-4 w-4 stroke-[1.75]")}
                    </span>
                    <span className="leading-snug">{item.text}</span>
                  </div>
                );
              })}
            </div>

            {/* Bottom Row */}
            <footer className="mt-7 pt-6 border-t border-border flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground tabular-nums">
                  ${activePrice}
                </span>
                <span className="text-xs sm:text-sm text-muted-foreground">/month</span>
                {isYearly && (
                  <span className="ml-2 text-xs text-muted-foreground line-through tabular-nums">
                    ${monthlyPrice}
                  </span>
                )}
              </div>

              <a
                href={ctaHref}
                onClick={(e) => {
                  if (onSelectPlan) {
                    e.preventDefault();
                    onSelectPlan(isYearly ? "yearly" : "monthly");
                  }
                }}
                className="rounded-full bg-primary text-primary-foreground px-6 py-2.5 text-xs sm:text-sm font-semibold transition-colors transition-transform duration-150 hover:bg-primary/90 active:scale-95 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring text-center"
              >
                {ctaLabel}
              </a>
            </footer>
          </article>
        </div>
      </div>
    </section>
  );
}

export default SplitHeroPricing;
