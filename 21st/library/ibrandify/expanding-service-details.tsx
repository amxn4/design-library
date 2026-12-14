"use client";

import * as React from "react";

export type State = {
  open?: boolean;
  active?: number;
  query?: string;
  notice?: string;
  selected?: string;
  reveal?: number;
  previous?: number;
  blend?: number;
  expanded?: number;
  highlighted?: boolean;
};

export type OfferingItem = {
  name: string;
  summary: string;
  tags: string[];
  duration: string;
};

export type Props = {
  title?: string;
  subtitle?: string;
  kicker?: string;
  badge?: string;
  offerings?: OfferingItem[];
  state?: State;
  onStateChange?: (state: State) => void;
  onAction?: (action: string) => void;
  seeking?: boolean;
  className?: string;
};

const defaultOfferings: OfferingItem[] = [
  {
    name: "Build the foundation",
    summary:
      "A focused discovery sprint to align your team, define the opportunity, and turn a broad ambition into a clear direction.",
    tags: ["Discovery", "Positioning", "Creative direction"],
    duration: "2–3 weeks",
  },
  {
    name: "Shape the experience",
    summary:
      "From the first wireframe to the final interaction, we make complex products feel intuitive, cohesive, and unmistakably yours.",
    tags: ["UX research", "Product design", "Prototyping"],
    duration: "4–6 weeks",
  },
  {
    name: "Bring it to life",
    summary:
      "Thoughtful implementation, careful performance work, and a clean handover. Everything your team needs to keep moving.",
    tags: ["Development", "Motion", "Design systems"],
    duration: "3–5 weeks",
  },
];

function useValue(
  initial: State,
  controlled: State | undefined,
  notify: Props["onStateChange"],
) {
  const [local, setLocal] = React.useState(initial);
  const value = controlled ?? local;
  const set = (patch: Partial<State>) => {
    const next = { ...value, ...patch };
    setLocal(next);
    notify?.(next);
  };
  return [value, set] as const;
}

export default function ExpandingServiceDetails({
  title = "Good work.\nClear process.",
  subtitle = "From the first question to the final detail. A small team, with you all the way.",
  kicker = "How we can help",
  badge = "Independent design partnership",
  offerings = defaultOfferings,
  state,
  onStateChange,
  onAction,
  seeking = false,
  className = "",
}: Props) {
  const [v, set] = useValue({ expanded: 0 }, state, onStateChange);
  const id = React.useId();

  return (
    <section
      className={`w-full max-w-4xl mx-auto rounded-2xl border border-border bg-card text-card-foreground p-6 sm:p-10 shadow-sm transition-colors ${className}`}
      data-seeking={seeking}
    >
      {/* Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-8 lg:gap-12">
        {/* Left Column: Heading & Intro */}
        <header className="flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground block mb-2">
              {kicker}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[38px] font-medium tracking-tight text-foreground leading-[1.12] whitespace-pre-line mb-3">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xs">
              {subtitle}
            </p>
          </div>

          <div className="mt-8 lg:mt-0 flex items-center gap-2 text-xs text-muted-foreground font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{badge}</span>
          </div>
        </header>

        {/* Right Column: Accordion Items */}
        <div className="flex flex-col divide-y divide-border">
          {offerings.map((item, i) => {
            const open = v.expanded === i;
            return (
              <div key={item.name} className="py-1">
                <h3>
                  <button
                    type="button"
                    id={`${id}-button-${i}`}
                    aria-expanded={open}
                    aria-controls={`${id}-panel-${i}`}
                    onClick={() => {
                      set({ expanded: open ? -1 : i });
                      onAction?.(item.name);
                    }}
                    className="group flex w-full items-center gap-4 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm cursor-pointer"
                  >
                    <span className="text-xs font-mono text-muted-foreground w-7 shrink-0">
                      0{i + 1}
                    </span>
                    <strong
                      className={`text-base sm:text-lg font-medium tracking-tight flex-1 transition-colors ${
                        open ? "text-primary font-semibold" : "text-foreground group-hover:text-primary"
                      }`}
                    >
                      {item.name}
                    </strong>
                    <span
                      className={`w-6 h-6 flex items-center justify-center shrink-0 text-muted-foreground transition-transform duration-200 ${
                        open ? "rotate-45 text-primary" : "group-hover:text-foreground"
                      }`}
                      aria-hidden="true"
                    >
                      <svg
                        className="w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </span>
                  </button>
                </h3>

                <div
                  id={`${id}-panel-${i}`}
                  role="region"
                  aria-labelledby={`${id}-button-${i}`}
                  aria-hidden={!open}
                  style={
                    seeking && open && v.reveal !== undefined
                      ? {
                          gridTemplateRows: `${v.reveal}fr`,
                          opacity: v.reveal,
                        }
                      : undefined
                  }
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pl-11 pb-5 pt-1">
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-md mb-4">
                        {item.summary}
                      </p>

                      {/* Tag badges */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center rounded-md border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Timeline duration */}
                      <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border/60">
                        <span>Typical engagement</span>
                        <span className="font-medium text-foreground">
                          {item.duration}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border pt-6 mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>Built around your goals, never a template.</span>
        <span className="font-medium text-foreground/80">
          01 / Discovery to delivery
        </span>
      </footer>
    </section>
  );
}
