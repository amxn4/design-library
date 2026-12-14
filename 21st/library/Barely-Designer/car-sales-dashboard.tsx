"use client";

import { animate } from "motion";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  Bar,
  BarChart,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/* ------------------------------------------------------------------ */
/* Sample data (generated, deterministic, about $48.2M in total)       */
/* ------------------------------------------------------------------ */

const LOCATIONS = ["Dallas", "Miami", "Los Angeles", "Chicago", "New York", "Seattle"] as const;
const CARS = ["Aster GT", "Vela S", "Orion SUV", "Kestrel Coupe", "Nova EV"] as const;
type Location = (typeof LOCATIONS)[number];
type Car = (typeof CARS)[number];

export type Row = { month: number; location: Location; car: Car; units: number; revenue: number };

const LOCATION_WEIGHT: Record<Location, number> = {
  Dallas: 1.35, Miami: 1.1, "Los Angeles": 1.25, Chicago: 0.9, "New York": 1.05, Seattle: 0.7,
};
const CAR_WEIGHT: Record<Car, number> = {
  "Aster GT": 1.3, "Vela S": 1.15, "Orion SUV": 1.0, "Kestrel Coupe": 0.8, "Nova EV": 0.65,
};
const CAR_PRICE: Record<Car, number> = {
  "Aster GT": 92000, "Vela S": 78000, "Orion SUV": 64000, "Kestrel Coupe": 71000, "Nova EV": 58000,
};
const SEASON = [0.7, 0.75, 0.9, 0.95, 1.0, 1.05, 1.0, 1.05, 1.15, 1.2, 1.3, 1.5];

function buildRows(): Row[] {
  const keys: Pick<Row, "month" | "location" | "car">[] = [];
  const weights: number[] = [];
  for (let month = 0; month < 12; month++) {
    LOCATIONS.forEach((location, li) =>
      CARS.forEach((car, ci) => {
        const jitter = 0.9 + 0.2 * Math.abs(Math.sin(month * 7.3 + li * 3.1 + ci * 1.7));
        keys.push({ month, location, car });
        weights.push(SEASON[month] * LOCATION_WEIGHT[location] * CAR_WEIGHT[car] * jitter);
      }),
    );
  }
  const scale = 48_200_000 / weights.reduce((a, b) => a + b, 0);
  return keys.map((k, i) => {
    const revenue = Math.round(weights[i] * scale);
    return { ...k, revenue, units: Math.max(1, Math.round(revenue / CAR_PRICE[k.car])) };
  });
}
const SAMPLE_ROWS = buildRows();

/* ------------------------------------------------------------------ */
/* Aggregation                                                         */
/* ------------------------------------------------------------------ */

type Selection = { locations: Location[]; cars: Car[] };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** OR within a list, AND across lists; an empty list means "no filter on it". */
const filterRows = (rows: Row[], sel: Selection) =>
  rows.filter(
    (r) =>
      (sel.locations.length === 0 || sel.locations.includes(r.location)) &&
      (sel.cars.length === 0 || sel.cars.includes(r.car)),
  );
const totalRevenue = (rows: Row[]) => rows.reduce((sum, r) => sum + r.revenue, 0);
const percent = (now: number, before: number) => (before === 0 ? null : ((now - before) / before) * 100);

function byMonth(rows: Row[]) {
  const revenue = Array<number>(12).fill(0);
  for (const r of rows) revenue[r.month] += r.revenue;
  return MONTHS.map((month, i) => ({
    month,
    revenue: revenue[i],
    change: i === 0 ? null : percent(revenue[i], revenue[i - 1]),
  }));
}

function rank<T extends string>(names: readonly T[], rows: Row[], key: (r: Row) => T) {
  const sums = new Map<T, number>(names.map((n) => [n, 0]));
  for (const r of rows) sums.set(key(r), (sums.get(key(r)) ?? 0) + r.revenue);
  return names.map((name) => ({ name, revenue: sums.get(name) ?? 0 })).sort((a, b) => b.revenue - a.revenue);
}

/** Months 7-12 versus months 1-6; null when the first half is empty. */
function halfChange(rows: Row[]) {
  return percent(
    totalRevenue(rows.filter((r) => r.month >= 6)),
    totalRevenue(rows.filter((r) => r.month < 6)),
  );
}

