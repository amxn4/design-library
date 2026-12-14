"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  ChevronDown,
  Landmark,
  Percent,
  RotateCcw,
  TrendingDown,
} from "lucide-react";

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

export type LoanRow = {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
};

export type LoanAmortizationProps = React.ComponentProps<"div"> & {
  defaultAmount?: number;
  defaultRate?: number;
  defaultYears?: number;
  defaultExtra?: number;
  currency?: string;
  title?: string;
  onApply?: (values: { amount: number; rate: number; years: number; extra: number }) => void;
};

function Money({
  value,
  reduce,
  currency,
  compact,
}: {
  value: number;
  reduce: boolean;
  currency: string;
  compact?: boolean;
}) {
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, (latest) => {
    const rounded = Math.round(latest);
    return `${currency}${rounded.toLocaleString("en-US")}`;
  });
  React.useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 0.5, ease: EASE });
    return () => controls.stop();
  }, [motionValue, reduce, value]);
  return (
    <motion.span
      className={cn("tabular-nums", compact && "text-base font-semibold")}
    >
      {text}
    </motion.span>
  );
}

function balancePath(
  rows: LoanRow[],
  totalMonths: number,
  amount: number,
  width: number,
  height: number,
) {
  if (rows.length === 0) return "";
  const step = width / Math.max(1, totalMonths - 1);
  const y = (balance: number) => height - (balance / Math.max(1, amount)) * height;
  return rows
    .map((row, index) => `${index === 0 ? "M" : "L"}${(index * step).toFixed(2)},${y(row.balance).toFixed(2)}`)
    .join(" ");
}

