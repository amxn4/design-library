"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Gavel,
  Heart,
  Minus,
  Plus,
  Radio,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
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

export type AuctionCategory = "prints" | "sculpture" | "ceramics" | "photography";
export type AuctionStatus = "live" | "upcoming" | "sold" | "passed";

export type AuctionLot = {
  id: string;
  title: string;
  maker: string;
  category: AuctionCategory;
  /** Opening bid, in whole currency units. */
  startingBid: number;
  /** Minimum step between bids. */
  increment: number;
  estimateLow: number;
  estimateHigh: number;
  /** Bids already placed before the room opens. */
  bidCount: number;
  status: AuctionStatus;
  /** Seconds left when the room opens. */
  endsIn: number;
  palette: [string, string];
};

export type AuctionBid = {
  id: number;
  lotId: string;
  amount: number;
  secondsLeft: number;
};

export type LiveAuctionRoomProps = React.ComponentProps<"div"> & {
  lots: AuctionLot[];
  currency?: string;
  startingLotId?: string;
  title?: string;
  description?: string;
  onBid?: (payload: { lotId: string; amount: number }) => void;
  onWatch?: (payload: { lotId: string; watching: boolean }) => void;
};

const CATEGORY_DOT: Record<AuctionCategory, string> = {
  prints: "bg-sky-500",
  sculpture: "bg-violet-500",
  ceramics: "bg-amber-500",
  photography: "bg-emerald-500",
};

const CATEGORY_LABEL: Record<AuctionCategory, string> = {
  prints: "Print",
  sculpture: "Sculpture",
  ceramics: "Ceramics",
  photography: "Photography",
};

function formatWhole(value: number, currency: string) {
  return `${currency}${Math.round(value).toLocaleString("en-US")}`;
}

function clock(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function CountdownRing({
  fraction,
  label,
  danger,
}: {
  fraction: number;
  label: string;
  danger: boolean;
}) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const dash = Math.max(0, Math.min(1, fraction)) * circumference;
  return (
    <div className="relative grid size-[76px] place-items-center">
      <svg viewBox="0 0 76 76" className="size-[76px] -rotate-90" aria-hidden="true">
        <circle cx="38" cy="38" r={radius} fill="none" strokeWidth="6" className="stroke-muted" />
        <circle
          cx="38"
          cy="38"
          r={radius}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          className={cn("transition-[stroke] duration-300", danger ? "stroke-rose-500" : "stroke-emerald-500")}
        />
      </svg>
      <span className="absolute text-sm font-semibold tabular-nums">{label}</span>
    </div>
  );
}

function StatusBadge({ status }: { status: AuctionStatus }) {
  const styles: Record<AuctionStatus, string> = {
    live: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    upcoming: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    sold: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
    passed: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize",
        styles[status],
      )}
    >
      {status === "live" ? <Radio className="size-3" aria-hidden="true" /> : null}
      {status}
    </span>
  );
}

