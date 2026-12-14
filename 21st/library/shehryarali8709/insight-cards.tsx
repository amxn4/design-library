"use client";

import { Liveline, type LivelinePoint, type LivelineSeries } from "liveline";
import { useEffect, useMemo, useState, type ComponentType, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

/* ─────────────────────────────────────────────────────────
 * INSIGHT CARDS
 * A small carousel of embedded visualisations for AI chat and
 * dashboard surfaces. Three card types ship with it:
 *   CompareCard     two series as stat tiles plus a line chart
 *   AnomalyCard     one metric with a toggle, threshold and chart
 *   AllocationCard  a labelled segmented bar with a legend
 *
 * The carousel takes its pages through props; every card is
 * driven by props too, so the demo owns all the content.
 * Colours come from the shadcn theme (background, card, muted,
 * border, primary, popover), so light and dark both work.
 * ───────────────────────────────────────────────────────── */

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

/* ---------- helpers ---------- */

/* anchor the snapshot to call time so points never age out of the chart window */
function makePoints(values: number[], gap = 6): LivelinePoint[] {
  const end = Math.floor(Date.now() / 1000);
  return values.map((value, index) => ({ time: end - (values.length - 1 - index) * gap, value }));
}

/* Catmull-Rom resample: a sparse series becomes a dense, smooth one */
function smooth(values: number[], perSegment = 9): number[] {
  if (values.length < 3) return values.slice();
  const out: number[] = [];
  const n = values.length;
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = values[Math.max(0, i - 1)], p1 = values[i], p2 = values[i + 1], p3 = values[Math.min(n - 1, i + 2)];
    for (let s = 0; s < perSegment; s += 1) {
      const t = s / perSegment, t2 = t * t, t3 = t2 * t;
      out.push(0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3));
    }
  }
  out.push(values[n - 1]);
  return out;
}

function smoothPoints(values: number[], spanSecs: number): LivelinePoint[] {
  const dense = smooth(values);
  return makePoints(dense, spanSecs / (dense.length - 1));
}

/* re-anchor data to the present every few seconds while the card is on screen */
function useTick(ms = 8000) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), ms);
    return () => clearInterval(t);
  }, [ms]);
  return tick;
}

