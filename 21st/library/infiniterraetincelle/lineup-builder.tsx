"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BadgeDollarSign,
  Check,
  RotateCcw,
  Search,
  Save,
  Sparkles,
  Star,
  UserMinus,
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

export type LineupRole = "GK" | "DEF" | "MID" | "FWD";

export type LineupPlayer = {
  id: string;
  name: string;
  position: LineupRole;
  rating: number;
  salary: number;
};

export type FormationSlot = {
  id: string;
  role: LineupRole;
  label: string;
  /** Percentage across the pitch, left to right. */
  x: number;
  /** Percentage down the pitch, goal to goal. */
  y: number;
};

export type Formation = {
  id: string;
  label: string;
  slots: FormationSlot[];
};

export type LineupBuilderProps = React.ComponentProps<"div"> & {
  players: LineupPlayer[];
  formations: Formation[];
  defaultFormation?: string;
  salaryCap?: number;
  currency?: string;
  title?: string;
  description?: string;
  onSave?: (payload: {
    formation: string;
    starters: string[];
    captain: string | null;
  }) => void;
};

const ROLE_LABEL: Record<LineupRole, string> = {
  GK: "Goalkeeper",
  DEF: "Defender",
  MID: "Midfielder",
  FWD: "Forward",
};

const ROLE_TONE: Record<LineupRole, string> = {
  GK: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  DEF: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  MID: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  FWD: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
};

