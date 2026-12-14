"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Cycle = "monthly" | "yearly";

const tiers = [
  {
    name: "Starter",
    blurb: "For side projects and first launches.",
    monthly: 0,
    yearly: 0,
    cta: "Start free",
    features: ["1 project", "1,000 events a month", "Community support"],
  },
  {
    name: "Team",
    blurb: "For a product team that ships every week.",
    monthly: 24,
    yearly: 19,
    cta: "Start 14-day trial",
    featured: true,
    features: ["Unlimited projects", "250,000 events a month", "Roles and audit log", "Priority support"],
  },
  {
    name: "Scale",
    blurb: "For companies with real traffic.",
    monthly: 79,
    yearly: 64,
    cta: "Talk to sales",
    features: ["Everything in Team", "5M events a month", "SSO and SCIM", "99.99% uptime SLA"],
  },
];

/** One digit that rolls to its new value instead of swapping. */
function Digit({ value }: { value: number }) {
  return (
    <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden leading-none">
      <span
        className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ transform: `translateY(${-value * 10}%)` }}
        aria-hidden="true"
      >
        {Array.from({ length: 10 }, (_, d) => (
          <span key={d} className="block h-[1em] text-center leading-none">
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

function Price({ value }: { value: number }) {
  const digits = String(value).split("").map(Number);
  return (
    <span className="inline-flex items-baseline" role="text" aria-label={`$${value}`}>
      <span className="mr-0.5 text-2xl font-medium text-muted-foreground">$</span>
      <span className="inline-flex text-5xl font-semibold tracking-tight tabular-nums">
        {digits.map((d, i) => (
          <Digit key={digits.length - i} value={d} />
        ))}
      </span>
    </span>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0 text-emerald-500" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

export function PricingToggle() {
  const [cycle, setCycle] = useState<Cycle>("yearly");
  const yearly = cycle === "yearly";

  return (
    <section className="relative isolate w-full overflow-hidden bg-background px-6 py-16 text-foreground sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(circle_at_1px_1px,color-mix(in_oklab,var(--foreground)_9%,transparent)_1px,transparent_0)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
      />
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-muted-foreground">Pricing</p>
          <h2 className="mt-3 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Pay for what you ship. <span className="text-muted-foreground">Nothing else.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-pretty text-muted-foreground">
            Start free, move up when your traffic does. Every plan includes the full product.
          </p>

          <div role="radiogroup" aria-label="Billing period" className="relative mx-auto mt-8 inline-grid grid-cols-2 rounded-full border bg-muted/60 p-1 text-sm">
            <span
              aria-hidden="true"
              className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-background shadow-sm ring-1 ring-border transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ transform: yearly ? "translateX(100%)" : "translateX(0)" }}
            />
            {(["monthly", "yearly"] as Cycle[]).map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={cycle === c}
                onClick={() => setCycle(c)}
                className={cn(
                  "relative z-10 flex items-center justify-center gap-2 rounded-full px-5 py-1.5 font-medium capitalize outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  cycle === c ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {c}
                {c === "yearly" ? <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">-20%</span> : null}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {tiers.map((t) => (
            <article
              key={t.name}
              className={cn(
                "group relative flex flex-col rounded-2xl border bg-card p-6 transition-all duration-300 ease-out hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                t.featured ? "border-foreground/25 shadow-lg shadow-foreground/5 ring-1 ring-foreground/10" : "hover:border-foreground/20",
              )}
            >
              {t.featured ? (
                <span className="absolute -top-3 left-6 rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background">Most popular</span>
              ) : null}
              <h3 className="text-base font-medium">{t.name}</h3>
              <p className="mt-1 min-h-10 text-sm text-muted-foreground">{t.blurb}</p>
              <div className="mt-5 flex items-baseline gap-2">
                <Price value={yearly ? t.yearly : t.monthly} />
                <span className="text-sm text-muted-foreground">{t.monthly === 0 ? "forever" : "/ month"}</span>
              </div>
              <p className="mt-1 h-5 text-xs text-muted-foreground">
                {t.monthly === 0 ? "No card needed" : yearly ? `Billed $${t.yearly * 12} a year` : "Billed monthly"}
              </p>
              <button
                type="button"
                className={cn(
                  "mt-5 rounded-lg px-4 py-2.5 text-sm font-medium outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] motion-reduce:transition-none",
                  t.featured ? "bg-foreground text-background hover:opacity-90" : "border bg-background hover:bg-muted",
                )}
              >
                {t.cta}
              </button>
              <ul className="mt-6 space-y-3 border-t pt-6 text-sm">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <Check />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
