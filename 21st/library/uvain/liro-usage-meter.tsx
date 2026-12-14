"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import { Clock } from "lucide-react";

/* Liro System · UsageMeter. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const FONT_STACK =
  'var(--font-sans, "Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif)';

const TYPE = {
  /** Card and dialog headings. */
  title: 15,
  /** Row titles, button labels, body text. */
  body: 13,
  /** Descriptions under a title. Same size as body, ink 2. */
  sub: 13,
  /** Table cells. */
  dense: 13,
  /** Metadata: timestamps, file sizes, counts. */
  meta: 12,
  /** Chips, pills, column heads, labels. */
  chip: 12,
  /** Uppercase section labels. */
  micro: 11,
  /**
   * The one number a component exists to show: seats used, the total due,
   * the charge a plan change will make. Exactly one per component, never a
   * heading.
   */
  figure: 27,
} as const;

const SQUIRCLE = "[corner-shape:squircle]";

const TRAY =
  "rounded-[16px] p-1.5 [corner-shape:squircle] bg-[var(--tray,#f0f0f0)] dark:bg-[var(--tray,#0e0e10)]";

const TRAY_CARD =
  "rounded-[10px] [corner-shape:squircle] bg-card shadow-[var(--edge)]";

const FLAT_CARD =
  "overflow-hidden rounded-[12px] [corner-shape:squircle] bg-card shadow-[var(--edge)]";

const STRIP = {
  layered: "flex min-h-11 items-center justify-between gap-3 px-3 pt-1.5 pb-0.5",
  flat: "flex min-h-11 items-center justify-between gap-3 border-t border-border/70 bg-foreground/[0.02] px-4 py-2",
} as const;

type Look = "layered" | "flat";

const EDGE = "ring-1 ring-inset ring-border";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const SOFT = { type: "spring", stiffness: 300, damping: 30 } as const;

const DANGER = {
  text: "text-red-700 dark:text-red-400",
  bg: "bg-destructive-soft",
  edge: "ring-1 ring-inset ring-destructive/20",
  solid: "bg-red-600 text-white hover:bg-red-600/90 dark:bg-red-600/60 dark:hover:bg-red-600/70",
} as const;

const HELD = {
  text: "text-amber-700 dark:text-amber-300",
  bg: "bg-amber-500/15",
  edge: "ring-1 ring-inset ring-amber-500/20",
  solid: "bg-amber-500 text-white hover:bg-amber-500/90",
  /** The raw fill, for meters and dots where a text colour is the wrong tool. */
  fill: "bg-amber-500",
} as const;

/* -------------------------------------------------------------------------- */
/*  Money                                                                       */
/*                                                                              */
/*  Every amount in the billing components is an integer count of the          */
/*  currency's minor unit — cents, pence, paise. `8900` is $89.00.              */
/*                                                                              */
/*  Floats are not allowed near an invoice. 0.1 + 0.2 is 0.30000000000000004,   */
/*  and the place that shows up is the receipt: a line that says $105.02 and    */
/*  a total that says $105.01. A billing kit that ships that arithmetic has     */
/*  lost the argument it exists to make.                                        */
/*                                                                              */
/*  So the type is `Cents`, the formatter takes `Cents`, and a buyer wiring     */
/*  real data in who passes `89.00` gets a number four orders of magnitude      */
/*  wrong on the first render — loud, obvious, and caught in development,       */
/*  instead of off by a penny in production.                                    */
/* -------------------------------------------------------------------------- */

/**
 * An integer amount in the currency's minor unit.
 *
 * Branded rather than a bare `number` would be stricter, but it would make
 * every literal in a buyer's code need a cast, and the realistic mistake —
 * passing dollars instead of cents — is caught by the first render anyway.
 */
type Cents = number;

/**
 * Currencies whose minor unit is not a hundredth.
 *
 * Most are 2. These are the exceptions a buyer is plausibly going to meet;
 * `Intl` knows the rest, but asking it on every render costs a formatter
 * construction, so the common case is answered from this table.
 */
const MINOR_DIGITS: Record<string, number> = {
  JPY: 0,
  KRW: 0,
  VND: 0,
  CLP: 0,
  ISK: 0,
  BHD: 3,
  KWD: 3,
  OMR: 3,
  JOD: 3,
  TND: 3,
};

function digitsFor(currency: string) {
  return MINOR_DIGITS[currency.toUpperCase()] ?? 2;
}

/**
 * Formatters are expensive to build and cheap to reuse. A table of invoices
 * renders the same currency forty times; this builds it once.
 */
