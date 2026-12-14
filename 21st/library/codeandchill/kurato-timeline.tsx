/**
 * Kurato — patient timeline: a year of care on one axis, by Code and Chill.
 * https://codeandchill.store/templates/kurato?utm_source=21st&utm_medium=code
 */
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { BedDouble, ChevronLeft, ChevronRight, ClipboardList, FlaskConical, Pill, ScanLine, Stethoscope, X, type LucideIcon } from "lucide-react";

/**
 * A patient's year as swim lanes: visits, medication changes, labs,
 * imaging, procedures and hospital stays sit on one time axis, under a year
 * line coloured by how each month went. Lane names switch lanes on and off, a
 * marker opens its details below, and the arrow keys walk the events in
 * date order. Wide charts scroll inside the card, never the page.
 */

export type TimelineKind = "visit" | "medication" | "lab" | "imaging" | "procedure" | "hospital";
export type MonthTone = "good" | "warn" | "bad" | "plain";

export interface TimelineEvent {
  id: string;
  /** Local date as "YYYY-MM-DD". */
  date: string;
  kind: TimelineKind;
  title: string;
  detail: string;
  /** Who saw to it, e.g. a doctor or a lab. */
  by?: string;
  /** Marks a result or event as in range, borderline or out of range. */
  flag?: "good" | "warn" | "bad";
  /** Last day of a medication course, "YYYY-MM-DD". A medication without one runs to today. */
  until?: string;
}

export interface TimelinePatient {
  name: string;
  /** One line under the name, e.g. "34 · Female · Type 2 diabetes". */
  summary: string;
  /** Avatar colour (hex). */
  tint?: string;
}

export interface KuratoPatientTimelineProps {
  patient: TimelinePatient;
  events: TimelineEvent[];
  /** First month on the axis, "YYYY-MM". Defaults to January of the first event's year. */
  from?: string;
  /** Number of months on the axis. */
  months?: number;
  /** How each month went, one per month; colours the year line. */
  tones?: MonthTone[];
  /** Draws a "Today" marker, "YYYY-MM-DD". */
  today?: string;
  /** Event opened at start. */
  defaultSelected?: string;
  /** Signal colour for visits and the selection (hex). */
  accent?: string;
  theme?: "light" | "dark";
  onSelect?: (event: TimelineEvent | null) => void;
  className?: string;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const KINDS: { id: TimelineKind; label: string; icon: LucideIcon }[] = [
  { id: "visit", label: "Visits", icon: ClipboardList },
  { id: "medication", label: "Medications", icon: Pill },
  { id: "lab", label: "Labs", icon: FlaskConical },
  { id: "imaging", label: "Imaging", icon: ScanLine },
  { id: "procedure", label: "Procedures", icon: Stethoscope },
  { id: "hospital", label: "Hospital", icon: BedDouble },
];
const KIND_ONE: Record<TimelineKind, string> = { visit: "Office visit", medication: "Medication change", lab: "Lab result", imaging: "Imaging", procedure: "Procedure", hospital: "Hospital stay" };
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FLAG: Record<"good" | "warn" | "bad", string> = { good: "In range", warn: "Borderline", bad: "Out of range" };
const parse = (d: string) => {
  const [y = 1970, m = 1, day = 1] = d.split("-").map(Number);
  return new Date(y, m - 1, day).getTime();
};
const fmt = (t: number) => new Date(t).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
const short = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });

