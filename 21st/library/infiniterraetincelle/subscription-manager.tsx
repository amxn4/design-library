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
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  Minus,
  Plus,
  Receipt,
  RotateCcw,
  Sparkles,
  Undo2,
  Users,
  X,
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

export type BillingCycle = "monthly" | "annual";
export type SubscriptionStatus = "active" | "canceled" | "past_due";

export type SubscriptionPlan = {
  id: string;
  name: string;
  tagline: string;
  monthly: number;
  annual: number;
  seatsIncluded: number;
  seatPrice: number;
  features: string[];
  highlight?: boolean;
};

export type UsageMetric = {
  id: string;
  label: string;
  used: number;
  limit: number;
  unit: string;
};

export type SubscriptionInvoice = {
  id: string;
  date: string;
  amount: number;
  status: "paid" | "due" | "refunded";
};

export type SubscriptionManagerProps = React.ComponentProps<"div"> & {
  plans: SubscriptionPlan[];
  currentPlanId: string;
  initialSeats: number;
  usage: UsageMetric[];
  invoices: SubscriptionInvoice[];
  renewsOn: string;
  currency?: string;
  /** Card shown in the billing summary. @default { brand: "Visa", last4: "4242", expires: "08/28" } */
  paymentMethod?: { brand: string; last4: string; expires: string };
  title?: string;
  description?: string;
  /** Surface style: "plain" drops the card frame and "glass" adds a translucent backdrop. @default "card" */
  variant?: "card" | "plain" | "glass";
  /** Billing cycle selected on mount. @default "monthly" */
  defaultCycle?: BillingCycle;
  /** Plan highlighted on mount. Defaults to the current plan. */
  defaultSelectedPlanId?: string;
  onUpdate?: (planId: string, seats: number, cycle: BillingCycle) => void;
};

const INVOICE_STATUS: Record<SubscriptionInvoice["status"], string> = {
  paid: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  due: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300",
  refunded: "border-border bg-muted text-muted-foreground",
};

function AnimatedMoney({ value, currency, reduce }: { value: number; currency: string; reduce: boolean }) {
  const formatter = React.useMemo(
    () => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }),
    [currency],
  );
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, (current) => formatter.format(current));

  React.useEffect(() => {
    if (reduce) {
      motionValue.set(value);
      return;
    }
    const controls = animate(motionValue, value, { type: "spring", stiffness: 170, damping: 26 });
    return () => controls.stop();
  }, [motionValue, reduce, value]);

  return <motion.span className="tabular-nums">{text}</motion.span>;
}