const cache = new Map<string, Intl.NumberFormat>();

function formatter(currency: string, locale: string, compact: boolean) {
  const key = `${locale}|${currency}|${compact ? 1 : 0}`;
  let f = cache.get(key);
  if (!f) {
    const digits = digitsFor(currency);
    f = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: compact ? 0 : digits,
      maximumFractionDigits: digits,
    });
    cache.set(key, f);
  }
  return f;
}

interface FormatMoneyOptions {
  /** ISO 4217. Default `USD`. Take it from the invoice, never from the viewer's locale. */
  currency?: string;
  /** BCP 47. Default `en-US`. Controls separators and symbol placement only. */
  locale?: string;
  /**
   * Drop a zero fractional part: `$89` rather than `$89.00`.
   *
   * For prices on a plan picker, where the round number is the point. Never on
   * an invoice or a receipt, where the cents are the evidence.
   */
  compact?: boolean;
}

/**
 * `8900` → `"$89.00"`.
 *
 * The currency is a parameter and not inferred from the locale on purpose: a
 * customer in Germany looking at a USD invoice must see dollars. Formatting
 * money in the viewer's currency is how a €89 plan gets shown to someone as
 * $89, which is a different price.
 */
function formatMoney(
  cents: Cents,
  { currency = "USD", locale = "en-US", compact = false }: FormatMoneyOptions = {},
) {
  const units = cents / 10 ** digitsFor(currency);
  const whole = Number.isInteger(units);
  return formatter(currency, locale, compact && whole).format(units);
}

/**
 * Proration for a plan change taken part-way through a period.
 *
 * (new − old) × remaining ÷ total, rounded to the nearest minor unit. A
 * downgrade returns a negative number, which is a credit — the component
 * decides how to word that; this only does the arithmetic.
 *
 * Rounded once, at the end. Rounding the daily rate first and multiplying
 * after accumulates error that shows up as a cent's disagreement with the
 * processor's own figure, and that cent is what a customer emails about.
 */
function prorate(
  fromPrice: Cents,
  toPrice: Cents,
  daysRemaining: number,
  daysInPeriod: number,
): Cents {
  if (daysInPeriod <= 0) return 0;
  return Math.round(((toPrice - fromPrice) * daysRemaining) / daysInPeriod);
}

/**
 * Tax on an amount, rounded half-up to the minor unit.
 *
 * Rate as a fraction: `0.18`, not `18`.
 */
function taxOn(cents: Cents, rate: number): Cents {
  return Math.round(cents * rate);
}

/* ======================================================= usage-meter == */

/* ==========================================================================
   UsageMeter

   Metered consumption against the allowance — and what it will cost at this
   rate by the end of the period.

   A usage meter that shows only what has been used is answering the wrong
   question. 52% on the 27th of the month is comfortable; 52% on the 9th is an
   overage bill on its way, and the bar looks identical in both. The number a
   customer needs is not "how much so far" but "where does this end", so the
   meter projects: today's run rate, carried to the end of the period, drawn
   as a dashed extension of the bar, with the included allowance marked where
   it falls and the cost of crossing it stated as money.

   The projection is deliberately simple — a straight line from the average so
   far. It is labelled as a projection, it moves every day, and it is right
   often enough to be worth more than the alternative, which is no estimate
   and a surprise on the invoice.

   This is units: calls, minutes, gigabytes. Seats are counted by Seat Usage
   in Bundle 02, and the two are kept apart on purpose — a seat is a person
   with a name, a call is a number, and a meter that mixes them explains
   neither.
   ========================================================================== */

/* ---------------------------------------------------------------- types -- */

export interface UsageMeterProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** What is being counted, plural: "API calls", "build minutes", "GB stored". */
  unit: string;
  included: number;
  used: number;
  /** Where today is in the period, for the run rate. */
  day: number;
  daysInPeriod: number;
  /** Display strings. The component formats no dates. */
  periodLabel?: string;
  periodEnd: string;
  /**
   * The day the allowance runs out at the current rate, if it will — computed
   * by the buyer's app, which owns the calendar. Drawn on the meter.
   */
  crossesOn?: string;
  /** The overage rate: `{ per: 1000, price: 20 }` is $0.20 per 1,000. */
  overage?: { per: number; price: Cents };
  currency?: string;
  locale?: string;
  title?: string;
  /** Optional quiet action, e.g. "Compare plans". */
  action?: { label: string; onClick: () => void };
  /** Layered sets it in a tray, the heading above the card and the status in the strip below. Flat is one card. Flat is the default. */
  look?: Look;
}

