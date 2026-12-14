"use client";

import * as React from "react";

export type Stat = {
  value: number;
  label: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
};

const defaultStats: Stat[] = [
  { value: 12000, suffix: "+", label: "Developers using it" },
  { value: 99.9, suffix: "%", decimals: 1, label: "Uptime last 12 months" },
  { value: 2.4, prefix: "$", suffix: "M", decimals: 1, label: "Processed for customers" },
  { value: 48, suffix: "h", label: "Average time to launch" },
];

const FONT_CSS = "@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap');";
const FONT = { fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif" };

function useInView<T extends Element>(once = true) {
  const ref = React.useRef<T | null>(null);
  const [inView, setInView] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);
  return { ref, inView };
}

export function NumberTicker({
  value,
  decimals = 0,
  duration = 1600,
  start,
}: {
  value: number;
  decimals?: number;
  duration?: number;
  start: boolean;
}) {
  const [current, setCurrent] = React.useState(0);

  React.useEffect(() => {
    if (!start) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setCurrent(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCurrent(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, value, duration]);

  return (
    <>
      {current.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
    </>
  );
}

export type StatsSectionProps = {
  eyebrow?: string;
  title?: string;
  stats?: Stat[];
  duration?: number;
  /** Render the built-in gradient backdrop. Turn off if you place it over your own colorful background. */
  backdrop?: boolean;
};

export function StatsSection({
  eyebrow = "By the numbers",
  title = "Trusted by teams that ship fast",
  stats = defaultStats,
  duration = 1600,
  backdrop = true,
}: StatsSectionProps) {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <section style={FONT} className="relative isolate w-full overflow-hidden px-4 py-20 text-white">
      <style>{FONT_CSS}</style>
      {backdrop ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-neutral-950">
          <div className="absolute left-[8%] top-1/2 h-80 w-80 rounded-full bg-red-600/45 blur-3xl" />
          <div className="absolute left-1/2 top-0 h-80 w-96 -translate-x-1/2 rounded-full bg-neutral-400/15 blur-3xl" />
          <div className="absolute right-[10%] top-[40%] h-80 w-80 rounded-full bg-red-700/35 blur-3xl" />
        </div>
      ) : null}
      <div ref={ref} className="relative mx-auto max-w-5xl">
        <p className="mx-auto w-fit rounded-full border border-red-500/40 bg-red-600/15 px-3 py-1 text-xs font-medium uppercase tracking-widest text-red-400 backdrop-blur-md">
          {eyebrow}
        </p>
        <h2 className="mt-4 text-center text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>

        <dl className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="relative flex flex-col gap-2 overflow-hidden rounded-3xl border border-white/15 bg-white/[0.08] p-6 shadow-2xl shadow-black/20 backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:bg-white/[0.12] sm:p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-red-500/70 to-transparent"
              />
              <dd className="text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">
                <span className="text-red-500">{s.prefix}</span>
                <NumberTicker value={s.value} decimals={s.decimals} duration={duration} start={inView} />
                <span className="text-red-500">{s.suffix}</span>
              </dd>
              <dt className="text-sm text-neutral-400">{s.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default StatsSection;
