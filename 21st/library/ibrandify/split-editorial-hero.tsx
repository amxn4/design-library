"use client";

import * as React from "react";
import { ArrowUpRight, Check } from "lucide-react";

export interface EditorialService {
  id: string;
  label: string;
  description: string;
  deliverables: string[];
}

export interface SplitEditorialHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  media: React.ReactNode;
  services: EditorialService[];
  onExplore: (id: string) => void;
  className?: string;
}

export default function SplitEditorialHero({
  eyebrow,
  title,
  description,
  media,
  services,
  onExplore,
  className = "",
}: SplitEditorialHeroProps) {
  const [active, setActive] = React.useState(services[0]?.id);
  const service = services.find((s) => s.id === active) ?? services[0];

  return (
    <section
      className={`w-full max-w-5xl mx-auto p-4 sm:p-6 text-foreground font-sans ${className}`}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
        {/* Left Editorial Column */}
        <div className="flex flex-col gap-4">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            {eyebrow}
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground leading-[1.08]">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {description}
          </p>

          {/* Service Focus Tabs */}
          <div
            className="flex flex-wrap gap-1.5 pt-2"
            role="group"
            aria-label="Service focus"
          >
            {services.map((s) => {
              const isSelected = s.id === service?.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActive(s.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background ${
                    isSelected
                      ? "bg-foreground text-background shadow-xs"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          {/* Active Service Details */}
          {service && (
            <div
              key={service.id}
              className="flex flex-col gap-4 pt-2 border-t border-border mt-1 transition-opacity duration-200"
            >
              <p className="text-sm text-foreground font-medium">
                {service.description}
              </p>
              <ul className="grid gap-2 text-xs text-muted-foreground">
                {service.deliverables.map((d) => (
                  <li key={d} className="flex items-center gap-2">
                    <Check
                      className="h-3.5 w-3.5 text-foreground shrink-0"
                      aria-hidden="true"
                    />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onExplore(service.id)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium rounded-lg bg-primary text-primary-foreground shadow-xs hover:opacity-90 active:translate-y-px transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span>Explore {service.label.toLowerCase()}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Media Figure */}
        <figure className="m-0 border border-border rounded-xl overflow-hidden bg-card text-card-foreground shadow-sm">
          <div className="w-full">{media}</div>
          <figcaption className="px-4 py-3 text-xs text-muted-foreground border-t border-border bg-muted/30">
            Select a focus area to explore our deliverables and methodology.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
