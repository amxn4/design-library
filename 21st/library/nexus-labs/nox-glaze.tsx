"use client";

import { useEffect, useId, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion, useInView, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

export type NoxGlazeTheme = "auto" | "light" | "dark";
export type NoxGlazeEvent = { id: string; title: string; /** "2026-11-25" */ date: string; /** "4:00 PM - 5:00 PM", or how far off it is. */ time?: string };
export type NoxGlazeReminder = { id: string; title: string; note?: string; done?: boolean };
export interface NoxGlazeProps {
  /** The day shown. "2026-10-29". Today by default. */
  date?: string;
  events?: NoxGlazeEvent[];
  todos?: number;
  reminders?: NoxGlazeReminder[];
  /** A picture to put behind the glass instead of the drawn rocks and sky. */
  scene?: string;
  locale?: string;
  onSelect?: (date: string) => void;
  onReminder?: (id: string, done: boolean) => void;
  theme?: NoxGlazeTheme;
  /** Walks through a few days and ticks a reminder until someone touches it. */
  autoplay?: boolean;
  className?: string;
}

/** Written out in full so Tailwind sees every class. */
const THEME: Record<NoxGlazeTheme, string> = {
  dark: "[--nx-panel:#030303] [--nx-ink:#f4f1ec] [--nx-sub:rgba(244,241,236,.5)] [--nx-dim:rgba(244,241,236,.26)] [--nx-rule:rgba(255,255,255,.14)] [--nx-shade:rgba(0,0,0,1)] [--nx-hover:rgba(255,255,255,.08)]",
  light: "[--nx-panel:#f6f3ee] [--nx-ink:#1d1a17] [--nx-sub:rgba(29,26,23,.55)] [--nx-dim:rgba(29,26,23,.3)] [--nx-rule:rgba(0,0,0,.1)] [--nx-shade:rgba(246,243,238,1)] [--nx-hover:rgba(0,0,0,.05)]",
  auto: "[--nx-panel:#f6f3ee] [--nx-ink:#1d1a17] [--nx-sub:rgba(29,26,23,.55)] [--nx-dim:rgba(29,26,23,.3)] [--nx-rule:rgba(0,0,0,.1)] [--nx-shade:rgba(246,243,238,1)] [--nx-hover:rgba(0,0,0,.05)] dark:[--nx-panel:#030303] dark:[--nx-ink:#f4f1ec] dark:[--nx-sub:rgba(244,241,236,.5)] dark:[--nx-dim:rgba(244,241,236,.26)] dark:[--nx-rule:rgba(255,255,255,.14)] dark:[--nx-shade:rgba(0,0,0,1)] dark:[--nx-hover:rgba(255,255,255,.08)]",
};

const ORANGE = "#ff5418";
const EVENTS: NoxGlazeEvent[] = [
  { id: "opening", title: "Gallery opening", date: "2026-11-25", time: "6:00 PM - 8:00 PM" },
  { id: "dinner", title: "Dinner at Mom's", date: "2026-12-25", time: "7:30 PM" },
  { id: "dentist", title: "Dentist", date: "2026-10-30", time: "9:15 AM - 10:00 AM" },
  { id: "flight", title: "Flight to Lisbon", date: "2026-11-06", time: "7:05 AM" },
];
const REMINDERS: NoxGlazeReminder[] = [
  { id: "landlord", title: "Call the landlord", note: "Before noon", done: true },
  { id: "film", title: "Pick up film", note: "Two rolls, 400" },
  { id: "plants", title: "Water the plants", note: "Every Thursday" },
  { id: "flights", title: "Book flights", note: "For December" },
];

const iso = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
const parse = (s: string) => new Date(`${s}T00:00:00Z`);
const SPRING = { type: "spring" as const, stiffness: 420, damping: 34 };

/** A desert dusk: deep sky, high cloud catching the last light, and a dark ridge. Drawn, so there is no picture to download. */
function Rocks({ id, drift }: { id: string; drift: boolean }) {
  return (
    <svg viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f2c63" />
          <stop offset=".36" stopColor="#2f5ea6" />
          <stop offset=".62" stopColor="#7d8fb8" />
          <stop offset=".8" stopColor="#d9a58c" />
          <stop offset=".92" stopColor="#f3b57c" />
        </linearGradient>
        <radialGradient id={`${id}sun`} cx=".62" cy=".9" r=".55">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}cloud`} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency=".0026 .012" numOctaves="5" seed="4" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 .93  0 0 0 0 .88  0 0 0 2.6 -1.4" />
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <filter id={`${id}grain`}>
          <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="5" />
          <feColorMatrix values="0 0 0 0 .2  0 0 0 0 .14  0 0 0 0 .1  0 0 0 .5 -.1" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <rect width="600" height="750" fill={`url(#${id}sky)`} />
      <rect width="600" height="750" fill={`url(#${id}sun)`} />
      <g style={{ animation: drift ? "nx-drift 70s linear infinite alternate" : undefined }}>
        <rect x="-100" y="-40" width="1000" height="520" filter={`url(#${id}cloud)`} opacity=".8" transform="rotate(-9 300 200)" />
      </g>
      <path d="M-20 640 40 612 70 618 92 590 150 586 168 602 230 598 262 572 330 570 356 590 420 594 450 612 520 606 560 624 620 618V760H-20Z" fill="#3a2418" />
      <path d="M-20 690C60 668 120 676 200 664 280 652 360 672 430 664 500 656 560 670 620 664V760H-20Z" fill="#1f130d" />
      <rect x="-20" y="560" width="640" height="200" fill="#000" filter={`url(#${id}grain)`} opacity=".35" />
    </svg>
  );
}

/**
 * A calendar widget of glass and night. The left half is frosted glass that bends whatever lies behind it; the right half
 * is a dark month. Press a day and the orange mark glides to it while the glass reads that day; tick a reminder and its
 * dashed ring closes into a check. The glass leans toward the pointer and its rim catches the light.
 */
export function NoxGlaze({ date: given, events = EVENTS, todos = 5, reminders: givenReminders = REMINDERS, scene, locale = "en-US", onSelect, onReminder, theme = "auto", autoplay = false, className = "" }: NoxGlazeProps) {
  const still = !!useReducedMotion();
  const id = useId().replace(/:/g, "");
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const visible = useInView(root, { amount: 0.4 });
  const [touched, setTouched] = useState(false);
  const demo = autoplay && !touched;

  const [today] = useState(() => given ?? iso(new Date()));
  const [day, setDay] = useState(given ?? today);
  const [was, setWas] = useState(given);
  if (was !== given) { setWas(given); if (given) setDay(given); }
  const [month, setMonth] = useState(day.slice(0, 7));
  const [rem, setRem] = useState(givenReminders);

  // ---- the month ----
  const cells = useMemo(() => {
    const first = parse(`${month}-01`);
    const lead = (first.getUTCDay() + 6) % 7;
    const start = new Date(first.getTime() - lead * 864e5);
    const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
    return Array.from({ length: Math.ceil((lead + days) / 7) * 7 }, (_, i) => {
      const d = new Date(start.getTime() + i * 864e5);
      return { key: iso(d), n: d.getUTCDate(), inMonth: iso(d).slice(0, 7) === month };
    });
  }, [month]);
  const heads = useMemo(() => Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: "narrow", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 10, 2 + i)))), [locale]);
  const fmt = useMemo(() => ({
    big: new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" }),
    weekday: new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }),
    md: new Intl.DateTimeFormat(locale, { month: "numeric", day: "numeric", timeZone: "UTC" }),
    monthName: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }),
  }), [locale]);
  const onDay = events.filter((e) => e.date === day).length;
  const upcoming = events.filter((e) => e.date > day).sort((a, b) => (a.date < b.date ? -1 : 1)).slice(0, 2);

  const pick = (k: string) => {
    setDay(k);
    if (k.slice(0, 7) !== month) setMonth(k.slice(0, 7));
    if (!demo) onSelect?.(k);
  };
  const tick = (rid: string) => {
    let now = false;
    setRem((all) => all.map((r) => (r.id === rid ? ((now = !r.done), { ...r, done: !r.done }) : r)));
    if (!demo) setTimeout(() => onReminder?.(rid, now), 0);
  };

  // ---- the glass leans toward the pointer ----
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 120, damping: 18 });
  const sy = useSpring(my, { stiffness: 120, damping: 18 });
  const rotY = useTransform(sx, [0, 1], still ? [0, 0] : [-5, 5]);
  const rotX = useTransform(sy, [0, 1], still ? [0, 0] : [4, -4]);
  const shiftX = useTransform(sx, [0, 1], [14, -14]);
  const shiftY = useTransform(sy, [0, 1], [10, -10]);
  const lightX = useTransform(sx, (v) => `${v * 100}%`);
  const lightY = useTransform(sy, (v) => `${v * 100}%`);
  const rim = useMotionTemplate`radial-gradient(240px 200px at ${lightX} ${lightY}, rgba(255,255,255,.55), transparent 70%)`;
  const lean = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const rest = () => { mx.set(0.5); my.set(0.5); };

  // ---- plays by itself ----
  const play = useRef({ pick, tick });
  useEffect(() => { play.current = { pick, tick }; });
  useEffect(() => {
    if (!autoplay || touched || still || !visible) return;
    let on = true;
    const wait = (ms: number) => new Promise<boolean>((r) => setTimeout(() => r(on), ms));
    const base = parse(day);
    const at = (n: number) => iso(new Date(base.getTime() + n * 864e5));
    void (async () => {
      const path: [number, number][] = [[0.2, 0.3], [0.8, 0.35], [0.7, 0.8], [0.3, 0.7], [0.5, 0.5]];
      let k = 0;
      while (on) {
        mx.set(path[k % path.length][0]); my.set(path[k % path.length][1]); k++;
        if (!(await wait(1500))) return;
        play.current.pick(at(1));
        if (!(await wait(1400))) return;
        play.current.tick(givenReminders[1]?.id ?? "");
        if (!(await wait(1300))) return;
        mx.set(path[k % path.length][0]); my.set(path[k % path.length][1]); k++;
        play.current.pick(at(-6));
        if (!(await wait(1500))) return;
        play.current.tick(givenReminders[1]?.id ?? "");
        play.current.pick(at(0));
        if (!(await wait(1600))) return;
      }
    })();
    return () => { on = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, touched, still, visible]);
  const touch = () => {
    if (demo) { setDay(given ?? today); setMonth((given ?? today).slice(0, 7)); setRem(givenReminders); }
    setTouched(true);
  };

  const focus = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5418]";
  const font = { fontFamily: '"Avenir Next", Avenir, "Nunito Sans", "Segoe UI", Inter, system-ui, sans-serif' };
  const picture = scene ? <Photo src={scene} /> : <Rocks id={id} drift={!still} />;
  const sel = parse(day);

  return (
    <div ref={root} className={`w-full ${THEME[theme]} ${className}`} onPointerDownCapture={touch} onKeyDownCapture={touch}>
      <div className="@container relative mx-auto aspect-[4/5] w-full max-w-[560px] overflow-hidden rounded-[22px] [perspective:1100px]" onPointerMove={lean} onPointerLeave={rest} style={font}>
        {picture}
        <svg width="0" height="0" className="absolute" aria-hidden>
          <filter id={`${id}lens`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency=".006 .009" numOctaves="2" seed="11" result="w" />
            <feDisplacementMap in="SourceGraphic" in2="w" scale="46" xChannelSelector="R" yChannelSelector="G" result="d" />
            <feGaussianBlur in="d" stdDeviation="1.6" />
          </filter>
        </svg>

        {/* ---- the widget ---- */}
        <motion.div
          ref={card}
          role="group"
          aria-label={`Calendar, ${fmt.weekday.format(sel)} ${fmt.big.format(sel)}`}
          className="absolute left-1/2 top-1/2 aspect-square w-[70%] @max-[480px]:w-[94%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[26px] [transform-style:preserve-3d]"
          style={{ rotateX: rotX, rotateY: rotY, boxShadow: "0 30px 60px -20px rgba(20,10,0,.55), 0 10px 20px -8px rgba(20,10,0,.35), inset 0 0 0 1px rgba(255,255,255,.16)" }}
          initial={still ? false : { opacity: 0, scale: 0.94, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* the scene again, bent by the glass */}
          <motion.div aria-hidden className="absolute inset-[-12%]" style={{ x: shiftX, y: shiftY, filter: `url(#${id}lens) saturate(1.15) brightness(1.04)` }}>
            <div className="absolute inset-[-8%] scale-[1.22]">{scene ? <Photo src={scene} /> : <Rocks id={`${id}g`} drift={false} />}</div>
          </motion.div>
          {/* glass to night, left to right */}
          <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,.06) 30%, color-mix(in srgb, var(--nx-panel) 82%, transparent) 46%, var(--nx-panel) 58%)" }} />
          <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-soft-light" style={{ background: rim }} />
          <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] [box-shadow:inset_1.5px_1.5px_0_rgba(255,255,255,.28),inset_-1px_-1px_0_rgba(0,0,0,.4)]" />

          <div className="relative grid h-full grid-cols-[48%_52%] text-[var(--nx-ink)]">
            {/* ---- the day, on glass ---- */}
            <div className="relative m-[7%] mr-[6%] flex flex-col rounded-[20px] px-[9%] pt-[11%] text-white [box-shadow:inset_0_0_0_1px_rgba(255,255,255,.3),inset_0_1px_0_rgba(255,255,255,.4),0_8px_24px_-10px_rgba(0,0,0,.4)]" style={{ background: "linear-gradient(160deg, rgba(255,255,255,.16), rgba(255,255,255,.04) 45%, rgba(60,30,10,.12))", textShadow: "0 1px 2px rgba(0,0,0,.25)" }}>
              <div className="relative h-[1.08em] overflow-hidden text-[clamp(17px,4.2cqw,24px)]">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.p key={day} className="font-bold uppercase leading-[1.08] tracking-[.01em]" initial={still ? false : { y: "100%", opacity: 0, filter: "blur(4px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} exit={{ y: "-100%", opacity: 0, filter: "blur(4px)" }} transition={SPRING}>
                    {fmt.big.format(sel)}
                  </motion.p>
                </AnimatePresence>
              </div>
              <AnimatePresence initial={false} mode="popLayout">
                <motion.p key={day} className="mt-1 text-[clamp(12px,2.4cqw,15px)] font-medium text-white/80" initial={still ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
                  {fmt.weekday.format(sel)}
                </motion.p>
              </AnimatePresence>
              <ul className="mt-[9%] space-y-1.5 text-[clamp(10.5px,2cqw,12.5px)] font-medium text-white/85">
                <li className="flex items-center gap-2"><Ico kind="cal" />{onDay} {onDay === 1 ? "Event" : "Events"}</li>
                <li className="flex items-center gap-2"><Ico kind="list" />{todos} To-dos</li>
              </ul>
              <p className="mt-[12%] text-[clamp(12px,2.4cqw,14.5px)] font-bold">Reminders</p>
              <ul className="mt-[6%] space-y-[7%]">
                {rem.map((r) => (
                  <li key={r.id}>
                    <button type="button" role="checkbox" aria-checked={!!r.done} onClick={() => tick(r.id)} className={`flex w-full items-start gap-2 rounded-[8px] text-left ${focus}`}>
                      <Ring done={!!r.done} still={still} />
                      <span className="min-w-0">
                        <span className={`block truncate text-[clamp(10.5px,2cqw,12.5px)] font-medium leading-tight transition-opacity ${r.done ? "opacity-70" : ""}`}>{r.title}</span>
                        {r.note ? <span className="block truncate text-[clamp(9.5px,1.8cqw,11.5px)] leading-tight text-white/45">{r.note}</span> : null}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* ---- the month, at night ---- */}
            <div className="flex flex-col py-[11%] pl-[3%] pr-[9%]">
              <div role="grid" aria-label={fmt.monthName.format(parse(`${month}-01`))} className="grid grid-cols-7 gap-y-[1.5%] text-center text-[clamp(10.5px,2cqw,12.5px)] font-medium tabular-nums">
                <div role="row" className="contents">{heads.map((h, i) => <span key={i} role="columnheader" className="pb-[18%] font-semibold">{h}</span>)}</div>
                {cells.map((c) => {
                  const on = c.key === day;
                  return (
                    <button key={c.key} type="button" role="gridcell" aria-selected={on} aria-label={fmt.big.format(parse(c.key))} onClick={() => pick(c.key)} className={`relative mx-auto grid aspect-square w-[92%] max-w-[30px] place-items-center rounded-full transition-colors hover:bg-[var(--nx-hover)] ${focus} ${c.inMonth ? "" : "text-[var(--nx-dim)]"}`}>
                      {on ? <motion.span layoutId={`${id}day`} className="absolute inset-0 rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, #ff8a4c, ${ORANGE} 60%)`, boxShadow: "0 0 14px rgba(255,84,24,.55), inset 0 1px 0 rgba(255,255,255,.35)" }} transition={still ? { duration: 0 } : SPRING} /> : null}
                      <span className={`relative ${on ? "text-white" : ""}`}>{c.n}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-[12%] min-h-0 flex-1 overflow-hidden">
                <AnimatePresence initial={false} mode="popLayout">
                  {upcoming.length ? (
                    <motion.div key={day} initial={still ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                      <p className="text-[clamp(14px,2.8cqw,18px)] font-bold tabular-nums" style={{ color: ORANGE }}>{fmt.md.format(parse(upcoming[0].date))}</p>
                      <p className="mt-[6%] flex items-start gap-2 text-[clamp(11px,2.2cqw,13.5px)] font-medium leading-snug"><Ico kind="cal" />{upcoming[0].title}</p>
                      {upcoming[0].time ? <p className="mt-1 flex items-center gap-2 text-[clamp(10px,1.9cqw,12px)] text-[var(--nx-sub)]"><Ico kind="clock" />{upcoming[0].time}</p> : null}
                      {upcoming[1] ? (
                        <div className="mt-[8%] border-t border-[var(--nx-rule)] pt-[8%]">
                          <p className="flex items-center gap-2 text-[clamp(11px,2.2cqw,13.5px)] font-semibold tabular-nums"><Ico kind="cal" />{fmt.md.format(parse(upcoming[1].date))}</p>
                          <p className="mt-1 flex items-center gap-2 text-[clamp(10px,1.9cqw,12px)] text-[var(--nx-sub)]"><Ico kind="clock" />{upcoming[1].title}{upcoming[1].time ? ` · ${upcoming[1].time}` : ""}</p>
                        </div>
                      ) : null}
                    </motion.div>
                  ) : (
                    <motion.p key="none" className="text-[clamp(11px,2.2cqw,13px)] text-[var(--nx-sub)]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Nothing coming up.</motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
      <style>{`@keyframes nx-drift { from { transform: translateX(0) } to { transform: translateX(-180px) } }`}</style>
    </div>
  );
}

function Photo({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className="absolute inset-0 size-full object-cover" />;
}

/** A dashed ring that closes into a check. */
function Ring({ done, still }: { done: boolean; still: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="mt-[1px] size-[15px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
      <motion.circle cx="10" cy="10" r="7.6" initial={false} animate={{ strokeDasharray: done ? "48 0" : "2.6 3.4", rotate: done ? 90 : 0 }} transition={still ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }} style={{ transformOrigin: "10px 10px" }} />
      <motion.path d="M6.6 10.2 8.9 12.4 13.4 7.8" strokeWidth="1.6" strokeLinejoin="round" initial={false} animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }} transition={still ? { duration: 0 } : { duration: 0.3, delay: done ? 0.18 : 0 }} />
    </svg>
  );
}

function Ico({ kind }: { kind: "cal" | "list" | "clock" }) {
  return (
    <svg viewBox="0 0 16 16" className="mt-[1px] size-[13px] shrink-0 opacity-90" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {kind === "cal" ? <><rect x="2.5" y="3.2" width="11" height="10.3" rx="1.8" /><path d="M2.5 6.4h11M5.6 1.9v2.4M10.4 1.9v2.4" /><rect x="8.6" y="8.6" width="2.6" height="2.6" rx=".5" fill="currentColor" stroke="none" /></> : null}
      {kind === "list" ? <><rect x="3" y="2.6" width="10" height="11.4" rx="1.8" /><path d="M6 2.6V1.8h4v.8M5.8 6.6h4.4M5.8 9h4.4M5.8 11.4h2.6" /></> : null}
      {kind === "clock" ? <><circle cx="8" cy="8.8" r="5.4" /><path d="M8 6.2v2.8l1.8 1.2M3.3 3.4 4.9 2M12.7 3.4 11.1 2" /></> : null}
    </svg>
  );
}
