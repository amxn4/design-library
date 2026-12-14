/**
 * Pane — Glass Day Agenda with live now-line, by Code and Chill.
 * https://codeandchill.store/templates/pane?utm_source=21st&utm_medium=code
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Clock, MapPin, PhoneOff, Video } from "lucide-react";

/**
 * A frosted-glass "today" card. The day's meetings sit on a timeline with a
 * live red now-line; the next one is picked for you. Pick any meeting to see
 * its time, place, countdown and who is coming, answer the RSVP, and join a
 * video call: a black island capsule above the card then carries the call
 * timer until you leave.
 */

export type AgendaPresence = "focus" | "meeting" | "online" | "away";

export interface AgendaPerson {
  name: string;
  presence: AgendaPresence;
}

export interface AgendaEvent {
  id: string;
  title: string;
  /** Start, in hours from midnight (14.5 = 2:30 PM). */
  start: number;
  minutes: number;
  /** Tint of the block. */
  color: string;
  place: string;
  /** Shows a Join button. */
  video?: boolean;
  people: AgendaPerson[];
}

export type Rsvp = "yes" | "maybe" | "no";

export interface GlassDayAgendaProps {
  events: AgendaEvent[];
  /** Visible hours. */
  startHour?: number;
  endHour?: number;
  /** The time the card opens at, in hours; defaults to the real clock. */
  now?: number;
  /** Clock speed for previews: 60 moves a minute per second. */
  speed?: number;
  /** Heading, e.g. "Today". */
  title?: string;
  /** Line under the heading, e.g. "Thursday, March 12". */
  dateLabel?: string;
  /** Accent fill (buttons, selection). */
  accent?: string;
  theme?: "light" | "dark";
  /** Tinted holds text steadier; clear shows more of the wallpaper. */
  glass?: "tinted" | "clear";
  onJoin?: (event: AgendaEvent) => void;
  onRsvp?: (event: AgendaEvent, answer: Rsvp) => void;
  className?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring" as const, bounce: 0, duration: 0.5 };
const ROW = 42;
const PRESENCE: Record<AgendaPresence, { label: string; color: string }> = {
  focus: { label: "In focus", color: "#7d5cff" },
  meeting: { label: "In a meeting", color: "#ff9f0a" },
  online: { label: "Online", color: "#30c45c" },
  away: { label: "Away", color: "#a4a6b4" },
};
const RSVP: [Rsvp, string][] = [["yes", "Going"], ["maybe", "Maybe"], ["no", "Can't go"]];

const STYLE = `
.ga-root{--ga-font:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",system-ui,sans-serif;--ga-display:-apple-system,BlinkMacSystemFont,"SF Pro Display","Inter","Segoe UI",system-ui,sans-serif;
  font-family:var(--ga-font);-webkit-font-smoothing:antialiased;--ga-soft:color-mix(in srgb,var(--ga-accent) 16%,transparent)}
.ga-root[data-theme="light"]{color-scheme:light;--foreground:#0f1017;--muted-foreground:rgb(22 24 38/.66);--border:rgb(40 40 70/.12);--ring:var(--ga-ink);
  --ga-ink:color-mix(in srgb,var(--ga-accent) 88%,#000);
  --ga-glass:rgb(255 255 255/.34);--ga-blur:14px;--ga-sat:190%;
  --ga-rim-hi:#fff;--ga-rim-mid:rgb(255 255 255/.78);--ga-rim-lo:rgb(255 255 255/.24);--ga-sheen:rgb(255 255 255/.34);--ga-glint:rgb(255 255 255/.36);
  --ga-depth:inset 0 1px 1px rgb(255 255 255/.9),inset 0 -1px 1px rgb(255 255 255/.4),inset 3px 4px 12px -6px rgb(255 255 255/.85),inset 0 -14px 26px -18px rgb(10 70 66/.2);
  --ga-shadow:0 1px 2px rgb(8 52 50/.08),0 30px 60px -26px rgb(8 52 50/.45);
  --ga-fill:rgb(118 118 140/.14);--ga-now:#e5303c;--ga-mix:22%;
  --ga-gel-hi:rgb(255 255 255/.72);--ga-gel-lo:rgb(255 255 255/.34);--ga-gel-rim:#fff;--ga-av-ring:rgb(255 255 255/.9)}
.ga-root[data-theme="dark"]{color-scheme:dark;--foreground:#f5f5f7;--muted-foreground:rgb(235 235 245/.64);--border:rgb(255 255 255/.1);--ring:var(--ga-ink);
  --ga-ink:color-mix(in srgb,var(--ga-accent) 45%,#fff);
  --ga-glass:rgb(26 26 36/.42);--ga-blur:16px;--ga-sat:175%;
  --ga-rim-hi:rgb(255 255 255/.8);--ga-rim-mid:rgb(255 255 255/.42);--ga-rim-lo:rgb(255 255 255/.1);--ga-sheen:rgb(255 255 255/.09);--ga-glint:rgb(255 255 255/.12);
  --ga-depth:inset 0 1px 1px rgb(255 255 255/.28),inset 0 -1px 1px rgb(255 255 255/.08),inset 3px 4px 12px -6px rgb(255 255 255/.22),inset 0 -16px 28px -18px rgb(0 0 0/.45);
  --ga-shadow:0 1px 2px rgb(0 0 0/.3),0 34px 64px -26px rgb(0 0 0/.8);
  --ga-fill:rgb(150 150 175/.16);--ga-now:#ff5a64;--ga-mix:30%;
  --ga-gel-hi:rgb(255 255 255/.2);--ga-gel-lo:rgb(255 255 255/.07);--ga-gel-rim:rgb(255 255 255/.4);--ga-av-ring:rgb(30 32 44/.95)}
.ga-root[data-glass="clear"][data-theme="light"]{--ga-glass:rgb(255 255 255/.16)}
.ga-root[data-glass="clear"][data-theme="dark"]{--ga-glass:rgb(26 26 36/.2)}
.ga-display{font-family:var(--ga-display)}
.ga-num{font-variant-numeric:tabular-nums}
.ga-glass{position:relative;border-radius:30px;
  background:radial-gradient(280px circle at var(--gx,-400px) var(--gy,-400px),var(--ga-glint),transparent 70%),linear-gradient(172deg,var(--ga-sheen) 0%,transparent 34%),var(--ga-glass);
  -webkit-backdrop-filter:blur(var(--ga-blur)) saturate(var(--ga-sat));backdrop-filter:blur(var(--ga-blur)) saturate(var(--ga-sat));
  box-shadow:var(--ga-depth),var(--ga-shadow)}
.ga-glass::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.25px;pointer-events:none;
  background:conic-gradient(from 300deg,var(--ga-rim-hi) 0deg,var(--ga-rim-lo) 55deg,transparent 90deg,var(--ga-rim-lo) 140deg,var(--ga-rim-mid) 180deg,var(--ga-rim-lo) 220deg,transparent 270deg,var(--ga-rim-lo) 315deg,var(--ga-rim-hi) 360deg);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
.ga-ev{background:linear-gradient(140deg,color-mix(in srgb,var(--hue) var(--ga-mix),transparent),color-mix(in srgb,var(--hue) 8%,transparent));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--hue) 26%,transparent);transition:box-shadow .35s,opacity .35s}
.ga-ev[aria-pressed="true"]{box-shadow:inset 0 0 0 2px var(--hue),0 10px 24px -14px var(--hue)}
.ga-ev:hover{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--hue) 60%,transparent)}
.ga-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;padding:0 18px;border-radius:999px;font-size:15px;font-weight:600;white-space:nowrap;transition:background .35s,filter .35s;cursor:pointer}
.ga-btn svg{width:18px;height:18px;stroke-width:2.1}
.ga-accent{color:#fff;background:linear-gradient(180deg,rgb(255 255 255/.34) 0%,rgb(255 255 255/.1) 48%,transparent 52%),linear-gradient(180deg,color-mix(in srgb,var(--ga-accent) 82%,#fff),var(--ga-accent) 70%);
  box-shadow:inset 0 1px 1px rgb(255 255 255/.6),inset 0 -2px 4px rgb(0 0 0/.14),0 10px 22px -10px var(--ga-accent),0 1px 2px rgb(0 0 0/.12);text-shadow:0 1px 1px rgb(0 0 0/.18)}
.ga-accent:hover{filter:brightness(1.07)}
.ga-gel{color:var(--foreground);background:linear-gradient(180deg,var(--ga-gel-hi),var(--ga-gel-lo));box-shadow:inset 0 1px 1px var(--ga-gel-rim),inset 0 0 0 .5px var(--ga-rim-lo),0 4px 10px -6px rgb(10 20 60/.3)}
.ga-root :focus-visible{outline:2.5px solid var(--ga-ink);outline-offset:2px}
.ga-scroll{scrollbar-width:none}.ga-scroll::-webkit-scrollbar{display:none}
@media (prefers-reduced-transparency:reduce){.ga-root .ga-glass{-webkit-backdrop-filter:none;backdrop-filter:none}}
`;

function fmtClock(h: number) {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  const H = Math.floor(hh + mm / 60) % 24, M = mm % 60;
  return `${((H + 11) % 12) + 1}:${String(M).padStart(2, "0")} ${H < 12 ? "AM" : "PM"}`;
}
const fmtHour = (h: number) => `${((h + 11) % 12) + 1} ${h < 12 ? "AM" : "PM"}`;
const fmtCall = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const initials = (s: string) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
const hueOf = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

function Avatar({ p, size = 32 }: { p: AgendaPerson; size?: number }) {
  const h = hueOf(p.name);
  return (
    <span className="relative inline-grid shrink-0 place-items-center rounded-full text-[11.5px] font-bold text-white" style={{ width: size, height: size, background: `linear-gradient(140deg,hsl(${h} 70% 62%),hsl(${(h + 40) % 360} 62% 44%))`, boxShadow: "0 0 0 2px var(--ga-av-ring)" }}>
      <span aria-hidden="true">{initials(p.name)}</span>
      <i className="absolute -bottom-px -right-px block h-[10px] w-[10px] rounded-full" style={{ background: PRESENCE[p.presence].color, boxShadow: "0 0 0 2px var(--ga-av-ring)" }} />
    </span>
  );
}

const realNow = () => {
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
};

export default function GlassDayAgenda({
  events,
  startHour = 9,
  endHour = 18,
  now: nowProp,
  speed = 1,
  title = "Today",
  dateLabel,
  accent = "#0a756d",
  theme = "dark",
  glass = "tinted",
  onJoin,
  onRsvp,
  className = "",
}: GlassDayAgendaProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const sorted = [...events].sort((a, b) => a.start - b.start);
  const [now, setNow] = useState(() => nowProp ?? realNow());
  const upcoming = (h: number) => sorted.find((e) => e.start + e.minutes / 60 > h);
  const [sel, setSel] = useState<string | null>(() => upcoming(nowProp ?? realNow())?.id ?? sorted[0]?.id ?? null);
  const [rsvp, setRsvp] = useState<Record<string, Rsvp>>({});
  const [call, setCall] = useState<{ id: string; secs: number } | null>(null);
  const cardRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const rsvpRefs = useRef<(HTMLButtonElement | null)[]>([]);

  /* the clock: one tick a second, scaled by speed */
  useEffect(() => {
    let last = performance.now();
    const id = window.setInterval(() => {
      const t = performance.now();
      const dt = ((t - last) / 1000) * Math.max(1, speed);
      last = t;
      setNow((n) => (n + dt / 3600) % 24);
      setCall((c) => (c ? { ...c, secs: c.secs + dt } : c));
    }, 1000);
    return () => window.clearInterval(id);
  }, [speed]);

  /* bring the now-line into view on narrow cards */
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = Math.max(0, (now - startHour) * ROW - el.clientHeight / 2);
    /* only on mount */
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ev = sorted.find((e) => e.id === sel) ?? null;
  const callEv = call ? sorted.find((e) => e.id === call.id) ?? null : null;
  const hours = Array.from({ length: endHour - startHour + 1 }, (_, i) => startHour + i);
  const nowIn = now >= startHour && now <= endHour;
  const left = sorted.filter((e) => e.start > now).length;

  const stateOf = (e: AgendaEvent) => {
    const end = e.start + e.minutes / 60;
    if (now >= end) return { tag: "Ended", live: false, over: true };
    if (now >= e.start) return { tag: "Now", live: true, over: false };
    const m = Math.max(1, Math.round((e.start - now) * 60));
    return { tag: m >= 60 ? `in ${Math.floor(m / 60)} h ${m % 60} min` : `in ${m} min`, live: false, over: false };
  };

  const glint = (e: ReactPointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--gx", `${e.clientX - r.left}px`);
    el.style.setProperty("--gy", `${e.clientY - r.top}px`);
  };
  const join = (e: AgendaEvent) => {
    setCall({ id: e.id, secs: 0 });
    onJoin?.(e);
  };
  const answer = (e: AgendaEvent, a: Rsvp) => {
    setRsvp((r) => ({ ...r, [e.id]: a }));
    onRsvp?.(e, a);
  };
  const onRsvpKey = (k: ReactKeyboardEvent, i: number, e: AgendaEvent) => {
    const d = k.key === "ArrowRight" ? 1 : k.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    k.preventDefault();
    const j = (i + d + RSVP.length) % RSVP.length;
    answer(e, RSVP[j][0]);
    rsvpRefs.current[j]?.focus();
  };

  /* the next free stretch of 30 minutes or more, from now to the end of the day */
  const free = (() => {
    let t = Math.max(now, startHour);
    for (const e of sorted) {
      const end = e.start + e.minutes / 60;
      if (end <= t) continue;
      if (e.start - t >= 0.5) return [t, e.start] as const;
      t = Math.max(t, end);
    }
    return endHour - t >= 0.5 ? ([t, endHour] as const) : null;
  })();
  const st = ev ? stateOf(ev) : null;
  const myRsvp = ev ? rsvp[ev.id] ?? "yes" : "yes";
  const inCall = !!call && call.id === ev?.id;

  return (
    <MotionConfig reducedMotion="user">
      <div className={`ga-root relative w-full max-w-3xl text-foreground ${className}`} data-theme={theme} data-glass={glass} style={{ "--ga-accent": accent } as CSSProperties}>
        <style>{STYLE}</style>

        {/* ---- island: the live call in a black capsule ---- */}
        <div className="mb-3 flex h-11 justify-center">
          <AnimatePresence>
            {call && callEv && (
              <motion.div
                key="island"
                initial={{ opacity: 0, y: -8, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.9 }}
                transition={SPRING}
                role="status"
                aria-label={`In call: ${callEv.title}`}
                className="flex h-11 min-w-0 max-w-full items-center gap-3 rounded-full bg-black py-1 pl-4 pr-1.5 text-white shadow-[0_12px_30px_-12px_rgb(0_0_0/.7)]"
              >
                <i className="h-2 w-2 shrink-0 rounded-full bg-[#30d158] shadow-[0_0_0_4px_rgb(48_209_88/.22)]" />
                <span className="min-w-0 truncate text-[13.5px] font-semibold text-white/80">{callEv.title}</span>
                <span className="ga-num ga-display text-[16px] font-semibold text-[#30d158]">{fmtCall(call.secs)}</span>
                <button type="button" onClick={() => setCall(null)} aria-label="Leave call" className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full bg-[#ff453a] transition-[filter] hover:brightness-110">
                  <PhoneOff className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.section
          ref={cardRef}
          aria-label={`${title} agenda`}
          onPointerMove={glint}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="ga-glass p-5 sm:p-6"
        >
          <header className="flex flex-wrap items-end justify-between gap-2">
            <div className="min-w-0">
              <h2 className="ga-display m-0 text-[24px] font-bold leading-tight tracking-[-0.02em]">{title}</h2>
              <p className="m-0 text-[13.5px] text-muted-foreground">
                {dateLabel ? `${dateLabel} · ` : ""}
                {left ? `${left} meeting${left === 1 ? "" : "s"} left` : "No more meetings"}
              </p>
            </div>
            <span className="ga-num inline-flex h-8 items-center gap-2 rounded-full px-3 text-[13px] font-semibold" style={{ background: "var(--ga-fill)" }}>
              <i className="h-2 w-2 rounded-full" style={{ background: "var(--ga-now)" }} />
              {fmtClock(now)}
            </span>
          </header>

          <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
            {/* ---- timeline ---- */}
            <div ref={scrollRef} className="ga-scroll relative order-2 max-h-[300px] overflow-y-auto md:order-1 md:max-h-none">
              <div className="relative" style={{ height: (endHour - startHour) * ROW + 12 }}>
                {hours.map((h) => (
                  <div key={h} className="absolute left-0 right-0 flex items-center gap-2" style={{ top: (h - startHour) * ROW }}>
                    <span className="ga-num w-12 shrink-0 text-right text-[11.5px] font-semibold text-muted-foreground">{fmtHour(h)}</span>
                    <span className="h-px flex-1 border-t border-dashed border-border" />
                  </div>
                ))}
                <ul className="absolute bottom-0 left-14 right-0 top-0 m-0 list-none p-0" aria-label="Meetings">
                  {sorted.map((e, i) => {
                    const top = (e.start - startHour) * ROW + 6;
                    const h = Math.max(30, (e.minutes / 60) * ROW - 4);
                    const s = stateOf(e);
                    const on = e.id === sel;
                    return (
                      <motion.li
                        key={e.id}
                        className="absolute left-0 right-0"
                        style={{ top, height: h }}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: s.over && !on ? 0.55 : 1, x: 0 }}
                        transition={{ duration: 0.6, ease: EASE, delay: 0.15 + i * 0.05 }}
                      >
                        <button
                          type="button"
                          aria-pressed={on}
                          aria-label={`${e.title}, ${fmtClock(e.start)}, ${e.minutes} minutes, ${s.tag}`}
                          onClick={() => setSel(e.id)}
                          className="ga-ev flex h-full w-full cursor-pointer items-center gap-2.5 overflow-hidden rounded-[12px] px-3 text-left"
                          style={{ "--hue": e.color } as CSSProperties}
                        >
                          <i className="h-[60%] max-h-6 w-1 shrink-0 rounded" style={{ background: e.color }} />
                          <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">{e.title}</span>
                          {s.live && <span className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold text-white" style={{ background: "var(--ga-now)" }}>Now</span>}
                          <span className="ga-num hidden shrink-0 text-[12px] text-muted-foreground min-[420px]:inline">{fmtClock(e.start)}</span>
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>
                {nowIn && (
                  <div aria-hidden="true" className="pointer-events-none absolute left-12 right-0 z-10 flex items-center" style={{ top: (now - startHour) * ROW, transition: "top 1s linear" }}>
                    <i className="-ml-1 h-2.5 w-2.5 rounded-full" style={{ background: "var(--ga-now)", boxShadow: "0 0 0 4px color-mix(in srgb,var(--ga-now) 22%,transparent)" }} />
                    <span className="h-[2px] flex-1" style={{ background: "var(--ga-now)" }} />
                  </div>
                )}
              </div>
            </div>

            {/* ---- details ---- */}
            <div className="order-1 min-w-0 md:order-2" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                {ev && st ? (
                  <motion.div
                    key={ev.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="ga-ev grid gap-3 rounded-[22px] p-4"
                    style={{ "--hue": ev.color } as CSSProperties}
                  >
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground">
                      {st.live ? (
                        <>
                          <i className="h-2 w-2 rounded-full" style={{ background: "var(--ga-now)", boxShadow: "0 0 0 4px color-mix(in srgb,var(--ga-now) 22%,transparent)" }} />
                          <span className="text-foreground">Happening now</span>
                        </>
                      ) : st.over ? (
                        "Ended"
                      ) : (
                        <>
                          Starts <b className="ga-num text-foreground">{st.tag}</b>
                        </>
                      )}
                    </span>
                    <h3 className="ga-display m-0 text-[20px] font-semibold leading-tight tracking-[-0.01em]">{ev.title}</h3>
                    <div className="grid gap-1 text-[13.5px] text-muted-foreground">
                      <span className="ga-num flex items-center gap-2">
                        <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {fmtClock(ev.start)} – {fmtClock(ev.start + ev.minutes / 60)}
                      </span>
                      <span className="flex items-center gap-2">
                        {ev.video ? <Video className="h-4 w-4 shrink-0" aria-hidden="true" /> : <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />}
                        {ev.place}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <ul className="m-0 flex list-none p-0" aria-label={`${ev.people.length} people`}>
                        {ev.people.slice(0, 5).map((p, i) => (
                          <li key={p.name} className={i ? "-ml-1" : ""} title={`${p.name}: ${PRESENCE[p.presence].label}`}>
                            <Avatar p={p} />
                            <span className="sr-only">{`${p.name}, ${PRESENCE[p.presence].label}`}</span>
                          </li>
                        ))}
                      </ul>
                      <span className="text-[12.5px] text-muted-foreground">
                        {ev.people.length} invited
                        {ev.people.length > 5 ? ` · +${ev.people.length - 5}` : ""}
                      </span>
                    </div>

                    {!st.over && (
                      <div role="radiogroup" aria-label="Your answer" className="grid grid-cols-3 rounded-full p-1" style={{ background: "var(--ga-fill)" }}>
                        {RSVP.map(([v, l], i) => {
                          const on = v === myRsvp;
                          return (
                            <button
                              key={v}
                              ref={(el) => {
                                rsvpRefs.current[i] = el;
                              }}
                              type="button"
                              role="radio"
                              aria-checked={on}
                              tabIndex={on ? 0 : -1}
                              onClick={() => answer(ev, v)}
                              onKeyDown={(k) => onRsvpKey(k, i, ev)}
                              className={`relative h-8 cursor-pointer rounded-full text-[13px] font-semibold transition-colors duration-300 ${on ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                            >
                              {on && <motion.span layoutId={`${uid}-rsvp`} className="ga-gel absolute inset-0 rounded-full" transition={SPRING} />}
                              <span className="relative">{l}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {ev.video && !st.over && (
                      inCall ? (
                        <button type="button" onClick={() => setCall(null)} className="ga-btn ga-gel w-full">
                          <PhoneOff aria-hidden="true" />
                          Leave call
                        </button>
                      ) : (
                        <button type="button" onClick={() => join(ev)} disabled={myRsvp === "no"} className="ga-btn ga-accent w-full disabled:cursor-not-allowed disabled:opacity-50">
                          <Video aria-hidden="true" />
                          {call ? "Switch to this call" : "Join call"}
                        </button>
                      )
                    )}
                  </motion.div>
                ) : (
                  <p key="none" className="m-0 py-6 text-center text-muted-foreground">Nothing on today.</p>
                )}
              </AnimatePresence>
              <div className="mt-3 flex items-center gap-3 rounded-[18px] px-4 py-3" style={{ background: "var(--ga-fill)" }}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full" style={{ background: "var(--ga-soft)", color: "var(--ga-ink)" }}>
                  <Clock className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <span className="grid min-w-0 text-[13px] leading-snug">
                  <span className="font-semibold text-muted-foreground">Next free time</span>
                  <span className="ga-num truncate font-semibold">{free ? `${fmtClock(free[0])} – ${fmtClock(free[1])}` : "Booked until the end of the day"}</span>
                </span>
              </div>
            </div>
          </div>
        </motion.section>
      </div>
    </MotionConfig>
  );
}