const CSS = `
.kt-root{
  --kt-ink:color-mix(in oklab,var(--foreground) 88%,#2f4a45);
  --kt-panel:color-mix(in oklab,var(--card) 86%,#a9c4bd);
  --kt-well:color-mix(in oklab,var(--card) 94%,#a9c4bd);
  --kt-line:color-mix(in oklab,var(--foreground) 9%,transparent);
  --kt-line2:color-mix(in oklab,var(--foreground) 18%,transparent);
  --kt-node:var(--card);
  --kt-deep:#272b2a;--kt-on-deep:#f4f5f1;
  --kt-good:#3f7d4a;--kt-warn:#9a6a12;--kt-bad:#b3402f;
  --kt-halo:color-mix(in oklab,var(--kt-accent) 40%,transparent);
  --kt-shadow:0 1px 2px rgb(24 28 44/.06),0 30px 60px -30px rgb(24 28 44/.45);
  font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;color-scheme:light;
}
.kt-root.dark{
  --kt-panel:color-mix(in oklab,var(--card) 92%,#7a9a93);--kt-well:color-mix(in oklab,var(--card) 80%,#000);
  --kt-node:color-mix(in oklab,var(--card) 70%,#fff 8%);--kt-deep:#eef0e8;--kt-on-deep:#1d1e1c;
  --kt-good:#8fd49c;--kt-warn:#e8c070;--kt-bad:#f09a8a;--kt-halo:color-mix(in oklab,var(--kt-accent) 22%,transparent);
  --kt-shadow:0 1px 2px rgb(0 0 0/.4),0 30px 60px -28px rgb(0 0 0/.85);color-scheme:dark;
}
:where(.dark) .kt-root:not(.dark){--background:#fff;--foreground:#0a0a0a;--card:#fff;--card-foreground:#0a0a0a;--muted:#f5f5f5;--muted-foreground:#737373;--border:#e5e5e5;--primary:#171717;--primary-foreground:#fafafa}
.kt-root :focus-visible{outline:2px solid var(--foreground);outline-offset:2px}
.kt-scroll{scrollbar-width:thin;scrollbar-color:var(--kt-line2) transparent}
.kt-tone-good{background:var(--kt-good)}.kt-tone-warn{background:var(--kt-warn)}.kt-tone-bad{background:var(--kt-bad)}
.kt-tone-plain{background:repeating-linear-gradient(90deg,var(--kt-line2) 0 5px,transparent 5px 10px)}
.kt-mk{transition:background-color .35s,color .35s,box-shadow .35s}
.kt-mk:hover{box-shadow:inset 0 0 0 1.5px var(--kt-deep),0 0 0 5px var(--kt-halo)}
.kt-mk[aria-pressed=true]{background:var(--kt-deep);color:var(--kt-accent);box-shadow:0 0 0 6px var(--kt-halo)}
.kt-root.dark .kt-mk[aria-pressed=true]{background:var(--kt-accent);color:#1d1e1c}
.kt-lane:nth-child(odd){background:color-mix(in oklab,var(--foreground) 2.5%,transparent)}
.kt-course{background:linear-gradient(90deg,color-mix(in oklab,var(--kt-deep) 22%,transparent),color-mix(in oklab,var(--kt-deep) 9%,transparent))}
.kt-mk:disabled{cursor:default}
.kt-lb[aria-pressed=false] svg{opacity:.6}
`;

