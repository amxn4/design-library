import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  Rocket,
  Handshake,
  Globe,
  Scan,
  Sliders,
  TrendingUp,
  Workflow,
  Target,
  Quote,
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

export interface ExecutiveFeature {
  text: string;
  icon?: React.ReactNode | React.ComponentType<{ className?: string }>;
}

export interface ExecutiveTestimonial {
  quote: string;
  author: string;
  avatar: string;
}

export interface ExecutiveTier {
  id: string;
  name: string;
  quote?: string;
  icon?: React.ReactNode | React.ComponentType<{ className?: string }>;
  price: number | string;
  period?: string;
  ctaLabel: string;
  ctaHref?: string;
  ctaVariant?: "solid" | "outline";
  popular?: boolean;
  features: (ExecutiveFeature | string)[];
  testimonial?: ExecutiveTestimonial;
}

export interface ExecutivePricingPlanProps {
  titlePrefix?: string;
  titleHighlight?: string;
  description?: string;
  contactButtonLabel?: string;
  contactButtonHref?: string;
  onContactClick?: () => void;
  tiers?: ExecutiveTier[];
  footerNote?: React.ReactNode;
  footerHref?: string;
  className?: string;
  onSelectPlan?: (tierId: string) => void;
}

const REFERRAL_URL = "#";

const defaultTestimonial: ExecutiveTestimonial = {
  quote: "The tools here transformed the way we work together daily.",
  author: "Sarah Mitchell",
  avatar: "https://cdn.21st.dev/assets/mirror/bb/bbdd49ef4a97e6f35016babdc0ffeaa9b82fe7260ff3b8836a81d1977112498a.jpg",
};

export const defaultTiers: ExecutiveTier[] = [
  {
    id: "accelerator",
    name: "Accelerator",
    quote: "Ideal for small teams aiming for steady expansion.",
    icon: Rocket,
    price: 1459,
    period: "/month",
    ctaLabel: "Get Started",
    ctaHref: REFERRAL_URL,
    ctaVariant: "outline",
    features: [
      { text: "Customized Sales Strategy", icon: Globe },
      { text: "Lead Generation Framework", icon: Scan },
      { text: "Sales Process Audit", icon: Sliders },
      { text: "Monthly Performance Review", icon: TrendingUp },
      { text: "CRM Integration & Automation", icon: Workflow },
      { text: "Intensive Sales Training Program", icon: Target },
    ],
    testimonial: defaultTestimonial,
  },
  {
    id: "growth",
    name: "Growth",
    popular: true,
    quote: "Ideal for small teams aiming for steady expansion.",
    icon: Rocket,
    price: 2895,
    period: "/month",
    ctaLabel: "Get Started",
    ctaHref: REFERRAL_URL,
    ctaVariant: "solid",
    features: [
      { text: "Customized Sales Strategy", icon: Globe },
      { text: "Lead Generation Framework", icon: Scan },
      { text: "Sales Process Audit", icon: Sliders },
      { text: "Monthly Performance Review", icon: TrendingUp },
      { text: "CRM Integration & Automation", icon: Workflow },
      { text: "Intensive Sales Training Program", icon: Target },
    ],
    testimonial: defaultTestimonial,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    quote: "Ideal for small teams aiming for steady expansion.",
    icon: Handshake,
    price: "Custom",
    period: "/month",
    ctaLabel: "Get Started",
    ctaHref: REFERRAL_URL,
    ctaVariant: "outline",
    features: [
      { text: "Customized Sales Strategy", icon: Globe },
      { text: "Lead Generation Framework", icon: Scan },
      { text: "Sales Process Audit", icon: Sliders },
      { text: "Monthly Performance Review", icon: TrendingUp },
      { text: "CRM Integration & Automation", icon: Workflow },
      { text: "Intensive Sales Training Program", icon: Target },
    ],
    testimonial: defaultTestimonial,
  },
];

