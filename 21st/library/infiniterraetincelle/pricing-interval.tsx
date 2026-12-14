"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Sparkles } from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type PricingInterval = "monthly" | "yearly";

export type PricingPlan = {
  id: string;
  name: string;
  description?: string;
  /** Price per month when billed monthly. */
  monthly: number;
  /** Price per month when billed yearly. */
  yearly: number;
  /** Feature lines shown with a check. */
  features: string[];
  /** Emphasise this plan. */
  highlighted?: boolean;
  /** Overrides the default "Most popular" badge. */
  badge?: string;
  /** Overrides the default call-to-action label. */
  ctaLabel?: string;
};

export type PricingIntervalProps = Omit<
  React.ComponentProps<"div">,
  "onSelect"
> & {
  /** Three plans work best, but any number is accepted. */
  plans: PricingPlan[];
  /** Heading above the plans. */
  title?: string;
  /** Sentence under the heading. */
  description?: string;
  /** Interval selected on first render. @default "monthly" */
  defaultInterval?: PricingInterval;
  /** Currency symbol rendered before the amount. @default "$" */
  currency?: string;
  /** BCP 47 locale used by the number formatter. @default "en-US" */
  locale?: string;
  /** Note under a monthly price. @default "Billed monthly" */
  monthlyNote?: string;
  /** Note under a yearly price. @default "Per month, billed yearly" */
  yearlyNote?: string;
  /** Optional saving badge shown next to the yearly option. */
  yearlyDiscount?: number;
  /** Called when the interval changes. */
  onIntervalChange?: (interval: PricingInterval) => void;
  /** Called when a plan is selected. */
  onSelect?: (plan: PricingPlan, interval: PricingInterval) => void;
  /** Optional row of reassurance under the plans. */
  footnote?: React.ReactNode;
};