export function SubscriptionManager({
  plans,
  currentPlanId,
  initialSeats,
  usage,
  invoices,
  renewsOn,
  currency = "USD",
  paymentMethod = { brand: "Visa", last4: "4242", expires: "08/28" },
  title = "Subscription",
  description,
  variant = "card",
  defaultCycle = "monthly",
  defaultSelectedPlanId,
  onUpdate,
  className,
  ...props
}: SubscriptionManagerProps) {
  const reduce = useHydratedReducedMotion();
  const [currentPlan, setCurrentPlan] = React.useState(currentPlanId);
  const [currentSeats, setCurrentSeats] = React.useState(initialSeats);
  const [currentCycle, setCurrentCycle] = React.useState<BillingCycle>(defaultCycle);
  const [selectedPlan, setSelectedPlan] = React.useState(defaultSelectedPlanId ?? currentPlanId);
  const [selectedCycle, setSelectedCycle] = React.useState<BillingCycle>(defaultCycle);
  const [seats, setSeats] = React.useState(initialSeats);
  const [status, setStatus] = React.useState<SubscriptionStatus>("active");
  const [canceling, setCanceling] = React.useState(false);
  const [cancelReason, setCancelReason] = React.useState("too-expensive");
  const [cancelNote, setCancelNote] = React.useState("");
  const [confirming, setConfirming] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const [updated, setUpdated] = React.useState(false);
  const noticeTimer = React.useRef<number | null>(null);
  const timers = React.useRef<number[]>([]);
  const planRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const cycleRefs = React.useRef(new Map<BillingCycle, HTMLButtonElement>());

  React.useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
      timers.current.forEach((id) => window.clearTimeout(id));
    },
    [],
  );

  const announce = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3800);
  };

  const activePlan = plans.find((plan) => plan.id === currentPlan) ?? plans[0];
  const chosenPlan = plans.find((plan) => plan.id === selectedPlan) ?? plans[0];
  const priceFor = (plan: SubscriptionPlan, cycle: BillingCycle, seatCount: number) =>
    (cycle === "annual" ? plan.annual : plan.monthly) +
    Math.max(0, seatCount - plan.seatsIncluded) * plan.seatPrice;
  const currentPrice = activePlan ? priceFor(activePlan, currentCycle, currentSeats) : 0;
  const nextPrice = chosenPlan ? priceFor(chosenPlan, selectedCycle, seats) : 0;
  const dirty = selectedPlan !== currentPlan || seats !== currentSeats || selectedCycle !== currentCycle;
  const seatDelta = seats - (chosenPlan?.seatsIncluded ?? 0);

  const choosePlan = (id: string) => {
    setSelectedPlan(id);
    setUpdated(false);
  };

  const onPlanKey = (event: React.KeyboardEvent, id: string) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    const index = plans.findIndex((plan) => plan.id === id);
    event.preventDefault();
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = plans.length - 1;
    else if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index === plans.length - 1 ? 0 : index + 1;
    else next = index === 0 ? plans.length - 1 : index - 1;
    const target = plans[next];
    if (!target) return;
    choosePlan(target.id);
    planRefs.current.get(target.id)?.focus();
  };

  const onCycleKey = (event: React.KeyboardEvent, current: BillingCycle) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const order: BillingCycle[] = ["monthly", "annual"];
    const index = order.indexOf(current);
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = order.length - 1;
    else if (event.key === "ArrowRight") next = index === order.length - 1 ? 0 : index + 1;
    else next = index === 0 ? order.length - 1 : index - 1;
    const target = order[next];
    if (!target) return;
    setSelectedCycle(target);
    setUpdated(false);
    cycleRefs.current.get(target)?.focus();
  };

  const changeSeats = (delta: number) => {
    setSeats((current) => Math.max(1, Math.min(200, current + delta)));
    setUpdated(false);
  };

  const applyChanges = () => {
    if (!dirty) return;
    setCurrentPlan(selectedPlan);
    setCurrentSeats(seats);
    setCurrentCycle(selectedCycle);
    setUpdated(true);
    announce(`Subscription updated to ${chosenPlan?.name ?? "the selected plan"}.`);
    onUpdate?.(selectedPlan, seats, selectedCycle);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setUpdated(false), 5000);
  };

  const cancelSubscription = () => {
    setConfirming(true);
    const timer = window.setTimeout(() => {
      setStatus("canceled");
      setCanceling(false);
      setConfirming(false);
      announce("Subscription canceled. Access stays available until the renewal date.");
    }, reduce ? 120 : 900);
    timers.current.push(timer);
  };

  const reactivate = () => {
    setStatus("active");
    setCanceling(false);
    announce("Subscription reactivated.");
  };

  const reset = () => {
    setSelectedPlan(currentPlan);
    setSelectedCycle(currentCycle);
    setSeats(currentSeats);
    setCanceling(false);
    setConfirming(false);
    setCancelNote("");
    setCancelReason("too-expensive");
    announce("Changes discarded.");
  };

  const totalUsage = usage.reduce((sum, metric) => sum + Math.min(1, metric.used / Math.max(1, metric.limit)), 0) / Math.max(1, usage.length);
  const overLimit = usage.filter((metric) => metric.used > metric.limit);

  return (
    <div
      data-slot="subscription-manager"
      data-variant={variant}
      data-plan={currentPlan}
      data-seats={currentSeats}
      data-cycle={currentCycle}
      data-status={status}
      data-dirty={dirty ? "true" : "false"}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4",
        variant === "plain"
          ? "text-foreground"
          : variant === "glass"
            ? "rounded-2xl border border-border/60 bg-card/70 p-4 text-card-foreground shadow-xl shadow-foreground/5 backdrop-blur-xl sm:p-6"
            : "rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-500/15 via-emerald-500/10 to-emerald-500/5 text-emerald-600 ring-1 ring-inset ring-emerald-500/10 dark:text-emerald-300">
            <CreditCard className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
            {description ? (
              <p className="max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </div>
        <span
          className={cn(
            "rounded-full border px-2 py-1 text-sm font-semibold uppercase tracking-wide",
            status === "active"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
              : status === "canceled"
                ? "border-border bg-muted text-muted-foreground"
                : "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300",
          )}
        >
          {status === "active" ? "Active" : status === "canceled" ? "Canceling" : "Past due"}
        </span>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <section className="min-w-0 rounded-xl border border-border bg-background p-3" aria-label="Current subscription">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Current plan</p>
              <h4 className="mt-0.5 inline-flex items-center gap-1.5 text-base font-semibold">
                {activePlan?.name ?? "Custom"}
                {activePlan?.highlight ? <Sparkles className="size-3.5 text-primary" aria-hidden="true" /> : null}
              </h4>
              <p className="text-sm text-muted-foreground">
                {currentCycle === "annual" ? "Billed yearly" : "Billed monthly"} · {currentSeats} seats
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold">
                <AnimatedMoney value={currentPrice} currency={currency} reduce={reduce} />
                <span className="text-sm font-normal text-muted-foreground"> / {currentCycle === "annual" ? "year" : "month"}</span>
              </p>
              <p className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                <CalendarClock className="size-2.5" aria-hidden="true" />
                Renews {status === "canceled" ? "— access ends" : renewsOn}
              </p>
            </div>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-border p-2">
              <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Seats in plan</p>
              <p className="mt-0.5 text-sm font-semibold">{currentSeats}</p>
            </div>
            <div className="rounded-lg border border-border p-2">
              <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Usage health</p>
              <p className={cn("mt-0.5 text-sm font-semibold", overLimit.length > 0 ? "text-amber-600 dark:text-amber-300" : "text-emerald-600 dark:text-emerald-300")}>
                {Math.round(totalUsage * 100)}%
              </p>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            {usage.map((metric) => {
              const percent = Math.min(100, (metric.used / Math.max(1, metric.limit)) * 100);
              const over = metric.used > metric.limit;
              const near = percent >= 80;
              return (
                <div key={metric.id}>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-muted-foreground">{metric.label}</span>
                    <span
                      className={cn(
                        "tabular-nums",
                        over
                          ? "font-semibold text-rose-600 dark:text-rose-300"
                          : near
                            ? "font-semibold text-amber-600 dark:text-amber-300"
                            : "text-foreground",
                      )}
                    >
                      {metric.used} / {metric.limit} {metric.unit}
                    </span>
                  </div>
                  <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className={cn(
                        "h-full rounded-full",
                        over ? "bg-rose-500" : near ? "bg-amber-500" : "bg-emerald-500",
                      )}
                      animate={{ width: `${percent}%` }}
                      initial={false}
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 26 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {overLimit.length > 0 ? (
            <p className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-amber-700 dark:text-amber-300">
              <AlertTriangle className="size-3" aria-hidden="true" />
              {overLimit.length} metric{overLimit.length === 1 ? "" : "s"} above the included allowance
            </p>
          ) : null}

          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 p-2">
            <span className="inline-flex items-center gap-2 text-sm">
              <span className="grid size-7 place-items-center rounded-md bg-gradient-to-br from-sky-500/25 via-violet-500/15 to-violet-500/25 text-[9px] font-bold uppercase tracking-wide text-foreground ring-1 ring-inset ring-foreground/10">
                {paymentMethod.brand.slice(0, 4)}
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-medium">•••• {paymentMethod.last4}</span>
                <span className="text-[11px] text-muted-foreground">Expires {paymentMethod.expires}</span>
              </span>
            </span>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">
              Default
            </span>
          </div>

          <div className="mt-3 flex items-center gap-1.5">
            {status === "canceled" ? (
              <button
                type="button"
                onClick={reactivate}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Undo2 className="size-3.5" aria-hidden="true" />
                Reactivate subscription
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setCanceling(true);
                  setConfirming(false);
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3.5" aria-hidden="true" />
                Cancel subscription
              </button>
            )}
          </div>
        </section>

        <section className="min-w-0" aria-label="Available plans">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold">Choose a plan</h4>
            <div role="radiogroup" aria-label="Billing cycle" className="flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5">
              {(["monthly", "annual"] as BillingCycle[]).map((cycle) => {
                const selected = selectedCycle === cycle;
                return (
                  <button
                    key={cycle}
                    ref={(node) => {
                      if (node) cycleRefs.current.set(cycle, node);
                      else cycleRefs.current.delete(cycle);
                    }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => {
                      setSelectedCycle(cycle);
                      setUpdated(false);
                    }}
                    onKeyDown={(event) => onCycleKey(event, cycle)}
                    className={cn(
                      "relative rounded-md px-2 py-1 text-sm font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {selected ? (
                      <motion.span
                        layoutId={reduce ? undefined : "billing-cycle"}
                        className="absolute inset-0 rounded-md bg-primary"
                        transition={{ type: "spring", stiffness: 340, damping: 30 }}
                      />
                    ) : null}
                    <span className="relative">{cycle === "annual" ? "Annual · save 2 months" : "Monthly"}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div role="radiogroup" aria-label="Subscription plan" className="space-y-1.5">
            {plans.map((plan) => {
              const selected = selectedPlan === plan.id;
              const amount = selectedCycle === "annual" ? plan.annual : plan.monthly;
              return (
                <button
                  key={plan.id}
                  ref={(node) => {
                    if (node) planRefs.current.set(plan.id, node);
                    else planRefs.current.delete(plan.id);
                  }}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => choosePlan(plan.id)}
                  onKeyDown={(event) => onPlanKey(event, plan.id)}
                  className={cn(
                    "w-full rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected
                      ? "border-primary/60 bg-primary/[0.05] ring-1 ring-primary/30"
                      : "border-border bg-background hover:bg-muted/40",
                  )}
                >
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold">{plan.name}</span>
                        {plan.highlight ? (
                          <span className="rounded-full bg-primary/10 px-1.5 py-px text-sm font-semibold uppercase tracking-wide text-primary">
                            Popular
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block text-sm text-muted-foreground">{plan.tagline}</span>
                      <span className="mt-1 flex flex-wrap gap-1">
                        {plan.features.slice(0, 3).map((feature) => (
                          <span key={feature} className="inline-flex items-center gap-1 rounded-full border border-border px-1.5 py-px text-sm text-muted-foreground">
                            <Check className="size-2.5 text-emerald-500" aria-hidden="true" />
                            {feature}
                          </span>
                        ))}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-sm font-semibold">${amount}</span>
                      <span className="block text-sm text-muted-foreground">per {selectedCycle === "annual" ? "year" : "month"}</span>
                      {selected ? <CheckCircle2 className="ml-auto mt-0.5 size-3 text-primary" aria-hidden="true" /> : null}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-2 rounded-xl border border-border bg-background p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground">
                <Users className="size-3" aria-hidden="true" />
                Seats
              </span>
              <span className="text-sm text-muted-foreground">
                {chosenPlan?.seatsIncluded ?? 0} included · {seatDelta > 0 ? `+${seatDelta} extra` : "extra seats bill separately"}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => changeSeats(-1)}
                disabled={seats <= 1}
                aria-label="Remove one seat"
                className="grid size-6 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Minus className="size-3" aria-hidden="true" />
              </button>
              <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{seats}</span>
              <button
                type="button"
                onClick={() => changeSeats(1)}
                disabled={seats >= 200}
                aria-label="Add one seat"
                className="grid size-6 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Plus className="size-3" aria-hidden="true" />
              </button>
              <span className="ml-auto text-sm text-muted-foreground">
                {currency} {chosenPlan?.seatPrice ?? 0} per extra seat
              </span>
            </div>
          </div>

          <div className="mt-2 rounded-xl border border-border bg-primary/[0.03] p-2.5">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">New total</p>
                <p className="text-base font-semibold">
                  <AnimatedMoney value={nextPrice} currency={currency} reduce={reduce} />
                  <span className="text-sm font-normal text-muted-foreground"> / {selectedCycle === "annual" ? "year" : "month"}</span>
                </p>
              </div>
              <div className="text-right text-sm text-muted-foreground">
                {dirty ? (
                  <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-300">
                    <Undo2 className="size-2.5" aria-hidden="true" />
                    Unsaved change
                  </span>
                ) : (
                  "Matches current plan"
                )}
              </div>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              <button
                type="button"
                onClick={applyChanges}
                disabled={!dirty}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Check className="size-3" aria-hidden="true" />
                Update subscription
              </button>
              <button
                type="button"
                onClick={reset}
                disabled={!dirty}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
        </section>
      </div>

      <AnimatePresence initial={false}>
        {canceling ? (
          <motion.section
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
            aria-label="Cancel subscription"
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.04] p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold">Before you cancel</h4>
                  <p className="text-sm text-muted-foreground">
                    Access stays available until {renewsOn}. You can reactivate any time before then.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCanceling(false)}
                  aria-label="Close cancellation panel"
                  className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>

              <fieldset className="mt-2">
                <legend className="text-sm font-medium">Why are you leaving?</legend>
                <div className="mt-1 grid gap-1 sm:grid-cols-2">
                  {[
                    ["too-expensive", "It costs too much"],
                    ["missing-feature", "A feature is missing"],
                    ["switching", "Switching to another tool"],
                    ["project-ended", "The project ended"],
                  ].map(([value, label]) => (
                    <label key={value} className="flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-sm">
                      <input
                        type="radio"
                        name="cancel-reason"
                        value={value}
                        checked={cancelReason === value}
                        onChange={() => setCancelReason(value)}
                        className="size-3 accent-primary"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="mt-2 flex flex-col gap-1 text-sm font-medium">
                Anything we should know?
                <input
                  value={cancelNote}
                  onChange={(event) => setCancelNote(event.target.value)}
                  placeholder="Optional feedback"
                  className="rounded-md border border-border bg-background px-2 py-1 text-sm font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2">
                <p className="inline-flex items-center gap-1 text-sm text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="size-3" aria-hidden="true" />
                  Keep the plan at {currency} {Math.round(nextPrice * 0.8)} for three months
                </p>
                <button
                  type="button"
                  onClick={() => setCanceling(false)}
                  className="rounded-md bg-background px-2 py-1 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Keep subscription
                </button>
              </div>

              <div className="mt-2 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={cancelSubscription}
                  disabled={confirming}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-500/20 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
                >
                  {confirming ? <RotateCcw className="size-3 animate-spin" aria-hidden="true" /> : <X className="size-3" aria-hidden="true" />}
                  {confirming ? "Canceling…" : "Confirm cancellation"}
                </button>
              </div>
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <section className="rounded-xl border border-border bg-background" aria-label="Invoice history">
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
          <h4 className="inline-flex items-center gap-1.5 text-sm font-semibold">
            <Receipt className="size-3.5 text-muted-foreground" aria-hidden="true" />
            Billing history
          </h4>
          <span className="text-sm text-muted-foreground">{invoices.length} invoices</span>
        </div>
        <ul className="divide-y divide-border">
          {invoices.map((invoice) => (
            <li key={invoice.id} className="flex items-center justify-between gap-2 px-3 py-1.5">
              <div className="min-w-0">
                <p className="text-sm font-medium">{invoice.date}</p>
                <p className="text-sm text-muted-foreground">{invoice.id}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={cn("rounded-full border px-1.5 py-px text-sm font-medium uppercase tracking-wide", INVOICE_STATUS[invoice.status])}>
                  {invoice.status}
                </span>
                <span className="w-16 text-right text-sm font-semibold tabular-nums">
                  {currency} {invoice.amount.toFixed(2)}
                </span>
                <button
                  type="button"
                  onClick={() => announce(`Invoice ${invoice.id} download started.`)}
                  aria-label={`Download invoice ${invoice.id}`}
                  className="grid size-5 place-items-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Download className="size-3" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <AnimatePresence>
        {updated ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm"
          >
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              Subscription updated to {activePlan?.name ?? "the selected plan"}
            </span>
            <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
              {currentSeats} seats
              <ArrowRight className="size-2.5" aria-hidden="true" />
              {currentCycle === "annual" ? "annual" : "monthly"}
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

export default SubscriptionManager;