function formatMoney(n: number) {
  const thousands = Math.round(n / 1000);
  if (thousands >= 1000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (thousands >= 1) return `$${thousands}K`;
  return `$${Math.round(n)}`;
}

const cn = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

/* ------------------------------------------------------------------ */
/* Filter state                                                        */
/* ------------------------------------------------------------------ */

type Action = { type: "location"; name: Location } | { type: "car"; name: Car } | { type: "clear" };
const EMPTY: Selection = { locations: [], cars: [] };
const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

function selectionReducer(state: Selection, action: Action): Selection {
  switch (action.type) {
    case "location": return { ...state, locations: toggle(state.locations, action.name) };
    case "car": return { ...state, cars: toggle(state.cars, action.name) };
    case "clear": return EMPTY;
  }
}

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

const REDUCED = "(prefers-reduced-motion: reduce)";
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(REDUCED);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false, // server snapshot: server and first client render agree
  );
}

/** Counts toward `target` from the last shown value; instant under reduced motion. */
function useCountUp(target: number, durationMs = 600) {
  const reduced = usePrefersReducedMotion();
  const [value, setValue] = useState(reduced ? target : 0);
  const from = useRef(value);
  useEffect(() => {
    if (reduced) {
      from.current = target;
      setValue(target);
      return;
    }
    const controls = animate(from.current, target, {
      duration: durationMs / 1000,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        from.current = v;
        setValue(v);
      },
      onComplete: () => {
        from.current = target;
        setValue(target);
      },
    });
    return () => controls.stop();
  }, [target, durationMs, reduced]);
  return value;
}

type UAData = { brands?: { brand: string }[] };
/** Safari and Firefox parse url() in backdrop-filter but do not render it, so CSS.supports alone is not enough. */
function detectRefraction() {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    ((navigator as Navigator & { userAgentData?: UAData }).userAgentData?.brands?.some((b) =>
      /Chromium/i.test(b.brand),
    ) ?? false) &&
    CSS.supports("backdrop-filter", "url(#x)")
  );
}
const useSupportsRefraction = () => useSyncExternalStore(() => () => {}, detectRefraction, () => false);

/* ------------------------------------------------------------------ */
/* Glass styles (embedded, so this file works on its own)              */
/* ------------------------------------------------------------------ */

const GLASS_CSS = `
:root, [data-mode='light'] {
  --glass-bg: rgba(255,255,255,.5); --glass-border: rgba(255,255,255,.9); --glass-edge: #fff;
  --glass-shadow: 0 10px 28px rgba(60,70,100,.16); --glass-text: #1b2233; --glass-muted: #3d4657;
  --glass-track: rgba(27,34,51,.12); --glass-accent: #c4161c; --chip-bg: #b3121b; --glass-ring: #b3121b;
  --tooltip-bg: rgba(20,24,38,.9); --tooltip-text: #fff;
}
[data-mode='night'] {
  --glass-bg: rgba(10,12,18,.42); --glass-border: rgba(255,255,255,.18); --glass-edge: rgba(255,255,255,.3);
  --glass-shadow: 0 8px 24px rgba(0,0,0,.5); --glass-text: #fff; --glass-muted: rgba(255,255,255,.72);
  --glass-track: rgba(255,255,255,.14); --glass-accent: #ff5a5a; --chip-bg: #a3121f; --glass-ring: #ff6b6b;
  --tooltip-bg: rgba(255,255,255,.92); --tooltip-text: #14161e;
}
.glass {
  background: var(--glass-bg); color: var(--glass-text); border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 var(--glass-edge), var(--glass-shadow);
  -webkit-backdrop-filter: blur(16px) saturate(170%); backdrop-filter: blur(16px) saturate(170%);
  transition: background 500ms ease, border-color 500ms ease, color 500ms ease;
}
.glass[data-refract='true'] {
  -webkit-backdrop-filter: url(#glass-refraction) blur(12px) saturate(170%);
  backdrop-filter: url(#glass-refraction) blur(12px) saturate(170%);
}
.glass-muted { color: var(--glass-muted); }
.glass-row {
  position: relative; overflow: hidden; border-radius: .75rem;
  transition: transform 150ms ease-out, opacity 150ms ease-out, box-shadow 150ms ease-out;
}
.glass-row::before {
  content: ''; position: absolute; inset: 0; opacity: 0; pointer-events: none;
  background: radial-gradient(circle at var(--mx, 50%) var(--my, 50%), var(--glass-edge), transparent 65%);
  transition: opacity 150ms ease-out;
}
.glass-row:hover { transform: translateY(-2px); box-shadow: inset 0 0 0 1px var(--glass-edge); }
.glass-row:hover::before { opacity: .45; }
.glass-row:active { transform: scale(.98); transition-duration: 100ms; }
.glass-row[aria-pressed='true'] { box-shadow: inset 0 0 0 2px var(--glass-ring); }
.glass-row[data-dimmed='true'] { color: var(--glass-muted); }
.glass-row[data-dimmed='true'] [aria-hidden='true'] { opacity: .35; }
.glass-row:focus-visible { outline: 2px solid var(--glass-ring); outline-offset: 2px; }
.glass-ripple {
  position: absolute; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 9999px;
  background: var(--glass-edge); opacity: .6; pointer-events: none; animation: glass-ripple 500ms ease-out forwards;
}
@keyframes glass-ripple { to { transform: scale(14); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .glass-row, .glass-row::before, .glass-ripple { transition: none; animation: none; }
}
`;

