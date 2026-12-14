"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeftRight,
  Circle,
  Flag,
  Pause,
  Play,
  RotateCcw,
  Timer,
  TriangleAlert,
  Undo2,
  Volleyball,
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

export type TeamSide = "home" | "away";
export type ScoreEventKind = "score" | "foul" | "timeout" | "sub" | "turnover";

export type TeamInfo = {
  name: string;
  short: string;
  /** Optional season record for context. */
  record?: string;
};

export type ScoreEvent = {
  id: number;
  side: TeamSide;
  kind: ScoreEventKind;
  points?: number;
  clock: string;
  period: number;
};

export type SportsScoreboardProps = React.ComponentProps<"div"> & {
  home: TeamInfo;
  away: TeamInfo;
  initialHomeScore?: number;
  initialAwayScore?: number;
  initialHomeFouls?: number;
  initialAwayFouls?: number;
  /** Seconds in one period. */
  periodSeconds?: number;
  totalPeriods?: number;
  initialPeriod?: number;
  initialClock?: number;
  title?: string;
  description?: string;
  onEvent?: (event: ScoreEvent) => void;
};

function formatClock(total: number) {
  const safe = Math.max(0, Math.floor(total));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function describeEvent(event: ScoreEvent) {
  switch (event.kind) {
    case "score":
      return event.points === 3
        ? "Three-pointer"
        : event.points === 2
          ? "Field goal"
          : "Free throw";
    case "foul":
      return "Team foul";
    case "timeout":
      return "Timeout";
    case "sub":
      return "Substitution";
    default:
      return "Turnover";
  }
}

const KIND_ICON: Record<ScoreEventKind, React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>> = {
  score: Volleyball,
  foul: Flag,
  timeout: Timer,
  sub: ArrowLeftRight,
  turnover: ArrowLeftRight,
};

export function SportsScoreboard({
  home,
  away,
  initialHomeScore = 0,
  initialAwayScore = 0,
  initialHomeFouls = 0,
  initialAwayFouls = 0,
  periodSeconds = 180,
  totalPeriods = 4,
  initialPeriod = 2,
  initialClock = 272,
  title = "Courtside scoreboard",
  description = "Run the clock, log the plays, and watch the momentum shift.",
  onEvent,
  className,
  ...props
}: SportsScoreboardProps) {
  const reduce = useHydratedReducedMotion();
  const [clock, setClock] = React.useState(initialClock);
  const [period, setPeriod] = React.useState(initialPeriod);
  const [running, setRunning] = React.useState(false);
  const [events, setEvents] = React.useState<ScoreEvent[]>([]);
  const [possession, setPossession] = React.useState<TeamSide>("home");
  const [team, setTeam] = React.useState<TeamSide>("home");
  const [announcement, setAnnouncement] = React.useState("");
  const seq = React.useRef(0);
  const eventList = React.useRef<HTMLDivElement | null>(null);

  const final = period > totalPeriods;

  React.useEffect(() => {
    if (!running || final) return;
    const timer = window.setInterval(() => {
      setClock((current) => {
        if (current > 1) return current - 1;
        setPeriod((p) => {
          const next = p + 1;
          if (next > totalPeriods) {
            setRunning(false);
            return next;
          }
          return next;
        });
        return periodSeconds;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, final, periodSeconds, totalPeriods]);

  const nextId = () => {
    seq.current += 1;
    return seq.current;
  };

  const addEvent = (side: TeamSide, kind: ScoreEventKind, points?: number) => {
    if (final) return;
    const event: ScoreEvent = {
      id: nextId(),
      side,
      kind,
      points,
      clock: formatClock(clock),
      period: Math.min(period, totalPeriods),
    };
    setEvents((current) => [event, ...current]);
    if (kind === "score") {
      setPossession(side === "home" ? "away" : "home");
    } else if (kind === "turnover") {
      setPossession(side === "home" ? "away" : "home");
    }
    const teamName = side === "home" ? home.name : away.name;
    setAnnouncement(`${describeEvent(event)} for ${teamName} at ${event.clock}.`);
    onEvent?.(event);
  };

  const scoreOf = (side: TeamSide) =>
    (side === "home" ? initialHomeScore : initialAwayScore) +
    events
      .filter((event) => event.side === side && event.kind === "score")
      .reduce((sum, event) => sum + (event.points ?? 0), 0);

  const foulsOf = (side: TeamSide) =>
    (side === "home" ? initialHomeFouls : initialAwayFouls) +
    events.filter((event) => event.side === side && event.kind === "foul").length;

  const timeoutsOf = (side: TeamSide) =>
    events.filter((event) => event.side === side && event.kind === "timeout").length;

  const homeScore = scoreOf("home");
  const awayScore = scoreOf("away");
  const homeFouls = foulsOf("home");
  const awayFouls = foulsOf("away");
  const homeTimeouts = timeoutsOf("home");
  const awayTimeouts = timeoutsOf("away");

  const involved = events.length + 2;
  const homeShare = Math.round(
    ((events.filter((event) => event.side === "home").length + 1) / involved) * 100,
  );
  const awayShare = 100 - homeShare;

  const totalPoints = homeScore + awayScore;
  const leader: TeamSide | null = homeScore === awayScore ? null : homeScore > awayScore ? "home" : "away";

  const toggleClock = () => {
    if (final) return;
    setRunning((value) => {
      setAnnouncement(value ? "Clock paused." : "Clock running.");
      return !value;
    });
  };

  const undoLast = () => {
    setEvents((current) => {
      if (current.length === 0) return current;
      const [last, ...rest] = current;
      setAnnouncement(`Removed ${describeEvent(last)} from the log.`);
      return rest;
    });
  };

  const endGame = () => {
    setRunning(false);
    setPeriod(totalPeriods + 1);
    setAnnouncement(
      `Final. ${home.short} ${homeScore}, ${away.short} ${awayScore}.`,
    );
  };

  const reset = () => {
    setClock(initialClock);
    setPeriod(initialPeriod);
    setRunning(false);
    setEvents([]);
    setPossession("home");
    setTeam("home");
    setAnnouncement("Scoreboard reset to the opening tip.");
  };

  const statRows = [
    { label: "Points", home: homeScore, away: awayScore },
    { label: "Team fouls", home: homeFouls, away: awayFouls },
    { label: "Timeouts", home: homeTimeouts, away: awayTimeouts },
    {
      label: "Scoring runs",
      home: events.filter((event) => event.side === "home" && event.kind === "score").length,
      away: events.filter((event) => event.side === "away" && event.kind === "score").length,
    },
  ];

  return (
    <div
      data-slot="sports-scoreboard"
      data-home={homeScore}
      data-away={awayScore}
      data-status={final ? "final" : running ? "live" : "paused"}
      data-running={running ? "true" : "false"}
      data-period={final ? totalPeriods : period}
      data-clock={formatClock(clock)}
      data-events={events.length}
      data-possession={possession}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-5",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Volleyball className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize",
                final
                  ? "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300"
                  : running
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-border bg-muted text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  final ? "bg-violet-500" : running ? "bg-emerald-500" : "bg-muted-foreground",
                )}
                aria-hidden="true"
              />
              {final ? "Final" : running ? "Live" : "Paused"}
            </span>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
              {final ? "Game over" : `Period ${Math.min(period, totalPeriods)} of ${totalPeriods}`}
            </span>
            <span className="font-mono text-2xl font-semibold tabular-nums" aria-live="off">
              {final ? "0:00" : formatClock(clock)}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleClock}
              disabled={final}
              aria-label={running ? "Pause clock" : "Start clock"}
              className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {running ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={endGame}
              disabled={final}
              className="rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              End game
            </button>
          </div>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        {(
          [
            { side: "home" as TeamSide, info: home, score: homeScore, fouls: homeFouls, timeouts: homeTimeouts },
            { side: "away" as TeamSide, info: away, score: awayScore, fouls: awayFouls, timeouts: awayTimeouts },
          ]
        ).map((teamCard) => {
          const isHome = teamCard.side === "home";
          const hasPossession = possession === teamCard.side && !final;
          return (
            <div
              key={teamCard.side}
              className={cn(
                "relative overflow-hidden rounded-xl border p-3",
                isHome ? "sm:bg-sky-500/[0.04]" : "sm:bg-rose-500/[0.04]",
                hasPossession && "ring-1 ring-inset",
                hasPossession && (isHome ? "ring-sky-500/40" : "ring-rose-500/40"),
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "grid size-7 place-items-center rounded-md text-[11px] font-bold text-white",
                        isHome ? "bg-sky-500" : "bg-rose-500",
                      )}
                      aria-hidden="true"
                    >
                      {teamCard.info.short.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="truncate text-sm font-semibold">{teamCard.info.name}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {teamCard.info.record ?? "—"}
                  </p>
                </div>
                {hasPossession ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-medium",
                      isHome
                        ? "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
                    )}
                  >
                    <Circle className="size-2 fill-current" aria-hidden="true" />
                    Ball
                  </span>
                ) : null}
              </div>

              <div className="mt-2 flex items-end justify-between gap-2">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={teamCard.score}
                    initial={reduce ? false : { opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.9 }}
                    transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
                    className={cn(
                      "text-5xl font-bold leading-none tabular-nums",
                      hasPossession && (isHome ? "text-sky-600 dark:text-sky-400" : "text-rose-600 dark:text-rose-400"),
                    )}
                  >
                    {teamCard.score}
                  </motion.span>
                </AnimatePresence>
                <div className="flex flex-col items-end gap-0.5 text-[11px] text-muted-foreground">
                  <span>{teamCard.fouls} team fouls</span>
                  <span>{teamCard.timeouts} timeouts</span>
                </div>
              </div>

              {leader === teamCard.side && totalPoints > 0 ? (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                  Leading by {Math.abs(homeScore - awayScore)}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="flex flex-col gap-3 rounded-xl border bg-background p-3" aria-label="Play controls">
          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Team
            </p>
            <div role="radiogroup" aria-label="Which team gets the play" className="flex gap-1.5">
              {(
                [
                  { id: "home" as TeamSide, name: home.short },
                  { id: "away" as TeamSide, name: away.short },
                ]
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={team === option.id}
                  onClick={() => setTeam(option.id)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                      event.preventDefault();
                      setTeam(option.id === "home" ? "away" : "home");
                    }
                  }}
                  className={cn(
                    "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    team === option.id ? "bg-foreground text-background" : "bg-background hover:bg-muted",
                  )}
                >
                  {option.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {[1, 2, 3].map((points) => (
              <button
                key={points}
                type="button"
                disabled={final}
                onClick={() => addEvent(team, "score", points)}
                className="flex flex-col items-center gap-0.5 rounded-md border bg-background px-2 py-2 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="text-base font-semibold tabular-nums">+{points}</span>
                <span className="text-[10px] text-muted-foreground">
                  {points === 3 ? "Three" : points === 2 ? "Field goal" : "Free throw"}
                </span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            <button
              type="button"
              disabled={final}
              onClick={() => addEvent(team, "foul")}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border bg-background px-2 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Flag className="size-3.5" aria-hidden="true" />
              Foul
            </button>
            <button
              type="button"
              disabled={final}
              onClick={() => addEvent(team, "timeout")}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border bg-background px-2 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Timer className="size-3.5" aria-hidden="true" />
              Timeout
            </button>
            <button
              type="button"
              disabled={final}
              onClick={() => addEvent(team, "sub")}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border bg-background px-2 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeftRight className="size-3.5" aria-hidden="true" />
              Sub
            </button>
          </div>

          <button
            type="button"
            disabled={final}
            onClick={() => addEvent(possession, "turnover")}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-dashed bg-background px-2 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeftRight className="size-3.5" aria-hidden="true" />
            Turnover · {possession === "home" ? home.short : away.short} to {possession === "home" ? away.short : home.short}
          </button>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-2">
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Circle className={cn("size-2", possession === "home" ? "fill-sky-500 text-sky-500" : "fill-rose-500 text-rose-500")} aria-hidden="true" />
                Possession {possession === "home" ? home.short : away.short}
              </span>
            </div>
            <button
              type="button"
              onClick={undoLast}
              disabled={events.length === 0}
              className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 text-[11px] font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Undo2 className="size-3" aria-hidden="true" />
              Undo last
            </button>
          </div>
        </section>

        <aside className="flex flex-col gap-3" aria-label="Team stats and play log">
          <div className="rounded-xl border bg-background p-3">
            <div className="flex items-center justify-between text-[11px] font-medium">
              <span className="text-sky-600 dark:text-sky-400">{home.short}</span>
              <span className="text-muted-foreground">Possession</span>
              <span className="text-rose-600 dark:text-rose-400">{away.short}</span>
            </div>
            <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-muted">
              <motion.div
                className="h-full bg-sky-500"
                animate={{ width: `${homeShare}%` }}
                transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
              />
              <motion.div
                className="h-full bg-rose-500"
                animate={{ width: `${awayShare}%` }}
                transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[10px] tabular-nums text-muted-foreground">
              <span>{homeShare}%</span>
              <span>{awayShare}%</span>
            </div>

            <dl className="mt-3 flex flex-col gap-1.5">
              {statRows.map((row) => (
                <div key={row.label} className="flex items-center gap-2 text-[11px]">
                  <span className="w-6 text-right font-medium tabular-nums">{row.home}</span>
                  <span className="flex-1 text-center text-muted-foreground">{row.label}</span>
                  <span className="w-6 font-medium tabular-nums">{row.away}</span>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex min-h-0 flex-1 flex-col rounded-xl border bg-background p-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Play log</h3>
              <span className="text-[11px] text-muted-foreground">{events.length} plays</span>
            </div>
            <div ref={eventList} className="mt-2 flex max-h-52 flex-col gap-1 overflow-y-auto pr-0.5">
              <AnimatePresence initial={false}>
                {events.length === 0 ? (
                  <motion.p
                    key="empty"
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="rounded-md border border-dashed px-3 py-4 text-center text-[11px] text-muted-foreground"
                  >
                    The log is empty. Log a play to start the story.
                  </motion.p>
                ) : (
                  events.map((event) => {
                    const Icon = KIND_ICON[event.kind];
                    const isHome = event.side === "home";
                    return (
                      <motion.div
                        key={event.id}
                        layout={reduce ? false : true}
                        initial={reduce ? false : { opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
                        className="flex items-center gap-2 rounded-md border bg-muted/30 px-2 py-1 text-[11px]"
                      >
                        <span className="w-9 shrink-0 font-mono text-muted-foreground">{event.clock}</span>
                        <span
                          className={cn(
                            "grid size-4 shrink-0 place-items-center rounded-sm text-white",
                            isHome ? "bg-sky-500" : "bg-rose-500",
                          )}
                          aria-hidden="true"
                        >
                          <Icon className="size-2.5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1 truncate">
                          <span className="font-medium">{isHome ? home.short : away.short}</span>{" "}
                          {describeEvent(event)}
                          {event.kind === "score" ? ` +${event.points ?? 0}` : ""}
                        </span>
                        <span className="shrink-0 text-muted-foreground">P{event.period}</span>
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </div>
        </aside>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <span className="text-[11px] text-muted-foreground">
          {final
            ? `Final score · ${home.short} ${homeScore} – ${awayScore} ${away.short}`
            : leader
              ? `${leader === "home" ? home.name : away.name} leads by ${Math.abs(homeScore - awayScore)}`
              : "All square. Next basket swings the room."}
        </span>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset board
        </button>
      </footer>

      {final ? (
        <div className="flex items-center gap-2 rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs text-violet-700 dark:text-violet-300">
          <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
          The game is final. Reset the board to call another one.
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default SportsScoreboard;
