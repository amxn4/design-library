"use client";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type Plan = { name: string; monthly: number; blurb: string; features: string[]; featured?: boolean; cta?: string };

const defaults: Plan[] = [
  { name: "Starter", monthly: 0, blurb: "For trying things out.", features: ["1 project", "Community support", "Basic analytics"] },
  { name: "Team", monthly: 24, blurb: "For small teams that ship weekly.", features: ["Unlimited projects", "Priority support", "Advanced analytics", "Shared workspaces"], featured: true, cta: "Start free trial" },
  { name: "Scale", monthly: 79, blurb: "For companies with real traffic.", features: ["Everything in Team", "SSO and audit log", "99.9% uptime SLA", "Dedicated manager"] },
];

export function SpotlightPricing({
  title = "Simple pricing, no surprises",
  description = "Switch plans or cancel whenever you like.",
  plans = defaults,
  annualDiscount = 0.2,
  className,
}: {
  title?: string;
  description?: string;
  plans?: Plan[];
  annualDiscount?: number;
  className?: string;
}) {
  const [yearly, setYearly] = useState(true);
  const grid = useRef<HTMLDivElement>(null);

  // One listener writes the pointer into every card's own variables, so the glow can cross card edges.
  function onMove(e: React.PointerEvent) {
    grid.current?.querySelectorAll<HTMLElement>("[data-card]").forEach((c) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", `${e.clientX - r.left}px`);
      c.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  }

  return (
    <section className={cn("w-full bg-background px-6 py-20 text-foreground", className)}>
      <div className="mx-auto max-w-5xl text-center">
        <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h2>
        <p className="mt-4 text-muted-foreground">{description}</p>

        <div role="radiogroup" aria-label="Billing period" className="mx-auto mt-8 inline-flex rounded-full border bg-muted/50 p-1 text-sm">
          {[false, true].map((y) => (
            <button key={String(y)} type="button" role="radio" aria-checked={yearly === y} onClick={() => setYearly(y)} className={cn("rounded-full px-4 py-1.5 font-medium outline-none transition-[background-color,color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-ring", yearly === y ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              {y ? `Yearly, save ${Math.round(annualDiscount * 100)}%` : "Monthly"}
            </button>
          ))}
        </div>

        <div ref={grid} onPointerMove={onMove} className="mt-12 grid gap-4 text-left md:grid-cols-3">
          {plans.map((p) => {
            const price = Math.round(p.monthly * (yearly ? 1 - annualDiscount : 1));
            return (
              <div key={p.name} data-card className={cn("group relative overflow-hidden rounded-3xl border p-px transition-transform duration-300 hover:-translate-y-1 motion-reduce:hover:translate-y-0", p.featured ? "border-foreground/30" : "")}>
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "radial-gradient(260px circle at var(--mx,50%) var(--my,50%), color-mix(in oklab, var(--foreground) 45%, transparent), transparent 70%)" }} />
                <div className="relative h-full rounded-[calc(1.5rem-1px)] bg-card p-7">
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: "radial-gradient(220px circle at var(--mx,50%) var(--my,50%), color-mix(in oklab, var(--foreground) 10%, transparent), transparent 70%)" }} />
                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium">{p.name}</h3>
                      {p.featured ? <span className="rounded-full bg-foreground px-2.5 py-0.5 text-[11px] font-medium text-background">Most popular</span> : null}
                    </div>
                    <p className="mt-5 flex items-baseline gap-1">
                      <span className="text-5xl font-semibold tracking-tighter tabular-nums">${price}</span>
                      <span className="text-sm text-muted-foreground">/mo</span>
                    </p>
                    <p className="mt-2 min-h-10 text-sm text-muted-foreground">{p.blurb}</p>
                    <button type="button" className={cn("mt-5 h-10 w-full rounded-xl text-sm font-medium outline-none transition-[opacity,transform,background-color] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.98]", p.featured ? "bg-foreground text-background hover:opacity-90" : "border bg-background hover:bg-muted")}>{p.cta ?? "Get started"}</button>
                    <ul className="mt-6 space-y-2.5 text-sm">
                      {p.features.map((f) => (
                        <li key={f} className="flex items-center gap-2.5">
                          <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-emerald-500" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
