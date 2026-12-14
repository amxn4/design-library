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
  Check,
  ChevronDown,
  Crown,
  Gift,
  History,
  RotateCcw,
  Sparkles,
  Star,
  Undo2,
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

export type LoyaltyTier = {
  id: string;
  name: string;
  threshold: number;
  benefits: string[];
};

export type LoyaltyReward = {
  id: string;
  name: string;
  description: string;
  cost: number;
  category: string;
};

export type LoyaltyEvent = {
  id: string;
  label: string;
  points: number;
  date: string;
};

export type LoyaltyTierLadderProps = React.ComponentProps<"div"> & {
  initialPoints: number;
  tiers: LoyaltyTier[];
  rewards: LoyaltyReward[];
  history: LoyaltyEvent[];
  title?: string;
  onRedeem?: (reward: LoyaltyReward, remaining: number) => void;
};

function Points({ value, reduce }: { value: number; reduce: boolean }) {
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, (latest) =>
    Math.round(latest).toLocaleString("en-US"),
  );
  React.useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 0.6, ease: EASE });
    return () => controls.stop();
  }, [motionValue, reduce, value]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

export function LoyaltyTierLadder({
  initialPoints,
  tiers,
  rewards,
  history,
  title = "Your rewards",
  onRedeem,
  className,
  ...props
}: LoyaltyTierLadderProps) {
  const reduce = useHydratedReducedMotion();
  const sortedTiers = React.useMemo(
    () => [...tiers].sort((a, b) => a.threshold - b.threshold),
    [tiers],
  );
  const categories = React.useMemo(
    () => ["All", ...Array.from(new Set(rewards.map((reward) => reward.category)))],
    [rewards],
  );
  const [points, setPoints] = React.useState(initialPoints);
  const [category, setCategory] = React.useState("All");
  const [redeemed, setRedeemed] = React.useState<string[]>([]);
  const [lastRedeem, setLastRedeem] = React.useState<LoyaltyReward | null>(null);
  const [openTier, setOpenTier] = React.useState<string | null>(
    () => sortedTiers[0]?.id ?? null,
  );
  const [events, setEvents] = React.useState<LoyaltyEvent[]>(history);
  const [announcement, setAnnouncement] = React.useState("");

  const currentTier =
    [...sortedTiers].reverse().find((tier) => points >= tier.threshold) ?? sortedTiers[0];
  const nextTier = sortedTiers.find((tier) => tier.threshold > points) ?? null;
  const span = nextTier ? nextTier.threshold - currentTier.threshold : 1;
  const percent = nextTier
    ? Math.min(100, Math.round(((points - currentTier.threshold) / span) * 100))
    : 100;

  const visibleRewards = rewards.filter(
    (reward) => category === "All" || reward.category === category,
  );

  const tierEvents = React.useMemo(
    () =>
      sortedTiers.map((tier) => ({
        ...tier,
        unlocked: points >= tier.threshold,
      })),
    [points, sortedTiers],
  );

  const redeem = (reward: LoyaltyReward) => {
    if (points < reward.cost || redeemed.includes(reward.id)) return;
    setPoints((value) => value - reward.cost);
    setRedeemed((value) => [...value, reward.id]);
    setLastRedeem(reward);
    setEvents((value) => [
      {
        id: `redeem-${reward.id}`,
        label: `Redeemed ${reward.name}`,
        points: -reward.cost,
        date: "Today",
      },
      ...value,
    ]);
    setAnnouncement(`${reward.name} redeemed for ${reward.cost} points.`);
    onRedeem?.(reward, points - reward.cost);
  };

  const undoRedeem = () => {
    if (!lastRedeem) return;
    setPoints((value) => value + lastRedeem.cost);
    setRedeemed((value) => value.filter((id) => id !== lastRedeem.id));
    setEvents((value) =>
      value.filter((event) => event.id !== `redeem-${lastRedeem.id}`),
    );
    setAnnouncement(`Redemption of ${lastRedeem.name} cancelled.`);
    setLastRedeem(null);
  };

  const addSamplePurchase = () => {
    setPoints((value) => value + 180);
    setEvents((value) => [
      { id: `purchase-${Date.now()}`, label: "Order placed", points: 180, date: "Today" },
      ...value,
    ]);
    setAnnouncement("Sample purchase added 180 points.");
  };

  const reset = () => {
    setPoints(initialPoints);
    setRedeemed([]);
    setLastRedeem(null);
    setEvents(history);
    setCategory("All");
    setAnnouncement("Rewards account reset.");
  };

  return (
    <div
      data-slot="loyalty-tier-ladder"
      data-points={points}
      data-tier={currentTier?.id}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
            <Crown className="size-3" aria-hidden="true" />
            {currentTier?.name ?? "Member"}
          </span>
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          <p className="text-sm text-muted-foreground">
            Earn points on every order and unlock benefits as you climb.
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-2xl font-semibold tracking-tight">
            <Points value={points} reduce={reduce} />
            <span className="ml-1 text-xs font-medium text-muted-foreground">pts</span>
          </span>
          <button
            type="button"
            onClick={addSamplePurchase}
            className="inline-flex items-center gap-1 rounded-full border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Sparkles className="size-3" aria-hidden="true" />
            Add sample purchase
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-end justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {nextTier ? (
              <>
                <span className="font-semibold text-foreground">
                  {nextTier.threshold - points} points
                </span>{" "}
                to {nextTier.name}
              </>
            ) : (
              "Top tier reached. Every benefit is unlocked."
            )}
          </p>
          <span className="text-[11px] font-medium text-muted-foreground">{percent}%</span>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label="Progress to the next tier"
          className="h-2 w-full overflow-hidden rounded-full bg-muted"
        >
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-600"
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={
              reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 22 }
            }
          />
        </div>
        <div className="relative mt-1 flex justify-between">
          {tierEvents.map((tier) => (
            <span
              key={tier.id}
              className={cn(
                "flex flex-col items-center gap-1 text-[10px] font-medium",
                tier.unlocked ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "grid size-5 place-items-center rounded-full border",
                  tier.unlocked
                    ? "border-amber-500 bg-amber-500 text-white"
                    : "border-border bg-background",
                )}
                aria-hidden="true"
              >
                {tier.unlocked ? <Check className="size-3" /> : tier.threshold.toLocaleString("en-US")}
              </span>
              {tier.name}
            </span>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        <section aria-label="Tier benefits" className="flex flex-col gap-1.5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Tier benefits
          </h3>
          <ul className="flex flex-col gap-1.5">
            {tierEvents.map((tier) => {
              const open = openTier === tier.id;
              const isCurrent = currentTier?.id === tier.id;
              return (
                <li key={tier.id} className="rounded-xl border">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenTier(open ? null : tier.id)}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "grid size-6 place-items-center rounded-full text-[10px] font-bold",
                          tier.unlocked
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {tier.unlocked ? <Check className="size-3.5" /> : <Star className="size-3" />}
                      </span>
                      <span className="flex flex-col">
                        <span className="text-xs font-semibold">
                          {tier.name}
                          {isCurrent ? (
                            <span className="ml-1.5 rounded-full bg-primary/10 px-1.5 py-px text-[9px] font-semibold uppercase tracking-wide text-primary">
                              You
                            </span>
                          ) : null}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          From {tier.threshold.toLocaleString("en-US")} points
                        </span>
                      </span>
                    </span>
                    <motion.span
                      animate={{ rotate: open ? 180 : 0 }}
                      transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                      className="text-muted-foreground"
                    >
                      <ChevronDown className="size-3.5" aria-hidden="true" />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open ? (
                      <motion.div
                        key="body"
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <ul className="flex flex-col gap-1 px-3 pb-2.5 pl-11 text-[11px] text-muted-foreground">
                          {tier.benefits.map((benefit) => (
                            <li key={benefit} className="flex items-start gap-1.5">
                              <Check className="mt-0.5 size-3 shrink-0 text-emerald-500" aria-hidden="true" />
                              {benefit}
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-label="Reward catalogue" className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Redeem points
            </h3>
            <div role="radiogroup" aria-label="Reward category" className="flex flex-wrap justify-end gap-1">
              {categories.map((entry) => (
                <label
                  key={entry}
                  className={cn(
                    "cursor-pointer rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors",
                    category === entry
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground hover:bg-muted",
                  )}
                >
                  <input
                    type="radio"
                    name="reward-category"
                    className="sr-only"
                    checked={category === entry}
                    onChange={() => setCategory(entry)}
                  />
                  {entry}
                </label>
              ))}
            </div>
          </div>
          <ul className="flex flex-col gap-1.5">
            <AnimatePresence initial={false}>
              {visibleRewards.map((reward) => {
                const isRedeemed = redeemed.includes(reward.id);
                const affordable = points >= reward.cost;
                return (
                  <motion.li
                    key={reward.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-lg border px-3 py-2",
                      isRedeemed ? "bg-emerald-500/[0.05]" : "bg-background",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={cn(
                          "grid size-7 shrink-0 place-items-center rounded-lg",
                          isRedeemed
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {isRedeemed ? <Check className="size-3.5" /> : <Gift className="size-3.5" />}
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-xs font-medium">{reward.name}</span>
                        <span className="truncate text-[10px] text-muted-foreground">
                          {reward.description}
                        </span>
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                          affordable ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                        )}
                      >
                        {reward.cost.toLocaleString("en-US")}
                      </span>
                      <button
                        type="button"
                        disabled={!affordable || isRedeemed}
                        onClick={() => redeem(reward)}
                        className="rounded-md border bg-background px-2 py-1 text-[10px] font-semibold transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {isRedeemed ? "Done" : "Redeem"}
                      </button>
                    </span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </section>
      </div>

      <AnimatePresence>
        {lastRedeem ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
            className="flex items-center justify-between gap-3 rounded-xl border border-sky-500/25 bg-sky-500/[0.06] px-3 py-2"
          >
            <p className="text-xs text-sky-800 dark:text-sky-200">
              <span className="font-semibold">{lastRedeem.name}</span> redeemed for{" "}
              {lastRedeem.cost.toLocaleString("en-US")} points.
            </p>
            <button
              type="button"
              onClick={undoRedeem}
              className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 text-[11px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Undo2 className="size-3" aria-hidden="true" />
              Undo
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="grid gap-3 border-t pt-4 sm:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-1.5">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <History className="size-3.5" aria-hidden="true" />
            Recent activity
          </h3>
          <ul className="flex flex-col gap-1">
            {events.slice(0, 4).map((event) => (
              <li key={event.id} className="flex items-center justify-between gap-2 text-[11px]">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      event.points > 0 ? "bg-emerald-500" : "bg-amber-500",
                    )}
                    aria-hidden="true"
                  />
                  {event.label}
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">{event.date}</span>
                  <span
                    className={cn(
                      "w-12 text-right font-semibold tabular-nums",
                      event.points > 0
                        ? "text-emerald-600 dark:text-emerald-300"
                        : "text-amber-600 dark:text-amber-300",
                    )}
                  >
                    {event.points > 0 ? "+" : ""}
                    {event.points}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 self-end rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default LoyaltyTierLadder;