/* ------------------------------------------------------------------ */
/* Glass primitives                                                    */
/* ------------------------------------------------------------------ */

type Mode = "light" | "night";

function GlassCard({ className, children }: { className?: string; children: ReactNode }) {
  const supported = useSupportsRefraction();
  const [defsMounted, setDefsMounted] = useState(false);
  useEffect(() => setDefsMounted(!!document.getElementById("glass-refraction")), []);
  return (
    <div
      data-glass
      data-refract={supported && defsMounted}
      className={cn("glass flex flex-col gap-4 overflow-hidden rounded-xl py-4 text-sm", className)}
    >
      {children}
    </div>
  );
}

/** Renders nothing where refraction is unsupported. Mount once per page. */
function RefractionDefs() {
  if (!useSupportsRefraction()) return null;
  return (
    <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
      <filter id="glass-refraction" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="3" result="noise" />
        <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
        <feDisplacementMap in="SourceGraphic" in2="soft" scale="28" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

const FALLBACK: Record<Mode, string> = {
  light: "radial-gradient(circle at 20% 10%, #ffffff 0, transparent 50%), linear-gradient(180deg, #e9edf5, #cfd6e4)",
  night: "linear-gradient(115deg, #1a0b0e, #3a0f16 40%, #0d0d12 75%)",
};
// Over a photo: light washes it pale so dark text holds 4.5:1; night darkens it for white text.
const SCRIM: Record<Mode, string> = {
  light: "linear-gradient(rgba(236,240,247,.5), rgba(214,221,234,.6))",
  night: "linear-gradient(rgba(14,5,8,.58), rgba(14,5,8,.72))",
};

function BackdropLayer({ mode, active, src, scrim }: { mode: Mode; active: boolean; src?: string; scrim: boolean }) {
  const [failed, setFailed] = useState(false);
  const photo = !!src && !failed;
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 transition-opacity duration-500 ease-in-out motion-reduce:transition-none"
      style={{ background: FALLBACK[mode], opacity: active ? 1 : 0 }}
    >
      {photo && (
        <>
          <img src={src} alt="" className="h-full w-full object-cover object-[50%_85%]" onError={() => setFailed(true)} />
          {scrim && <div className="absolute inset-0" style={{ background: SCRIM[mode] }} />}
        </>
      )}
    </div>
  );
}

function ModeToggle({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const night = mode === "night";
  return (
    <button
      type="button"
      aria-label="Night mode"
      aria-pressed={night}
      onClick={() => onChange(night ? "light" : "night")}
      className="glass inline-flex size-9 items-center justify-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-[var(--glass-ring)]"
    >
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {night ? (
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </>
        )}
      </svg>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Blocks                                                              */
/* ------------------------------------------------------------------ */

type Chip = { label: string; onRemove: () => void };

function TotalSalesCard({ value, change, chips }: { value: number; change: number | null; chips: Chip[] }) {
  const shown = useCountUp(value);
  const changeText =
    change === null ? "—" : `${change >= 0 ? "▲" : "▼"} ${Math.abs(change).toFixed(1)}% vs H1`;
  return (
    <GlassCard className="px-5">
      <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
        <span className="glass-muted">Total sales</span>
        {chips.map((c) => (
          <button
            key={c.label}
            type="button"
            aria-label={`Remove ${c.label}`}
            onClick={c.onRemove}
            className="rounded-full px-2 py-0.5 text-[11px] text-white outline-none transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--glass-ring)]"
            style={{ background: "var(--chip-bg)" }}
          >
            {c.label} ✕
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span data-slot="total-value" className="text-6xl font-semibold tracking-tight tabular-nums">
          {formatMoney(shown)}
        </span>
        <span className="glass-muted text-sm tabular-nums">{changeText}</span>
      </div>
    </GlassCard>
  );
}

type Month = { month: string; revenue: number; change: number | null };

function MonthTooltip({ active, payload }: { active?: boolean; payload?: { payload: Month }[] }) {
  const m = payload?.[0]?.payload;
  if (!active || !m) return null;
  const change = m.change === null ? "—" : `${m.change >= 0 ? "▲" : "▼"} ${Math.abs(m.change).toFixed(0)}%`;
  return (
    <div
      className="rounded-lg px-2.5 py-1.5 text-xs shadow-lg"
      style={{ background: "var(--tooltip-bg)", color: "var(--tooltip-text)" }}
    >
      <div className="font-medium">
        {m.month} · {formatMoney(m.revenue)}
      </div>
      <div className="opacity-80">{change} vs prev. month</div>
    </div>
  );
}

/** `maxValue` fixes the top of the scale so filtered data shrinks instead of rescaling to look unchanged. */
function MonthlySalesChart({ data, maxValue }: { data: Month[]; maxValue?: number }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const reduced = usePrefersReducedMotion();

  // The hovered bar lifts 3px and the rest dim (transform + opacity only).
  const renderBar = (props: { index: number } & Record<string, unknown>) => {
    const dimmed = hovered !== null && hovered !== props.index;
    return (
      <Rectangle
        {...(props as object)}
        radius={[4, 4, 0, 0]}
        fill="var(--glass-accent)"
        onMouseEnter={() => setHovered(props.index)}
        onMouseLeave={() => setHovered(null)}
        style={{
          opacity: dimmed ? 0.35 : 1,
          transform: hovered === props.index ? "translateY(-3px)" : "none",
          transition: reduced ? "none" : "transform 120ms ease-out, opacity 120ms ease-out",
        }}
      />
    );
  };

  return (
    <GlassCard className="px-5">
      <div className="glass-muted text-sm font-medium">Sales by month</div>
      {/* Bars can miss their own mouseleave when the pointer exits fast; the wrapper always sees it. */}
      <div className="h-48 w-full" onPointerLeave={() => setHovered(null)}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "var(--glass-muted)", fontSize: 11 }} />
            <YAxis hide domain={[0, maxValue ?? "auto"]} />
            <Tooltip cursor={false} content={<MonthTooltip />} />
            <Bar
              dataKey="revenue"
              shape={renderBar as never}
              isAnimationActive={!reduced}
              animationDuration={600}
              animationEasing="ease-out"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Sales by month</caption>
        <tbody>
          {data.map((m) => (
            <tr key={m.month}>
              <th scope="row">{m.month}</th>
              <td>{formatMoney(m.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </GlassCard>
  );
}

type Ripple = { id: number; name: string; x: number; y: number };

function RankedBarList<T extends string>({
  title,
  items,
  selected,
  onToggle,
}: {
  title: string;
  items: { name: T; revenue: number }[];
  selected: T[];
  onToggle: (name: T) => void;
}) {
  const reduced = useReducedMotion();
  const max = Math.max(1, ...items.map((i) => i.revenue));
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);

  const track = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };
  const ripple = (e: PointerEvent<HTMLButtonElement>, name: string) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = nextId.current++;
    setRipples((r) => [...r, { id, name, x: e.clientX - rect.left, y: e.clientY - rect.top }]);
    setTimeout(() => setRipples((r) => r.filter((x) => x.id !== id)), 500);
  };

  return (
    <GlassCard className="px-5">
      <div className="glass-muted text-sm font-medium">{title}</div>
      <div role="group" aria-label={title} className="flex flex-col gap-1.5">
        {items.map((item, i) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={selected.includes(item.name)}
            data-dimmed={selected.length > 0 && !selected.includes(item.name)}
            onClick={() => onToggle(item.name)}
            onPointerMove={track}
            onPointerDown={(e) => ripple(e, item.name)}
            className="glass-row grid grid-cols-[6.5rem_1fr_3.5rem] items-center gap-3 px-3 py-2 text-left text-sm"
          >
            <span className="truncate">{item.name}</span>
            <span aria-hidden className="h-2 overflow-hidden rounded-full bg-[var(--glass-track)]">
              <motion.span
                className="block h-full origin-left rounded-full"
                style={{ background: "var(--glass-accent)" }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: item.revenue / max }}
                transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 22, delay: i * 0.03 }}
              />
            </span>
            <span className="text-right tabular-nums">{formatMoney(item.revenue)}</span>
            {ripples
              .filter((r) => r.name === item.name)
              .map((r) => (
                <span key={r.id} className="glass-ripple" style={{ left: r.x, top: r.y }} />
              ))}
          </button>
        ))}
      </div>
    </GlassCard>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

export type SalesDashboardProps = {
  /** Optional backdrop images. With none, each mode falls back to a gradient. */
  lightBackdrop?: string;
  nightBackdrop?: string;
  /** Wash photo backdrops so text stays readable. Turn off for art with its own contrast. */
  backdropScrim?: boolean;
  defaultMode?: Mode;
  /** Your own rows. Sample data by default. */
  rows?: Row[];
};

export default function SalesDashboard({
  lightBackdrop,
  nightBackdrop,
  backdropScrim = true,
  defaultMode = "light",
  rows: allRows = SAMPLE_ROWS,
}: SalesDashboardProps) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [selection, dispatch] = useReducer(selectionReducer, EMPTY);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dispatch({ type: "clear" });
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const rows = useMemo(() => filterRows(allRows, selection), [allRows, selection]);
  // Each list ignores its own filter, so every option stays visible and the other list re-cuts.
  const locationRows = useMemo(() => filterRows(allRows, { ...selection, locations: [] }), [allRows, selection]);
  const carRows = useMemo(() => filterRows(allRows, { ...selection, cars: [] }), [allRows, selection]);
  const monthMax = useMemo(() => Math.max(...byMonth(allRows).map((m) => m.revenue)), [allRows]);
  const hasFilter = selection.locations.length + selection.cars.length > 0;

  const chips: Chip[] = [
    ...selection.locations.map((l) => ({ label: l as string, onRemove: () => dispatch({ type: "location", name: l }) })),
    ...selection.cars.map((c) => ({ label: c as string, onRemove: () => dispatch({ type: "car", name: c }) })),
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div data-mode={mode} className="relative isolate min-h-screen px-4 pt-6 pb-12 sm:px-6">
        <style>{GLASS_CSS}</style>
        <RefractionDefs />
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <BackdropLayer mode="light" active={mode === "light"} src={lightBackdrop} scrim={backdropScrim} />
          <BackdropLayer mode="night" active={mode === "night"} src={nightBackdrop} scrim={backdropScrim} />
        </div>

        <header className="mx-auto mb-4 flex w-full max-w-4xl items-center justify-between">
          <div className="flex flex-col">
            <h1
              className="text-xl font-semibold tracking-tight"
              style={{ color: "var(--glass-text)", textShadow: "0 0 14px var(--glass-bg), 0 0 4px var(--glass-bg)" }}
            >
              Sales, last 12 months
            </h1>
            <span className="text-sm" style={{ color: "var(--glass-muted)", textShadow: "0 0 12px var(--glass-bg)" }}>
              Sample data
            </span>
          </div>
          <ModeToggle mode={mode} onChange={setMode} />
        </header>

        <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
          <TotalSalesCard value={totalRevenue(rows)} change={halfChange(rows)} chips={chips} />
          {hasFilter && rows.length === 0 && (
            <GlassCard className="flex-row items-center justify-between gap-3 px-5">
              <span>No sales for this combination</span>
              <button
                type="button"
                onClick={() => dispatch({ type: "clear" })}
                className="rounded-md border border-[var(--glass-border)] px-3 py-1 text-sm outline-none hover:bg-[var(--glass-track)] focus-visible:outline-2 focus-visible:outline-[var(--glass-ring)]"
              >
                Clear filters
              </button>
            </GlassCard>
          )}
          <MonthlySalesChart data={byMonth(rows)} maxValue={monthMax} />
          <div className="grid gap-4 md:grid-cols-2">
            <RankedBarList
              title="Sales by location"
              items={rank(LOCATIONS, locationRows, (r) => r.location)}
              selected={selection.locations}
              onToggle={(name) => dispatch({ type: "location", name })}
            />
            <RankedBarList
              title="Sales by car"
              items={rank(CARS, carRows, (r) => r.car)}
              selected={selection.cars}
              onToggle={(name) => dispatch({ type: "car", name })}
            />
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
