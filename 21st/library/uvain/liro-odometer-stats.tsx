"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { motion, useInView, useReducedMotion } from "framer-motion";

/* Liro System · OdometerStats. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */


/* ==================================================== odometer-stats == */

/* ==========================================================================
   Odometer Stats

   Numbers that roll into place like a mechanical counter — each digit on
   its own wheel, the ones settling first and the larger places after.

     <Odometer value={2431} />
     <Odometer value={0.9998} format={{ style: "percent", maximumFractionDigits: 2 }} />

   The decisions inside it:

     Formatting is the browser's. Pass `Intl.NumberFormat` options and a
     locale: currency, percent, compact ("1.3M"), grouping — the wheels
     roll under whatever the formatter produces, so "$1,284,000" and
     "1,28 Mio. €" are both right without a line of custom code.

     It never jitters. Every wheel is one fixed-width tabular digit, so a
     value rolling from 1,999 to 2,000 does not shuffle its neighbours, and
     a value that grows a digit grows it on the left, where it belongs.

     It rolls the way the number moved. Up rolls up, down rolls down, by
     the short way through the digits it actually changes. A screen reader
     hears the final number once, not every wheel. It starts the first time
     it is seen; reduced motion shows the number at rest.
   ========================================================================== */

export interface OdometerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  value: number;
  /** `Intl.NumberFormat` options. Default plain grouping. */
  format?: Intl.NumberFormatOptions;
  /** Locale for the format. Default the reader's. */
  locale?: string;
  /** Roll from zero the first time it scrolls into view. Default true. */
  fromZero?: boolean;
}

export const Odometer = React.forwardRef<HTMLSpanElement, OdometerProps>(function Odometer(
  { value, format, locale, fromZero = true, className, ...rest },
  forwarded,
) {
  const local = React.useRef<HTMLSpanElement | null>(null);
  const reduced = useReducedMotion();
  const seen = useInView(local, { once: true, amount: 0.6 });
  const fmt = React.useMemo(() => new Intl.NumberFormat(locale, format), [locale, JSON.stringify(format)]);

  const ready = !fromZero || seen || reduced;
  const shown = ready ? value : 0;
  const label = fmt.format(value);
  /* Before it is seen, show the same shape with every digit at zero, so
     every wheel exists from the start and all of them roll in. */
  const text = ready ? label : label.replace(/\d/g, "0");

  /* Direction: compare with the last value shown. */
  const prev = React.useRef(shown);
  const dir = shown >= prev.current ? 1 : -1;
  React.useEffect(() => {
    prev.current = shown;
  }, [shown]);

  /* Key the wheels from the right so the ones place stays the ones place
     when the number grows a digit. */
  const chars = Array.from(text);
  let digitIndex = 0;
  const keyed = chars
    .slice()
    .reverse()
    .map((ch) => {
      const isDigit = /\d/.test(ch);
      const key = isDigit ? `d${digitIndex++}` : `s${digitIndex}-${ch}`;
      return { ch, isDigit, key, place: digitIndex };
    })
    .reverse();

  return (
    <span
      ref={(el) => {
        local.current = el;
        if (typeof forwarded === "function") forwarded(el);
        else if (forwarded) forwarded.current = el;
      }}
      data-odometer=""
      role="img"
      aria-label={label}
      className={cn("inline-flex items-start tabular-nums", className)}
      {...rest}
    >
      {keyed.map((c) =>
        c.isDigit ? (
          <Wheel key={c.key} digit={Number(c.ch)} dir={dir} delay={reduced ? 0 : (c.place - 1) * 0.06} still={!!reduced} />
        ) : (
          <span key={c.key} aria-hidden className="inline-block h-[1em] leading-none whitespace-pre">
            {c.ch}
          </span>
        ),
      )}
    </span>
  );
});

function Wheel({ digit, dir, delay, still }: { digit: number; dir: number; delay: number; still: boolean }) {
  /* A strip of 0–9 three times over, so a roll can always go the way the
     number moved without running off the end. */
  const [pos, setPos] = React.useState(10 + digit);
  const [snap, setSnap] = React.useState(false);
  const last = React.useRef(digit);
  React.useEffect(() => {
    if (digit === last.current) return;
    setSnap(false);
    setPos((p) => {
      const cur = ((p % 10) + 10) % 10;
      let step = digit - cur;
      if (dir > 0 && step < 0) step += 10;
      if (dir < 0 && step > 0) step -= 10;
      let next = p + step;
      if (next < 0 || next > 29) next = 10 + digit;
      return next;
    });
    last.current = digit;
  }, [digit, dir]);

  return (
    <span aria-hidden className="relative inline-block h-[1em] w-[1ch] overflow-hidden leading-none">
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col"
        initial={false}
        animate={{ y: `${-pos}em` }}
        transition={still || snap ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 20, mass: 0.9, delay }}
        onAnimationComplete={() => {
          /* Re-centre on the middle strip in one frame, so the next roll
             always has room to go either way. Same digit, so no visible jump. */
          if (pos < 10 || pos > 19) {
            setSnap(true);
            setPos(10 + (((pos % 10) + 10) % 10));
          }
        }}
      >
        {Array.from({ length: 30 }, (_, i) => (
          <span key={i} className="block h-[1em] text-center leading-none">
            {i % 10}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/* ------------------------------------------------------------------ stats -- */

export interface Stat {
  label: string;
  value: number;
  format?: Intl.NumberFormatOptions;
  /** A short line under the label. */
  note?: string;
}

export interface OdometerStatsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  stats: Stat[];
  locale?: string;
}

/** A row of stats, each an odometer. Lays out against its own width. */
export const OdometerStats = React.forwardRef<HTMLDivElement, OdometerStatsProps>(function OdometerStats(
  { stats, locale, className, ...rest },
  ref,
) {
  return (
    <div ref={ref} data-odometer-stats="" className={cn("@container grid", className)} {...rest}>
      <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-[18px] bg-border shadow-[0_1px_2px_rgb(0_0_0/0.05),0_24px_60px_-28px_rgb(0_0_0/0.25)] ring-1 ring-border [corner-shape:squircle] @min-[520px]:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse gap-2 bg-card px-6 py-6">
            <dt className="text-[12.5px] text-muted-foreground">
              {s.label}
              {s.note && <span className="block text-[12px] text-muted-foreground/70">{s.note}</span>}
            </dt>
            <dd className="flex h-[1em] text-[30px] leading-none font-medium tracking-[-0.03em] text-foreground">
              <Odometer value={s.value} format={s.format} locale={locale} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
});

export { OdometerStats as Component };
export default OdometerStats;
