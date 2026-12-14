/**
 * Crestly — Pomodoro focus timer with rounds and a week of focus, by Code and Chill.
 * https://codeandchill.store/templates/crestly?utm_source=21st&utm_medium=code
 */
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Bell, BellOff, Pause, Play, RotateCcw, SkipForward, Target } from "lucide-react";

/**
 * A calm pomodoro on frosted glass. One ring counts down the round, the
 * digits roll, and the mode follows the cycle: focus, short break, focus …
 * and a long break after the last round. Every finished (or skipped) focus
 * round lands in today's bar of the week chart, against the daily goal line.
 * Time is kept from a deadline, so a busy tab never drifts.
 */

export type PomodoroMode = "focus" | "short" | "long";

export type PomodoroLengths = Record<PomodoroMode, number>;

export interface PomodoroRound {
  mode: PomodoroMode;
  /** Whole minutes spent in the round. */
  minutes: number;
  task: string;
  /** True when the round ran to zero, false when it was skipped. */
  completed: boolean;
}

export interface CrestlyPomodoroTimerProps {
  /** Page look. The component keeps its own tokens, so it reads right inside a page of the other theme. */
  theme?: "light" | "dark";
  /** Minutes for each mode. */
  lengths?: Partial<PomodoroLengths>;
  /** Focus rounds before a long break. */
  rounds?: number;
  /** The task shown under the clock; editable. */
  task?: string;
  /** Focus minutes for the last 7 days, oldest first; the last one is today so far. */
  week?: number[];
  /** Daily focus goal in minutes, drawn as a line on the chart. */
  dailyGoal?: number;
  /** Focus colour (hex). */
  accent?: string;
  /** Break colour (hex). */
  breakAccent?: string;
  /** Start the next round by itself when one ends. */
  autoContinue?: boolean;
  /** Play a soft chime when a round ends (can be muted in the card). */
  sound?: boolean;
  /** Called whenever a round ends or is skipped. */
  onRound?: (round: PomodoroRound) => void;
  className?: string;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MODES: { id: PomodoroMode; label: string }[] = [
  { id: "focus", label: "Focus" },
  { id: "short", label: "Short break" },
  { id: "long", label: "Long break" },
];
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n: number) => String(n).padStart(2, "0");
const clock = (s: number) => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;
const hm = (m: number) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}`);
const modeName = (m: PomodoroMode) => MODES.find((x) => x.id === m)?.label ?? "Focus";
/** dark ink or white, whichever reads better on the colour */
function onColour(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  const L = 0.2126 * (c[0] ?? 0) + 0.7152 * (c[1] ?? 0) + 0.0722 * (c[2] ?? 0);
  return (L + 0.05) / 0.0629 >= 1.05 / (L + 0.05) ? "#16202a" : "#ffffff";
}

const CSS = `
.cp-root{
  --cp-focus-text:color-mix(in oklab,var(--cp-focus) 62%,var(--foreground));
  --cp-break-text:color-mix(in oklab,var(--cp-break) 62%,var(--foreground));
  --cp-tone:var(--cp-focus);--cp-tone-text:var(--cp-focus-text);
  --cp-glass:color-mix(in oklab,var(--card) 72%,transparent);
  --cp-well:color-mix(in oklab,var(--foreground) 5%,transparent);
  --cp-line:color-mix(in oklab,var(--foreground) 10%,transparent);
  --cp-edge:color-mix(in oklab,var(--card) 75%,transparent);
  --cp-shadow:0 1px 2px rgb(12 18 26/.06),0 30px 60px -28px rgb(12 18 26/.45);
  font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;color-scheme:light;
}
.cp-root.dark{--cp-edge:color-mix(in oklab,var(--foreground) 12%,transparent);--cp-glass:color-mix(in oklab,var(--card) 58%,transparent);--cp-shadow:0 1px 2px rgb(0 0 0/.4),0 30px 60px -26px rgb(0 0 0/.8);color-scheme:dark}
.cp-root{--cp-on:var(--cp-focus-on)}
.cp-root[data-mode=short],.cp-root[data-mode=long]{--cp-tone:var(--cp-break);--cp-tone-text:var(--cp-break-text);--cp-on:var(--cp-break-on)}
:where(.dark) .cp-root:not(.dark){--background:#fff;--foreground:#0a0a0a;--card:#fff;--card-foreground:#0a0a0a;--muted:#f5f5f5;--muted-foreground:#737373;--border:#e5e5e5;--primary:#171717;--primary-foreground:#fafafa}
.cp-glass{background:var(--cp-glass);-webkit-backdrop-filter:blur(22px) saturate(1.4);backdrop-filter:blur(22px) saturate(1.4);box-shadow:inset 0 0 0 1px var(--cp-edge),var(--cp-shadow)}
.cp-root :focus-visible{outline:2px solid var(--cp-tone);outline-offset:2px}
.cp-field{box-shadow:inset 0 0 0 1px var(--cp-line);transition:box-shadow .3s}
.cp-field:focus-within{box-shadow:inset 0 0 0 2px var(--cp-tone)}
.cp-field input:focus-visible{outline:0}
.cp-arc{transition:stroke-dashoffset .3s linear,stroke .8s ease}
.cp-arc.is-jump{transition:stroke-dashoffset .7s cubic-bezier(.22,1,.36,1),stroke .8s ease}
.cp-tick{stroke:var(--cp-line);transition:stroke .8s ease}
.cp-tick.on{stroke:color-mix(in oklab,var(--cp-tone) 55%,transparent)}
.cp-now{animation:cp-breathe 2.4s ease-in-out infinite}
@keyframes cp-breathe{50%{opacity:.45}}
@media (prefers-reduced-motion:reduce){.cp-now{animation:none}.cp-arc,.cp-arc.is-jump{transition:none}}
`;

function Digits({ text }: { text: string }) {
  return (
    <span className="inline-flex" aria-hidden="true">
      {text.split("").map((ch, i) => (
        <span key={i} className="relative inline-block overflow-hidden" style={{ width: ch === ":" ? "0.32em" : "0.6em" }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={ch}
              className="inline-block w-full text-center"
              initial={{ y: "45%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-45%", opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              {ch}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

function chime() {
  try {
    const Ctx = window.AudioContext;
    if (!Ctx) return;
    const ac = new Ctx();
    [659.25, 987.77].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine";
      o.frequency.value = f;
      const t = ac.currentTime + i * 0.22;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + 1.2);
    });
    window.setTimeout(() => void ac.close(), 1800);
  } catch {
    /* audio is a nicety */
  }
}

export default function CrestlyPomodoroTimer({
  theme = "light",
  lengths: lengthsIn,
  rounds = 4,
  task: taskIn = "",
  week: weekIn = [0, 0, 0, 0, 0, 0, 0],
  dailyGoal = 100,
  accent = "#1f6fb2",
  breakAccent = "#e0913a",
  autoContinue = false,
  sound = true,
  onRound,
  className = "",
}: CrestlyPomodoroTimerProps) {
  const uid = useId();
  const lengths: PomodoroLengths = { focus: 25, short: 5, long: 15, ...lengthsIn };
  const [mode, setMode] = useState<PomodoroMode>("focus");
  const [round, setRound] = useState(1);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(lengths.focus * 60);
  const [now, setNow] = useState(() => Date.now());
  const [task, setTask] = useState(taskIn);
  const [week, setWeek] = useState<number[]>(() => weekIn.slice(-7));
  const [today, setToday] = useState(0);
  const [muted, setMuted] = useState(!sound);
  const [jump, setJump] = useState(false);
  const [say, setSay] = useState("");
  const [tip, setTip] = useState<number | null>(null);

  const total = lengths[mode] * 60;
  const running = endsAt !== null;
  const secs = running ? Math.max(0, (endsAt - now) / 1000) : left;
  const shown = Math.ceil(secs - 0.001);

  /* a new length from props resets an idle timer */
  const lenKey = `${lengths.focus}/${lengths.short}/${lengths.long}`;
  const lastKey = useRef(lenKey);
  if (lastKey.current !== lenKey) {
    lastKey.current = lenKey;
    if (!running) setLeft(total);
  }

  const snap = () => {
    setJump(true);
    window.setTimeout(() => setJump(false), 750);
  };

  const finish = useCallback(
    (completed: boolean) => {
      const spent = completed ? total : total - secs;
      const minutes = Math.max(0, Math.round(spent / 60));
      onRound?.({ mode, minutes, task: task.trim(), completed });
      if (completed && !muted) chime();
      let next: PomodoroMode = "focus";
      if (mode === "focus") {
        if (minutes > 0) {
          setWeek((w) => w.map((v, i) => (i === w.length - 1 ? v + minutes : v)));
          setToday((n) => n + 1);
        }
        next = round % rounds === 0 ? "long" : "short";
      } else {
        setRound((r) => r + 1);
      }
      setMode(next);
      setLeft(lengths[next] * 60);
      setEndsAt(autoContinue ? Date.now() + lengths[next] * 60_000 : null);
      setNow(Date.now());
      setSay(`${modeName(mode)} ${completed ? "finished" : "skipped"}. ${modeName(next)} is next.`);
      snap();
    },
    [autoContinue, lengths, mode, muted, onRound, round, rounds, secs, task, total],
  );

  /* tick from the deadline */
  useEffect(() => {
    if (endsAt === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [endsAt]);
  useEffect(() => {
    if (endsAt !== null && now >= endsAt) finish(true);
  }, [now, endsAt, finish]);

  const toggle = () => {
    if (running) {
      setLeft(secs);
      setEndsAt(null);
      setSay("Paused");
    } else {
      setNow(Date.now());
      setEndsAt(Date.now() + left * 1000);
      setSay(`${modeName(mode)} started`);
    }
  };
  const reset = () => {
    setEndsAt(null);
    setLeft(total);
    snap();
    setSay("Timer reset");
  };
  const pick = (m: PomodoroMode) => {
    if (m === mode) return;
    setMode(m);
    setEndsAt(null);
    setLeft(lengths[m] * 60);
    snap();
  };

  /* ring geometry */
  const S = 260, SW = 10, R = (S - SW) / 2 - 14, C = 2 * Math.PI * R;
  const prog = total ? secs / total : 0;
  const TICKS = 60;

  /* week chart */
  const top = Math.max(dailyGoal, ...week, 1);
  const max = Math.ceil(top / 30) * 30;
  const d0 = new Date();
  const labels = week.map((_, i) => DOW[(d0.getDay() - (week.length - 1 - i) + 70) % 7]);
  const weekTotal = week.reduce((a, b) => a + b, 0);
  const inCycle = ((round - 1) % rounds) + 1;

  return (
    <MotionConfig reducedMotion="user">
      <section
        className={`cp-root ${theme === "dark" ? "dark" : ""} cp-glass relative w-full max-w-3xl rounded-[28px] p-5 text-foreground sm:p-7 ${className}`}
        data-mode={mode}
        style={{ "--cp-focus": accent, "--cp-break": breakAccent, "--cp-focus-on": onColour(accent), "--cp-break-on": onColour(breakAccent) } as CSSProperties}
        aria-label="Pomodoro timer"
      >
        <style>{CSS}</style>
        <span className="sr-only" aria-live="polite">{say}</span>

        <div className="grid gap-6 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-8">
          {/* left: the clock */}
          <div className="flex flex-col items-center">
            <div className="relative grid w-full grid-cols-3 rounded-full bg-[var(--cp-well)] p-1 shadow-[inset_0_0_0_1px_var(--cp-line)]" role="radiogroup" aria-label="Timer mode">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={mode === m.id}
                  onClick={() => pick(m.id)}
                  className={`relative h-9 rounded-full px-2 text-[13px] font-semibold transition-colors duration-300 ${mode === m.id ? "text-[var(--cp-on)]" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {mode === m.id && (
                    <motion.span layoutId={`${uid}-thumb`} className="absolute inset-0 rounded-full bg-[var(--cp-tone)] shadow-[0_6px_16px_-8px_var(--cp-tone)]" transition={{ type: "spring", bounce: 0, duration: 0.45 }} />
                  )}
                  <span className="relative whitespace-nowrap">{m.label}</span>
                </button>
              ))}
            </div>

            <div className="relative mt-5 w-full max-w-[260px]" role="timer" aria-label={`${modeName(mode)}: ${clock(shown)} left`}>
              <svg viewBox={`0 0 ${S} ${S}`} className="block h-auto w-full -rotate-90" aria-hidden="true">
                {Array.from({ length: TICKS }, (_, i) => {
                  const a = (i / TICKS) * Math.PI * 2, r1 = S / 2 - 4, r2 = S / 2 - (i % 5 === 0 ? 11 : 8);
                  return (
                    <line key={i} className={`cp-tick ${i / TICKS < prog ? "on" : ""}`} x1={S / 2 + r1 * Math.cos(a)} y1={S / 2 + r1 * Math.sin(a)} x2={S / 2 + r2 * Math.cos(a)} y2={S / 2 + r2 * Math.sin(a)} strokeWidth={i % 5 === 0 ? 2 : 1.2} strokeLinecap="round" />
                  );
                })}
                <circle cx={S / 2} cy={S / 2} r={R} fill="none" stroke="var(--cp-well)" strokeWidth={SW} />
                <circle
                  className={`cp-arc ${jump ? "is-jump" : ""}`}
                  cx={S / 2}
                  cy={S / 2}
                  r={R}
                  fill="none"
                  stroke="var(--cp-tone)"
                  strokeWidth={SW}
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={C * (1 - prog)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--cp-tone-text)]">{running ? modeName(mode) : shown < total ? "Paused" : modeName(mode)}</span>
                <span className="mt-1 text-[52px] font-semibold leading-none tracking-[-0.03em] sm:text-[58px]">
                  <Digits text={clock(shown)} />
                </span>
                <span className="mt-2 max-w-[160px] truncate text-[12.5px] font-medium text-muted-foreground">Round {inCycle} of {rounds}</span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <button type="button" onClick={reset} disabled={!running && left >= total} aria-label="Reset the round" className="grid h-11 w-11 place-items-center rounded-full bg-[var(--cp-well)] shadow-[inset_0_0_0_1px_var(--cp-line)] transition-colors hover:bg-[var(--cp-line)] disabled:opacity-40">
                <RotateCcw size={18} strokeWidth={1.8} aria-hidden="true" />
              </button>
              <button type="button" onClick={toggle} className="inline-flex h-12 min-w-[150px] items-center justify-center gap-2 rounded-full bg-[var(--cp-tone)] px-6 text-[15px] font-semibold text-[var(--cp-on)] shadow-[0_12px_24px_-12px_var(--cp-tone)] transition-[background-color,filter] duration-500 hover:brightness-105">
                {running ? <Pause size={18} strokeWidth={2} aria-hidden="true" /> : <Play size={18} strokeWidth={2} aria-hidden="true" />}
                {running ? "Pause" : left < total ? "Resume" : "Start"}
              </button>
              <button type="button" onClick={() => finish(false)} aria-label={`Skip to ${mode === "focus" ? "the break" : "focus"}`} className="grid h-11 w-11 place-items-center rounded-full bg-[var(--cp-well)] shadow-[inset_0_0_0_1px_var(--cp-line)] transition-colors hover:bg-[var(--cp-line)]">
                <SkipForward size={18} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* right: rounds, task, the week */}
          <div className="flex min-w-0 flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-semibold tracking-[-0.01em]">Focus session</h2>
                <p className="mt-0.5 text-[13px] text-muted-foreground">A long break after round {rounds}.</p>
              </div>
              <button type="button" aria-pressed={!muted} aria-label="Chime when a round ends" onClick={() => setMuted((m) => !m)} className="grid h-9 w-9 flex-none place-items-center rounded-full text-muted-foreground transition-colors hover:bg-[var(--cp-well)] hover:text-foreground">
                {muted ? <BellOff size={17} strokeWidth={1.8} aria-hidden="true" /> : <Bell size={17} strokeWidth={1.8} aria-hidden="true" />}
              </button>
            </div>

            <div className="flex gap-1.5" role="img" aria-label={`Round ${inCycle} of ${rounds}`}>
              {Array.from({ length: rounds }, (_, i) => {
                const k = i + 1, done = k < inCycle || (k === inCycle && mode !== "focus");
                return (
                  <span key={k} className="relative h-2 flex-1 overflow-hidden rounded-full bg-[var(--cp-well)] shadow-[inset_0_0_0_1px_var(--cp-line)]">
                    <motion.i className={`absolute inset-0 origin-left rounded-full bg-[var(--cp-focus)] ${k === inCycle && mode === "focus" && running ? "cp-now" : ""}`} initial={false} animate={{ scaleX: done ? 1 : k === inCycle && mode === "focus" ? 1 - prog : 0 }} transition={{ duration: 0.4, ease: "linear" }} />
                  </span>
                );
              })}
            </div>

            <label className="block">
              <span className="text-[12.5px] font-semibold text-muted-foreground">What are you working on?</span>
              <span className="cp-field mt-1.5 flex h-11 items-center gap-2 rounded-2xl bg-[var(--cp-well)] px-3.5">
                <Target size={17} strokeWidth={1.8} className="flex-none text-[var(--cp-tone-text)]" aria-hidden="true" />
                <input value={task} onChange={(e) => setTask(e.target.value)} maxLength={60} placeholder="Name the task" className="min-w-0 flex-1 bg-transparent text-[16px] font-medium placeholder:text-muted-foreground sm:text-[14px]" />
              </span>
            </label>

            <div className="flex flex-1 flex-col rounded-[20px] bg-[var(--cp-well)] p-4 shadow-[inset_0_0_0_1px_var(--cp-line)]">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-muted-foreground">Focus this week</span>
                <span className="text-[12.5px] font-semibold">{hm(weekTotal)} · {today} {today === 1 ? "round" : "rounds"} today</span>
              </div>
              <div className="relative mt-3 min-h-[130px] flex-1" onPointerLeave={() => setTip(null)}>
                <motion.div aria-hidden="true" className="absolute inset-x-0 z-[1] border-t border-dashed border-[var(--cp-focus-text)] opacity-60" style={{ bottom: `calc(20px + (100% - 20px) * ${dailyGoal / max})` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}>
                  <span className="absolute -top-[18px] right-0 text-[10.5px] font-semibold text-[var(--cp-focus-text)]">goal {hm(dailyGoal)}</span>
                </motion.div>
                <div className="absolute inset-0 grid grid-cols-7 gap-2" role="group" aria-label="Focus minutes, last 7 days">
                  {week.map((v, i) => {
                    const isToday = i === week.length - 1;
                    return (
                      <button key={i} type="button" className="group relative flex h-full flex-col items-center justify-end gap-1.5 rounded-lg" aria-label={`${isToday ? "Today" : labels[i]}: ${hm(v)}`} onPointerEnter={() => setTip(i)} onFocus={() => setTip(i)} onBlur={() => setTip(null)}>
                        <span className="relative flex w-full max-w-[26px] flex-1 items-end">
                          <motion.i
                            className={`block w-full rounded-[7px] ${isToday ? "bg-[var(--cp-focus)]" : "bg-[color-mix(in_oklab,var(--foreground)_16%,transparent)] group-hover:bg-[color-mix(in_oklab,var(--foreground)_26%,transparent)]"}`}
                            initial={{ height: 0 }}
                            animate={{ height: `${Math.max(3, (v / max) * 100)}%` }}
                            transition={{ duration: 0.7, ease: EASE, delay: 0.1 + i * 0.05 }}
                          />
                        </span>
                        <small className={`h-[14px] text-[11px] font-semibold leading-[14px] ${isToday ? "text-foreground" : "text-muted-foreground"}`}>{labels[i].slice(0, 2)}</small>
                      </button>
                    );
                  })}
                </div>
                <AnimatePresence>
                  {tip !== null && (
                    <motion.span
                      key="tip"
                      className="pointer-events-none absolute z-[2] -translate-x-1/2 whitespace-nowrap rounded-lg bg-foreground px-2 py-1 text-[11.5px] font-semibold text-background shadow-md"
                      style={{ left: `${((tip + 0.5) / 7) * 100}%`, bottom: `calc(26px + (100% - 20px) * ${Math.min(1, week[tip] / max)})` }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      {hm(week[tip])}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