export function LiveAuctionRoom({
  lots,
  currency = "$",
  startingLotId,
  title = "Evening auction room",
  description = "Follow the lots, raise a bid, and watch the room react in real time.",
  onBid,
  onWatch,
  className,
  ...props
}: LiveAuctionRoomProps) {
  const reduce = useHydratedReducedMotion();
  const initialActive = startingLotId ?? lots[0]?.id ?? "";
  const [activeId, setActiveId] = React.useState(initialActive);
  const [remaining, setRemaining] = React.useState<Record<string, number>>(() =>
    Object.fromEntries(lots.map((lot) => [lot.id, lot.endsIn])),
  );
  const [bids, setBids] = React.useState<Record<string, { amount: number; count: number }>>(
    () => Object.fromEntries(lots.map((lot) => [lot.id, { amount: lot.startingBid, count: 0 }])),
  );
  const [statusOverride, setStatusOverride] = React.useState<Record<string, AuctionStatus>>({});
  const [watching, setWatching] = React.useState<Set<string>>(() => new Set());
  const [draft, setDraft] = React.useState("");
  const [feed, setFeed] = React.useState<AuctionBid[]>([]);
  const [announcement, setAnnouncement] = React.useState("");
  const [touchedBid, setTouchedBid] = React.useState(false);
  const bidSeq = React.useRef(0);
  const listRef = React.useRef<Array<HTMLButtonElement | null>>([]);

  const lotById = React.useMemo(() => new Map(lots.map((lot) => [lot.id, lot])), [lots]);
  const activeLot = lotById.get(activeId) ?? lots[0];

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setRemaining((current) => {
        let changed = false;
        const next: Record<string, number> = { ...current };
        for (const lot of lots) {
          if (lot.status !== "live") continue;
          const value = next[lot.id] ?? 0;
          if (value > 0) {
            next[lot.id] = value - 1;
            changed = true;
          }
        }
        return changed ? next : current;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lots]);

  const resolveStatus = React.useCallback(
    (lot: AuctionLot): AuctionStatus => {
      const override = statusOverride[lot.id];
      if (override) return override;
      if (lot.status !== "live") return lot.status;
      const left = remaining[lot.id] ?? lot.endsIn;
      if (left > 0) return "live";
      const state = bids[lot.id];
      return state && state.count > 0 ? "sold" : "passed";
    },
    [bids, remaining, statusOverride],
  );

  React.useEffect(() => {
    if (!activeLot) return;
    const state = bids[activeLot.id];
    const status = resolveStatus(activeLot);
    const min = state && state.count > 0 ? state.amount + activeLot.increment : activeLot.startingBid;
    if (status === "live") {
      setDraft(String(min));
      setTouchedBid(false);
    } else {
      setDraft("");
    }
  }, [activeId, activeLot, bids, resolveStatus]);

  if (!activeLot) {
    return (
      <div
        data-slot="live-auction-room"
        className={cn("rounded-2xl border bg-card p-6 text-sm text-muted-foreground", className)}
        {...props}
      >
        No lots in the room yet.
      </div>
    );
  }

  const activeBidState = bids[activeLot.id];
  const currentBid = activeBidState?.amount ?? activeLot.startingBid;
  const bidCount = (activeLot.bidCount ?? 0) + (activeBidState?.count ?? 0);
  const minNext =
    activeBidState && activeBidState.count > 0
      ? activeBidState.amount + activeLot.increment
      : activeLot.startingBid;
  const status = resolveStatus(activeLot);
  const secondsLeft = remaining[activeLot.id] ?? activeLot.endsIn;
  const fraction = activeLot.endsIn > 0 ? secondsLeft / activeLot.endsIn : 0;
  const isLive = status === "live" && secondsLeft > 0;
  const watched = watching.has(activeLot.id);
  const activeFeed = feed.filter((entry) => entry.lotId === activeLot.id).slice(0, 6);

  const liveCount = lots.filter((lot) => resolveStatus(lot) === "live").length;
  const soldCount = lots.filter((lot) => resolveStatus(lot) === "sold").length;
  const totalBids = lots.reduce(
    (sum, lot) => sum + (lot.bidCount ?? 0) + (bids[lot.id]?.count ?? 0),
    0,
  );

  const parsedDraft = Number(draft);
  const bidError =
    draft.trim() === ""
      ? "Enter an amount to bid."
      : !Number.isFinite(parsedDraft)
        ? "That is not a number."
        : parsedDraft < minNext
          ? `Bids start at ${formatWhole(minNext, currency)}.`
          : "ok";

  const selectLot = (id: string) => {
    setActiveId(id);
    const lot = lotById.get(id);
    if (lot) {
      const state = bids[id];
      const nextStatus = resolveStatus(lot);
      if (nextStatus === "live") {
        const minimum = state && state.count > 0 ? state.amount + lot.increment : lot.startingBid;
        setAnnouncement(`Lot ${lot.title}. Current bid ${formatWhole(minimum, currency)}.`);
      }
    }
  };

  const moveFocus = (index: number, direction: number) => {
    const list = lots;
    if (list.length === 0) return;
    const next = (index + direction + list.length) % list.length;
    const id = list[next]?.id;
    if (id) {
      selectLot(id);
      listRef.current[next]?.focus();
    }
  };

  const onLotKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      moveFocus(index, 1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocus(index, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveFocus(0, 0);
    } else if (event.key === "End") {
      event.preventDefault();
      moveFocus(lots.length - 1, 0);
    }
  };

  const placeBid = () => {
    if (!isLive || bidError !== "ok") return;
    const amount = parsedDraft;
    bidSeq.current += 1;
    setBids((current) => {
      const prior = current[activeLot.id] ?? { amount: activeLot.startingBid, count: 0 };
      return {
        ...current,
        [activeLot.id]: { amount, count: prior.count + 1 },
      };
    });
    setFeed((current) => [
      { id: bidSeq.current, lotId: activeLot.id, amount, secondsLeft },
      ...current,
    ]);
    setDraft(String(amount + activeLot.increment));
    setTouchedBid(true);
    setAnnouncement(
      `Bid of ${formatWhole(amount, currency)} placed on ${activeLot.title}. ${formatWhole(
        amount + activeLot.increment,
        currency,
      )} is next.`,
    );
    onBid?.({ lotId: activeLot.id, amount });
  };

  const bumpDraft = (direction: number) => {
    const base = Number.isFinite(parsedDraft) ? parsedDraft : minNext;
    const next = Math.max(minNext, base + direction * activeLot.increment);
    setDraft(String(next));
    setTouchedBid(true);
  };

  const nudgeDraft = (amount: number) => {
    setDraft(String(amount));
    setTouchedBid(true);
  };

  const toggleWatch = () => {
    setWatching((current) => {
      const next = new Set(current);
      const isWatching = next.has(activeLot.id);
      if (isWatching) next.delete(activeLot.id);
      else next.add(activeLot.id);
      setAnnouncement(
        isWatching
          ? `${activeLot.title} removed from your watch list.`
          : `${activeLot.title} added to your watch list.`,
      );
      onWatch?.({ lotId: activeLot.id, watching: !isWatching });
      return next;
    });
  };

  const reset = () => {
    setActiveId(initialActive);
    setRemaining(Object.fromEntries(lots.map((lot) => [lot.id, lot.endsIn])));
    setBids(Object.fromEntries(lots.map((lot) => [lot.id, { amount: lot.startingBid, count: 0 }])));
    setStatusOverride({});
    setWatching(new Set());
    setFeed([]);
    setTouchedBid(false);
    setAnnouncement("Auction room reset to its opening state.");
  };

  return (
    <div
      data-slot="live-auction-room"
      data-active={activeLot.id}
      data-status={status}
      data-bid={currentBid}
      data-bids={bidCount}
      data-total-bids={totalBids}
      data-watching={watching.size}
      data-feed={feed.length}
      data-live={liveCount}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-5",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Gavel className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <span className="relative flex size-1.5">
                {reduce ? null : (
                  <motion.span
                    className="absolute inline-flex size-full rounded-full bg-emerald-500 opacity-70"
                    animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
              </span>
              {liveCount} live
            </span>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1">
            <Trophy className="size-3.5" aria-hidden="true" />
            {soldCount} sold
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1">
            <Gavel className="size-3.5" aria-hidden="true" />
            {totalBids} bids
          </span>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <section aria-label="Auction lots" className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-sm font-semibold">Lots</h3>
            <span className="text-[11px] text-muted-foreground">{lots.length} in catalog</span>
          </div>
          <div
            role="radiogroup"
            aria-label="Auction lots"
            className="flex max-h-[26rem] flex-col gap-1.5 overflow-y-auto pr-0.5"
          >
            {lots.map((lot, index) => {
              const lotStatus = resolveStatus(lot);
              const lotBid = bids[lot.id]?.amount ?? lot.startingBid;
              const isActive = lot.id === activeLot.id;
              const isWatched = watching.has(lot.id);
              return (
                <button
                  key={lot.id}
                  ref={(node) => {
                    listRef.current[index] = node;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  tabIndex={isActive ? 0 : -1}
                  aria-label={`${lot.title}, ${lot.maker}, ${formatWhole(lotBid, currency)}`}
                  onClick={() => selectLot(lot.id)}
                  onKeyDown={(event) => onLotKeyDown(event, index)}
                  className={cn(
                    "flex flex-col gap-1 rounded-xl border px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "border-foreground/20 bg-muted/60"
                      : "bg-background hover:bg-muted/50",
                  )}
                >
                  <span className="flex items-center gap-1.5">
                    <span className={cn("size-1.5 rounded-full", CATEGORY_DOT[lot.category])} aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate text-xs font-medium">{lot.title}</span>
                    {isWatched ? (
                      <Heart className="size-3 fill-rose-500 text-rose-500" aria-label="Watching" />
                    ) : null}
                  </span>
                  <span className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span className="truncate">{lot.maker}</span>
                    <span className="font-medium tabular-nums text-foreground">
                      {formatWhole(lotBid, currency)}
                    </span>
                  </span>
                  <span className="flex items-center justify-between">
                    <StatusBadge status={lotStatus} />
                    <span className="text-[11px] tabular-nums text-muted-foreground">
                      {lotStatus === "live" ? clock(remaining[lot.id] ?? lot.endsIn) : CATEGORY_LABEL[lot.category]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="flex min-w-0 flex-col gap-3" aria-label="Active lot">
          <motion.div
            key={activeLot.id}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
            className="overflow-hidden rounded-xl border bg-background"
          >
            <div className="grid gap-0 sm:grid-cols-[minmax(0,1fr)_11rem]">
              <div
                className="relative flex min-h-[11rem] items-end p-4"
                style={{
                  background: `linear-gradient(135deg, ${activeLot.palette[0]}, ${activeLot.palette[1]})`,
                }}
                role="img"
                aria-label={`${activeLot.title} preview`}
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.35),transparent_55%)]" />
                <div className="relative flex flex-col gap-1 text-white drop-shadow-sm">
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-black/25 px-2 py-0.5 text-[11px] backdrop-blur-sm">
                    <span className={cn("size-1.5 rounded-full", CATEGORY_DOT[activeLot.category])} aria-hidden="true" />
                    {CATEGORY_LABEL[activeLot.category]}
                  </span>
                  <p className="text-lg font-semibold leading-tight">{activeLot.title}</p>
                  <p className="text-xs opacity-90">{activeLot.maker}</p>
                </div>
              </div>
              <div className="flex flex-col justify-between gap-2 border-t p-3 sm:border-l sm:border-t-0">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={status} />
                  <span className="font-mono text-[11px] text-muted-foreground">Lot {activeLot.id}</span>
                </div>
                <div className="flex items-center gap-3">
                  {isLive ? (
                    <CountdownRing fraction={fraction} label={clock(secondsLeft)} danger={secondsLeft <= 20} />
                  ) : (
                    <span className="grid size-[76px] place-items-center rounded-full border bg-muted/40 text-center text-[11px] font-medium text-muted-foreground">
                      {status === "sold" ? "Sold" : status === "passed" ? "Passed" : "Soon"}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Current bid</p>
                    <p className="truncate text-xl font-semibold tabular-nums" aria-live="polite">
                      {formatWhole(currentBid, currency)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{bidCount} bids</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="rounded-xl border bg-muted/30 p-3">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] uppercase tracking-wide text-muted-foreground">Estimate</span>
                <span className="text-sm font-medium tabular-nums">
                  {formatWhole(activeLot.estimateLow, currency)} – {formatWhole(activeLot.estimateHigh, currency)}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleWatch}
                aria-pressed={watched}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  watched
                    ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300"
                    : "bg-background hover:bg-muted",
                )}
              >
                <Heart className={cn("size-3.5", watched && "fill-current")} aria-hidden="true" />
                {watched ? "Watching" : "Watch lot"}
              </button>
            </div>

            <div className="mt-3 flex flex-col gap-2 rounded-lg border bg-background p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="auction-bid" className="text-xs font-medium text-muted-foreground">
                  Your bid
                </label>
                <span className="text-[11px] text-muted-foreground">
                  Next minimum {formatWhole(minNext, currency)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-1 items-center rounded-md border bg-background px-2">
                  <span className="text-sm text-muted-foreground">{currency}</span>
                  <input
                    id="auction-bid"
                    type="number"
                    min={minNext}
                    step={activeLot.increment}
                    value={draft}
                    aria-invalid={touchedBid && bidError !== "ok" && bidError !== "Enter an amount to bid."}
                    aria-describedby="auction-bid-help"
                    disabled={!isLive}
                    onChange={(event) => {
                      setDraft(event.target.value);
                      setTouchedBid(true);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        placeBid();
                      }
                    }}
                    className="w-full min-w-0 bg-transparent py-1.5 text-sm tabular-nums focus-visible:outline-none disabled:opacity-50"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Decrease bid by one increment"
                    onClick={() => bumpDraft(-1)}
                    disabled={!isLive}
                    className="grid size-8 place-items-center rounded-md border bg-background text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Minus className="size-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Increase bid by one increment"
                    onClick={() => bumpDraft(1)}
                    disabled={!isLive}
                    className="grid size-8 place-items-center rounded-md border bg-background text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={placeBid}
                  disabled={!isLive || bidError !== "ok"}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  <Gavel className="size-3.5" aria-hidden="true" />
                  Place bid
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {[minNext, minNext + activeLot.increment, minNext + activeLot.increment * 2].map((amount, index) => (
                  <button
                    key={amount}
                    type="button"
                    disabled={!isLive}
                    onClick={() => nudgeDraft(amount)}
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      index === 0 && "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                    )}
                  >
                    {formatWhole(amount, currency)}
                  </button>
                ))}
                <span id="auction-bid-help" className="ml-auto text-[11px] text-muted-foreground">
                  {!isLive
                    ? "Bidding is closed for this lot."
                    : bidError === "ok"
                      ? "Press Enter to bid."
                      : bidError}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border bg-background p-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Bid feed</h3>
              <span className="text-[11px] text-muted-foreground">{activeFeed.length} recent</span>
            </div>
            <ul className="mt-2 flex flex-col gap-1" aria-live="polite">
              <AnimatePresence initial={false}>
                {activeFeed.length === 0 ? (
                  <motion.li
                    key="empty"
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="rounded-md border border-dashed px-3 py-4 text-center text-[11px] text-muted-foreground"
                  >
                    No bids yet. Open the lot with the first bid.
                  </motion.li>
                ) : (
                  activeFeed.map((entry) => (
                    <motion.li
                      key={entry.id}
                      layout={reduce ? false : true}
                      initial={reduce ? false : { opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
                      className="flex items-center justify-between gap-2 rounded-md border bg-muted/30 px-2.5 py-1.5 text-xs"
                    >
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <Sparkles className="size-3 text-amber-500" aria-hidden="true" />
                        Paddle {String(100 + (entry.id % 40)).padStart(3, "0")}
                      </span>
                      <span className="font-semibold tabular-nums">{formatWhole(entry.amount, currency)}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Timer className="size-3" aria-hidden="true" />
                        {clock(entry.secondsLeft)}
                      </span>
                    </motion.li>
                  ))
                )}
              </AnimatePresence>
            </ul>
          </div>
        </section>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <span className="text-[11px] text-muted-foreground">
          {watched ? "This lot is on your watch list." : "Watch a lot to keep it close."}
        </span>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset room
        </button>
      </footer>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default LiveAuctionRoom;
