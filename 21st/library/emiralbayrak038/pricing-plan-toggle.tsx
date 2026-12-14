"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Check, Layers, Loader2, User, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PricingPlan {
  id: string;
  name: string;
  tagline: string;
  /** Monthly price in USD when billed monthly */
  monthly: number;
  /** Monthly price in USD when billed yearly */
  yearly: number;
  icon?: LucideIcon;
  badge?: string;
  per?: string;
  features: string[];
}

export interface PricingPlanToggleProps {
  plans?: PricingPlan[];
  defaultPlanId?: string;
  defaultBilling?: "monthly" | "yearly";
  yearlyDiscountLabel?: string;
  onSelect?: (planId: string, billing: "monthly" | "yearly") => void;
  className?: string;
}

const DEFAULT_PLANS: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "For solo makers",
    monthly: 10,
    yearly: 8,
    icon: User,
    features: ["3 projects", "5 GB storage", "Basic analytics", "Email support", "Custom domain", "API access"],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For growing products",
    monthly: 25,
    yearly: 20,
    icon: Layers,
    badge: "Popular",
    features: ["Unlimited projects", "100 GB storage", "Advanced analytics", "Priority support", "Custom domains", "Full API access"],
  },
  {
    id: "team",
    name: "Team",
    tagline: "For scaling teams",
    monthly: 50,
    yearly: 40,
    icon: Users,
    per: "/ seat",
    features: ["Everything in Pro", "1 TB storage", "Roles & permissions", "SSO & audit logs", "Shared workspaces", "Dedicated manager"],
  },
];

