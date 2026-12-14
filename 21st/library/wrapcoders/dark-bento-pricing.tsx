import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { CheckCircle2, ArrowUpRight } from "lucide-react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface DarkBentoTier {
  id: string;
  name: string;
  badgeLabel?: string;
  price: number | string;
  period?: string;
  description: string;
  features: string[];
  ctaLabel: string;
  ctaHref?: string;
  highlighted?: boolean;
  accent?: "neutral" | "amber" | "blue";
}

export interface DarkBentoPricingProps {
  badge?: string;
  badgeHref?: string;
  title?: string;
  titleMuted?: string;
  description?: string;
  tiers?: DarkBentoTier[];
  footerNote?: React.ReactNode;
  footerHref?: string;
  className?: string;
  onSelectPlan?: (tierId: string) => void;
}

const REFERRAL_URL = "#";

export const defaultTiers: DarkBentoTier[] = [
  {
    id: "personal",
    name: "Personal",
    badgeLabel: "Personal",
    price: "Free",
    description: "To discover our product and its features",
    accent: "neutral",
    features: [
      "Unlimited Projects",
      "Share with 5 team members",
      "Sync across devices",
      "20GB individual data each user",
    ],
    ctaLabel: "Learn more",
    ctaHref: REFERRAL_URL,
  },
  {
    id: "personal-pro",
    name: "Personal Pro",
    badgeLabel: "Personal Pro",
    price: 20,
    period: "per month",
    description: "The best option for individual notetakers",
    highlighted: true,
    accent: "amber",
    features: [
      "Unlimited Projects",
      "Share with 25 team members",
      "Sync across devices",
      "50GB individual data each user",
    ],
    ctaLabel: "Try for free",
    ctaHref: REFERRAL_URL,
  },
  {
    id: "team",
    name: "Team",
    badgeLabel: "Team",
    price: 50,
    period: "per month",
    description: "Best suited for larger notetakers",
    accent: "blue",
    features: [
      "Unlimited Projects",
      "Unlimited team members",
      "Sync across devices",
      "Unlimited individual data each user",
    ],
    ctaLabel: "Try for free",
    ctaHref: REFERRAL_URL,
  },
];

export function DarkBentoPricing({
  badge = "Pricing",
  badgeHref = REFERRAL_URL,
  title = "Choose the plan that fits",
  titleMuted = "your needs.",
  description = "Netus sagittis sapien sed montes condimentum. Eu eget ut cras viverra. Volutpat posuere ac nulla scelerisque.",
  tiers = defaultTiers,
  footerNote,
  footerHref = REFERRAL_URL,
  className,
  onSelectPlan,
}: DarkBentoPricingProps) {
  return (
    <section
      aria-label="Dark bento pricing plans"
      className={cn(
        "w-full py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto bg-neutral-950 text-white rounded-[32px] border border-neutral-800 shadow-2xl",
        className
      )}
    >
      {/* Header section */}
      <div className="flex flex-col items-center text-center mb-12 sm:mb-14">
        {badge && (
          <a
            href={badgeHref}
            target={badgeHref.startsWith("http") ? "_blank" : undefined}
            rel={badgeHref.startsWith("http") ? "noopener noreferrer" : undefined}
            className="group inline-flex items-center gap-1 rounded-full border border-neutral-800 bg-neutral-900 px-3.5 py-1 text-xs font-medium text-neutral-400 mb-3 hover:text-white transition-colors"
          >
            <span>{badge}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        )}
        <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-white">
          {title}{" "}
          {titleMuted && <span className="text-neutral-500 font-normal">{titleMuted}</span>}
        </h2>
        {description && (
          <p className="mt-3 text-xs sm:text-sm text-neutral-400 max-w-md leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {/* 3 Bento Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {tiers.map((tier) => {
          const isAmber = tier.accent === "amber" || tier.highlighted;
          const isBlue = tier.accent === "blue";
          const targetHref = tier.ctaHref ?? REFERRAL_URL;

          return (
            <article
              key={tier.id}
              className={cn(
                "rounded-[22px] p-6 sm:p-7 flex flex-col justify-between transition-shadow duration-300",
                isAmber
                  ? "relative bg-neutral-900/90 border border-amber-500/50 shadow-lg shadow-amber-500/10"
                  : "bg-neutral-900/60 border border-neutral-800 hover:border-neutral-700"
              )}
            >
              <div>
                {/* Badge */}
                {tier.badgeLabel && (
                  <span
                    className={cn(
                      "inline-block rounded-full px-3 py-1 text-[11px] font-medium mb-4",
                      isAmber &&
                        "bg-amber-500/20 text-amber-300 border border-amber-500/30",
                      isBlue &&
                        "bg-blue-500/10 text-blue-300 border border-blue-500/20",
                      !isAmber && !isBlue && "bg-neutral-800/80 text-neutral-300"
                    )}
                  >
                    {tier.badgeLabel}
                  </span>
                )}

                {/* Price Display */}
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold tracking-tight text-white">
                    {typeof tier.price === "number" ? `$${tier.price}` : tier.price}
                  </span>
                  {tier.period && (
                    <span className="text-xs text-neutral-400">{tier.period}</span>
                  )}
                </div>

                <p className="mt-2 text-xs text-neutral-400 leading-relaxed">
                  {tier.description}
                </p>

                {/* Features List */}
                <ul className="mt-8 space-y-3.5 text-xs" role="list">
                  {tier.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className={cn(
                        "flex items-center gap-2.5",
                        isAmber ? "text-neutral-200" : "text-neutral-300"
                      )}
                    >
                      <CheckCircle2
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isAmber && "text-amber-400",
                          isBlue && "text-blue-400",
                          !isAmber && !isBlue && "text-neutral-400"
                        )}
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Call to action button */}
              <a
                href={targetHref}
                target={targetHref.startsWith("http") ? "_blank" : undefined}
                rel={targetHref.startsWith("http") ? "noopener noreferrer" : undefined}
                onClick={() => onSelectPlan?.(tier.id)}
                className={cn(
                  "mt-8 w-full inline-flex items-center justify-center rounded-full py-2.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 text-center",
                  isAmber &&
                    "bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-neutral-950 hover:brightness-105 transition-transform transition-shadow duration-150 shadow-md active:scale-95",
                  isBlue &&
                    "bg-white hover:bg-neutral-100 text-neutral-950 transition-colors shadow-sm",
                  !isAmber &&
                    !isBlue &&
                    "bg-neutral-800/80 hover:bg-neutral-800 text-white transition-colors"
                )}
              >
                {tier.ctaLabel}
              </a>
            </article>
          );
        })}
      </div>

      {/* Footer referral discovery link */}
      <div className="mt-10 text-center text-xs text-neutral-400">
        {footerNote ?? (
          <>
            Discover more dark-mode components and UI patterns on{" "}
            <a
              href={footerHref}
              target={footerHref.startsWith("http") ? "_blank" : undefined}
              rel={footerHref.startsWith("http") ? "noopener noreferrer" : undefined}
              className="font-medium text-white underline underline-offset-4 hover:text-amber-400 transition-colors"
            >
              21st.dev ↗
            </a>
          </>
        )}
      </div>
    </section>
  );
}

export default DarkBentoPricing;
