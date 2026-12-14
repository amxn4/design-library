import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Check, X, Star, ArrowUpRight } from "lucide-react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface FeatureItem {
  text: string;
  included?: boolean;
}

export interface ReviewStackTier {
  id: string;
  name: string;
  description: string;
  price: number | string;
  period?: string;
  exclusiveFeatures: FeatureItem[];
  otherFeatures: FeatureItem[];
  ctaLabel: string;
  ctaHref?: string;
  popular?: boolean;
  badge?: string;
  variant?: "solid" | "brand";
}

export interface ReviewItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  avatar: string;
  stars?: number;
}

export interface ReviewStackPricingProps {
  badge?: string;
  badgeHref?: string;
  title?: string;
  description?: string;
  tiers?: ReviewStackTier[];
  reviews?: ReviewItem[];
  footerNote?: React.ReactNode;
  footerHref?: string;
  className?: string;
  onSelectPlan?: (tierId: string) => void;
}

const REFERRAL_URL = "#";

export const defaultTiers: ReviewStackTier[] = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfect for hobbyists and casual users who want to explore AI image generation.",
    price: 29,
    period: "/month",
    ctaLabel: "Start for Free",
    ctaHref: REFERRAL_URL,
    variant: "solid",
    exclusiveFeatures: [
      { text: "Generate up to 100 images", included: true },
      { text: "Standard resolution (1024x1024)", included: true },
      { text: "2 image variations per prompt", included: true },
    ],
    otherFeatures: [
      { text: "Access to basic styles", included: false },
      { text: "Commercial use allowed", included: false },
      { text: "Simple prompt editor", included: false },
      { text: "Download in JPG or PNG", included: false },
    ],
  },
  {
    id: "studio",
    name: "Studio",
    description: "Ideal for businesses needing large volumes of AI-generated visuals.",
    price: 99,
    period: "/month",
    ctaLabel: "Start for Free",
    ctaHref: REFERRAL_URL,
    popular: true,
    badge: "+ Popular",
    variant: "brand",
    exclusiveFeatures: [
      { text: "Generate up to 500 images", included: true },
      { text: "Standard resolution (4k)", included: true },
      { text: "8 image variations per prompt", included: true },
    ],
    otherFeatures: [
      { text: "Access to basic styles", included: true },
      { text: "Commercial use allowed", included: true },
      { text: "Simple prompt editor", included: true },
      { text: "Download in JPG or PNG", included: true },
    ],
  },
];

const defaultReviews: ReviewItem[] = [
  {
    id: "r1",
    quote: "Framify is hands down the best library for Framer. It's packed with everything you need.",
    author: "John Davis",
    role: "Sales Director at TechCo",
    avatar: "https://cdn.21st.dev/assets/mirror/31/311c6425cd9835a47b454ed9bdae14a4e035c97fe6dd79ac21b483c6d017edd1.jpg",
    stars: 5,
  },
  {
    id: "r2",
    quote: "Stunning templates, responsive designs, and top-notch support. Framify has it all.",
    author: "Alex Morgan",
    role: "Lead Designer at StripeFlow",
    avatar: "https://cdn.21st.dev/assets/mirror/37/3753f20d636b273df98d37dc38ae3f2ccda673de805a9c9f7a0d20573981876f.jpg",
    stars: 5,
  },
  {
    id: "r3",
    quote: "From startups to agencies, Framify is a must-have. I can't imagine designing without it!",
    author: "Elena Rostova",
    role: "Founder at NovaStudio",
    avatar: "https://cdn.21st.dev/assets/mirror/04/0439884fa4fc895a5e06a6b455374e31b09a695d4f464cc643c29d66255300b4.jpg",
    stars: 5,
  },
];

