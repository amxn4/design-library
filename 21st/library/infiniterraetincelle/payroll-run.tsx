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
  Banknote,
  Check,
  FileText,
  RotateCcw,
  Search,
  Users,
  Wallet,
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

export type PayrollEmployee = {
  id: string;
  name: string;
  role: string;
  rate: number;
  hours: number;
  overtime: number;
  bonus: number;
};

export type PayrollRunProps = React.ComponentProps<"div"> & {
  employees: PayrollEmployee[];
  period: string;
  taxRate?: number;
  currency?: string;
  title?: string;
  onApprove?: (payload: { totalNet: number; employees: number }) => void;
};

type Entry = { hours: number; overtime: number; bonus: number };

function Money({ value, reduce, currency, className }: { value: number; reduce: boolean; currency: string; className?: string }) {
  const motionValue = useMotionValue(value);
  const text = useTransform(
    motionValue,
    (latest) => `${currency}${Math.round(latest).toLocaleString("en-US")}`,
  );
  React.useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 0.45, ease: EASE });
    return () => controls.stop();
  }, [motionValue, reduce, value]);
  return <motion.span className={cn("tabular-nums", className)}>{text}</motion.span>;
}

export function PayrollRun({
  employees,
  period,
  taxRate = 0.22,
  currency = "$",
  title = "Payroll run",
  onApprove,
  className,
  ...props
}: PayrollRunProps) {
  const reduce = useHydratedReducedMotion();
  const [entries, setEntries] = React.useState<Record<string, Entry>>(() =>
    Object.fromEntries(
      employees.map((employee) => [
        employee.id,
        { hours: employee.hours, overtime: employee.overtime, bonus: employee.bonus },
      ]),
    ),
  );
  const [selected, setSelected] = React.useState<Set<string>>(
    () => new Set(employees.map((employee) => employee.id)),
  );
  const [step, setStep] = React.useState<"review" | "approve" | "done">("review");
  const [query, setQuery] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const firstRender = React.useRef(true);

  React.useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const rows = employees.map((employee) => {
    const entry = entries[employee.id] ?? {
      hours: employee.hours,
      overtime: employee.overtime,
      bonus: employee.bonus,
    };
    const gross = employee.rate * entry.hours + employee.rate * 1.5 * entry.overtime + entry.bonus;
    const tax = gross * taxRate;
    return { employee, entry, gross, tax, net: gross - tax, included: selected.has(employee.id) };
  });

  const included = rows.filter((row) => row.included);
  const totalGross = included.reduce((sum, row) => sum + row.gross, 0);
  const totalTax = included.reduce((sum, row) => sum + row.tax, 0);
  const totalNet = included.reduce((sum, row) => sum + row.net, 0);
  const totalHours = included.reduce((sum, row) => sum + row.entry.hours + row.entry.overtime, 0);
  const totalRegular = included.reduce((sum, row) => sum + row.employee.rate * row.entry.hours, 0);
  const totalOvertime = included.reduce((sum, row) => sum + row.employee.rate * 1.5 * row.entry.overtime, 0);
  const totalBonus = included.reduce((sum, row) => sum + row.entry.bonus, 0);
  const visible = rows.filter(
    (row) =>
      row.employee.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      row.employee.role.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const setEntry = (id: string, patch: Partial<Entry>) => {
    setEntries((current) => ({
      ...current,
      [id]: {
        ...(current[id] ?? { hours: 0, overtime: 0, bonus: 0 }),
        ...patch,
      },
    }));
  };

  const toggleAll = () => {
    setSelected((current) =>
      current.size === employees.length ? new Set() : new Set(employees.map((employee) => employee.id)),
    );
  };

  const approve = () => {
    setStep("done");
    setAnnouncement(`Payroll approved: ${currency}${Math.round(totalNet).toLocaleString("en-US")} net for ${included.length} people.`);
    onApprove?.({ totalNet, employees: included.length });
  };

  const reset = () => {
    setEntries(
      Object.fromEntries(
        employees.map((employee) => [
          employee.id,
          { hours: employee.hours, overtime: employee.overtime, bonus: employee.bonus },
        ]),
      ),
    );
    setSelected(new Set(employees.map((employee) => employee.id)));
    setStep("review");
    setQuery("");
    setAnnouncement("Payroll run reset to imported timesheets.");
  };

  return (
    <div
      data-slot="payroll-run"
      data-step={step}
      data-net={Math.round(totalNet)}
      data-selected={selected.size}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Wallet className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {period} · imported hours · tax at {(taxRate * 100).toFixed(0)}%
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="rounded-lg border bg-muted/30 px-2.5 py-1.5 text-right">
            <p className="text-[9px] uppercase tracking-wide text-muted-foreground">People</p>
            <p className="text-sm font-semibold">{included.length}</p>
          </div>
          <div className="rounded-lg border bg-muted/30 px-2.5 py-1.5 text-right">
            <p className="text-[9px] uppercase tracking-wide text-muted-foreground">Hours</p>
            <p className="text-sm font-semibold tabular-nums">{totalHours}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-40 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search people or roles"
            aria-label="Search payroll employees"
            className="w-full rounded-lg border bg-background py-1.5 pl-8 pr-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <button
          type="button"
          onClick={toggleAll}
          className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2 py-1.5 text-[11px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Users className="size-3.5" aria-hidden="true" />
          {selected.size === employees.length ? "Clear selection" : "Select everyone"}
        </button>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {step === "review" ? (
          <motion.div
            key="review"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : undefined}
            className="flex flex-col gap-2"
          >
            <div className="hidden overflow-x-auto rounded-xl border sm:block">
            <table className="w-full min-w-[44rem] border-collapse text-[11px]">
              <caption className="sr-only">Payroll entries for {period}</caption>
              <thead>
                <tr className="bg-muted/50 text-left text-muted-foreground">
                  <th scope="col" className="w-8 px-2 py-2"><span className="sr-only">Include</span></th>
                  <th scope="col" className="px-2 py-2 font-medium">Person</th>
                  <th scope="col" className="px-2 py-2 text-right font-medium">Hours</th>
                  <th scope="col" className="px-2 py-2 text-right font-medium">Overtime</th>
                  <th scope="col" className="px-2 py-2 text-right font-medium">Bonus</th>
                  <th scope="col" className="px-2 py-2 text-right font-medium">Gross</th>
                  <th scope="col" className="px-2 py-2 text-right font-medium">Net</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr
                    key={row.employee.id}
                    className={cn(
                      "border-t align-middle transition-colors",
                      !row.included && "opacity-45",
                    )}
                  >
                    <td className="px-2 py-1.5">
                      <input
                        type="checkbox"
                        checked={row.included}
                        onChange={() => {
                          setSelected((current) => {
                            const next = new Set(current);
                            if (next.has(row.employee.id)) next.delete(row.employee.id);
                            else next.add(row.employee.id);
                            return next;
                          });
                        }}
                        aria-label={`Include ${row.employee.name} in this run`}
                        className="size-3.5 accent-[var(--primary)] dark:[color-scheme:dark]"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <span className="flex flex-col">
                        <span className="font-medium">{row.employee.name}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {row.employee.role} · {currency}
                          {row.employee.rate}/hr
                        </span>
                      </span>
                    </td>
                    <td className="px-2 py-1.5 text-right">
                      <input
                        type="number"
                        min={0}
                        max={240}
                        step={0.5}
                        value={row.entry.hours}
                        onChange={(event) => setEntry(row.employee.id, { hours: Math.max(0, Number(event.target.value) || 0) })}
                        aria-label={`Hours for ${row.employee.name}`}
                        className="w-14 rounded border bg-background px-1 py-0.5 text-right tabular-nums dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-right">
                      <input
                        type="number"
                        min={0}
                        max={80}
                        step={0.5}
                        value={row.entry.overtime}
                        onChange={(event) => setEntry(row.employee.id, { overtime: Math.max(0, Number(event.target.value) || 0) })}
                        aria-label={`Overtime hours for ${row.employee.name}`}
                        className="w-12 rounded border bg-background px-1 py-0.5 text-right tabular-nums dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-right">
                      <input
                        type="number"
                        min={0}
                        step={25}
                        value={row.entry.bonus}
                        onChange={(event) => setEntry(row.employee.id, { bonus: Math.max(0, Number(event.target.value) || 0) })}
                        aria-label={`Bonus for ${row.employee.name}`}
                        className="w-16 rounded border bg-background px-1 py-0.5 text-right tabular-nums dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-right tabular-nums">
                      {currency}{Math.round(row.gross).toLocaleString("en-US")}
                    </td>
                    <td className="px-2 py-1.5 text-right font-semibold tabular-nums">
                      {currency}{Math.round(row.net).toLocaleString("en-US")}
                    </td>
                  </tr>
                ))}
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">
                      No one matches “{query}”.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
            </div>

            <ul className="flex flex-col gap-2 sm:hidden">
              {visible.map((row) => (
                <li
                  key={row.employee.id}
                  className={cn(
                    "rounded-xl border p-3 transition-colors",
                    !row.included && "opacity-60",
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={row.included}
                      onChange={() => {
                        setSelected((current) => {
                          const next = new Set(current);
                          if (next.has(row.employee.id)) next.delete(row.employee.id);
                          else next.add(row.employee.id);
                          return next;
                        });
                      }}
                      aria-label={`Include ${row.employee.name} in this run`}
                      className="mt-0.5 size-4 shrink-0 accent-[var(--primary)] dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate text-xs font-semibold">{row.employee.name}</span>
                          <span className="truncate text-[10px] text-muted-foreground">
                            {row.employee.role} · {currency}
                            {row.employee.rate}/hr
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold tabular-nums">
                          {currency}
                          {Math.round(row.net).toLocaleString("en-US")}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        <label className="flex flex-col gap-0.5 text-[9px] uppercase tracking-wide text-muted-foreground">
                          Hours
                          <input
                            type="number"
                            min={0}
                            max={240}
                            step={0.5}
                            value={row.entry.hours}
                            onChange={(event) => setEntry(row.employee.id, { hours: Math.max(0, Number(event.target.value) || 0) })}
                            aria-label={`Hours for ${row.employee.name} mobile`}
                            className="w-full rounded-md border bg-background px-1.5 py-1 text-right text-[11px] tabular-nums dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </label>
                        <label className="flex flex-col gap-0.5 text-[9px] uppercase tracking-wide text-muted-foreground">
                          Overtime
                          <input
                            type="number"
                            min={0}
                            max={80}
                            step={0.5}
                            value={row.entry.overtime}
                            onChange={(event) => setEntry(row.employee.id, { overtime: Math.max(0, Number(event.target.value) || 0) })}
                            aria-label={`Overtime hours for ${row.employee.name} mobile`}
                            className="w-full rounded-md border bg-background px-1.5 py-1 text-right text-[11px] tabular-nums dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </label>
                        <label className="flex flex-col gap-0.5 text-[9px] uppercase tracking-wide text-muted-foreground">
                          Bonus
                          <input
                            type="number"
                            min={0}
                            step={25}
                            value={row.entry.bonus}
                            onChange={(event) => setEntry(row.employee.id, { bonus: Math.max(0, Number(event.target.value) || 0) })}
                            aria-label={`Bonus for ${row.employee.name} mobile`}
                            className="w-full rounded-md border bg-background px-1.5 py-1 text-right text-[11px] tabular-nums dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </label>
                      </div>
                      <p className="flex items-center justify-between gap-2 text-[10px] text-muted-foreground tabular-nums">
                        <span>Gross {currency}{Math.round(row.gross).toLocaleString("en-US")}</span>
                        <span>Withheld {currency}{Math.round(row.tax).toLocaleString("en-US")}</span>
                      </p>
                    </div>
                  </div>
                </li>
              ))}
              {visible.length === 0 ? (
                <li className="rounded-xl border border-dashed px-3 py-8 text-center text-xs text-muted-foreground">
                  No one matches “{query}”.
                </li>
              ) : null}
            </ul>
          </motion.div>
        ) : null}

        {step === "approve" ? (
          <motion.div
            key="approve"
            initial={reduce ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
            className="flex flex-col gap-3"
          >
            <h3 ref={headingRef} tabIndex={-1} className="rounded-md text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Approve the run
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div className="rounded-xl border bg-muted/20 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Regular</p>
                <p className="text-sm font-semibold"><Money value={totalRegular} reduce={reduce} currency={currency} /></p>
              </div>
              <div className="rounded-xl border bg-muted/20 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Overtime</p>
                <p className="text-sm font-semibold text-sky-600 dark:text-sky-300">
                  <Money value={totalOvertime} reduce={reduce} currency={currency} />
                </p>
              </div>
              <div className="rounded-xl border bg-muted/20 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Bonuses</p>
                <p className="text-sm font-semibold text-violet-600 dark:text-violet-300">
                  <Money value={totalBonus} reduce={reduce} currency={currency} />
                </p>
              </div>
              <div className="rounded-xl border bg-muted/20 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Gross</p>
                <p className="text-sm font-semibold"><Money value={totalGross} reduce={reduce} currency={currency} /></p>
              </div>
              <div className="rounded-xl border bg-muted/20 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Withheld</p>
                <p className="text-sm font-semibold text-amber-600 dark:text-amber-300">
                  <Money value={totalTax} reduce={reduce} currency={currency} />
                </p>
              </div>
              <div className="rounded-xl border bg-muted/20 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Net pay</p>
                <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-300">
                  <Money value={totalNet} reduce={reduce} currency={currency} />
                </p>
              </div>
            </div>
            <ul className="max-h-44 overflow-y-auto rounded-xl border text-[11px]">
              {included.map((row) => (
                <li key={row.employee.id} className="flex items-center justify-between gap-2 border-b px-3 py-1.5 last:border-b-0">
                  <span className="flex items-center gap-1.5">
                    <Check className="size-3 text-emerald-500" aria-hidden="true" />
                    {row.employee.name}
                  </span>
                  <span className="tabular-nums">{currency}{Math.round(row.net).toLocaleString("en-US")}</span>
                </li>
              ))}
            </ul>
            <p className="rounded-lg bg-muted/40 px-3 py-2 text-[11px] leading-4 text-muted-foreground">
              Approving locks the timesheet for this period and queues {included.length} payslips.
              {selected.size < employees.length
                ? ` ${employees.length - selected.size} people stay out of this run.`
                : ""}
            </p>
          </motion.div>
        ) : null}

        {step === "done" ? (
          <motion.div
            key="done"
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-8 text-center"
          >
            <span className="grid size-10 place-items-center rounded-full bg-emerald-500 text-white">
              <FileText className="size-5" aria-hidden="true" />
            </span>
            <h3 ref={headingRef} tabIndex={-1} className="rounded-md text-sm font-semibold text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-emerald-300">
              Payroll approved
            </h3>
            <p className="max-w-sm text-xs leading-5 text-muted-foreground">
              {included.length} payslips queued for {period}. Net pay totals{" "}
              {currency}
              {Math.round(totalNet).toLocaleString("en-US")} with{" "}
              {currency}
              {Math.round(totalTax).toLocaleString("en-US")} withheld.
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <button
          type="button"
          onClick={step === "approve" ? () => setStep("review") : reset}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {step === "approve" ? (
            <>
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back to timesheets
            </>
          ) : (
            <>
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset run
            </>
          )}
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            Net <span className="font-semibold text-foreground"><Money value={totalNet} reduce={reduce} currency={currency} /></span>
          </span>
          {step === "review" ? (
            <button
              type="button"
              disabled={selected.size === 0}
              onClick={() => setStep("approve")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Banknote className="size-3.5" aria-hidden="true" />
              Continue
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
          {step === "approve" ? (
            <button
              type="button"
              onClick={approve}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Check className="size-3.5" aria-hidden="true" />
              Approve payroll
            </button>
          ) : null}
          {step === "done" ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              New run
            </button>
          ) : null}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default PayrollRun;
