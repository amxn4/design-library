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
  ArrowRight,
  Check,
  CircleDollarSign,
  Minus,
  ReceiptText,
  RotateCcw,
  Undo2,
  Users,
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

export type SplitTone = "sky" | "violet" | "amber" | "emerald" | "rose" | "teal";

export type SplitPerson = {
  id: string;
  name: string;
  tone: SplitTone;
};

export type SplitItem = {
  id: string;
  label: string;
  amount: number;
  /** Person ids sharing the item. Empty means the item is not assigned yet. */
  assignedTo: string[];
};

export type ExpenseSplitterProps = React.ComponentProps<"div"> & {
  people: SplitPerson[];
  items: SplitItem[];
  taxRate?: number;
  currency?: string;
  title?: string;
  description?: string;
  onSettle?: (total: number) => void;
};

const TONES: Record<SplitTone, { dot: string; soft: string; text: string }> = {
  sky: { dot: "bg-sky-500", soft: "bg-sky-500/10 border-sky-500/30", text: "text-sky-600 dark:text-sky-300" },
  violet: { dot: "bg-violet-500", soft: "bg-violet-500/10 border-violet-500/30", text: "text-violet-600 dark:text-violet-300" },
  amber: { dot: "bg-amber-500", soft: "bg-amber-500/10 border-amber-500/30", text: "text-amber-600 dark:text-amber-300" },
  emerald: { dot: "bg-emerald-500", soft: "bg-emerald-500/10 border-emerald-500/30", text: "text-emerald-600 dark:text-emerald-300" },
  rose: { dot: "bg-rose-500", soft: "bg-rose-500/10 border-rose-500/30", text: "text-rose-600 dark:text-rose-300" },
  teal: { dot: "bg-teal-500", soft: "bg-teal-500/10 border-teal-500/30", text: "text-teal-600 dark:text-teal-300" },
};

const TIPS = [0, 10, 15, 20];

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function AnimatedMoney({
  value,
  currency,
  reduce,
  className,
}: {
  value: number;
  currency: string;
  reduce: boolean;
  className?: string;
}) {
  const formatter = React.useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }),
    [currency],
  );
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, (current) => formatter.format(current));

  React.useEffect(() => {
    if (reduce) {
      motionValue.set(value);
      return;
    }
    const controls = animate(motionValue, value, {
      type: "spring",
      stiffness: 180,
      damping: 28,
    });
    return () => controls.stop();
  }, [motionValue, reduce, value]);

  return <motion.span className={cn("tabular-nums", className)}>{text}</motion.span>;
}