export function ReviewStackPricing({
  badge = "Our Pricing",
  badgeHref = REFERRAL_URL,
  title = "Choose the Right Plan!",
  description = "Select from best plans, ensuring a perfect match. Need more or less? Customize your subscription for a seamless fit!",
  tiers = defaultTiers,
  reviews = defaultReviews,
  footerNote,
  footerHref = REFERRAL_URL,
  className,
  onSelectPlan,
}: ReviewStackPricingProps) {
  return (
    <section
      aria-label="Pricing and customer reviews"
      className={cn("w-full py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto", className)}
    >
      {/* Header section */}
      <div className="flex flex-col items-center text-center mb-12 sm:mb-14">
        {badge && (
          <a
            href={badgeHref}
            target={badgeHref.startsWith("http") ? "_blank" : undefined}
            rel={badgeHref.startsWith("http") ? "noopener noreferrer" : undefined}
            className="group inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-3.5 py-1 text-xs font-medium text-muted-foreground mb-3 shadow-2xs hover:text-foreground transition-colors"
          >
            <span>{badge}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        )}
        <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-foreground">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {/* Grid: 2 Pricing Cards + 1 Testimonial Stack Column */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
        {tiers.map((tier) => {
          const isStudio = tier.id === "studio" || tier.popular;
          const targetHref = tier.ctaHref ?? REFERRAL_URL;

          return (
            <article
              key={tier.id}
              className={cn(
                "relative rounded-[22px] bg-card p-6 sm:p-7 shadow-sm flex flex-col justify-between h-full transition-shadow duration-300 hover:shadow-md",
                isStudio
                  ? "border-2 border-violet-500/50 dark:border-violet-400/50 shadow-md"
                  : "border border-border/80"
              )}
            >
              {tier.badge && (
                <div className="absolute -top-3.5 right-6">
                  <span className="rounded-full bg-foreground text-background px-3 py-0.5 text-[11px] font-semibold tracking-wide shadow-sm">
                    {tier.badge}
                  </span>
                </div>
              )}

              <div>
                <h3 className="text-xl font-bold tracking-tight text-foreground">{tier.name}</h3>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {tier.description}
                </p>

                <div className="mt-5 pb-5 border-b border-border/60">
                  <span className="text-3xl font-extrabold tracking-tight text-foreground">
                    {typeof tier.price === "number" ? `$${tier.price}` : tier.price}
                  </span>
                  {tier.period && (
                    <span className="text-xs sm:text-sm text-muted-foreground ml-1">
                      {tier.period}
                    </span>
                  )}
                </div>

                <div className="mt-5 space-y-4">
                  {/* Exclusive Features */}
                  <div>
                    <span className="text-xs font-semibold text-foreground tracking-wide block mb-2.5">
                      Exclusive Features:
                    </span>
                    <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground" role="list">
                      {tier.exclusiveFeatures.map((feat, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <Check
                            className={cn(
                              "h-4 w-4 shrink-0 stroke-[2.2]",
                              isStudio
                                ? "text-violet-600 dark:text-violet-400"
                                : "text-foreground"
                            )}
                            aria-hidden="true"
                          />
                          <span className="leading-snug">{feat.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Other Features */}
                  <div className="pt-2">
                    <span className="text-xs font-semibold text-foreground tracking-wide block mb-2.5">
                      Other Features:
                    </span>
                    <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground" role="list">
                      {tier.otherFeatures.map((feat, idx) => (
                        <li
                          key={idx}
                          className={cn(
                            "flex items-center gap-2",
                            !feat.included && "text-muted-foreground/60"
                          )}
                        >
                          {feat.included ? (
                            <Check
                              className={cn(
                                "h-4 w-4 shrink-0 stroke-[2.2]",
                                isStudio
                                  ? "text-violet-600 dark:text-violet-400"
                                  : "text-foreground"
                              )}
                              aria-hidden="true"
                            />
                          ) : (
                            <X className="h-4 w-4 text-rose-500 shrink-0 stroke-[2]" aria-hidden="true" />
                          )}
                          <span className="leading-snug">{feat.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <a
                href={targetHref}
                target={targetHref.startsWith("http") ? "_blank" : undefined}
                rel={targetHref.startsWith("http") ? "noopener noreferrer" : undefined}
                onClick={() => onSelectPlan?.(tier.id)}
                className={cn(
                  "mt-8 w-full inline-flex items-center justify-center rounded-full py-2.5 text-xs sm:text-sm font-medium transition-colors transition-transform duration-150 active:scale-95 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring text-center",
                  isStudio
                    ? "bg-violet-600 hover:bg-violet-700 text-white"
                    : "bg-foreground hover:bg-foreground/90 text-background"
                )}
              >
                {tier.ctaLabel}
              </a>
            </article>
          );
        })}

        {/* Customer Testimonials Column */}
        <div className="space-y-4" aria-label="Customer testimonials">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-[20px] bg-muted/40 dark:bg-muted/10 border border-border/70 p-5 shadow-2xs transition-shadow duration-200 hover:shadow-sm"
            >
              <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-normal">
                "{rev.quote}"
              </p>
              {rev.stars && (
                <div className="mt-3 flex items-center gap-1 text-amber-400" aria-label={`${rev.stars} star review`}>
                  {Array.from({ length: rev.stars }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  ))}
                </div>
              )}
              <footer className="mt-3.5 flex items-center gap-3">
                <img
                  src={rev.avatar}
                  alt={rev.author}
                  className="h-9 w-9 rounded-full object-cover border border-border"
                />
                <div>
                  <h4 className="text-xs font-semibold text-foreground">{rev.author}</h4>
                  <p className="text-[11px] text-muted-foreground">{rev.role}</p>
                </div>
              </footer>
            </article>
          ))}
        </div>
      </div>

      {/* Footer referral discovery link */}
      <div className="mt-12 text-center text-xs text-muted-foreground">
        {footerNote ?? (
          <>
            Looking for more verified templates and UI blocks?{" "}
            <a
              href={footerHref}
              target={footerHref.startsWith("http") ? "_blank" : undefined}
              rel={footerHref.startsWith("http") ? "noopener noreferrer" : undefined}
              className="font-medium text-foreground underline underline-offset-4 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
            >
              Browse all components on 21st.dev ↗
            </a>
          </>
        )}
      </div>
    </section>
  );
}

export default ReviewStackPricing;
