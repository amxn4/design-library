"use client";
import * as React from "react";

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

export type Milestone = {
  title: string;
  date: string;
  status: string;
  description: string;
  owner: string;
  deliverable: string;
};

export type Props = {
  title?: string;
  subtitle?: string;
  state?: State;
  onStateChange?: (state: State) => void;
  onAction?: (action: string) => void;
  seeking?: boolean;
  theme?: "light" | "dark";
  className?: string;
  milestones?: Milestone[];
};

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

function Check() {
  return (
    <svg
      width="12"
      height="12"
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

const sampleMilestones: Milestone[] = [
  {
    title: "Discovery & alignment",
    date: "SEP 02",
    status: "Complete",
    description:
      "The right questions before the first sketch. A shared brief, audience insights, and a clear definition of success.",
    owner: "Maya Chen",
    deliverable: "Strategy brief ↗",
  },
  {
    title: "Creative direction",
    date: "SEP 12",
    status: "Complete",
    description:
      "Two considered directions, one confident decision. Typography, tone, and a visual world built around the brief.",
    owner: "Alex Rivera",
    deliverable: "Direction approved",
  },
  {
    title: "Design development",
    date: "SEP 24",
    status: "In progress · 8 of 12 tasks",
    description:
      "Bringing the direction to life across the identity and website. Refining every detail, from the first impression to the final interaction.",
    owner: "Maya Chen",
    deliverable: "Next review · Friday",
  },
  {
    title: "Handoff & launch",
    date: "OCT 09",
    status: "Upcoming",
    description:
      "A complete, documented system. Final assets, implementation notes, and a thoughtful handoff to your team.",
    owner: "Sam Wilson",
    deliverable: "Delivery package",
  },
];

export default function ProjectMilestones({
  title = "From first idea to launch.",
  subtitle = "A clear path. A shared point of view.",
  milestones = sampleMilestones,
  state,
  onStateChange,
  onAction,
  seeking = false,
  className = "",
}: Props) {
  const [v, set] = useStateValue({ active: 2 }, state, onStateChange);
  const active = clamp(v.active ?? 2, 0, Math.max(0, milestones.length - 1));
  const id = React.useId();

  return (
    <section
      className={`w-full max-w-[760px] mx-auto relative rounded-2xl border border-border bg-background p-6 sm:p-8 text-foreground text-left shadow-xs ${
        seeking ? "[&_*]:!transition-none [&_*]:!animate-none" : ""
      } ${className}`}
      data-seeking={seeking}
      aria-label="Project milestones"
    >
      <header className="flex justify-between items-start gap-4 mb-6">
        <div>
          <span className="text-[10px] tracking-[0.15em] uppercase text-muted-foreground font-semibold">
            Studio / Project 024
          </span>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mt-2 mb-1">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground m-0">{subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border border-border bg-background text-foreground shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          On track
        </span>
      </header>

      {/* Project Strip */}
      <div className="flex justify-between items-center py-2.5 px-4 rounded-xl bg-muted/30 border border-border text-xs text-muted-foreground font-medium my-6">
        <span>FORME® — Brand & digital</span>
        <span className="font-mono text-[11px] tracking-wider">06 WEEKS</span>
      </div>

      {/* Milestones Accordion List */}
      <ol className="list-none p-0 m-0 space-y-1">
        {milestones.map((m, i) => {
          const isComplete = m.status === "Complete";
          const isCurrent = active === i;
          return (
            <li
              key={m.title}
              className={`rounded-xl transition-colors ${
                isCurrent ? "bg-muted/30" : "hover:bg-muted/20"
              }`}
            >
              <button
                type="button"
                className="w-full flex items-center gap-3.5 p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
                aria-expanded={isCurrent}
                aria-controls={id + i}
                onClick={() => {
                  set({ active: isCurrent ? -1 : i });
                  onAction?.(m.title);
                }}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center flex-none text-xs font-medium transition-colors ${
                    isComplete
                      ? "bg-foreground text-background"
                      : isCurrent
                      ? "border-2 border-foreground text-foreground"
                      : "border border-border bg-muted/50 text-muted-foreground"
                  }`}
                >
                  {isComplete ? (
                    <Check />
                  ) : (
                    <span className="font-mono text-[10px]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  )}
                </span>

                <span className="flex-1 min-w-0">
                  <span className="flex items-center justify-between gap-2">
                    <strong
                      className={`block text-xs sm:text-sm font-medium ${
                        isCurrent || isComplete ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {m.title}
                    </strong>
                    <span className="font-mono text-[11px] text-muted-foreground mr-1">
                      {m.date}
                    </span>
                  </span>
                  <span className="block text-[11px] text-muted-foreground mt-0.5">
                    {m.status}
                  </span>
                </span>

                <span
                  className="text-muted-foreground font-mono text-xs px-2 select-none"
                  aria-hidden="true"
                >
                  {isCurrent ? "−" : "+"}
                </span>
              </button>

              {isCurrent && (
                <div
                  id={id + i}
                  className="pl-12 pr-4 pb-3 pt-0 text-xs text-muted-foreground leading-relaxed animate-in fade-in duration-150"
                >
                  <p className="m-0 text-xs text-muted-foreground">{m.description}</p>
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-border/60 text-[11px]">
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full border border-border bg-background flex items-center justify-center font-mono text-[9px] uppercase font-semibold text-foreground">
                        {m.owner
                          .split(" ")
                          .map((w) => w[0])
                          .join("")}
                      </span>
                      <span className="text-foreground font-medium">{m.owner}</span>
                    </span>
                    <span className="text-foreground/90 font-medium">
                      {m.deliverable}
                    </span>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <footer className="flex items-center justify-between pt-6 border-t border-border text-xs text-muted-foreground mt-6 font-medium">
        <span>Small steps. Meaningful progress.</span>
        <span>Sample project · Select a milestone</span>
      </footer>
    </section>
  );
}
