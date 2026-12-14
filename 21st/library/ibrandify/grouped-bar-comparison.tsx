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

export type BarGroup = {
  label: string;
  previous: number;
  current: number;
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
  data?: BarGroup[];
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

const sampleGroups: BarGroup[] = [
  { label: "Organic", previous: 18400, current: 24800 },
  { label: "Direct", previous: 15200, current: 21600 },
  { label: "Referral", previous: 10200, current: 14800 },
  { label: "Social", previous: 8400, current: 11200 },
];

export default function GroupedBarComparison({
  title = "Two quarters. One clear view.",
  subtitle = "Compare the channels that bring people to your product.",
  data = sampleGroups,
  state,
  onStateChange,
  onAction,
  seeking = false,
  className = "",
}: Props) {
  const [v, set] = useStateValue({ active: 1, selected: "both" }, state, onStateChange);
  const selected = v.selected ?? "both";
  const active = clamp(v.active ?? 1, 0, Math.max(0, data.length - 1));
  const max = Math.max(1, ...data.flatMap((d) => [d.previous, d.current])) * 1.15;
  const d = data[active];

  const currentVisible = selected !== "previous";
  const previousVisible = selected !== "current";

  return (
    <section
      className={`w-full max-w-[760px] mx-auto relative rounded-2xl border border-border bg-background p-6 sm:p-8 text-foreground text-left shadow-xs ${
        seeking ? "[&_*]:!transition-none [&_*]:!animate-none" : ""
      } ${className}`}
      data-seeking={seeking}
      aria-label="Quarterly acquisition comparison"
    >
      <header className="mb-6">
        <span className="text-[10px] tracking-[0.15em] uppercase text-muted-foreground font-semibold">
          Acquisition / Quarterly
        </span>
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground mt-2 mb-1">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground m-0">{subtitle}</p>
      </header>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 py-4 px-5 rounded-xl bg-muted/20 border border-border my-6">
        <div>
          <span className="text-[10px] tracking-[0.14em] uppercase text-muted-foreground font-semibold block">
            {d?.label ?? "No data"}
          </span>
          <div className="text-xl sm:text-2xl font-semibold font-mono tracking-tight text-foreground mt-0.5 flex items-baseline gap-2">
            {(d?.current ?? 0).toLocaleString("en-US")}
            <span className="text-xs font-normal text-muted-foreground font-sans">
              visits in Q3
            </span>
          </div>
        </div>

        {/* Quarter Filter Segment */}
        <div className="inline-flex p-1 rounded-lg bg-muted/50 border border-border gap-1 text-xs self-start sm:self-auto">
          {[
            ["both", "Both"],
            ["previous", "Q2"],
            ["current", "Q3"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={selected === key}
              onClick={() => {
                set({ selected: key });
                onAction?.(`filter:${key}`);
              }}
              className={`px-3 py-1 rounded-md font-medium text-xs transition-colors ${
                selected === key
                  ? "bg-background text-foreground shadow-2xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Plot Area */}
      <div className="relative h-64 flex flex-col justify-end pt-6 pb-2 my-6">
        {/* Background Guide lines */}
        <div className="absolute inset-x-0 inset-y-0 flex flex-col justify-between pointer-events-none" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2 w-full">
              <span className="font-mono text-[9px] text-muted-foreground w-7 text-right">
                {Math.round((max * (1 - i / 3)) / 1000)}k
              </span>
              <div className="flex-1 border-b border-dashed border-border/70" />
            </div>
          ))}
        </div>

        {/* Grouped Bar Columns */}
        <div className="relative grid grid-cols-4 gap-2 sm:gap-4 h-full items-end z-10 pl-9 pr-2">
          {data.map((g, i) => (
            <button
              key={g.label}
              type="button"
              className={`flex flex-col items-center h-full justify-end group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl p-1 transition-colors ${
                active === i ? "bg-muted/40" : "hover:bg-muted/20"
              }`}
              aria-pressed={active === i}
              aria-label={`${g.label}, Q2 ${g.previous}, Q3 ${g.current} visits`}
              onPointerEnter={() => set({ active: i })}
              onFocus={() => set({ active: i })}
              onClick={() => {
                set({ active: i });
                onAction?.(g.label);
              }}
            >
              <div className="w-full max-w-[56px] flex items-end justify-center gap-1.5 sm:gap-2 h-44">
                {/* Previous (Q2) Bar */}
                <span
                  className="w-1/2 max-w-[24px] rounded-t-md bg-muted-foreground/35 transition-all duration-300 group-hover:bg-muted-foreground/50"
                  style={{
                    height: `${clamp((g.previous / max) * 100, 4, 100)}%`,
                    opacity: previousVisible ? 1 : 0.1,
                  }}
                />
                {/* Current (Q3) Bar */}
                <span
                  className="w-1/2 max-w-[24px] rounded-t-md bg-foreground transition-all duration-300 group-hover:bg-foreground/90"
                  style={{
                    height: `${clamp((g.current / max) * 100, 4, 100)}%`,
                    opacity: currentVisible ? 1 : 0.1,
                  }}
                />
              </div>

              <span className="mt-2 text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors truncate">
                {g.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Selected Channel Metrics Callout */}
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 py-3 px-4 rounded-xl bg-muted/25 border border-border text-xs my-4" aria-live="polite">
        <strong className="text-foreground font-semibold">{d?.label}</strong>
        <span className="flex items-center gap-2 text-muted-foreground">
          <span className="w-2.5 h-2.5 rounded-xs bg-muted-foreground/40" />
          Q2: <b className="text-foreground font-mono">{d?.previous.toLocaleString("en-US")}</b>
        </span>
        <span className="flex items-center gap-2 text-muted-foreground">
          <span className="w-2.5 h-2.5 rounded-xs bg-foreground" />
          Q3: <b className="text-foreground font-mono">{d?.current.toLocaleString("en-US")}</b>
        </span>
      </div>

      <footer className="flex items-center justify-between pt-4 border-t border-border text-xs text-muted-foreground font-medium">
        <span>Visitors by acquisition channel</span>
        <span>Sample data · Select a channel</span>
      </footer>

      {/* Accessible Table */}
      <details className="mt-4 pt-3 border-t border-border/50 text-xs text-muted-foreground">
        <summary className="cursor-pointer hover:text-foreground transition-colors font-medium select-none">
          View data table
        </summary>
        <div className="overflow-x-auto mt-3">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="py-1.5 font-medium">Channel</th>
                <th className="py-1.5 font-medium text-right">Q2</th>
                <th className="py-1.5 font-medium text-right">Q3</th>
              </tr>
            </thead>
            <tbody>
              {data.map((g) => (
                <tr key={g.label} className="border-b border-border/40 hover:bg-muted/30">
                  <td className="py-1 font-medium text-foreground">{g.label}</td>
                  <td className="py-1 font-mono text-right text-muted-foreground">
                    {g.previous.toLocaleString("en-US")}
                  </td>
                  <td className="py-1 font-mono text-right font-medium text-foreground">
                    {g.current.toLocaleString("en-US")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