export default function KuratoPatientTimeline({
  patient,
  events,
  from,
  months = 12,
  tones,
  today,
  defaultSelected,
  accent = "#8ee6d0",
  theme = "light",
  onSelect,
  className = "",
}: KuratoPatientTimelineProps) {
  const uid = useId();
  const sorted = useMemo(() => [...events].map((e) => ({ ...e, t: parse(e.date) })).sort((a, b) => a.t - b.t), [events]);
  const [on, setOn] = useState<TimelineKind[]>(() => KINDS.map((k) => k.id));
  const [sel, setSel] = useState<string | null>(defaultSelected ?? null);
  const marks = useRef(new Map<string, HTMLButtonElement>());

  const first = sorted[0]?.t ?? Date.now();
  const [fy, fm] = from ? from.split("-").map(Number) : [new Date(first).getFullYear(), 1];
  const start = new Date(fy ?? 2026, (fm ?? 1) - 1, 1).getTime();
  const end = new Date(fy ?? 2026, (fm ?? 1) - 1 + months, 1).getTime();
  const x = (t: number) => Math.max(0, Math.min(1, (t - start) / (end - start))) * 100;
  const monthList = Array.from({ length: months }, (_, i) => new Date(fy ?? 2026, (fm ?? 1) - 1 + i, 1).getTime());

  const present = KINDS.filter((k) => sorted.some((e) => e.kind === k.id));
  const visible = sorted.filter((e) => on.includes(e.kind) && e.t >= start && e.t < end);
  const cur = visible.find((e) => e.id === sel) ?? null;
  const idx = cur ? visible.indexOf(cur) : -1;
  const todayT = today ? parse(today) : null;

  /* keep the open marker in view inside the scrolling axis */
  const axis = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = axis.current, el = sel ? marks.current.get(sel) : undefined;
    if (!box || !el) return;
    const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(), pad = 130;
    if (r.left < b.left + pad) box.scrollTo({ left: box.scrollLeft - (b.left + pad - r.left), behavior: "smooth" });
    else if (r.right > b.right - 24) box.scrollTo({ left: box.scrollLeft + (r.right - b.right + 48), behavior: "smooth" });
  }, [sel]);
  useEffect(() => {
    if (sel && !visible.some((e) => e.id === sel)) setSel(null);
  }, [sel, visible]);

  const choose = (id: string | null, focus = false) => {
    setSel(id);
    onSelect?.(sorted.find((e) => e.id === id) ?? null);
    if (focus && id) window.requestAnimationFrame(() => marks.current.get(id)?.focus());
  };
  const step = (d: number, focus = false) => {
    if (!visible.length) return;
    const j = idx < 0 ? (d > 0 ? 0 : visible.length - 1) : Math.max(0, Math.min(visible.length - 1, idx + d));
    choose(visible[j]?.id ?? null, focus);
  };
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1, true);
    } else if (e.key === "Escape" && sel) {
      choose(null);
    }
  };
  const flip = (k: TimelineKind) => setOn((o) => (o.includes(k) ? (o.length > 1 ? o.filter((v) => v !== k) : o) : [...o, k]));
  const count = (k: TimelineKind) => sorted.filter((e) => e.kind === k && e.t >= start && e.t < end).length;
  const initials = patient.name.split(/\s+/).map((p) => p[0] ?? "").join("").slice(0, 2).toUpperCase();
  const KindIcon = cur ? KINDS.find((k) => k.id === cur.kind)?.icon ?? ClipboardList : ClipboardList;

  return (
    <MotionConfig reducedMotion="user">
      <section
        className={`kt-root ${theme === "dark" ? "dark" : ""} w-full max-w-5xl rounded-[30px] bg-[var(--kt-panel)] p-4 text-foreground shadow-[inset_0_0_0_1px_var(--kt-line),var(--kt-shadow)] sm:p-5 ${className}`}
        style={{ "--kt-accent": accent } as CSSProperties}
        aria-label={`Care timeline for ${patient.name}`}
        onKeyDown={onKey}
      >
        <style>{CSS}</style>

        {/* head */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid h-12 w-12 flex-none place-items-center rounded-full text-[15px] font-bold text-[#1d1e1c]" style={{ background: patient.tint ?? "#e9c9a6" }} aria-hidden="true">{initials}</span>
          <div className="min-w-[200px] flex-1">
            <h2 className="truncate text-[20px] font-semibold tracking-[-0.02em]">{patient.name}</h2>
            <p className="truncate text-[14px] font-medium text-muted-foreground">{patient.summary}</p>
          </div>
          <span className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--kt-well)] px-3.5 text-[13.5px] font-semibold shadow-[inset_0_0_0_1px_var(--kt-line)]">
            <i className="h-2 w-2 rounded-full bg-[var(--kt-accent)] shadow-[0_0_0_1.5px_var(--kt-deep)]" />
            {visible.length} events · {MON[new Date(start).getMonth()]} – {MON[new Date(end - 1).getMonth()]} {new Date(end - 1).getFullYear()}
          </span>
        </div>

        {/* the axis */}
        <div ref={axis} className="kt-scroll mt-5 overflow-x-auto rounded-[22px] bg-[var(--kt-well)] shadow-[inset_0_0_0_1px_var(--kt-line)]">
          <div className="relative pb-3 pr-6 pt-4" style={{ minWidth: 720 }}>
            {/* month labels + year line */}
            <div className="grid grid-cols-[56px_minmax(0,1fr)] sm:grid-cols-[176px_minmax(0,1fr)]">
              <span className="sticky left-0 z-[3] bg-[var(--kt-well)] pl-3 text-[12.5px] font-bold uppercase tracking-[0.08em] text-muted-foreground sm:pl-5">{new Date(start).getFullYear()}</span>
              <div className="relative">
                <div className="flex">
                  {monthList.map((m) => (
                    <span key={m} className="flex-1 pl-1 text-[13px] font-semibold text-muted-foreground">{MON[new Date(m).getMonth()]}</span>
                  ))}
                </div>
                <div className="mt-2 flex h-[6px] gap-[3px]" role="img" aria-label="How each month went">
                  {monthList.map((m, i) => (
                    <motion.i key={m} className={`block flex-1 origin-left rounded-full kt-tone-${tones?.[i] ?? "plain"}`} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.5, ease: EASE, delay: 0.15 + i * 0.04 }} />
                  ))}
                </div>
              </div>
            </div>

            {/* lanes */}
            <div className="relative mb-7 mt-3">
              <div className="pointer-events-none absolute inset-y-0 left-[56px] sm:left-[176px] right-0" aria-hidden="true">
                {monthList.map((m) => (
                  <i key={m} className="absolute inset-y-0 w-px bg-[var(--kt-line)]" style={{ left: `${x(m)}%` }} />
                ))}
                {todayT !== null && todayT >= start && todayT < end && (
                  <span className="absolute inset-y-0 z-[2]" style={{ left: `${x(todayT)}%` }}>
                    <i className="absolute inset-y-0 -ml-px w-0.5 rounded bg-[var(--kt-deep)] opacity-70" />
                    <b className="absolute -bottom-1 left-0 -translate-x-1/2 translate-y-full whitespace-nowrap rounded-full bg-[var(--kt-deep)] px-2 py-px text-[12px] font-bold text-[var(--kt-on-deep)]">Today</b>
                  </span>
                )}
              </div>
              <div role="group" aria-label="Event types: switch a lane on or off">
                {present.map((k) => {
                  const I = k.icon, active = on.includes(k.id);
                  return (
                    <div key={k.id} className="kt-lane relative grid h-[44px] grid-cols-[56px_minmax(0,1fr)] sm:grid-cols-[176px_minmax(0,1fr)]">
                      <span className="sticky left-0 z-[3] flex items-center bg-[var(--kt-well)] pl-2 pr-2 sm:pl-3 sm:pr-3">
                        <button
                          type="button"
                          aria-pressed={active}
                          aria-label={`${k.label}, ${count(k.id)} events`}
                          title={active ? `Hide ${k.label.toLowerCase()}` : `Show ${k.label.toLowerCase()}`}
                          onClick={() => flip(k.id)}
                          className={`kt-lb flex h-8 w-full items-center justify-center gap-2 rounded-full sm:justify-start sm:pl-2 sm:pr-1.5 text-left text-[14px] font-semibold transition-colors duration-300 hover:bg-[var(--kt-line)] ${active ? "text-foreground" : "text-muted-foreground"}`}
                        >
                          <I size={16} strokeWidth={1.9} className="flex-none text-muted-foreground" aria-hidden="true" />
                          <span className={`hidden min-w-0 flex-1 truncate sm:block ${active ? "" : "line-through decoration-[1.5px]"}`}>{k.label}</span>
                          <span className={`hidden h-5 min-w-5 place-items-center sm:grid rounded-full px-1 text-[11.5px] font-bold transition-colors duration-300 ${active ? "bg-[var(--kt-accent)] text-[#1d1e1c]" : "bg-[var(--kt-line)]"}`}>{count(k.id)}</span>
                        </button>
                      </span>
                      <motion.div className="relative" animate={{ opacity: active ? 1 : 0.22 }} transition={{ duration: 0.35, ease: EASE }} aria-hidden={!active || undefined}>
                        <i className="absolute inset-x-0 top-1/2 h-px bg-[var(--kt-line)]" aria-hidden="true" />
                        {k.id === "medication" &&
                          sorted.filter((e) => e.kind === "medication" && e.t >= start && e.t < end).map((e, n) => {
                            const stop = e.until ? parse(e.until) : todayT ?? end;
                            return (
                              <motion.i
                                key={`c-${e.id}`}
                                className="kt-course absolute top-1/2 -mt-[6px] block h-[12px] origin-left rounded-r-full"
                                style={{ left: `${x(e.t)}%`, width: `${Math.max(0, x(stop) - x(e.t))}%` }}
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: 0.8, ease: EASE, delay: 0.25 + n * 0.08 }}
                                aria-hidden="true"
                              />
                            );
                          })}
                        {sorted.filter((e) => e.kind === k.id && e.t >= start && e.t < end).map((e, n) => {
                          const pressed = e.id === sel;
                          return (
                            <motion.button
                              key={e.id}
                              ref={(el) => {
                                if (el) marks.current.set(e.id, el);
                                else marks.current.delete(e.id);
                              }}
                              type="button"
                              disabled={!active}
                              tabIndex={active ? undefined : -1}
                              aria-pressed={pressed}
                              aria-label={`${KIND_ONE[e.kind]}, ${short(e.t)}: ${e.title}`}
                              onClick={() => choose(pressed ? null : e.id)}
                              className={`kt-mk absolute top-1/2 z-[1] -ml-[17px] -mt-[17px] grid h-[34px] w-[34px] place-items-center rounded-full ${e.kind === "visit" ? "bg-[var(--kt-accent)] text-[#1d1e1c] shadow-[inset_0_0_0_1.5px_rgb(0_0_0/.16)]" : "bg-[var(--kt-node)] shadow-[inset_0_0_0_1px_var(--kt-line2)]"}`}
                              style={{ left: `${x(e.t)}%` }}
                              initial={{ opacity: 0, scale: 0.6 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.45, ease: EASE, delay: 0.1 + n * 0.03 }}
                            >
                              <I size={16} strokeWidth={2} aria-hidden="true" />
                              {e.flag && e.flag !== "good" && <i className={`absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full shadow-[0_0_0_2px_var(--kt-well)] kt-tone-${e.flag}`} aria-hidden="true" />}
                            </motion.button>
                          );
                        })}
                      </motion.div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* details */}
        <div className="mt-4 min-h-[124px]" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {cur ? (
              <motion.article key={cur.id} id={`${uid}-detail`} className="flex flex-col gap-4 rounded-[22px] bg-card p-4 shadow-[inset_0_0_0_1px_var(--kt-line)] sm:flex-row sm:items-start sm:p-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
                <span className={`grid h-12 w-12 flex-none place-items-center rounded-2xl ${cur.kind === "visit" ? "bg-[var(--kt-accent)] text-[#1d1e1c]" : "bg-[var(--kt-deep)] text-[var(--kt-on-deep)]"}`} aria-hidden="true">
                  <KindIcon size={21} strokeWidth={1.9} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-semibold text-muted-foreground">
                    <span className="uppercase tracking-[0.06em]">{KIND_ONE[cur.kind]}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={cur.date}>{fmt(cur.t)}</time>
                    {cur.by && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-foreground">{cur.by}</span>
                      </>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h3 className="text-[19px] font-semibold leading-snug tracking-[-0.015em]">{cur.title}</h3>
                    {cur.flag && <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-[12.5px] font-bold text-[var(--kt-on-deep)] kt-tone-${cur.flag}`}>{FLAG[cur.flag]}</span>}
                  </div>
                  <p className="mt-1 max-w-[68ch] text-[14.5px] leading-[1.5] text-muted-foreground">{cur.detail}</p>
                </div>
                <div className="flex flex-none items-center gap-1.5 self-end sm:self-start">
                  <span className="mr-1.5 text-[13px] font-semibold text-muted-foreground">{idx + 1} of {visible.length}</span>
                  <button type="button" aria-label="Earlier event" disabled={idx <= 0} onClick={() => step(-1)} className="grid h-10 w-10 place-items-center rounded-full bg-[var(--kt-well)] shadow-[inset_0_0_0_1px_var(--kt-line2)] transition-colors hover:bg-[var(--kt-line)] disabled:opacity-40">
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>
                  <button type="button" aria-label="Later event" disabled={idx >= visible.length - 1} onClick={() => step(1)} className="grid h-10 w-10 place-items-center rounded-full bg-[var(--kt-well)] shadow-[inset_0_0_0_1px_var(--kt-line2)] transition-colors hover:bg-[var(--kt-line)] disabled:opacity-40">
                    <ChevronRight size={18} aria-hidden="true" />
                  </button>
                  <button type="button" aria-label="Close details" onClick={() => choose(null)} className="grid h-10 w-10 place-items-center rounded-full transition-colors hover:bg-[var(--kt-line)]">
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            ) : (
              <motion.div key="empty" className="grid min-h-[124px] place-items-center rounded-[22px] border border-dashed border-[var(--kt-line2)] px-4 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                <p className="text-[14.5px] font-medium text-muted-foreground">
                  Pick a marker to see what happened. <span className="hidden sm:inline">Arrow keys walk the year.</span>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </MotionConfig>
  );
}