export function ExecutivePricingPlan({
  titlePrefix = "Affordable",
  titleHighlight = "Pricing",
  description = "Our cost schedules are crafted to supply you with the instruments, understanding, and backing necessary for the acceleration of your sales achievement.",
  contactButtonLabel = "Contact Sales",
  contactButtonHref = REFERRAL_URL,
  onContactClick,
  tiers = defaultTiers,
  footerNote,
  footerHref = REFERRAL_URL,
  className,
  onSelectPlan,
}: ExecutivePricingPlanProps) {
  return (
    <section
      aria-label="Executive pricing plans"
      className={cn("w-full py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto", className)}
    >
      {/* Header section with Contact Sales button */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-12 sm:mb-14">
        <div>
          <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-foreground leading-[1.15]">
            <span className="text-muted-foreground/60 font-medium mr-2.5">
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

        {contactButtonLabel && (
          <a
            href={contactButtonHref}
            target={contactButtonHref.startsWith("http") ? "_blank" : undefined}
            rel={contactButtonHref.startsWith("http") ? "noopener noreferrer" : undefined}
            onClick={() => onContactClick?.()}
            className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted shadow-2xs shrink-0 self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {contactButtonLabel}
          </a>
        )}
      </div>

      {/* Grid: 3 Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
        {tiers.map((tier) => {
          const isSolid = tier.ctaVariant === "solid";
          const targetHref = tier.ctaHref ?? REFERRAL_URL;

          return (
            <article
              key={tier.id}
              className={cn(
                "group relative flex flex-col justify-between rounded-[24px] bg-muted/60 dark:bg-muted/20 p-2 sm:p-2.5 border border-border/70 transition-shadow duration-300 hover:shadow-lg",
                tier.popular && "ring-1 ring-border/80"
              )}
            >
              <div className="flex flex-col flex-1">
                {/* Elevated Top Box with Price & CTA Inside */}
                <div className="relative rounded-[18px] bg-card p-6 shadow-sm border border-border/40">
                  <div className="flex h-8 w-8 items-center justify-start text-foreground mb-4">
                    {renderIcon(tier.icon, "h-6 w-6 stroke-[1.75]")}
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-foreground">{tier.name}</h3>
                  {tier.quote && (
                    <p className="mt-1.5 text-xs text-muted-foreground font-normal leading-relaxed">
                      "{tier.quote}"
                    </p>
                  )}

                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                      {typeof tier.price === "number" ? `$${tier.price}` : tier.price}
                    </span>
                    {tier.period && (
                      <span className="text-xs font-medium text-muted-foreground">{tier.period}</span>
                    )}
                  </div>

                  <a
                    href={targetHref}
                    target={targetHref.startsWith("http") ? "_blank" : undefined}
                    rel={targetHref.startsWith("http") ? "noopener noreferrer" : undefined}
                    onClick={() => onSelectPlan?.(tier.id)}
                    className={cn(
                      "mt-4 w-full inline-flex items-center justify-center rounded-full py-2.5 text-xs sm:text-sm font-medium transition-colors transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring text-center",
                      isSolid
                        ? "bg-foreground text-background hover:bg-foreground/90 shadow-sm"
                        : "border border-border bg-card hover:bg-muted text-foreground shadow-2xs"
                    )}
                  >
                    {tier.ctaLabel}
                  </a>
                </div>

                {/* Features List */}
                <div className="px-5 sm:px-6 pt-6 pb-4 flex-1">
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

              {/* Bottom Testimonial Card */}
              {tier.testimonial && (
                <div className="mx-2 mb-2 rounded-[16px] bg-card p-4 border border-border/50 shadow-2xs flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={tier.testimonial.avatar}
                      alt={tier.testimonial.author}
                      className="h-8 w-8 rounded-full object-cover border border-border"
                    />
                    <div>
                      <p className="text-[11px] text-muted-foreground leading-snug">
                        "{tier.testimonial.quote}"
                      </p>
                      <span className="text-[11px] font-semibold text-foreground block mt-0.5">
                        {tier.testimonial.author}
                      </span>
                    </div>
                  </div>
                  <Quote className="h-4 w-4 text-muted-foreground/40 shrink-0" aria-hidden="true" />
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Footer referral discovery link */}
      <div className="mt-12 text-center text-xs text-muted-foreground">
        {footerNote ?? (
          <>
            Need enterprise custom workflows or additional templates?{" "}
            <a
              href={footerHref}
              target={footerHref.startsWith("http") ? "_blank" : undefined}
              rel={footerHref.startsWith("http") ? "noopener noreferrer" : undefined}
              className="font-medium text-foreground underline underline-offset-4 hover:text-primary transition-colors"
            >
              Discover more components on 21st.dev ↗
            </a>
          </>
        )}
      </div>
    </section>
  );
}

export default ExecutivePricingPlan;
