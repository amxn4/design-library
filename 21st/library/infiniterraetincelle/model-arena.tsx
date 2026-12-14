"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  Crown,
  Equal,
  Eye,
  Gauge,
  RotateCcw,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Zap,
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

export type ArenaResponse = {
  id: string;
  modelName: string;
  text: string;
  latency: number;
  tokens: number;
};

export type ArenaRound = {
  id: string;
  prompt: string;
  responses: [ArenaResponse, ArenaResponse];
};

export type ModelArenaProps = React.ComponentProps<"div"> & {
  rounds: ArenaRound[];
  initialScores?: Record<string, number>;
  title?: string;
  onVote?: (payload: { roundId: string; winner: string | null }) => void;
};

type Vote = "a" | "b" | "tie";

export function ModelArena({
  rounds,
  initialScores = {},
  title = "Model arena",
  onVote,
  className,
  ...props
}: ModelArenaProps) {
  const reduce = useHydratedReducedMotion();
  const [roundIndex, setRoundIndex] = React.useState(0);
  const [vote, setVote] = React.useState<Vote | null>(null);
  const [revealed, setRevealed] = React.useState(false);
  const [history, setHistory] = React.useState<{ roundId: string; winner: string | null }[]>([]);
  const [announcement, setAnnouncement] = React.useState("");

  const round = rounds[roundIndex % Math.max(1, rounds.length)];
  const [left, right] = round?.responses ?? [];

  const scores = React.useMemo(() => {
    const result: Record<string, number> = { ...initialScores };
    history.forEach((entry) => {
      if (entry.winner) result[entry.winner] = (result[entry.winner] ?? 0) + 1;
    });
    return result;
  }, [history, initialScores]);

  const modelNames = React.useMemo(() => {
    const names = new Set<string>(Object.keys(initialScores));
    rounds.forEach((entry) => entry.responses.forEach((response) => names.add(response.modelName)));
    return [...names];
  }, [initialScores, rounds]);

  const wins = React.useMemo(() => {
    const result: Record<string, number> = {};
    history.forEach((entry) => {
      if (entry.winner) result[entry.winner] = (result[entry.winner] ?? 0) + 1;
    });
    return result;
  }, [history]);

  const rankedNames = React.useMemo(
    () =>
      [...modelNames].sort(
        (a, b) => (scores[b] ?? 0) - (scores[a] ?? 0) || a.localeCompare(b),
      ),
    [modelNames, scores],
  );

  const totalVotes = history.filter((entry) => entry.winner).length;
  const ties = history.filter((entry) => entry.winner === null).length;
  const maxScore = Math.max(1, ...modelNames.map((name) => scores[name] ?? 0));
  const leaderScore = Math.max(0, ...modelNames.map((name) => scores[name] ?? 0));

  const speedOf = (response: ArenaResponse) =>
    response.latency > 0 ? response.tokens / (response.latency / 1000) : 0;
  const fastest =
    left && right && left.latency !== right.latency
      ? left.latency < right.latency
        ? left
        : right
      : null;

  const choose = (choice: Vote) => {
    if (!round || vote !== null) return;
    setVote(choice);
    setRevealed(true);
    const winner =
      choice === "tie" ? null : choice === "a" ? left.modelName : right.modelName;
    setHistory((current) => [...current, { roundId: round.id, winner }]);
    setAnnouncement(
      winner
        ? `Vote recorded for ${winner}.`
        : "Vote recorded as a tie.",
    );
    onVote?.({ roundId: round.id, winner });
  };

  const nextRound = () => {
    setRoundIndex((current) => (current + 1) % Math.max(1, rounds.length));
    setVote(null);
    setRevealed(false);
    setAnnouncement("Next prompt loaded. Responses are anonymous again.");
  };

  const reset = () => {
    setRoundIndex(0);
    setVote(null);
    setRevealed(false);
    setHistory([]);
    setAnnouncement("Arena reset.");
  };

  const winnerName = vote === "a" ? left.modelName : vote === "b" ? right.modelName : null;

  return (
    <div
      data-slot="model-arena"
      data-vote={vote ?? ""}
      data-revealed={revealed}
      data-round={roundIndex + 1}
      data-votes={totalVotes}
      data-ties={ties}
      data-models={modelNames.length}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Swords className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              Two anonymous answers, one prompt. Vote first, then reveal the model.
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-wide text-muted-foreground">Rounds</p>
            <p className="text-sm font-semibold tabular-nums">
              {history.length} / {rounds.length}
            </p>
          </div>
          <div className="flex items-center gap-1" aria-label="Round progress">
            {rounds.map((entry, index) => {
              const done = history.some((voteEntry) => voteEntry.roundId === entry.id);
              const current = index === roundIndex;
              return (
                <span
                  key={entry.id}
                  aria-current={current ? "step" : undefined}
                  title={`Round ${index + 1}${done ? " · voted" : ""}`}
                  className={cn(
                    "grid size-4 place-items-center rounded-full border text-[8px] font-semibold tabular-nums transition-colors",
                    done
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : current
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-2.5" aria-hidden="true" /> : index + 1}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-muted/20 px-3 py-2">
        <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">Prompt</p>
        <p className="mt-0.5 text-xs leading-5">{round?.prompt}</p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {[left, right].map((response, index) => {
          const label = index === 0 ? "A" : "B";
          const isWinner = revealed && winnerName === response.modelName;
          const isLoser = revealed && winnerName !== null && winnerName !== response.modelName;
          const isFastest = revealed && fastest?.id === response.id;
          const speed = speedOf(response);
          return (
            <motion.section
              key={`${round?.id}-${response.id}`}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: isLoser ? 0.55 : 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
              aria-label={`Response ${label}${revealed ? ` from ${response.modelName}` : ""}`}
              className={cn(
                "flex flex-col gap-2 rounded-xl border p-3 transition-colors",
                isWinner
                  ? "border-emerald-500/50 bg-emerald-500/[0.05]"
                  : "border-border bg-background",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold">
                  Response {label}
                  {revealed ? (
                    <motion.span
                      initial={reduce ? false : { opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="text-muted-foreground"
                    >
                      · {response.modelName}
                    </motion.span>
                  ) : (
                    <Eye className="size-3 text-muted-foreground" aria-hidden="true" />
                  )}
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  {isFastest ? (
                    <motion.span
                      initial={reduce ? false : { opacity: 0, x: 4 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="inline-flex items-center gap-0.5 rounded-full bg-sky-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-sky-700 dark:text-sky-300"
                    >
                      <Zap className="size-2.5" aria-hidden="true" />
                      Fastest
                    </motion.span>
                  ) : null}
                  {isWinner ? (
                    <motion.span
                      initial={reduce ? false : { scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 22 }}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300"
                    >
                      <Trophy className="size-2.5" aria-hidden="true" />
                      Your pick
                    </motion.span>
                  ) : null}
                </span>
              </div>
              <p className="flex-1 text-[11px] leading-5 text-foreground/90">{response.text}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Timer className="size-2.5" aria-hidden="true" />
                  {response.latency} ms
                </span>
                <span className="inline-flex items-center gap-1">
                  <Gauge className="size-2.5" aria-hidden="true" />
                  {response.tokens} tokens
                </span>
                <span className="inline-flex items-center gap-1">
                  <Zap className="size-2.5" aria-hidden="true" />
                  {speed.toFixed(0)} tok/s
                </span>
              </div>
              <button
                type="button"
                aria-pressed={vote === (index === 0 ? "a" : "b")}
                disabled={vote !== null}
                onClick={() => choose(index === 0 ? "a" : "b")}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border bg-card px-2.5 py-1.5 text-[11px] font-semibold transition-colors hover:bg-muted disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Check className="size-3" aria-hidden="true" />
                This one is better
              </button>
            </motion.section>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={vote !== null}
          onClick={() => choose("tie")}
          className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Equal className="size-3.5" aria-hidden="true" />
          Too close to call
        </button>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={nextRound}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Next prompt
            <ArrowRight className="size-3" aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {revealed ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl border border-sky-500/25 bg-sky-500/[0.05] px-3 py-2"
          >
            <p className="text-[11px] text-sky-800 dark:text-sky-200">
              {vote === "tie" ? (
                <>You called it a tie. Both models get no arena point for this round.</>
              ) : (
                <>
                  You picked <span className="font-semibold">{winnerName}</span>. The other answer
                  came from{" "}
                  <span className="font-semibold">
                    {vote === "a" ? right.modelName : left.modelName}
                  </span>
                  .
                </>
              )}
            </p>
            {left && right ? (
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {[left, right].map((response) => (
                  <div
                    key={response.id}
                    className="flex items-center justify-between gap-1 rounded-md bg-background/60 px-1.5 py-1 text-[9px] text-muted-foreground"
                  >
                    <span className="truncate font-medium text-foreground/80">
                      {response.modelName}
                    </span>
                    <span className="flex shrink-0 items-center gap-1 tabular-nums">
                      <Timer className="size-2" aria-hidden="true" />
                      {response.latency} ms
                      <Zap className="size-2" aria-hidden="true" />
                      {speedOf(response).toFixed(0)} tok/s
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex flex-col gap-1.5 border-t pt-3">
        <h3 className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          <Sparkles className="size-3" aria-hidden="true" />
          Arena leaderboard
          <span className="ml-auto font-normal normal-case tracking-normal text-muted-foreground">
            {totalVotes} votes · {ties} ties
          </span>
        </h3>
        <ul className="flex flex-col gap-1.5">
          {rankedNames.map((name, rank) => {
            const score = scores[name] ?? 0;
            const won = wins[name] ?? 0;
            const share = totalVotes === 0 ? 0 : (won / totalVotes) * 100;
            const isLeader = score === leaderScore && leaderScore > 0;
            return (
              <li key={name} className="flex items-center gap-2 text-[11px]">
                <span className="w-3.5 shrink-0 text-right text-[9px] tabular-nums text-muted-foreground">
                  {rank + 1}
                </span>
                <span className="flex w-28 min-w-0 items-center gap-1 truncate font-medium">
                  {isLeader ? (
                    <Crown className="size-2.5 shrink-0 text-amber-500" aria-hidden="true" />
                  ) : null}
                  <span className="truncate">{name}</span>
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <motion.span
                    className={cn(
                      "block h-full rounded-full",
                      isLeader ? "bg-amber-500" : "bg-primary",
                    )}
                    initial={reduce ? false : { width: 0 }}
                    animate={{ width: `${(score / maxScore) * 100}%` }}
                    transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                  />
                </span>
                <span
                  className="w-7 text-right text-[9px] tabular-nums text-muted-foreground"
                  title={`${won} win${won === 1 ? "" : "s"} this session`}
                >
                  {totalVotes === 0 ? "—" : `${share.toFixed(0)}%`}
                </span>
                <span className="w-5 text-right font-semibold tabular-nums">{score}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default ModelArena;