function useDarkMode() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const update = () => setDark(root.classList.contains("dark"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

function chartIndexFromPointer(event: ReactPointerEvent<HTMLDivElement>, pointCount: number) {
  const rect = event.currentTarget.getBoundingClientRect();
  const progress = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  return Math.round(progress * (pointCount - 1));
}

const TONE = {
  up: "text-emerald-600 dark:text-emerald-400",
  down: "text-rose-600 dark:text-rose-400",
  upTint: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  downTint: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
} as const;

export type Tone = "up" | "down";

/* ---------- shared pieces ---------- */

/** inline entity mention with a colour dot */
export function Entity({ name, color }: { name: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-[5px] bg-muted px-1 align-baseline font-medium text-foreground">
      <span className="inline-block size-2 rounded-full" style={{ background: color }} />
      {name}
    </span>
  );
}

/** monospace delta in the up or down tone */
export function Mono({ children, tone }: { children: ReactNode; tone: Tone }) {
  return <code className={`font-mono text-[11.5px] ${TONE[tone]}`}>{children}</code>;
}

/** tinted delta pill */
export function Delta({ children, tone }: { children: ReactNode; tone: Tone }) {
  return (
    <span className={`rounded-full px-1.5 py-[2px] font-mono text-[10.5px] font-medium tabular-nums ${tone === "up" ? TONE.upTint : TONE.downTint}`}>
      {children}
    </span>
  );
}

function CardShell({ children }: { children: ReactNode }) {
  return <div className="min-h-[290px] rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-sm">{children}</div>;
}

function CardHeader({ icon, title, right }: { icon: ReactNode; title: string; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</span>
      <span className="text-[12.5px] font-medium">{title}</span>
      <span className="ml-auto flex items-center gap-1.5">{right}</span>
    </div>
  );
}

function Badge({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">{children}</span>;
}

function ChartFrame({ children, head, pointCount, onIndex, index, tooltip }: {
  children: ReactNode; head: ReactNode; pointCount: number; index: number | null; onIndex: (i: number | null) => void; tooltip: ReactNode;
}) {
  const left = index !== null && pointCount > 1 ? (index / (pointCount - 1)) * 100 : 0;
  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-border bg-muted/40">
      <div className="flex items-center justify-between border-b border-border px-2.5 py-1.5">{head}</div>
      <div
        className="relative h-[150px] cursor-crosshair touch-none"
        onPointerDown={(e) => onIndex(chartIndexFromPointer(e, pointCount))}
        onPointerMove={(e) => onIndex(chartIndexFromPointer(e, pointCount))}
        onPointerLeave={() => onIndex(null)}
        onPointerCancel={() => onIndex(null)}
        onPointerUp={() => onIndex(null)}
      >
        {children}
        {index !== null && pointCount > 1 && (
          <>
            <span className="pointer-events-none absolute bottom-5 top-2 w-px bg-border" style={{ left: `${left}%`, transform: "translateX(-0.5px)" }} />
            <span className="pointer-events-none absolute top-2 -translate-x-1/2" style={{ left: `${Math.min(Math.max(left, 28), 72)}%` }}>
              <span className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-border bg-popover px-2 py-1 font-mono text-[11px] font-medium text-popover-foreground shadow-md tabular-nums">
                {tooltip}
              </span>
            </span>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- 1. compare card ---------- */

export type CompareSeries = {
  name: string;
  /** sparse values, oldest first */
  values: number[];
  /** secondary label under the headline figure, e.g. a money delta */
  sub: string;
  tone: Tone;
  /** hex colour for the line and legend dot */
  color: string;
};

export function CompareCard({
  title = "Return comparison",
  badge = "30d",
  caption = "Trend snapshot",
  series,
  formatValue = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(2)}%`,
}: {
  title?: string;
  badge?: string;
  caption?: string;
  series: CompareSeries[];
  formatValue?: (v: number) => string;
}) {
  const dark = useDarkMode();
  const tick = useTick();
  const [hover, setHover] = useState<number | null>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const points = useMemo(() => series.map((s) => smoothPoints(s.values, 42)), [series, tick]);
  const pointCount = points[0]?.length ?? 0;
  const chartSeries: LivelineSeries[] = useMemo(
    () => series.map((s, i) => ({ id: s.name, label: "", data: points[i], value: points[i].at(-1)?.value ?? 0, color: s.color })),
    [series, points],
  );

  return (
    <CardShell>
      <CardHeader
        icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 17l6-6 4 4 8-8" /><path d="M14 7h7v7" /></svg>}
        title={title}
        right={<Badge>{badge}</Badge>}
      />
      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        {series.map((s, i) => (
          <div key={s.name} className="rounded-xl bg-muted/60 px-2.5 py-2">
            <span className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
              <span className="size-2 rounded-full" style={{ background: s.color }} />
              {s.name}
            </span>
            <span className={`mt-0.5 block text-[18px] font-semibold leading-tight tracking-[-0.01em] tabular-nums ${TONE[s.tone]}`}>
              {formatValue(points[i].at(-1)?.value ?? 0)}
            </span>
            <Mono tone={s.tone}>{s.sub}</Mono>
          </div>
        ))}
      </div>
      <ChartFrame
        pointCount={pointCount}
        index={hover}
        onIndex={setHover}
        head={
          <>
            <span className="text-[11px] text-muted-foreground">{caption}</span>
            <span className="flex items-center gap-2 text-[10.5px] text-muted-foreground">
              {series.map((s) => (
                <span key={s.name} className="flex items-center gap-1"><span className="size-1.5 rounded-full" style={{ background: s.color }} />{s.name}</span>
              ))}
            </span>
          </>
        }
        tooltip={hover !== null && series.map((s, i) => (
          <span key={s.name} className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full" style={{ background: s.color }} />{formatValue(points[i][hover].value)}</span>
        ))}
      >
        <Liveline data={[]} value={0} series={chartSeries} theme={dark ? "dark" : "light"} grid={false} pulse={false} window={42} paused scrub={false} cursor="default" lineWidth={2.25} padding={{ top: 36, right: 0, bottom: 20, left: 0 }} formatValue={formatValue} />
      </ChartFrame>
    </CardShell>
  );
}

/* ---------- 2. anomaly card ---------- */

export type AnomalyMetric = {
  key: string;
  label: string;
  /** sparse values, oldest first */
  values: number[];
  /** threshold text shown while idle, e.g. "$2,112 threshold" */
  threshold: string;
  formatValue: (v: number) => string;
};

export function AnomalyCard({
  title,
  delta,
  deltaTone = "down",
  metrics,
  color = "#ef4444",
  footer,
}: {
  title: string;
  /** headline delta pill, e.g. "+$1,834.66" */
  delta?: string;
  deltaTone?: Tone;
  /** one or more toggled metrics */
  metrics: AnomalyMetric[];
  /** hex line colour */
  color?: string;
  /** hero line under the chart */
  footer?: { value: string; label: string; note?: string };
}) {
  const dark = useDarkMode();
  const tick = useTick();
  const [key, setKey] = useState(metrics[0]?.key);
  const [hover, setHover] = useState<number | null>(null);
  const metric = metrics.find((m) => m.key === key) ?? metrics[0];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const data = useMemo(() => makePoints(metric.values, 7), [metric, tick]);
  const value = data.at(-1)?.value ?? 0;

  return (
    <CardShell>
      <CardHeader
        icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>}
        title={title}
        right={delta ? <Delta tone={deltaTone}>{delta}</Delta> : undefined}
      />
      <ChartFrame
        pointCount={data.length}
        index={hover}
        onIndex={setHover}
        head={
          <>
            <span className="text-[11px] text-muted-foreground tabular-nums">{hover !== null ? metric.formatValue(data[hover].value) : metric.threshold}</span>
            {metrics.length > 1 && (
              <span className="flex rounded-full bg-muted p-0.5">
                {metrics.map((m) => (
                  <button key={m.key} type="button" aria-pressed={m.key === metric.key} onClick={() => setKey(m.key)}
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium transition-colors ${m.key === metric.key ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
                    {m.label}
                  </button>
                ))}
              </span>
            )}
          </>
        }
        tooltip={hover !== null && <span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full" style={{ background: color }} />{metric.formatValue(data[hover].value)}</span>}
      >
        <Liveline data={data} value={value} theme={dark ? "dark" : "light"} color={color} grid scrub={false} fill={false} pulse={false} momentum={false} paused window={49} lineWidth={2.25} cursor="crosshair" padding={{ top: 32, right: 0, bottom: 20, left: 0 }} formatValue={metric.formatValue} />
      </ChartFrame>
      {footer && (
        <div className="mt-2.5 flex items-baseline gap-2 rounded-xl bg-muted/60 px-2.5 py-2">
          <span className="text-[18px] font-semibold leading-tight tracking-[-0.01em] tabular-nums">{footer.value}</span>
          <span className="text-[11.5px] text-muted-foreground">{footer.label}</span>
          {footer.note && <span className="ml-auto text-[11px] text-muted-foreground">{footer.note}</span>}
        </div>
      )}
    </CardShell>
  );
}

/* ---------- 3. allocation card ---------- */

export type AllocationSegment = {
  name: string;
  label: string;
  pct: number;
  amount: string;
  /** segment colour; the selected one is drawn at full opacity */
  color: string;
};

export function AllocationCard({
  title,
  badge = "Inventory",
  segments,
  unit = "of total",
  description,
}: {
  title: string;
  badge?: string;
  segments: AllocationSegment[];
  unit?: string;
  description?: string;
}) {
  const [selected, setSelected] = useState(segments[0]?.name);
  const active = segments.find((s) => s.name === selected) ?? segments[0];
  return (
    <CardShell>
      <CardHeader
        icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M4 12h16M4 7h10M4 17h7" /></svg>}
        title={title}
        right={<Badge>{badge}</Badge>}
      />
      <div className="mt-2.5 flex items-baseline gap-2">
        <span className="text-[22px] font-semibold leading-none tracking-[-0.015em] tabular-nums">{active.amount}</span>
        <span className="text-[11.5px] font-medium" style={{ color: active.color }}>{active.label}</span>
        <span className="ml-auto text-[11px] text-muted-foreground tabular-nums">{active.pct}% {unit}</span>
      </div>
      <div className="mt-3 flex h-10 gap-0.5 overflow-hidden rounded-full bg-muted p-0.5" role="group" aria-label="Allocation segments">
        {segments.map((s) => (
          <button key={s.name} type="button" aria-pressed={selected === s.name} aria-label={`${s.label}: ${s.pct}%`} onClick={() => setSelected(s.name)}
            className="relative h-full overflow-hidden rounded-full transition-[opacity,transform,box-shadow] duration-300 active:scale-[0.98]"
            style={{ width: `${s.pct}%`, background: s.color, opacity: selected === s.name ? 1 : 0.5, boxShadow: selected === s.name ? "inset 0 0 0 1px rgba(255,255,255,0.3)" : undefined, transitionTimingFunction: EASE }}>
            {s.pct >= 18 && (
              <span className="absolute inset-y-0 left-2.5 flex items-center text-[10.5px] font-medium text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)]">
                {s.name} <span className="ml-1 opacity-80 tabular-nums">{s.pct}%</span>
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-1">
        {segments.map((s) => (
          <button key={s.name} type="button" aria-pressed={selected === s.name} onClick={() => setSelected(s.name)}
            className={`flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] transition-colors ${selected === s.name ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"}`}>
            <span className="size-1.5 rounded-full" style={{ background: s.color }} />{s.label}
          </button>
        ))}
      </div>
      {description && <p className="mt-2.5 rounded-xl bg-muted/60 px-2.5 py-2 text-[11px] leading-relaxed text-muted-foreground">{description}</p>}
    </CardShell>
  );
}

/* ---------- carousel ---------- */

export type InsightPage = {
  key: string;
  /** one line of prose above the card; use <Entity> and <Mono> for inline highlights */
  prose: ReactNode;
  /** the card component (or any element) for this page */
  card: ReactNode;
  /** suggested follow-up prompt under the card */
  prompt?: string;
};

export default function InsightCards({
  pages,
  title = "Insights",
  onPrompt,
  className = "",
}: {
  pages: InsightPage[];
  title?: string;
  /** fired when a page's suggested prompt is chosen */
  onPrompt?: (prompt: string, pageKey: string) => void;
  className?: string;
}) {
  const [page, setPage] = useState(0);
  const [phase, setPhase] = useState<"in" | "out">("in");
  const go = (next: number) => {
    if (next === page) return;
    setPhase("out");
    window.setTimeout(() => { setPage(((next % pages.length) + pages.length) % pages.length); setPhase("in"); }, 160);
  };
  const current = pages[page];
  if (!current) return null;

  return (
    <div className={`min-h-[420px] w-full max-w-[360px] text-foreground ${className}`}>
      <div className="flex items-center gap-2">
        <span className="text-[13px] font-semibold">{title}</span>
        <span className="rounded-full bg-muted px-1.5 py-[1px] font-mono text-[10.5px] text-muted-foreground tabular-nums">{page + 1}/{pages.length}</span>
        <span className="ml-auto flex items-center gap-1" aria-hidden>
          {pages.map((p, i) => (
            <button key={p.key} type="button" tabIndex={-1} onClick={() => go(i)} className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${i === page ? "bg-foreground" : "bg-border"}`} style={{ width: i === page ? 14 : 6, transitionTimingFunction: EASE }} />
          ))}
        </span>
        <span className="flex items-center rounded-full bg-muted p-0.5">
          {(["M15 18l-6-6 6-6", "M9 6l6 6-6 6"] as const).map((d, i) => (
            <button key={i} type="button" aria-label={i === 0 ? "Previous insight" : "Next insight"} onClick={() => go(page + (i === 0 ? -1 : 1))}
              className="flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground hover:shadow-sm active:scale-[0.96]">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
            </button>
          ))}
        </span>
      </div>

      <div className="transition-[opacity,filter] duration-[250ms]" style={{ opacity: phase === "in" ? 1 : 0, filter: phase === "in" ? "blur(0)" : "blur(4px)", transitionTimingFunction: EASE }}>
        <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">{current.prose}</p>
        <div className="mt-2.5" key={current.key}>{current.card}</div>
        {current.prompt && (
          <button type="button" onClick={() => onPrompt?.(current.prompt!, current.key)}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary/10 py-1.5 pl-2.5 pr-3 text-left text-[12px] font-medium text-primary transition-opacity hover:opacity-80">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" /></svg>
            {current.prompt}
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        )}
      </div>
    </div>
  );
}

export type { ComponentType };