export function ExpenseSplitter({
  people,
  items,
  taxRate = 8.25,
  currency = "USD",
  title = "Split the bill",
  description = "Assign each line to one or more people, pick a tip and see exactly who owes what before anyone reaches for a card.",
  onSettle,
  className,
  ...props
}: ExpenseSplitterProps) {
  const reduce = useHydratedReducedMotion();
  const [assignments, setAssignments] = React.useState<Record<string, string[]>>(() =>
    Object.fromEntries(items.map((item) => [item.id, item.assignedTo])),
  );
  const [tip, setTip] = React.useState(18);
  const [payerId, setPayerId] = React.useState(people[0]?.id ?? "");
  const [settled, setSettled] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const noticeTimer = React.useRef<number | null>(null);
  const tipRefs = React.useRef(new Map<number, HTMLButtonElement>());

  React.useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  const announce = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3600);
  };

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const tipAmount = (subtotal * tip) / 100;
  const taxAmount = (subtotal * taxRate) / 100;
  const total = subtotal + tipAmount + taxAmount;

  const shares = people.map((person) => {
    const base = items.reduce((sum, item) => {
      const assigned = assignments[item.id] ?? [];
      if (!assigned.includes(person.id) || assigned.length === 0) return sum;
      return sum + item.amount / assigned.length;
    }, 0);
    const weighted = subtotal > 0 ? base * (1 + (tipAmount + taxAmount) / subtotal) : 0;
    return { person, base, total: weighted };
  });

  const unassigned = items.filter((item) => (assignments[item.id] ?? []).length === 0);
  const payer = people.find((person) => person.id === payerId) ?? people[0];

  const toggleAssignment = (itemId: string, personId: string) => {
    if (settled) return;
    setAssignments((current) => {
      const list = current[itemId] ?? [];
      const next = list.includes(personId)
        ? list.filter((id) => id !== personId)
        : [...list, personId];
      return { ...current, [itemId]: next };
    });
  };

  const setItemSplit = (itemId: string, ids: string[]) => {
    if (settled) return;
    setAssignments((current) => ({ ...current, [itemId]: ids }));
    announce(
      ids.length === 0
        ? "Line is now unassigned."
        : `Line shared by ${ids.length} ${ids.length === 1 ? "person" : "people"}.`,
    );
  };

  const chooseTip = (value: number) => {
    if (settled) return;
    setTip(value);
    announce(value === 0 ? "Tip removed." : `Tip set to ${value} percent.`);
  };

  const onTipKey = (event: React.KeyboardEvent, value: number, index: number) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TIPS.length - 1;
    else if (event.key === "ArrowRight") next = index === TIPS.length - 1 ? 0 : index + 1;
    else next = index === 0 ? TIPS.length - 1 : index - 1;
    const target = TIPS[next] ?? value;
    chooseTip(target);
    tipRefs.current.get(target)?.focus();
  };

  const settle = () => {
    if (unassigned.length > 0) {
      announce("Assign every line before settling.");
      return;
    }
    setSettled(true);
    announce(
      payer
        ? `Bill settled. ${payer.name} is owed the shared amount.`
        : "Bill settled.",
    );
    onSettle?.(total);
  };

  const reset = () => {
    setAssignments(Object.fromEntries(items.map((item) => [item.id, item.assignedTo])));
    setTip(18);
    setPayerId(people[0]?.id ?? "");
    setSettled(false);
    announce("Split reset.");
  };

  return (
    <div
      data-slot="expense-splitter"
      data-total={total.toFixed(2)}
      data-unassigned={unassigned.length}
      data-settled={settled ? "true" : "false"}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <ReceiptText className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
            <p className="max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            Total with tip and tax
          </span>
          <AnimatedMoney value={total} currency={currency} reduce={reduce} className="text-xl font-semibold" />
          <span className="text-[10px] text-muted-foreground">
            {items.length} lines · tax {taxRate}% · tip {tip}%
          </span>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:items-start">
        <section className="min-w-0 rounded-xl border border-border bg-background" aria-label="Bill lines">
          <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
            <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold">
              <CircleDollarSign className="size-3.5 text-muted-foreground" aria-hidden="true" />
              Line items
            </h4>
            <span className="text-[10px] text-muted-foreground">
              Tap an initial to share or unshare a line
            </span>
          </div>

          <ul className="divide-y divide-border">
            {items.map((item) => {
              const assigned = assignments[item.id] ?? [];
              const isShared = assigned.length > 1;
              return (
                <li key={item.id} className="px-3 py-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{item.label}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {assigned.length === 0
                          ? "Unassigned"
                          : isShared
                            ? `Split ${assigned.length} ways · ${currency} ${(item.amount / assigned.length).toFixed(2)} each`
                            : `Paid by ${people.find((person) => person.id === assigned[0])?.name ?? "one person"}`}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums">
                      {currency} {item.amount.toFixed(2)}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {people.map((person) => {
                      const active = assigned.includes(person.id);
                      return (
                        <button
                          key={person.id}
                          type="button"
                          onClick={() => toggleAssignment(item.id, person.id)}
                          aria-pressed={active}
                          aria-label={`${active ? "Remove" : "Assign"} ${item.label} ${active ? "from" : "to"} ${person.name}`}
                          disabled={settled}
                          className={cn(
                            "grid size-7 place-items-center rounded-full border text-[10px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                            active
                              ? cn(TONES[person.tone].soft, TONES[person.tone].text, "scale-105")
                              : "border-border bg-background text-muted-foreground hover:bg-muted",
                          )}
                        >
                          {initials(person.name)}
                        </button>
                      );
                    })}
                    <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => setItemSplit(item.id, [])}
                      disabled={settled || assigned.length === 0}
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Minus className="size-2.5" aria-hidden="true" />
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setItemSplit(item.id, people.map((person) => person.id))}
                      disabled={settled}
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Users className="size-2.5" aria-hidden="true" />
                      Everyone
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {unassigned.length > 0 ? (
            <p className="border-t border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300">
              {unassigned.length} line{unassigned.length === 1 ? " is" : "s are"} still unassigned. The
              bill cannot be settled until every line has at least one person.
            </p>
          ) : null}
        </section>

        <section className="flex min-w-0 flex-col gap-3" aria-label="Split summary">
          <div className="rounded-xl border border-border bg-background p-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold">Tip</h4>
              <span className="text-[10px] text-muted-foreground">
                {currency} {tipAmount.toFixed(2)}
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label="Tip percentage"
              className="mt-2 grid grid-cols-4 gap-1 rounded-lg bg-muted p-0.5"
            >
              {TIPS.map((value, index) => {
                const selected = tip === value;
                return (
                  <button
                    key={value}
                    ref={(node) => {
                      if (node) tipRefs.current.set(value, node);
                      else tipRefs.current.delete(value);
                    }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    disabled={settled}
                    onClick={() => chooseTip(value)}
                    onKeyDown={(event) => onTipKey(event, value, index)}
                    className={cn(
                      "relative rounded-md px-2 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                      selected ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {selected ? (
                      <motion.span
                        layoutId={reduce ? undefined : "tip-pill"}
                        className="absolute inset-0 rounded-md bg-primary"
                        transition={{ type: "spring", stiffness: 320, damping: 30 }}
                      />
                    ) : null}
                    <span className="relative">{value === 0 ? "None" : `${value}%`}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-background p-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold">Who paid the bill</h4>
              <span className="text-[10px] text-muted-foreground">The others reimburse this person</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {people.map((person) => {
                const selected = payerId === person.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    disabled={settled}
                    onClick={() => {
                      setPayerId(person.id);
                      announce(`${person.name} paid the bill.`);
                    }}
                    aria-pressed={selected}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                      selected
                        ? cn(TONES[person.tone].soft, TONES[person.tone].text)
                        : "border-border text-muted-foreground hover:bg-muted",
                    )}
                  >
                    <span className={cn("size-1.5 rounded-full", TONES[person.tone].dot)} aria-hidden="true" />
                    {person.name}
                    {selected ? <Check className="size-3" aria-hidden="true" /> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <ul className="space-y-1.5">
            {shares.map(({ person, total: owed }) => {
              const percent = total > 0 ? (owed / total) * 100 : 0;
              const isPayer = person.id === payerId;
              return (
                <li
                  key={person.id}
                  className={cn(
                    "rounded-xl border p-2.5 transition-colors",
                    isPayer ? "border-primary/30 bg-primary/[0.04]" : "border-border bg-background",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <span
                        className={cn(
                          "grid size-6 place-items-center rounded-full border text-[9px] font-semibold",
                          TONES[person.tone].soft,
                          TONES[person.tone].text,
                        )}
                      >
                        {initials(person.name)}
                      </span>
                      <span className="truncate text-[11px] font-medium">{person.name}</span>
                      {isPayer ? (
                        <span className="rounded-full bg-primary/10 px-1.5 py-px text-[8px] font-semibold uppercase tracking-wide text-primary">
                          Paid
                        </span>
                      ) : null}
                    </span>
                    <AnimatedMoney value={owed} currency={currency} reduce={reduce} className="text-xs font-semibold" />
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className={cn("h-full rounded-full", TONES[person.tone].dot)}
                      animate={{ width: `${percent}%` }}
                      initial={false}
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 150, damping: 24 }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>

          <AnimatePresence initial={false}>
            {settled ? (
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
                className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3"
              >
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <Check className="size-3.5" aria-hidden="true" />
                  Settled — {payer?.name ?? "the payer"} covers the bill
                </p>
                <ul className="mt-2 space-y-1">
                  {shares
                    .filter(({ person }) => person.id !== payerId)
                    .map(({ person, total: owed }) => (
                      <li key={person.id} className="flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          {person.name}
                          <ArrowRight className="size-2.5" aria-hidden="true" />
                          {payer?.name ?? "payer"}
                        </span>
                        <span className="font-medium tabular-nums text-foreground">
                          {currency} {owed.toFixed(2)}
                        </span>
                      </li>
                    ))}
                </ul>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="flex items-center gap-2">
            {settled ? (
              <button
                type="button"
                onClick={() => {
                  setSettled(false);
                  announce("Bill reopened.");
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Undo2 className="size-3.5" aria-hidden="true" />
                Reopen bill
              </button>
            ) : (
              <button
                type="button"
                onClick={settle}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Check className="size-3.5" aria-hidden="true" />
                Settle up
              </button>
            )}
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </section>
      </div>

      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

export default ExpenseSplitter;
