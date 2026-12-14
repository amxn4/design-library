/**
 * Kairo — MRR Card with Movement Breakdown, by Code and Chill.
 * https://codeandchill.store/templates/kairo?utm_source=21st&utm_medium=code
 */
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { MotionConfig, animate, motion, useReducedMotion } from "motion/react";
import { TrendingUp } from "lucide-react";

/**
 * One card: monthly recurring revenue on a smooth area chart, and the six
 * movements (new, expansion, reactivation, trial-to-paid, contraction, churn)
 * that made each month. Scrub the chart (pointer or arrow keys) and the
 * headline, the delta and the breakdown follow the month under the cursor.
 * Pick a movement to draw its own monthly bars under the chart.
 */

export type MrrMoveKey = "new" | "expansion" | "reactivation" | "trial" | "contraction" | "churn";

export interface MrrMonth {
  /** Short axis label, e.g. "Mar". */
  label: string;
  /** Long label for the headline, e.g. "March 2026". */
  long: string;
  /** Signed MRR each movement added (+) or removed (−) that month. */
  moves: Record<MrrMoveKey, number>;
}

export interface MrrMovementCardProps {
  /** Months, oldest first. MRR is built from these movements. */
  months: MrrMonth[];
  /** MRR before the first month's movements. */
  startingMrr: number;
  title?: string;
  /** Range options in months; the last N months are shown. */
  ranges?: number[];
  defaultRange?: number;
  /** Movement names, if you want your own wording. */
  labels?: Partial<Record<MrrMoveKey, string>>;
  /** Brand accent: the line, the glow and the highlights. */
  accent?: string;
  theme?: "light" | "dark";
  /** Currency symbol in front of the figures. */
  currency?: string;
  /** Called with the month index the card is showing. */
  onMonthChange?: (index: number) => void;
  className?: string;
}