export function LineupBuilder({
  players,
  formations,
  defaultFormation,
  salaryCap = 1800000,
  currency = "$",
  title = "Shape the starting eleven",
  description = "Pick a formation, send players onto the pitch and keep the wage bill under control.",
  onSave,
  className,
  ...props
}: LineupBuilderProps) {
  const reduce = useHydratedReducedMotion();
  const [formationId, setFormationId] = React.useState(
    () => defaultFormation ?? formations[0]?.id ?? "",
  );
  const [assignments, setAssignments] = React.useState<Record<string, string>>({});
  const [captain, setCaptain] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [saved, setSaved] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");

  const formation = formations.find((entry) => entry.id === formationId) ?? formations[0];
  const slots = formation?.slots ?? [];
  const playerById = React.useMemo(
    () => new Map(players.map((player) => [player.id, player])),
    [players],
  );
  const assignedIds = Object.values(assignments);
  const starters = assignedIds
    .map((id) => playerById.get(id))
    .filter((player): player is LineupPlayer => Boolean(player));
  const bench = players.filter((player) => !assignedIds.includes(player.id));
  const filteredBench = bench.filter((player) =>
    `${player.name} ${player.position}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const filled = starters.length;
  const rating = filled
    ? starters.reduce((sum, player) => sum + player.rating, 0) / filled
    : 0;
  const salary = starters.reduce((sum, player) => sum + player.salary, 0);
  const overCap = salary > salaryCap;
  const selectedPlayer = selected ? playerById.get(selected) ?? null : null;

  const dirty =
    saved !== JSON.stringify({ formation: formationId, assignments, captain });

  const chooseFormation = (id: string) => {
    const next = formations.find((entry) => entry.id === id);
    if (!next) return;
    setFormationId(id);
    setAssignments({});
    setCaptain(null);
    setSelected(null);
    setAnnouncement(`Switched to ${next.label}. The pitch is cleared.`);
  };

  const place = (slot: FormationSlot) => {
    const currentId = assignments[slot.id];
    if (currentId) {
      setAssignments((current) => {
        const next = { ...current };
        delete next[slot.id];
        return next;
      });
      if (captain === currentId) setCaptain(null);
      setAnnouncement(`${playerById.get(currentId)?.name ?? "Player"} moved to the bench.`);
      return;
    }
    if (!selected) {
      setAnnouncement("Choose a player from the bench first.");
      return;
    }
    const player = playerById.get(selected);
    if (!player) return;
    setAssignments((current) => ({ ...current, [slot.id]: player.id }));
    setSelected(null);
    setAnnouncement(`${player.name} placed at ${slot.label}.`);
  };

  const autoFill = () => {
    const taken = new Set<string>();
    const next: Record<string, string> = {};
    slots.forEach((slot) => {
      const existing = assignments[slot.id];
      if (existing) {
        next[slot.id] = existing;
        taken.add(existing);
      }
    });
    const pool = [...players].sort((a, b) => b.rating - a.rating);
    slots.forEach((slot) => {
      if (next[slot.id]) return;
      const pick =
        pool.find((player) => player.position === slot.role && !taken.has(player.id)) ??
        pool.find((player) => !taken.has(player.id));
      if (pick) {
        next[slot.id] = pick.id;
        taken.add(pick.id);
      }
    });
    setAssignments(next);
    setSelected(null);
    setAnnouncement("Best available players placed in the open slots.");
  };

  const clearAll = () => {
    setAssignments({});
    setCaptain(null);
    setSelected(null);
    setSaved("");
    setAnnouncement("Lineup cleared.");
  };

  const save = () => {
    setSaved(JSON.stringify({ formation: formationId, assignments, captain }));
    setAnnouncement(
      `${filled} starters saved with an average rating of ${rating.toFixed(1)}.`,
    );
    onSave?.({
      formation: formationId,
      starters: assignedIds,
      captain,
    });
  };

  return (
    <div
      data-slot="lineup-builder"
      data-formation={formation?.id ?? ""}
      data-filled={filled}
      data-rating={rating.toFixed(1)}
      data-salary={salary}
      data-captain={captain ?? ""}
      data-dirty={dirty ? "true" : "false"}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Users className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={autoFill}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            Auto-fill
          </button>
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      <div
        role="radiogroup"
        aria-label="Formation"
        className="flex flex-wrap gap-1.5 rounded-xl border bg-muted/40 p-1"
      >
        {formations.map((entry) => {
          const active = entry.id === formation?.id;
          return (
            <button
              key={entry.id}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => chooseFormation(entry.id)}
              onKeyDown={(event) => {
                if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
                  return;
                }
                event.preventDefault();
                const index = formations.findIndex((item) => item.id === entry.id);
                const delta =
                  event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
                const next =
                  formations[(index + delta + formations.length) % formations.length];
                if (next) chooseFormation(next.id);
              }}
              className={cn(
                "relative flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active ? (
                <motion.span
                  layoutId={reduce ? undefined : "formation-pill"}
                  className="absolute inset-0 rounded-lg bg-emerald-600"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              ) : null}
              <span className="relative z-10">{entry.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section
          aria-label={`Pitch in ${formation?.label ?? ""}`}
          className="relative min-h-[26rem] overflow-hidden rounded-2xl border bg-emerald-500/[0.07] p-3"
        >
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full text-emerald-700/25 dark:text-emerald-300/25"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect x="4" y="3" width="92" height="94" fill="none" stroke="currentColor" strokeWidth="0.5" />
            <line x1="4" y1="50" x2="96" y2="50" stroke="currentColor" strokeWidth="0.4" />
            <circle cx="50" cy="50" r="9" fill="none" stroke="currentColor" strokeWidth="0.4" />
            <rect x="30" y="3" width="40" height="12" fill="none" stroke="currentColor" strokeWidth="0.4" />
            <rect x="30" y="85" width="40" height="12" fill="none" stroke="currentColor" strokeWidth="0.4" />
            <rect x="40" y="3" width="20" height="5" fill="none" stroke="currentColor" strokeWidth="0.4" />
            <rect x="40" y="92" width="20" height="5" fill="none" stroke="currentColor" strokeWidth="0.4" />
          </svg>

          {slots.map((slot) => {
            const playerId = assignments[slot.id];
            const player = playerId ? playerById.get(playerId) : undefined;
            const isCaptain = player && captain === player.id;
            return (
              <div
                key={slot.id}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
              >
                <div className="relative">
                  <motion.button
                    type="button"
                    layout={reduce ? false : true}
                    onClick={() => place(slot)}
                    aria-label={
                      player
                        ? `${player.name} at ${slot.label}. Click to send to the bench.`
                        : `Empty ${slot.label}. ${selected ? "Place selected player." : "Choose a player first."}`
                    }
                    aria-pressed={Boolean(player)}
                    className={cn(
                      "flex w-20 flex-col items-center gap-0.5 rounded-xl border px-1.5 py-1.5 text-center shadow-sm transition-colors sm:w-24 sm:px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-500/10",
                      player
                        ? "border-emerald-600/40 bg-background"
                        : selected
                          ? "border-dashed border-emerald-600/60 bg-background/70 hover:bg-background"
                          : "border-dashed border-emerald-700/30 bg-background/50 hover:bg-background/80",
                    )}
                  >
                    <span
                      className={cn(
                        "rounded px-1.5 py-px text-[9px] font-bold uppercase tracking-wide",
                        ROLE_TONE[slot.role],
                      )}
                    >
                      {slot.role}
                    </span>
                    {player ? (
                      <>
                        <span className="w-full truncate text-[11px] font-semibold leading-3.5">
                          {player.name}
                        </span>
                        <span className="text-[10px] tabular-nums text-muted-foreground">
                          {player.rating} OVR
                        </span>
                      </>
                    ) : (
                      <span className="py-2 text-[10px] leading-3 text-muted-foreground">
                        {slot.label}
                      </span>
                    )}
                  </motion.button>
                  {player ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCaptain(isCaptain ? null : player.id);
                        setAnnouncement(
                          isCaptain
                            ? `${player.name} is no longer captain.`
                            : `${player.name} is now captain.`,
                        );
                      }}
                      aria-label={
                        isCaptain
                          ? `Remove captain from ${player.name}`
                          : `Make ${player.name} captain`
                      }
                      aria-pressed={Boolean(isCaptain)}
                      className={cn(
                        "absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full border shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isCaptain
                          ? "border-amber-500 bg-amber-400 text-amber-950"
                          : "border-border bg-background text-muted-foreground hover:text-amber-600",
                      )}
                    >
                      <Star
                        className={cn("size-3", isCaptain && "fill-amber-950")}
                        aria-hidden="true"
                      />
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </section>

        <aside className="flex flex-col gap-3" aria-label="Squad and budget">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border bg-background px-3 py-2">
              <p className="text-[11px] text-muted-foreground">Starting XI</p>
              <p className="text-lg font-semibold tabular-nums">
                {filled}
                <span className="text-xs font-normal text-muted-foreground">/11</span>
              </p>
            </div>
            <div className="rounded-xl border bg-background px-3 py-2">
              <p className="text-[11px] text-muted-foreground">Avg rating</p>
              <p className="text-lg font-semibold tabular-nums">{rating.toFixed(1)}</p>
            </div>
          </div>

          <div className="rounded-xl border bg-background px-3 py-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1 text-muted-foreground">
                <BadgeDollarSign className="size-3.5" aria-hidden="true" />
                Wage bill
              </span>
              <span
                className={cn(
                  "font-semibold tabular-nums",
                  overCap ? "text-rose-600 dark:text-rose-400" : "text-foreground",
                )}
              >
                {currency}
                {salary.toLocaleString("en-US")}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <motion.div
                className={cn("h-full rounded-full", overCap ? "bg-rose-500" : "bg-emerald-500")}
                animate={{ width: `${Math.min(100, (salary / Math.max(1, salaryCap)) * 100)}%` }}
                transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
              />
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {overCap
                ? `${currency}${(salary - salaryCap).toLocaleString("en-US")} over the cap`
                : `${currency}${(salaryCap - salary).toLocaleString("en-US")} left of the cap`}
            </p>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2 rounded-xl border bg-background p-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold">Bench</p>
              <span className="text-[11px] text-muted-foreground">{bench.length} available</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-md border bg-muted/40 px-2">
              <Search className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search players"
                aria-label="Search bench players"
                className="w-full bg-transparent py-1.5 text-xs focus-visible:outline-none"
              />
            </div>
            <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto pr-0.5">
              <AnimatePresence initial={false}>
                {filteredBench.map((player) => {
                  const active = selected === player.id;
                  return (
                    <motion.li
                      key={player.id}
                      layout={reduce ? false : true}
                      initial={reduce ? false : { opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, x: 8 }}
                      transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                    >
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSelected(active ? null : player.id);
                          setAnnouncement(
                            active
                              ? `${player.name} unselected.`
                              : `${player.name} selected. Tap a pitch slot to place.`,
                          );
                        }}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "border-emerald-600/50 bg-emerald-500/10"
                            : "border-border bg-background hover:bg-muted/50",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-7 shrink-0 place-items-center rounded-full text-[10px] font-bold",
                            ROLE_TONE[player.position],
                          )}
                        >
                          {player.position}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-medium">{player.name}</span>
                          <span className="block text-[10px] text-muted-foreground">
                            {currency}
                            {player.salary.toLocaleString("en-US")} / week
                          </span>
                        </span>
                        <span className="text-xs font-semibold tabular-nums">{player.rating}</span>
                        {active ? (
                          <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
                        ) : null}
                      </button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
              {filteredBench.length === 0 ? (
                <li className="flex flex-col items-center gap-1 rounded-lg border border-dashed px-2 py-6 text-center text-[11px] text-muted-foreground">
                  <UserMinus className="size-4" aria-hidden="true" />
                  {bench.length === 0 ? "Everyone is on the pitch." : "No player matches that search."}
                </li>
              ) : null}
            </ul>
          </div>
        </aside>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          <span>{dirty ? "Unsaved changes" : saved ? "Lineup saved" : "Not saved yet"}</span>
          {selectedPlayer ? (
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
              {selectedPlayer.name} selected
            </span>
          ) : null}
          {filled < 11 ? (
            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 font-medium text-amber-700 dark:text-amber-300">
              {11 - filled} slot{filled === 10 ? "" : "s"} open
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={save}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <Save className="size-3.5" aria-hidden="true" />
          Save lineup
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default LineupBuilder;