/* ------------------------------------------------------------ component -- */

export const UsageMeter = React.forwardRef<HTMLDivElement, UsageMeterProps>(function UsageMeter(
  {
    unit,
    included,
    used,
    day,
    daysInPeriod,
    periodLabel,
    periodEnd,
    crossesOn,
    overage,
    currency = "USD",
    locale = "en-US",
    title = "Usage",
    action,
    look = "flat",
    className,
    style,
    ...rest
  },
  ref,
) {
  const reduce = useReducedMotion();

  const perDay = day > 0 ? used / day : 0;
  const projected = Math.round(perDay * daysInPeriod);
  const overNow = Math.max(0, used - included);
  const overProjected = Math.max(0, projected - included);
  const cost = overage ? Math.round((overProjected / overage.per) * overage.price) : 0;

  /* The scale is whichever is larger — the allowance or where this ends — so
     a projection past the limit is drawn past the limit, not clamped at it. */
  const scale = Math.max(included, projected, used) * 1.04;
  const pct = (n: number) => `${(n / scale) * 100}%`;

  const compact = React.useMemo(
    () => new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }),
    [locale],
  );
  const full = React.useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const m = (c: Cents) => formatMoney(c, { currency, locale });

  const state: "over" | "heading" | "fine" = overNow > 0 ? "over" : overProjected > 0 ? "heading" : "fine";

  const tray = look === "layered";

  return (
    <div
      ref={ref}
      {...rest}
      data-look={look}
      style={{ fontFamily: FONT_STACK, ...style }}
      className={cn("flex w-full max-w-[440px] flex-col text-foreground antialiased", tray ? TRAY : FLAT_CARD, className)}
    >
      {/* ------------------------------------------------------ header -- */}
      <div className={cn("flex items-center justify-between gap-3", tray ? "px-3 pt-2 pb-3" : "px-4 pt-4")}>
        <span className="font-medium tracking-[-0.01em] text-foreground" style={{ fontSize: TYPE.title }}>
          {title}
        </span>
      </div>

      <div className={cn("flex flex-col gap-3 p-4", tray && TRAY_CARD)}>
        {/* -------------------------------------------------- the count -- */}
        <div className="flex items-baseline gap-2">
          <span
            className={cn(
              "font-medium tracking-[-0.02em] tabular-nums",
              state === "over" ? DANGER.text : "text-foreground",
            )}
            style={{ fontSize: TYPE.figure }}
          >
            {compact.format(used)}
          </span>
          <span className="text-muted-foreground"style={{ fontSize: TYPE.sub }}>
            of {compact.format(included)} {unit}
          </span>
        </div>

        {/* -------------------------------------------------- the meter -- */}
        <div className="flex flex-col gap-1.5">
          <div className="relative h-[10px]">
            {/* track */}
            <div className="absolute inset-0 rounded-full bg-muted" />

            {/* projection: where this ends at today's rate, dashed because it
                has not happened */}
            <motion.div
              aria-hidden="true"
              className={cn(
                "absolute inset-y-0 left-0 rounded-full",
                state === "fine" ? "text-muted-foreground" : state === "heading" ? "text-amber-700 dark:text-amber-300" : "text-destructive/60",
              )}
              style={{
                backgroundImage:
                  "repeating-linear-gradient(-45deg, currentColor 0 3px, transparent 3px 6px)",
              }}
              initial={false}
              animate={{ width: pct(Math.max(projected, used)) }}
              transition={reduce ? { duration: 0 } : SOFT}
            />

            {/* used so far, solid */}
            <motion.div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 rounded-full bg-primary"
              initial={false}
              animate={{ width: pct(Math.min(used, included)) }}
              transition={reduce ? { duration: 0 } : SOFT}
            />
            {overNow > 0 && (
              <motion.div
                aria-hidden="true"
                className="absolute inset-y-0 rounded-r-full bg-red-600"
                style={{ left: pct(included) }}
                initial={false}
                animate={{ width: pct(overNow) }}
                transition={reduce ? { duration: 0 } : SOFT}
              />
            )}

            {/* the allowance, marked where it falls */}
            <span
              aria-hidden="true"
              className="absolute -top-[4px] h-[18px] w-[2px] -translate-x-1/2 rounded-full bg-primary"
              style={{ left: pct(included) }}
            />
          </div>

          {/* labels under the meter, aligned to what they name */}
          <div className="relative h-4" style={{ fontSize: TYPE.micro }}>
            <span className="absolute left-0 text-muted-foreground tabular-nums">Used</span>
            {/* Centred on the marker, sliding to right-aligned as the marker
                nears the end of the track, so the label never leaves the card. */}
            <span
              className="absolute whitespace-nowrap text-foreground tabular-nums"
              style={{
                left: pct(included),
                transform: `translateX(-${50 + 50 * Math.min(1, Math.max(0, (included / scale - 0.7) / 0.26))}%)`,
              }}
            >
              {compact.format(included)} included
            </span>
          </div>
        </div>

        {/* ------------------------------------------------ the figures -- */}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border/50 pt-3">
          {[
            { k: "Daily average", v: compact.format(Math.round(perDay)) },
            { k: `Projected by ${periodEnd}`, v: compact.format(projected), tone: state !== "fine" },
            overage
              ? {
                  k: "Overage rate",
                  v: `${m(overage.price)} per ${full.format(overage.per)}`,
                }
              : null,
            overage
              ? {
                  k: "Projected overage",
                  v: cost > 0 ? m(cost) : "None",
                  tone: cost > 0,
                }
              : null,
          ]
            .filter(Boolean)
            .map((row) => (
              <div key={row!.k} className="flex flex-col gap-0.5">
                <dt className="text-muted-foreground"style={{ fontSize: TYPE.meta }}>
                  {row!.k}
                </dt>
                <dd
                  className={cn(
                    "font-medium tabular-nums",
                    row!.tone
                      ? state === "over"
                        ? DANGER.text
                        : HELD.text
                      : "text-foreground",
                  )}
                  style={{ fontSize: TYPE.body }}
                >
                  {row!.v}
                </dd>
              </div>
            ))}
        </dl>

        {/* ------------------------------------------------- the sentence -- */}
        {/* Always present, so the card keeps one height as usage moves: calm
            in the healthy case, amber when heading over, red once over. Two
            lines are reserved so a sentence that wraps does not jump it. */}
        <div
          className={cn(
            "flex items-start gap-2 rounded-[12px] px-3 py-2.5 transition-colors",
            state === "over" ? cn(DANGER.bg, DANGER.edge) : state === "heading" ? cn(HELD.bg, HELD.edge) : "bg-muted",
            SQUIRCLE,
          )}
        >
          <Clock
            aria-hidden="true"
            className={cn(
              "mt-[1px] size-[14px] shrink-0",
              state === "over" ? DANGER.text : state === "heading" ? HELD.text : "text-[var(--muted-foreground-2)]",
            )}
          />
          <p
            className={cn("min-h-[2lh]", state === "over" ? DANGER.text : state === "heading" ? HELD.text : "text-[var(--muted-foreground-2)]")}
            style={{ fontSize: TYPE.meta }}
          >
            {state === "over" ? (
              <>
                Over the allowance by {full.format(overNow)} {unit}
                {overage ? `, ${m(Math.round((overNow / overage.per) * overage.price))} so far` : ""}. At
                this rate the period ends at {compact.format(projected)}
                {overage ? `, about ${m(cost)} over` : ""}.
              </>
            ) : state === "heading" ? (
              <>
                At this rate you reach {compact.format(projected)} by {periodEnd}
                {crossesOn ? `, crossing the allowance on ${crossesOn}` : ""}
                {overage ? `, about ${m(cost)} over` : ""}.
              </>
            ) : (
              <>
                At this rate you reach {compact.format(projected)} by {periodEnd}, inside the{" "}
                {compact.format(included)} allowance.
              </>
            )}
          </p>
        </div>

      </div>

      {/* The strip: where in the period this is, and the one thing to do. */}
      <div className={STRIP[look]}>
        <span className="min-w-0 truncate tabular-nums text-muted-foreground" style={{ fontSize: TYPE.dense }}>
          {periodLabel ? `${periodLabel} · ` : ""}day {day} of {daysInPeriod}
        </span>
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className={cn(FOCUS,
              "h-8 shrink-0 rounded-[8px] px-2.5 font-medium text-[var(--muted-foreground-2)] transition-colors hover:bg-foreground/[0.05] hover:text-foreground",
              SQUIRCLE,
            )}
            style={{ fontSize: TYPE.dense }}
          >
            {action.label}
          </button>
        )}
      </div>
    </div>
  );
});

export { UsageMeter as Component };
export default UsageMeter;