function AnimatedPrice({ value, className }: { value: number; className?: string }) {
  const spring = useSpring(value, { stiffness: 140, damping: 20 });
  const text = useTransform(spring, (v) => Math.round(v).toString());
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  return <motion.span className={className}>{text}</motion.span>;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-zinc-500 dark:focus-visible:ring-offset-zinc-900";

export function PricingPlanToggle({
  plans = DEFAULT_PLANS,
  defaultPlanId = "pro",
  defaultBilling = "yearly",
  yearlyDiscountLabel = "Save 20%",
  onSelect,
  className,
}: PricingPlanToggleProps) {
  const uid = useId();
  const [billing, setBilling] = useState<"monthly" | "yearly">(defaultBilling);
  const [planId, setPlanId] = useState(plans.some((p) => p.id === defaultPlanId) ? defaultPlanId : plans[0]?.id);
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const timer = useRef<number>();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const plan = plans.find((p) => p.id === planId) ?? plans[0];
  if (!plan) return null;

  const price = billing === "yearly" ? plan.yearly : plan.monthly;
  const PlanIcon = plan.icon ?? User;

  const choosePlan = (id: string) => {
    setPlanId(id);
    setStatus("idle");
  };

  const onRadioKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const idx = plans.findIndex((p) => p.id === plan.id);
    let next = idx;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (idx + 1) % plans.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (idx - 1 + plans.length) % plans.length;
    else return;
    e.preventDefault();
    choosePlan(plans[next].id);
    const el = e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")[next];
    el?.focus();
  };

  const submit = () => {
    if (status !== "idle") return;
    setStatus("loading");
    timer.current = window.setTimeout(() => {
      setStatus("done");
      onSelect?.(plan.id, billing);
    }, 1100);
  };

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      {/* Header + billing toggle */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">14-day free trial</p>
          <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Choose a plan</h3>
        </div>
        <div role="radiogroup" aria-label="Billing period" className="relative flex rounded-full bg-zinc-100 p-0.5 dark:bg-zinc-800">
          {(["monthly", "yearly"] as const).map((b) => {
            const active = billing === b;
            return (
              <button
                key={b}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setBilling(b);
                  setStatus("idle");
                }}
                className={cn(
                  "relative flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  active ? "text-zinc-900 dark:text-zinc-50" : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200",
                  focusRing,
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`${uid}-billing`}
                    className="absolute inset-0 rounded-full bg-white shadow-sm dark:bg-zinc-700"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative">{b === "monthly" ? "Monthly" : "Yearly"}</span>
              </button>
            );
          })}
          <motion.span
            initial={false}
            animate={{ scale: billing === "yearly" ? 1 : 0.92, opacity: billing === "yearly" ? 1 : 0.7 }}
            className="pointer-events-none absolute -right-1 -top-3 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] font-semibold text-white shadow-sm dark:bg-emerald-400 dark:text-emerald-950"
          >
            {yearlyDiscountLabel}
          </motion.span>
        </div>
      </div>

      {/* Plan radio list */}
      <div role="radiogroup" aria-label="Plan" className="mt-4 space-y-1.5" onKeyDown={onRadioKey}>
        {plans.map((p) => {
          const active = p.id === plan.id;
          const Icon = p.icon ?? User;
          const pPrice = billing === "yearly" ? p.yearly : p.monthly;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => choosePlan(p.id)}
              className={cn(
                "relative flex w-full items-center gap-3 rounded-2xl border px-3 py-1.5 text-left transition-colors",
                active
                  ? "border-transparent"
                  : "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800/50",
                focusRing,
              )}
            >
              {active && (
                <motion.span
                  layoutId={`${uid}-plan`}
                  className="absolute inset-0 rounded-2xl border border-zinc-900 bg-zinc-50 dark:border-zinc-100 dark:bg-zinc-800/70"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span
                className={cn(
                  "relative grid h-8 w-8 shrink-0 place-items-center rounded-xl border transition-colors",
                  active
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                    : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400",
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                  {p.name}
                  {p.badge && (
                    <span className="rounded-full bg-violet-50 px-1.5 py-px text-[10px] font-medium text-violet-600 dark:bg-violet-500/10 dark:text-violet-300">
                      {p.badge}
                    </span>
                  )}
                </span>
                <span className="block truncate text-[11px] text-zinc-500 dark:text-zinc-400">{p.tagline}</span>
              </span>
              <span className="relative text-right text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
                $<AnimatedPrice value={pPrice} />
                <span className="text-[11px] font-normal text-zinc-400 dark:text-zinc-500">/mo</span>
              </span>
              <span
                className={cn(
                  "relative grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 transition-colors",
                  active ? "border-zinc-900 dark:border-zinc-100" : "border-zinc-300 dark:border-zinc-600",
                )}
              >
                <AnimatePresence>
                  {active && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", stiffness: 600, damping: 26 }}
                      className="h-1.5 w-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100"
                    />
                  )}
                </AnimatePresence>
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected plan detail */}
      <div className="mt-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-3 dark:border-zinc-800 dark:bg-zinc-950/40">
        <div className="flex items-end justify-between">
          <div className="flex items-center gap-2">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={plan.id}
                initial={{ scale: 0.6, opacity: 0, rotate: -20 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
                className="grid h-7 w-7 place-items-center rounded-lg bg-white text-zinc-700 shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700"
              >
                <PlanIcon className="h-3.5 w-3.5" />
              </motion.span>
            </AnimatePresence>
            <div className="flex items-baseline">
              <span className="text-lg font-semibold text-zinc-400 dark:text-zinc-500">$</span>
              <AnimatedPrice
                value={price}
                className="text-3xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50"
              />
              <span className="ml-1 text-xs text-zinc-500 dark:text-zinc-400">
                /mo{plan.per ? ` ${plan.per}` : ""}
              </span>
            </div>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={billing + plan.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="pb-1 text-right text-[11px] text-zinc-500 dark:text-zinc-400"
            >
              {billing === "yearly" ? (
                <>
                  <span className="line-through decoration-zinc-400/70">${plan.monthly * 12}</span>{" "}
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">${plan.yearly * 12}</span> / year
                </>
              ) : (
                <>Billed monthly · cancel anytime</>
              )}
            </motion.p>
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.ul
            key={plan.id}
            initial="hidden"
            animate="show"
            exit="exit"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.035 } },
              exit: { opacity: 0, transition: { duration: 0.1 } },
            }}
            className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5"
          >
            {plan.features.map((f) => (
              <motion.li
                key={f}
                variants={{ hidden: { opacity: 0, x: -6 }, show: { opacity: 1, x: 0 } }}
                className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300"
              >
                <span className="grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                </span>
                <span className="truncate">{f}</span>
              </motion.li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>

      {/* CTA */}
      <motion.button
        type="button"
        whileHover={status === "idle" ? { y: -1 } : undefined}
        whileTap={status === "idle" ? { scale: 0.98 } : undefined}
        onClick={submit}
        aria-live="polite"
        className={cn(
          "group relative mt-3 flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-2xl text-sm font-semibold transition-colors",
          status === "done"
            ? "bg-emerald-500 text-white dark:bg-emerald-500 dark:text-white"
            : "bg-zinc-900 text-white shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)] dark:bg-zinc-50 dark:text-zinc-900",
          focusRing,
        )}
      >
        {status === "idle" && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-zinc-900/15"
            initial={{ left: "-40%" }}
            animate={{ left: "130%" }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.4, ease: "easeInOut" }}
          />
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={status}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="relative flex items-center gap-2"
          >
            {status === "idle" && (
              <>
                Get {plan.name}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
            {status === "loading" && (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Processing…
              </>
            )}
            {status === "done" && (
              <>
                <Check className="h-4 w-4" strokeWidth={3} /> You're on {plan.name}
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

export default PricingPlanToggle;
