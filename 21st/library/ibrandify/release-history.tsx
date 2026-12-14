"use client";

import * as React from "react";

export type Release = {
  version: string;
  date: string;
  kind: "Feature" | "Fix";
  title: string;
  summary: string;
  notes: string[];
};

export type State = {
  active?: number;
  open?: boolean;
  expanded?: number;
  reveal?: number;
  previous?: number;
  blend?: number;
  selected?: string;
  query?: string;
  notice?: string;
  highlighted?: boolean;
};

export type Props = {
  title?: string;
  subtitle?: string;
  state?: State;
  onStateChange?: (state: State) => void;
  onAction?: (action: string) => void;
  seeking?: boolean;
  className?: string;
  releases?: Release[];
};

const sampleReleases: Release[] = [
  {
    version: "v2.8.0",
    date: "October 02",
    kind: "Feature",
    title: "A little more room to focus.",
    summary: "A quieter workspace, shaped around the way you work.",
    notes: [
      "Focus mode hides everything except your current task.",
      "Pin your three most important projects to the sidebar.",
      "Your workspace layout now follows you across devices.",
    ],
  },
  {
    version: "v2.7.2",
    date: "September 24",
    kind: "Fix",
    title: "The details make the difference.",
    summary: "Faster searches and smoother days, with fewer interruptions.",
    notes: [
      "Search results stay in place while new items load.",
      "Keyboard focus returns correctly after closing dialogs.",
      "Improved contrast for secondary labels in dark mode.",
    ],
  },
  {
    version: "v2.7.0",
    date: "September 18",
    kind: "Feature",
    title: "Bring your team into the picture.",
    summary: "Shared views that keep everyone on the same page.",
    notes: [
      "Save and share a filtered project view.",
      "See who is working alongside you in real time.",
    ],
  },
];

function useStateValue(
  initial: State,
  controlled: State | undefined,
  notify: Props["onStateChange"],
) {
  const [local, update] = React.useState(initial);
  const value = controlled ?? local;
  const set = (patch: Partial<State>) => {
    const next = { ...value, ...patch };
    update(next);
    notify?.(next);
  };
  return [value, set] as const;
}

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Number.isFinite(n) ? n : min));

function CheckIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m3 8 3 3 7-7" />
    </svg>
  );
}

export default function ReleaseHistory({
  title = "Always getting better.",
  subtitle = "Small refinements. A better everyday.",
  releases = sampleReleases,
  state,
  onStateChange,
  onAction,
  seeking = false,
  className = "",
}: Props) {
  const [v, set] = useStateValue({ active: 0, expanded: 0 }, state, onStateChange);
  const filter = clamp(v.active ?? 0, 0, 2);
  const id = React.useId();

  return (
    <section
      className={`w-full max-w-[760px] mx-auto rounded-2xl border border-border bg-card text-card-foreground p-6 sm:p-8 shadow-sm transition-colors ${className}`}
      data-seeking={seeking}
    >
      {/* Header */}
      <header className="flex items-start justify-between gap-4 mb-7">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            The changelog
          </span>
          <h2 className="text-2xl sm:text-[26px] font-semibold tracking-tight text-foreground mt-1 mb-1">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground max-w-[380px] leading-relaxed">
            {subtitle}
          </p>
        </div>
        <div
          className="w-12 h-12 rounded-full border border-border bg-muted/40 flex flex-col items-center justify-center shrink-0 text-foreground"
          aria-hidden="true"
        >
          <span className="text-base leading-none">↗</span>
          <span className="text-[6.5px] font-bold tracking-widest text-muted-foreground mt-0.5">
            SHIPPED
          </span>
        </div>
      </header>

      {/* Filter toolbar */}
      <div className="flex items-center justify-between gap-3 pb-5 border-b border-border">
        <div
          className="inline-flex items-center p-1 rounded-xl bg-muted/70 border border-border/50 text-xs"
          role="radiogroup"
          aria-label="Filter releases"
        >
          {["All updates", "Features", "Fixes"].map((label, idx) => {
            const isSelected = filter === idx;
            return (
              <button
                key={label}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => set({ active: idx })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isSelected
                    ? "bg-background text-foreground shadow-sm font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          2026
        </span>
      </div>

      {/* Releases List */}
      <div className="divide-y divide-border">
        {releases.map((release, i) => {
          if (filter === 1 && release.kind !== "Feature") return null;
          if (filter === 2 && release.kind !== "Fix") return null;

          const isExpanded = v.expanded === i;

          return (
            <article
              key={release.version}
              className="grid grid-cols-1 sm:grid-cols-[90px_1fr] gap-3 sm:gap-6 py-6 first:pt-5 last:pb-0"
            >
              {/* Release date & version badge */}
              <div className="flex sm:flex-col justify-between sm:justify-start items-center sm:items-start gap-1 sm:gap-1.5 text-xs text-muted-foreground pt-0.5">
                <span className="font-medium text-muted-foreground">{release.date}</span>
                <span className="font-mono text-[11px] font-semibold text-foreground bg-muted/80 px-2 py-0.5 rounded-md border border-border/50">
                  {release.version}
                </span>
              </div>

              {/* Release details */}
              <div className="min-w-0">
                <button
                  type="button"
                  className="w-full flex items-start justify-between gap-4 text-left group"
                  aria-expanded={isExpanded}
                  aria-controls={`${id}-${i}`}
                  onClick={() => {
                    set({ expanded: isExpanded ? -1 : i });
                    onAction?.(release.version);
                  }}
                >
                  <div className="min-w-0">
                    <span
                      className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-md mb-1.5 border transition-colors ${
                        release.kind === "Feature"
                          ? "bg-primary/10 text-primary border-primary/20"
                          : "bg-muted text-muted-foreground border-border"
                      }`}
                    >
                      {release.kind}
                    </span>
                    <h3 className="text-sm sm:text-base font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
                      {release.title}
                    </h3>
                  </div>

                  <span
                    className="w-6 h-6 rounded-full border border-border/80 flex items-center justify-center text-muted-foreground group-hover:text-foreground group-hover:border-foreground/40 transition-colors shrink-0 text-sm font-semibold select-none"
                    aria-hidden="true"
                  >
                    {isExpanded ? "−" : "+"}
                  </span>
                </button>

                <p className="text-xs sm:text-[13px] text-muted-foreground mt-2 leading-relaxed max-w-xl">
                  {release.summary}
                </p>

                {isExpanded && (
                  <ul
                    id={`${id}-${i}`}
                    className="mt-3.5 p-3.5 sm:p-4 rounded-xl bg-muted/40 border border-border/60 space-y-2 text-xs text-muted-foreground"
                  >
                    {release.notes.map((note) => (
                      <li key={note} className="flex items-start gap-2.5 leading-relaxed">
                        <CheckIcon className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                        <span className="text-foreground/90">{note}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between gap-4 flex-wrap mt-7 pt-4 border-t border-border text-[11px] text-muted-foreground">
        <span>Made better, together.</span>
        <span>Sample product updates</span>
      </footer>
    </section>
  );
}