const OPTIONS: { id: PricingInterval; label: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

function IntervalToggle({
  value,
  onChange,
  discount,
  reduce,
  groupId,
}: {
  value: PricingInterval;
  onChange: (interval: PricingInterval) => void;
  discount?: number;
  reduce: boolean;
  groupId: string;
}) {
  const refs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const move = (event: React.KeyboardEvent, current: PricingInterval) => {
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight" &&
      event.key !== "ArrowUp" &&
      event.key !== "ArrowDown"
    ) {
      return;
    }
    event.preventDefault();
    const next: PricingInterval = current === "monthly" ? "yearly" : "monthly";
    onChange(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role="radiogroup"
        aria-label="Billing interval"
        className="relative inline-flex rounded-lg bg-muted p-1"
      >
        {OPTIONS.map((option) => {
          const selected = value === option.id;
          return (
            <button
              key={option.id}
              ref={(node) => {
                refs.current[option.id] = node;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(option.id)}
              onKeyDown={(event) => move(event, option.id)}
              className={cn(
                "relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors outline-none",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-muted",
                selected
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {selected ? (
                <motion.span
                  layoutId={`pricing-pill-${groupId}`}
                  className="absolute inset-0 rounded-md bg-background shadow-sm"
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 34 }
                  }
                />
              ) : null}
              <span className="relative z-10">{option.label}</span>
            </button>
          );
        })}
      </div>
      {discount !== undefined && discount > 0 ? (
        <motion.span
          key={`discount-${value}`}
          initial={reduce ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
          className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400"
        >
          <Sparkles className="size-3" aria-hidden="true" />
          Save {discount}%
        </motion.span>
      ) : null}
    </div>
  );
}

/**
 * A pricing table with an animated monthly and yearly switcher, per-plan prices
 * that slide between intervals, staggered feature lists, an emphasised plan,
 * savings badges and a reassurance row. The interval control is a keyboard
 * radio group; every animation is skipped when the visitor prefers reduced
 * motion.
 *
 * @requires react, motion/react, lucide-react
 */
export function PricingInterval({
  plans,
  title,
  description,
  defaultInterval = "monthly",
  currency = "$",
  locale = "en-US",
  monthlyNote = "Billed monthly",
  yearlyNote = "Per month, billed yearly",
  yearlyDiscount,
  onIntervalChange,
  onSelect,
  footnote,
  className,
  ...props
}: PricingIntervalProps) {
  const reduce = useHydratedReducedMotion();
  const groupId = React.useId().replace(/[^a-zA-Z0-9-]/g, "");
  const [interval, setIntervalValue] = React.useState<PricingInterval>(
    defaultInterval,
  );

  const formatter = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }),
    [locale],
  );

  const changeInterval = (next: PricingInterval) => {
    setIntervalValue(next);
    onIntervalChange?.(next);
  };

  return (
    <div
      data-slot="pricing-interval"
      data-interval={interval}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-6 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-8",
        className,
      )}
      {...props}
    >
      <p className="sr-only" aria-live="polite">
        Billing interval: {interval === "monthly" ? "monthly" : "yearly"}. Prices
        updated.
      </p>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex max-w-md flex-col gap-1.5">
          {title ? (
            <h3 className="text-xl font-semibold tracking-[-0.02em]">{title}</h3>
          ) : null}
          {description ? (
            <p className="text-sm leading-5 text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        <IntervalToggle
          value={interval}
          onChange={changeInterval}
          discount={yearlyDiscount}
          reduce={reduce}
          groupId={groupId}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => {
          const price = interval === "monthly" ? plan.monthly : plan.yearly;
          const badge = plan.badge ?? (plan.highlighted ? "Most popular" : null);
          const saving =
            interval === "yearly" && plan.monthly > plan.yearly
              ? Math.round((1 - plan.yearly / plan.monthly) * 100)
              : 0;

          return (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col gap-5 rounded-xl border p-5 transition-[transform,box-shadow,border-color] duration-200",
                "hover:-translate-y-0.5 hover:shadow-md",
                plan.highlighted
                  ? "border-primary/40 bg-primary/[0.03] shadow-sm ring-1 ring-primary/[0.15]"
                  : "border-border bg-background",
              )}
            >
              {badge ? (
                <span
                  className={cn(
                    "absolute -top-2.5 left-5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                    plan.highlighted
                      ? "bg-primary text-primary-foreground"
                      : "border bg-card text-muted-foreground",
                  )}
                >
                  {plan.highlighted ? (
                    <Sparkles className="size-3" aria-hidden="true" />
                  ) : null}
                  {badge}
                </span>
              ) : null}

              <div className="flex flex-col gap-1">
                <h4 className="text-sm font-semibold">{plan.name}</h4>
                {plan.description ? (
                  <p className="text-xs leading-5 text-muted-foreground">
                    {plan.description}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-end gap-1">
                  <span className="relative flex h-11 overflow-hidden text-4xl font-semibold tracking-[-0.04em]">
                    <span className="mr-0.5 text-xl font-medium text-muted-foreground">
                      {currency}
                    </span>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={`${plan.id}-${interval}`}
                        initial={
                          reduce ? false : { y: 14, opacity: 0, filter: "blur(4px)" }
                        }
                        animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                        exit={
                          reduce
                            ? { opacity: 0 }
                            : { y: -14, opacity: 0, filter: "blur(4px)" }
                        }
                        transition={{
                          duration: reduce ? 0 : 0.3,
                          ease: EASE,
                        }}
                        className="tabular-nums"
                      >
                        {formatter.format(price)}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                  <span className="pb-1.5 text-sm text-muted-foreground">
                    /mo
                  </span>
                </div>
                <div className="flex min-h-5 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  <span>
                    {interval === "monthly" ? monthlyNote : yearlyNote}
                  </span>
                  {saving > 0 ? (
                    <motion.span
                      initial={reduce ? false : { opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
                      className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-medium text-emerald-600 dark:text-emerald-400"
                    >
                      Save {saving}%
                    </motion.span>
                  ) : null}
                </div>
              </div>

              <ul className="flex flex-1 flex-col gap-2.5">
                {plan.features.map((feature, index) => (
                  <motion.li
                    key={`${plan.id}-${interval}-${feature}`}
                    initial={reduce ? false : { opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: reduce ? 0 : 0.28,
                      delay: reduce ? 0 : index * 0.035,
                      ease: EASE,
                    }}
                    className="flex items-start gap-2 text-sm"
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full",
                        plan.highlighted
                          ? "bg-primary/[0.15] text-primary"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Check className="size-3" aria-hidden="true" />
                    </span>
                    <span className="leading-5">{feature}</span>
                  </motion.li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => onSelect?.(plan, interval)}
                className={cn(
                  "inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  plan.highlighted
                    ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
                    : "border bg-background hover:bg-muted",
                )}
              >
                {plan.ctaLabel ?? `Choose ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {footnote ? (
        <div className="border-t pt-4 text-xs text-muted-foreground">
          {footnote}
        </div>
      ) : null}
    </div>
  );
}

export default PricingInterval;
