"use client";

import * as React from "react";
import { ArrowUpRight } from "lucide-react";

export interface PreviewEnvironment {
  id: string;
  label: string;
  status: string;
  branch: string;
  buildTime: string;
  content: React.ReactNode;
}

export interface ProductPreviewHeroProps {
  title: string;
  description: string;
  previews: PreviewEnvironment[];
  actionLabel: string;
  onAction: (id: string) => void;
  className?: string;
}

export default function ProductPreviewHero({
  title,
  description,
  previews,
  actionLabel,
  onAction,
  className = "",
}: ProductPreviewHeroProps) {
  const [selected, setSelected] = React.useState(previews[0]?.id);
  const preview = previews.find((p) => p.id === selected) ?? previews[0];
  const uid = React.useId();

  return (
    <section
      className={`w-full max-w-4xl mx-auto p-4 sm:p-6 text-foreground font-sans ${className}`}
    >
      <div className="flex flex-col gap-6">
        {/* Hero Header */}
        <header className="max-w-xl flex flex-col gap-3.5 py-2">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            From commit to customer
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-foreground leading-[1.1]">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {description}
          </p>
          <div className="pt-1">
            <button
              type="button"
              disabled={!preview}
              onClick={() => preview && onAction(preview.id)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-primary text-primary-foreground shadow-xs hover:opacity-90 active:translate-y-px transition-all disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span>{actionLabel}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Interactive Product Window */}
        <div className="border border-border rounded-xl overflow-hidden bg-card text-card-foreground shadow-sm">
          {/* Window Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-border bg-muted/60">
            <div
              className="flex flex-wrap items-center gap-1"
              role="group"
              aria-label="Preview environment"
            >
              {previews.map((p) => {
                const isActive = p.id === preview?.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelected(p.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background ${
                      isActive
                        ? "bg-background text-foreground shadow-xs border border-border/60"
                        : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-background text-[11px] font-medium text-foreground">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse motion-reduce:animate-none" />
              {preview?.status ?? "Unavailable"}
            </span>
          </div>

          {/* Window Content & Metadata */}
          {preview && (
            <div key={preview.id} className="transition-opacity duration-200">
              <div className="p-5 sm:p-6" id={uid}>
                {preview.content}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-border bg-muted/20 text-xs">
                <span className="font-mono text-muted-foreground">
                  {preview.branch}
                </span>
                <span className="text-muted-foreground">
                  Built in {preview.buildTime}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
