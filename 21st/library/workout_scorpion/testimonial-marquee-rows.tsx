"use client";

import * as React from "react";

export type Testimonial = {
  name: string;
  role: string;
  quote: string;
};

const defaultItems: Testimonial[] = [
  { name: "Aida K.", role: "Founder, Studio North", quote: "We replaced three plugins with this. The page finally feels fast." },
  { name: "Marat S.", role: "Frontend lead", quote: "Clean code, sane props, dark mode just works. Dropped it in within ten minutes." },
  { name: "Elena V.", role: "Product designer", quote: "Exactly the level of polish I'd design myself, without the handoff pain." },
  { name: "Timur B.", role: "Indie hacker", quote: "Shipped my landing page over a weekend. Conversions went up the next week." },
  { name: "Nurlan A.", role: "CTO, Fintech startup", quote: "Accessible by default, which saved us a whole audit round." },
  { name: "Dana M.", role: "Freelance developer", quote: "My clients think I spent days on this section. I didn't." },
];

const FONT_CSS = "@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap');";
const FONT = { fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif" };

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Card({ t }: { t: Testimonial }) {
  return (
    <figure className="relative w-72 shrink-0 overflow-hidden rounded-3xl border border-white/15 bg-white/[0.08] p-5 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:w-80">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-red-500/60 to-transparent"
      />
      <blockquote className="text-sm leading-relaxed text-white/85">“{t.quote}”</blockquote>
      <figcaption className="mt-4 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-red-400/40 bg-red-600/80 text-xs font-semibold text-white backdrop-blur-md"
        >
          {initials(t.name)}
        </span>
        <span className="flex flex-col">
          <span className="text-sm font-semibold text-white">{t.name}</span>
          <span className="text-xs text-red-400">{t.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

function Row({ items, reverse, speed }: { items: Testimonial[]; reverse?: boolean; speed: number }) {
  // Repeat short lists so one track is always wider than the viewport.
  const filled = React.useMemo(() => {
    if (items.length === 0) return items;
    const out: Testimonial[] = [];
    while (out.length < 8) out.push(...items);
    return out;
  }, [items]);

  return (
    <div className="group flex overflow-hidden py-2">
      {[0, 1].map((copy) => (
        <div
          key={copy}
          aria-hidden={copy === 1}
          className="tm-track flex shrink-0 gap-4 pr-4 group-hover:[animation-play-state:paused]"
          style={{
            animation: "tm-scroll " + speed + "s linear infinite",
            animationDirection: reverse ? "reverse" : "normal",
          }}
        >
          {filled.map((t, i) => (
            <Card key={copy + "-" + i} t={t} />
          ))}
        </div>
      ))}
    </div>
  );
}

export type TestimonialMarqueeProps = {
  title?: string;
  subtitle?: string;
  items?: Testimonial[];
  speed?: number;
  rows?: 1 | 2;
  /** Render the built-in gradient backdrop. Turn off if you place it over your own colorful background. */
  backdrop?: boolean;
};

const css =
  "@keyframes tm-scroll { from { transform: translateX(0); } to { transform: translateX(-100%); } }" +
  "@media (prefers-reduced-motion: reduce) { .tm-track { animation: none !important; } }";

export function TestimonialMarquee({
  title = "Loved by builders",
  subtitle = "Hover to pause. Real feedback goes here.",
  items = defaultItems,
  speed = 40,
  rows = 2,
  backdrop = true,
}: TestimonialMarqueeProps) {
  const half = Math.ceil(items.length / 2);
  const rowA = rows === 2 ? items.slice(0, half) : items;
  const rowB = items.slice(half);

  return (
    <section style={FONT} className="relative isolate w-full overflow-hidden py-20 text-white">
      <style>{FONT_CSS + css}</style>
      {backdrop ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-neutral-950">
          <div className="absolute -left-24 top-1/3 h-96 w-96 rounded-full bg-red-600/45 blur-3xl" />
          <div className="absolute left-1/2 top-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-neutral-400/15 blur-3xl" />
          <div className="absolute -right-24 top-10 h-96 w-96 rounded-full bg-red-700/35 blur-3xl" />
        </div>
      ) : null}
      <div className="relative px-4 text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
        <p className="mt-3 text-neutral-300">{subtitle}</p>
      </div>
      <div
        className="relative mt-12 flex flex-col gap-2"
        style={{
          maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
        }}
      >
        <Row items={rowA} speed={speed} />
        {rows === 2 && rowB.length > 0 ? <Row items={rowB} speed={speed * 1.15} reverse /> : null}
      </div>
    </section>
  );
}

export default TestimonialMarquee;