function BalanceChart({
  schedule,
  baseline,
  amount,
  extra,
  reduce,
  currency,
  months,
}: {
  schedule: LoanRow[];
  baseline: LoanRow[];
  amount: number;
  extra: number;
  reduce: boolean;
  currency: string;
  months: number;
}) {
  const width = 320;
  const height = 60;
  const clipId = React.useId().replace(/:/g, "");
  const totalMonths = Math.max(1, schedule.length, baseline.length);
  const current = balancePath(schedule, totalMonths, amount, width, height);
  const base = balancePath(baseline, totalMonths, amount, width, height);
  const payoffX = ((schedule.length - 1) / Math.max(1, totalMonths - 1)) * width;
  return (
    <div className="rounded-xl border p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold">
          <TrendingDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
          Balance over time
        </h3>
        <span className="text-[10px] tabular-nums text-muted-foreground">{durationLabel(months)}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="mt-2 h-16 w-full"
        role="img"
        aria-label={`Remaining balance falls to zero over ${durationLabel(months)}${
          extra > 0 ? ` with an extra ${currency}${extra} per month` : ""
        }`}
      >
        <defs>
          <clipPath id={clipId}>
            <motion.rect
              x={0}
              y={0}
              width={width}
              height={height}
              initial={reduce ? false : { width: 0 }}
              animate={{ width }}
              transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
            />
          </clipPath>
        </defs>
        {[0.25, 0.5, 0.75].map((fraction) => (
          <line
            key={fraction}
            x1={0}
            x2={width}
            y1={height * fraction}
            y2={height * fraction}
            className="stroke-border"
            strokeWidth={0.5}
            strokeDasharray="3 3"
          />
        ))}
        {extra > 0 ? (
          <path
            d={base}
            fill="none"
            className="stroke-muted-foreground/50"
            strokeWidth={1.2}
            strokeDasharray="4 3"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
        {extra > 0 ? (
          <line
            x1={payoffX}
            x2={payoffX}
            y1={0}
            y2={height}
            className="stroke-primary/30"
            strokeWidth={1}
            strokeDasharray="2 3"
            vectorEffect="non-scaling-stroke"
          />
        ) : null}
        <path
          d={current}
          fill="none"
          className="stroke-primary"
          strokeWidth={2}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          clipPath={`url(#${clipId})`}
        />
      </svg>
      <div className="mt-1 flex items-center justify-between gap-2 text-[9px] text-muted-foreground">
        <span>
          Start {currency}
          {amount.toLocaleString("en-US")}
        </span>
        {extra > 0 ? (
          <span className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <span className="h-px w-3 bg-primary" aria-hidden="true" />
              With extra
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-px w-3 border-t border-dashed border-muted-foreground/60" aria-hidden="true" />
              Without
            </span>
          </span>
        ) : null}
        <span>{extra > 0 ? "Baseline term" : "Paid off"}</span>
      </div>
    </div>
  );
}

function buildSchedule(amount: number, annualRate: number, years: number, extra: number): LoanRow[] {
  const monthlyRate = annualRate / 100 / 12;
  const basePayment =
    monthlyRate === 0
      ? amount / (years * 12)
      : (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -(years * 12)));
  const rows: LoanRow[] = [];
  let balance = amount;
  let month = 0;
  while (balance > 0.01 && month < years * 12 + 600) {
    month += 1;
    const interest = balance * monthlyRate;
    const principal = Math.min(balance, basePayment - interest + extra);
    balance = Math.max(0, balance - principal);
    rows.push({
      month,
      payment: principal + interest,
      principal,
      interest,
      balance,
    });
  }
  return rows;
}

function durationLabel(months: number) {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${rest} mo`;
  if (rest === 0) return `${years} yr`;
  return `${years} yr ${rest} mo`;
}

export function LoanAmortization({
  defaultAmount = 240000,
  defaultRate = 5.2,
  defaultYears = 25,
  defaultExtra = 0,
  currency = "$",
  title = "Loan planner",
  onApply,
  className,
  ...props
}: LoanAmortizationProps) {
  const reduce = useHydratedReducedMotion();
  const [amount, setAmount] = React.useState(defaultAmount);
  const [rate, setRate] = React.useState(defaultRate);
  const [years, setYears] = React.useState(defaultYears);
  const [extra, setExtra] = React.useState(defaultExtra);
  const [view, setView] = React.useState<"summary" | "schedule">("summary");
  const [page, setPage] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState("");

  const schedule = React.useMemo(
    () => buildSchedule(amount, rate, years, extra),
    [amount, rate, years, extra],
  );
  const baseline = React.useMemo(() => buildSchedule(amount, rate, years, 0), [amount, rate, years]);
  const monthlyPayment = schedule[0]?.payment ?? 0;
  const totalInterest = schedule.reduce((sum, row) => sum + row.interest, 0);
  const baselineInterest = baseline.reduce((sum, row) => sum + row.interest, 0);
  const interestSaved = Math.max(0, baselineInterest - totalInterest);
  const monthsSaved = Math.max(0, baseline.length - schedule.length);
  const principalShare = amount + totalInterest > 0 ? amount / (amount + totalInterest) : 0;
  const interestShare = 1 - principalShare;
  const months = schedule.length;

  const pageSize = 12;
  const pageCount = Math.max(1, Math.ceil(schedule.length / pageSize));
  const pageRows = schedule.slice(page * pageSize, page * pageSize + pageSize);

  React.useEffect(() => {
    setPage((current) => Math.min(current, pageCount - 1));
  }, [pageCount]);

  const update = <T,>(setter: React.Dispatch<React.SetStateAction<T>>, value: T) => {
    setter(value);
    setAnnouncement("Loan terms updated.");
  };

  const reset = () => {
    setAmount(defaultAmount);
    setRate(defaultRate);
    setYears(defaultYears);
    setExtra(defaultExtra);
    setPage(0);
    setView("summary");
    setAnnouncement("Loan planner reset to the default terms.");
  };

  return (
    <div
      data-slot="loan-amortization"
      data-view={view}
      data-months={months}
      data-amount={amount}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Landmark className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              Model the monthly cost, then see what an extra payment does to the interest.
            </p>
          </div>
        </div>
        <div className="flex rounded-lg border bg-muted/30 p-0.5 text-[11px] font-medium">
          {(
            [
              ["summary", "Summary"],
              ["schedule", "Schedule"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={cn(
                "rounded-md px-2.5 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                view === id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            { label: "Loan amount", value: amount, min: 50000, max: 800000, step: 5000, set: setAmount, suffix: currency },
            { label: "Interest rate", value: rate, min: 0.1, max: 15, step: 0.1, set: setRate, suffix: "%" },
            { label: "Term", value: years, min: 5, max: 30, step: 1, set: setYears, suffix: " yr" },
            { label: "Extra monthly", value: extra, min: 0, max: 2000, step: 25, set: setExtra, suffix: currency },
          ] as const
        ).map((field) => (
          <div key={field.label} className="flex flex-col gap-1 rounded-xl border bg-background p-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`loan-${field.label}`} className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                {field.label}
              </label>
              <span className="text-xs font-semibold tabular-nums">
                {field.suffix === currency
                  ? `${currency}${field.value.toLocaleString("en-US")}`
                  : `${field.value}${field.suffix}`}
              </span>
            </div>
            <input
              id={`loan-${field.label}`}
              type="range"
              min={field.min}
              max={field.max}
              step={field.step}
              value={field.value}
              aria-label={`${field.label} slider`}
              onChange={(event) => update(field.set, Number(event.target.value))}
              className="h-1.5 w-full cursor-pointer accent-[var(--primary)] dark:[color-scheme:dark]"
            />
            <input
              type="number"
              min={field.min}
              max={field.max}
              step={field.step}
              value={field.value}
              aria-label={`${field.label} exact value`}
              onChange={(event) => {
                const next = Number(event.target.value);
                if (Number.isFinite(next)) update(field.set, Math.max(field.min, Math.min(field.max, next)));
              }}
              className="rounded-md border bg-card px-2 py-1 text-right text-[11px] tabular-nums dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-4">
        {[
          { label: "Monthly payment", value: monthlyPayment, tone: "text-foreground" },
          { label: "Total interest", value: totalInterest, tone: "text-amber-600 dark:text-amber-300" },
          { label: "Payoff", value: numberLabel(months), tone: "text-sky-600 dark:text-sky-300" },
          { label: "Interest saved", value: interestSaved, tone: "text-emerald-600 dark:text-emerald-300" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border bg-muted/20 px-3 py-2">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{stat.label}</p>
            <p className={cn("mt-0.5 text-sm font-semibold", stat.tone)}>
              {typeof stat.value === "number" ? (
                stat.label === "Payoff" ? (
                  <span>{stat.value}</span>
                ) : (
                  <Money value={stat.value} reduce={reduce} currency={currency} />
                )
              ) : (
                stat.value
              )}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span>
            Cost split{" "}
            <span className="font-semibold text-foreground">
              {(principalShare * 100).toFixed(0)}% principal
            </span>
          </span>
          <span className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
              Principal {(principalShare * 100).toFixed(0)}%
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-amber-400" aria-hidden="true" />
              Interest {(interestShare * 100).toFixed(0)}%
            </span>
          </span>
        </div>
        <div className="flex h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <motion.span
            className="h-full bg-primary"
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${principalShare * 100}%` }}
            transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
          />
          <span className="h-full flex-1 bg-amber-400" />
        </div>
        {monthsSaved > 0 ? (
          <p className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-300">
            <TrendingDown className="size-3.5" aria-hidden="true" />
            An extra {currency}
            {extra} per month saves {currency}
            {Math.round(interestSaved).toLocaleString("en-US")} and {durationLabel(monthsSaved)}.
          </p>
        ) : (
          <p className="text-[11px] text-muted-foreground">
            Add an extra monthly payment to compare the savings.
          </p>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {view === "summary" ? (
          <motion.div
            key="summary"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="grid gap-2 sm:grid-cols-2"
          >
            <div className="rounded-xl border p-3">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold">
                <Percent className="size-3.5 text-muted-foreground" aria-hidden="true" />
                What you pay
              </h3>
              <dl className="mt-2 flex flex-col gap-1 text-[11px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Principal</dt>
                  <dd className="font-medium">
                    <Money value={amount} reduce={reduce} currency={currency} />
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Interest over the term</dt>
                  <dd className="font-medium text-amber-600 dark:text-amber-300">
                    <Money value={totalInterest} reduce={reduce} currency={currency} />
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-t pt-1">
                  <dt className="font-medium">Total repaid</dt>
                  <dd className="font-semibold">
                    <Money value={amount + totalInterest} reduce={reduce} currency={currency} />
                  </dd>
                </div>
              </dl>
            </div>
            <div className="rounded-xl border p-3">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold">
                <CalendarClock className="size-3.5 text-muted-foreground" aria-hidden="true" />
                Payoff at a glance
              </h3>
              <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                The loan closes after <span className="font-semibold text-foreground">{months}</span>{" "}
                monthly payments, or {durationLabel(months)}. With no extra payment you would pay{" "}
                <span className="font-semibold text-foreground">
                  {currency}
                  {Math.round(baselineInterest).toLocaleString("en-US")}
                </span>{" "}
                in interest.
              </p>
            </div>
            <div className="sm:col-span-2">
              <BalanceChart
                schedule={schedule}
                baseline={baseline}
                amount={amount}
                extra={extra}
                reduce={reduce}
                currency={currency}
                months={months}
              />
            </div>
          </motion.div>
        ) : null}

        {view === "schedule" ? (
          <motion.div
            key="schedule"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-2"
          >
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full min-w-[30rem] border-collapse text-[11px]">
                <caption className="sr-only">Monthly amortization schedule</caption>
                <thead>
                  <tr className="bg-muted/50 text-left text-muted-foreground">
                    <th scope="col" className="px-2 py-1.5 font-medium">Month</th>
                    <th scope="col" className="px-2 py-1.5 text-right font-medium">Payment</th>
                    <th scope="col" className="px-2 py-1.5 text-right font-medium">Principal</th>
                    <th scope="col" className="px-2 py-1.5 text-right font-medium">Interest</th>
                    <th scope="col" className="px-2 py-1.5 text-right font-medium">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((row) => (
                    <tr key={row.month} className="border-t tabular-nums">
                      <td className="px-2 py-1.5">{row.month}</td>
                      <td className="px-2 py-1.5 text-right">{currency}{Math.round(row.payment).toLocaleString("en-US")}</td>
                      <td className="px-2 py-1.5 text-right">{currency}{Math.round(row.principal).toLocaleString("en-US")}</td>
                      <td className="px-2 py-1.5 text-right text-amber-600 dark:text-amber-300">
                        {currency}{Math.round(row.interest).toLocaleString("en-US")}
                      </td>
                      <td className="px-2 py-1.5 text-right font-medium">{currency}{Math.round(row.balance).toLocaleString("en-US")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((current) => Math.max(0, current - 1))}
                className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 font-medium disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ArrowLeft className="size-3" aria-hidden="true" />
                Previous
              </button>
              <span className="text-muted-foreground">
                Page {page + 1} of {pageCount} · {months} months
              </span>
              <button
                type="button"
                disabled={page >= pageCount - 1}
                onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
                className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 font-medium disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Next
                <ArrowRight className="size-3" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset terms
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setExtra(0);
              setAnnouncement("Extra payment removed.");
            }}
            className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1.5 text-[11px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronDown className="size-3.5" aria-hidden="true" />
            No extra payment
          </button>
          <button
            type="button"
            onClick={() => {
              setAnnouncement(
                `Loan applied: ${currency}${amount.toLocaleString("en-US")} at ${rate}% over ${years} years.`,
              );
              onApply?.({ amount, rate, years, extra });
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Apply terms
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

function numberLabel(months: number) {
  return durationLabel(months);
}

export default LoanAmortization;