const MOVES: { key: MrrMoveKey; label: string; slot: number }[] = [
  { key: "new", label: "New business", slot: 1 },
  { key: "expansion", label: "Expansion", slot: 2 },
  { key: "reactivation", label: "Reactivation", slot: 3 },
  { key: "trial", label: "Trial-to-paid", slot: 4 },
  { key: "contraction", label: "Contraction", slot: 5 },
  { key: "churn", label: "Churn", slot: 6 },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const H = 184;
const STRIP = 46;

const STYLE = `
.km-root{
  --background:#f2f4f7;--foreground:#0f1729;--card:#fbfcfd;--card-foreground:#0f1729;
  --muted:#eef1f5;--muted-foreground:#5b6577;--border:#e1e6ed;--ring:var(--km-accent);
  --km-accent:var(--km-brand);--km-ink:color-mix(in oklab,var(--km-brand) 82%,#000);
  --km-soft:color-mix(in oklab,var(--km-accent) 10%,var(--card));
  --km-good:#157347;--km-good-bg:#e3f3ea;--km-bad:#b8322f;--km-bad-bg:#fbe7e5;
  --km-s1:#eb6834;--km-s2:#1baf7a;--km-s3:#eda100;--km-s4:#e87ba4;--km-s5:#7c8799;--km-s6:#e34948;
  --km-shadow:0 1px 0 rgba(15,23,41,.04),0 24px 60px -30px rgba(15,23,41,.35);
  color-scheme:light;font-family:'Inter',ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;
  -webkit-font-smoothing:antialiased;
}
.km-root.dark{
  --background:#0b0f17;--foreground:#eef2f8;--card:#121824;--card-foreground:#eef2f8;
  --muted:#19202e;--muted-foreground:#939db0;--border:#232c3c;
  --km-accent:color-mix(in oklab,var(--km-brand) 66%,#fff);--km-ink:color-mix(in oklab,var(--km-brand) 45%,#fff);
  --km-soft:color-mix(in oklab,var(--km-accent) 15%,var(--card));
  --km-good:#4cc98a;--km-good-bg:rgba(76,201,138,.13);--km-bad:#f07f78;--km-bad-bg:rgba(240,127,120,.13);
  --km-s1:#e8743f;--km-s2:#2bbd88;--km-s3:#d99a14;--km-s4:#e06a98;--km-s5:#8c97aa;--km-s6:#ec6b6b;
  --km-shadow:0 1px 0 rgba(0,0,0,.3),0 30px 70px -30px rgba(0,0,0,.8);
  color-scheme:dark;
}
.km-display{font-family:'Avenir Next','Segoe UI Variable Display','SF Pro Display',ui-sans-serif,system-ui,sans-serif;letter-spacing:-0.03em}
.km-num{font-variant-numeric:tabular-nums}
`;

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";
const slot = (n: number) => `var(--km-s${n})`;

/* Steffen's monotone cubic: smooth, but never overshoots a data point. */
function smooth(pts: [number, number][]) {
  const n = pts.length;
  if (n < 2) return "";
  const h = pts[1][0] - pts[0][0];
  const m = pts.slice(0, -1).map((p, i) => (pts[i + 1][1] - p[1]) / h);
  const t = pts.map((_, i) => {
    if (i === 0) return m[0];
    if (i === n - 1) return m[n - 2];
    const a = m[i - 1], b = m[i];
    return (Math.sign(a) + Math.sign(b)) * Math.min(Math.abs(a), Math.abs(b), 0.5 * Math.abs((a + b) / 2));
  });
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    d += `C${x0 + h / 3},${y0 + (t[i] * h) / 3} ${x1 - h / 3},${y1 - (t[i + 1] * h) / 3} ${x1},${y1}`;
  }
  return d;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(([e]) => e && setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** A number that glides from where it was to where it is. */
function Num({ value, format, className = "" }: { value: number; format: (v: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);
  const reduce = useReducedMotion();
  const fmtRef = useRef(format);
  fmtRef.current = format;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = prev.current;
    prev.current = value;
    if (reduce || from === value) {
      el.textContent = fmtRef.current(value);
      return;
    }
    const c = animate(from, value, { duration: from === 0 ? 1.1 : 0.45, ease: [0.33, 1, 0.68, 1], onUpdate: (v) => { el.textContent = fmtRef.current(v); } });
    return () => c.stop();
  }, [value, reduce]);
  return <span ref={ref} className={`km-num ${className}`}>{format(0)}</span>;
}

export default function MrrMovementCard({
  months,
  startingMrr,
  title = "Monthly recurring revenue",
  ranges = [6, 12, 24],
  defaultRange = 12,
  labels,
  accent = "#0e7490",
  theme = "light",
  currency = "$",
  onMonthChange,
  className = "",
}: MrrMovementCardProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const N = months.length;
  const [range, setRange] = useState(() => Math.min(defaultRange, Math.max(2, N)));
  const [hover, setHover] = useState<number | null>(null);
  const [pick, setPick] = useState<MrrMoveKey | null>(null);
  const [ref, w] = useWidth<HTMLDivElement>();
  const segRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const intFmt = useMemo(() => new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }), []);
  const money = (v: number) => `${currency}${intFmt.format(Math.round(v))}`;
  const signed = (v: number) => `${v < 0 ? "−" : "+"}${currency}${intFmt.format(Math.abs(Math.round(v)))}`;
  const short = (v: number) => (Math.abs(v) >= 1000 ? `${currency}${+(v / 1000).toFixed(Math.abs(v) >= 1e5 ? 0 : 1)}k` : money(v));

  /* MRR at the end of every month, and each month's net change. */
  const { mrr, net } = useMemo(() => {
    const net = months.map((m) => MOVES.reduce((s, mv) => s + (m.moves[mv.key] ?? 0), 0));
    const mrr: number[] = [];
    net.forEach((n, i) => mrr.push((i === 0 ? startingMrr : mrr[i - 1]) + n));
    return { mrr, net };
  }, [months, startingMrr]);

  const span = Math.min(range, N);
  const start = N - span;
  const shown = mrr.slice(start);
  const active = hover ?? N - 1;
  const local = active - start;

  useEffect(() => {
    onMonthChange?.(active);
  }, [active, onMonthChange]);

  /* Chart geometry. */
  const padX = 10;
  const lo = Math.min(...shown), hi = Math.max(...shown);
  const pad = (hi - lo) * 0.18 || 1;
  const yOf = (v: number) => 14 + (1 - (v - (lo - pad)) / (hi + pad * 0.6 - (lo - pad))) * (H - 28);
  const xOf = (i: number) => padX + (i / Math.max(1, span - 1)) * Math.max(1, w - padX * 2);
  const pts = shown.map((v, i) => [xOf(i), yOf(v)] as [number, number]);
  const line = w ? smooth(pts) : "";
  const area = w && pts.length ? `${line}L${pts[pts.length - 1][0]},${H}L${pts[0][0]},${H}Z` : "";
  const ticks = span <= 6 ? 1 : span <= 12 ? 2 : 4;

  /* The strip under the chart: net change, or the picked movement. */
  const stripVals = months.slice(start).map((m, i) => (pick ? m.moves[pick] ?? 0 : net[start + i]));
  const stripMax = Math.max(1, ...stripVals.map(Math.abs));
  const hasNeg = stripVals.some((v) => v < 0);
  const hasPos = stripVals.some((v) => v > 0);
  const base = hasNeg && hasPos ? STRIP / 2 : hasNeg ? 2 : STRIP - 2;
  const stripScale = hasNeg && hasPos ? STRIP / 2 - 3 : STRIP - 6;
  const pickSlot = pick ? MOVES.find((m) => m.key === pick)?.slot ?? 1 : 0;
  const barW = Math.max(3, Math.min(18, (w - padX * 2) / span - 4));


  /* Breakdown scale: the month's biggest movement fills its half; bars glide when the month changes. */
  const moveMax = Math.max(1, ...MOVES.map((mv) => Math.abs(months[active].moves[mv.key] ?? 0)));
  const now = mrr[active];
  const prevMrr = active > 0 ? mrr[active - 1] : startingMrr;
  const pct = prevMrr ? ((now - prevMrr) / prevMrr) * 100 : 0;
  const up = pct >= 0;

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!w) return;
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left - padX) / Math.max(1, w - padX * 2)) * (span - 1));
    setHover(start + Math.max(0, Math.min(span - 1, i)));
  };
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setHover(e.key === "Home" ? start : N - 1);
      return;
    }
    if (e.key === "Escape") {
      setHover(null);
      return;
    }
    if (!step) return;
    e.preventDefault();
    setHover(Math.max(start, Math.min(N - 1, active + step)));
  };
  const onSegKey = (e: ReactKeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const j = (i + d + ranges.length) % ranges.length;
    setRange(ranges[j]);
    setHover(null);
    segRefs.current[j]?.focus();
  };

  if (N < 2) return null;
  const dark = theme === "dark";

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={title}
        className={`km-root ${dark ? "dark" : ""} w-full max-w-4xl rounded-[22px] border border-border bg-card text-foreground shadow-[var(--km-shadow)] ${className}`}
        style={{ "--km-brand": accent } as CSSProperties}
      >
        <style>{STYLE}</style>
        <div className="grid md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          {/* ---- MRR and chart ---- */}
          <div className="min-w-0 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="m-0 flex min-w-0 items-center gap-2.5 text-[15px] font-semibold text-muted-foreground">
                <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[9px] bg-[var(--km-soft)] text-[var(--km-ink)]">
                  <TrendingUp className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="truncate">{title}</span>
              </h2>
              <div role="radiogroup" aria-label="Range" className="grid rounded-xl border border-border bg-muted p-1" style={{ gridTemplateColumns: `repeat(${ranges.length},minmax(0,1fr))` }}>
                {ranges.map((r, i) => {
                  const on = r === range;
                  return (
                    <button
                      key={r}
                      ref={(el) => {
                        segRefs.current[i] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={`Last ${r} months`}
                      tabIndex={on ? 0 : -1}
                      onClick={() => {
                        setRange(r);
                        setHover(null);
                      }}
                      onKeyDown={(e) => onSegKey(e, i)}
                      className={`relative grid h-8 min-w-11 place-items-center rounded-[9px] px-2.5 text-[13px] font-semibold transition-colors ${on ? "text-foreground" : "text-muted-foreground hover:text-foreground"} ${FOCUS}`}
                    >
                      {on && (
                        <motion.span
                          layoutId={`${uid}-thumb`}
                          className="absolute inset-0 rounded-[9px] bg-card shadow-[0_1px_2px_rgba(0,0,0,.08),0_4px_12px_-6px_rgba(0,0,0,.2)] dark:bg-white/10"
                          transition={{ type: "spring", bounce: 0, duration: 0.45 }}
                        />
                      )}
                      <span className="relative">{r % 12 === 0 ? `${r / 12}Y` : `${r}M`}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-end gap-x-3 gap-y-1.5">
              <Num value={now} format={money} className="km-display text-[clamp(2rem,1.5rem+2vw,2.75rem)] font-bold leading-none" />
              <span
                className={`km-num mb-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[13px] font-semibold ${up ? "bg-[var(--km-good-bg)] text-[var(--km-good)]" : "bg-[var(--km-bad-bg)] text-[var(--km-bad)]"}`}
              >
                <svg viewBox="0 0 10 10" className="h-2 w-2 fill-current" aria-hidden="true">
                  <path d={up ? "M5 2l4 6H1z" : "M5 8L1 2h8z"} />
                </svg>
                {Math.abs(pct).toFixed(1)}%
              </span>
            </div>
            <p className="m-0 mt-1.5 text-[14px] text-muted-foreground" aria-live="polite">
              {months[active].long}
              <span className="mx-1.5 opacity-50">·</span>
              <span className="km-num">{signed(net[active])}</span> net
            </p>

            {/* chart: hover, drag or use the arrow keys */}
            <div
              ref={ref}
              role="slider"
              tabIndex={0}
              aria-label="Month"
              aria-valuemin={start}
              aria-valuemax={N - 1}
              aria-valuenow={active}
              aria-valuetext={`${months[active].long}, ${money(now)} MRR`}
              onPointerMove={onMove}
              onPointerDown={onMove}
              onPointerLeave={(e) => e.pointerType === "mouse" && setHover(null)}
              onKeyDown={onKey}
              onBlur={() => setHover(null)}
              className={`relative mt-4 touch-pan-y select-none rounded-xl ${FOCUS}`}
              style={{ height: H + STRIP + 30 }}
            >
              {w > 0 && (
                <svg width={w} height={H + STRIP + 30} className="block overflow-visible" aria-hidden="true">
                  <defs>
                    <linearGradient id={`${uid}a`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" style={{ stopColor: "var(--km-accent)", stopOpacity: 0.24 }} />
                      <stop offset="1" style={{ stopColor: "var(--km-accent)", stopOpacity: 0 }} />
                    </linearGradient>
                  </defs>
                  {[0.25, 0.5, 0.75].map((f) => (
                    <line key={f} x1={0} x2={w} y1={H * f} y2={H * f} stroke="var(--border)" strokeDasharray="3 5" />
                  ))}
                  <motion.path key={`a${span}`} d={area} fill={`url(#${uid}a)`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.25 }} />
                  <motion.path
                    key={`l${span}`}
                    d={line}
                    fill="none"
                    stroke="var(--km-accent)"
                    strokeWidth={2.25}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1, ease: [0.65, 0, 0.35, 1] }}
                  />
                  {/* scrub line and point */}
                  <motion.g initial={false} animate={{ x: pts[local][0] }} transition={{ type: "spring", bounce: 0, duration: 0.35 }}>
                    <line x1={0} x2={0} y1={6} y2={H + STRIP + 4} stroke="var(--km-accent)" strokeOpacity={hover === null ? 0 : 0.5} strokeDasharray="2 4" style={{ transition: "stroke-opacity .3s" }} />
                  </motion.g>
                  <motion.g initial={false} animate={{ x: pts[local][0], y: pts[local][1] }} transition={{ type: "spring", bounce: 0, duration: 0.35 }}>
                    <circle r={10} fill="var(--km-accent)" opacity={0.16} />
                    <circle r={4.5} fill="var(--km-accent)" stroke="var(--card)" strokeWidth={2.5} />
                  </motion.g>
                  {/* strip */}
                  <g transform={`translate(0 ${H + 6})`}>
                    <line x1={0} x2={w} y1={base} y2={base} stroke="var(--border)" />
                    {stripVals.map((v, i) => {
                      const h = Math.max(1.5, (Math.abs(v) / stripMax) * stripScale);
                      const on = start + i === active;
                      return (
                        <motion.rect
                          key={i}
                          x={xOf(i) - barW / 2}
                          width={barW}
                          rx={Math.min(3, barW / 2)}
                          initial={false}
                          animate={{ y: v >= 0 ? base - h : base, height: h, opacity: on ? 1 : 0.55 }}
                          transition={{ duration: 0.45, ease: EASE }}
                          style={{ fill: pick ? slot(pickSlot) : v >= 0 ? "var(--km-accent)" : "var(--km-bad)" }}
                        />
                      );
                    })}
                  </g>
                  {/* month ticks */}
                  {shown.map((_, i) =>
                    (span - 1 - i) % ticks === 0 ? (
                      <text key={i} x={xOf(i)} y={H + STRIP + 26} textAnchor={i === 0 ? "start" : i === span - 1 ? "end" : "middle"} fontSize={12} fill="var(--muted-foreground)" style={{ fontWeight: start + i === active ? 700 : 500 }}>
                        {months[start + i].label}
                      </text>
                    ) : null,
                  )}
                </svg>
              )}
              <span className="pointer-events-none absolute left-0 top-[calc(184px+2px)] -translate-y-full text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                {pick ? `${labels?.[pick] ?? MOVES.find((m) => m.key === pick)?.label} by month` : "Net change by month"}
              </span>
            </div>
          </div>

          {/* ---- movements ---- */}
          <div className="flex min-w-0 flex-col border-t border-border p-5 sm:p-6 md:border-l md:border-t-0">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="km-display m-0 text-[19px] font-bold">Movements</h3>
              <span className="truncate text-[14px] font-medium text-muted-foreground">{months[active].long}</span>
            </div>
            <ul className="m-0 mt-3 grid flex-1 list-none content-evenly gap-1 p-0">
              {MOVES.map((m) => {
                const v = months[active].moves[m.key] ?? 0;
                const pctW = (Math.abs(v) / moveMax) * 48;
                const on = pick === m.key;
                const dim = pick !== null && !on;
                const name = labels?.[m.key] ?? m.label;
                return (
                  <li key={m.key}>
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={`${name}, ${signed(v)}. ${on ? "Showing" : "Show"} by month`}
                      onClick={() => setPick(on ? null : m.key)}
                      className={`grid w-full grid-cols-[minmax(0,108px)_minmax(0,1fr)_74px] items-center gap-3 rounded-[10px] px-2 py-[7px] text-left text-[14px] transition-[background-color,opacity] duration-300 hover:bg-muted ${on ? "bg-[var(--km-soft)] hover:bg-[var(--km-soft)]" : ""} ${dim ? "opacity-55" : ""} ${FOCUS}`}
                    >
                      <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                        <i className="h-[9px] w-[9px] shrink-0 rounded-[3px]" style={{ background: slot(m.slot) }} />
                        <span className={`truncate ${on ? "font-semibold text-foreground" : ""}`}>{name}</span>
                      </span>
                      <span className="relative h-3" aria-hidden="true">
                        <span className="absolute -bottom-1.5 -top-1.5 left-1/2 w-px bg-border" />
                        <motion.i
                          className="absolute bottom-0 top-0"
                          initial={{ width: 0 }}
                          animate={{ width: `${pctW}%` }}
                          transition={{ duration: 0.5, ease: EASE }}
                          style={{ background: slot(m.slot), ...(v < 0 ? { right: "50%", borderRadius: "4px 0 0 4px" } : { left: "50%", borderRadius: "0 4px 4px 0" }) }}
                        />
                      </span>
                      <Num value={v} format={signed} className="text-right font-semibold" />
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-border px-2 pt-3">
              <span className="font-semibold">Net new MRR</span>
              <Num value={net[active]} format={signed} className={`km-display text-right text-[20px] font-bold ${net[active] < 0 ? "text-[var(--km-bad)]" : ""}`} />
            </div>
            <p className="m-0 mt-2 px-2 text-[13px] text-muted-foreground">
              {short(prevMrr)} → {short(now)} over the month
            </p>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
