"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { Check, Clock, Pause, Play, RotateCcw, SkipForward, Square } from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type AgendaAttendee = { id: string; name: string; role?: string };
export type AgendaStatus = "pending" | "done" | "skipped";

export type AgendaItem = {
  id: string;
  title: string;
  /** Attendee id of the presenter. */
  presenterId: string;
  /** Planned duration in minutes. */
  duration: number;
  notes?: string;
  status: AgendaStatus;
};

export type MeetingAgendaProps = React.ComponentProps<"div"> & {
  /** Meeting name shown in the heading. */
  meetingTitle: string;
  /** Date label, e.g. "Thursday 13 Feb". */
  dateLabel: string;
  /** Time label, e.g. "10:00–10:45". */
  timeLabel: string;
  /** People who can present. @default [] */
  attendees?: AgendaAttendee[];
  /** Agenda items in order. */
  items: AgendaItem[];
  /** Heading label above the meeting name. @default "Meeting agenda" */
  title?: string;
  /** Called with the final items when the meeting completes. */
  onFinish?: (items: AgendaItem[]) => void;
};

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}

const EMPTY_ATTENDEES: AgendaAttendee[] = [];

/**
 * A meeting agenda with a planning view and a live view: an item list, a
 * per-item countdown that auto-advances, pause, skip, done and end controls,
 * and a wrap-up summary. The agenda and attendees come from props.
 *
 * @requires react, lucide-react
 */
export function MeetingAgenda({
  meetingTitle,
  dateLabel,
  timeLabel,
  attendees = EMPTY_ATTENDEES,
  items,
  title = "Meeting agenda",
  onFinish,
  className,
  ...props
}: MeetingAgendaProps) {
  const [list, setList] = React.useState<AgendaItem[]>(() => items.map((item) => ({ ...item })));
  const [step, setStep] = React.useState<"plan" | "live" | "done">("plan");
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [remaining, setRemaining] = React.useState(0);
  const [running, setRunning] = React.useState(false);
  const advanceRef = React.useRef<() => void>(() => {});

  const active = list.find((item) => item.id === activeId) ?? null;
  const activeIndex = list.findIndex((item) => item.id === activeId);
  const nextItem = activeIndex >= 0 ? list.slice(activeIndex + 1).find((item) => item.status === "pending") ?? null : null;
  const planned = list.reduce((sum, item) => sum + item.duration, 0);
  const covered = list.filter((item) => item.status === "done").reduce((sum, item) => sum + item.duration, 0);
  const progress = planned === 0 ? 0 : Math.round((covered / planned) * 100);
  const doneCount = list.filter((item) => item.status === "done").length;
  const skippedCount = list.filter((item) => item.status === "skipped").length;
  const presenters = new Set(list.map((item) => item.presenterId)).size;
  const firstPending = list.find((item) => item.status === "pending") ?? null;

  const presenter = (id: string) => attendees.find((entry) => entry.id === id)?.name ?? "Unassigned";

  React.useEffect(() => {
    setList(items.map((item) => ({ ...item })));
    setStep("plan");
    setActiveId(null);
    setRemaining(0);
    setRunning(false);
  }, [items]);

  const advance = (status: "done" | "skipped") => {
    if (!activeId) return;
    const index = list.findIndex((item) => item.id === activeId);
    const updated = list.map((item) => (item.id === activeId ? { ...item, status } : item));
    setList(updated);
    const next = updated.slice(index + 1).find((item) => item.status === "pending");
    if (next) {
      setActiveId(next.id);
      setRemaining(next.duration * 60);
      return;
    }
    setActiveId(null);
    setRunning(false);
    setStep("done");
    onFinish?.(updated);
  };
  advanceRef.current = () => advance("done");

  React.useEffect(() => {
    if (step !== "live" || !running) return;
    const timer = window.setInterval(() => setRemaining((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [step, running]);

  React.useEffect(() => {
    if (step === "live" && running && remaining === 0) advanceRef.current();
  }, [remaining, running, step]);

  const start = () => {
    const first = list.find((item) => item.status === "pending");
    if (!first) return;
    setStep("live");
    setActiveId(first.id);
    setRemaining(first.duration * 60);
    setRunning(true);
  };

  const endEarly = () => {
    setRunning(false);
    setStep("done");
    onFinish?.(list);
  };

  const reset = () => {
    setList(items.map((item) => ({ ...item })));
    setStep("plan");
    setActiveId(null);
    setRemaining(0);
    setRunning(false);
  };

  const activeProgress = active ? 1 - remaining / Math.max(1, active.duration * 60) : 0;

  return (
    <div
      data-slot="meeting-agenda"
      data-step={step}
      data-active={activeId ?? ""}
      data-progress={progress}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{title}</p>
          <h2 className="break-words text-lg font-semibold tracking-[-0.01em]">{meetingTitle}</h2>
          <p className="text-sm text-muted-foreground">
            {dateLabel} · {timeLabel}
          </p>
          {attendees.length > 0 ? (
            <p className="mt-0.5 break-words text-xs text-muted-foreground">
              {attendees.map((entry) => entry.name).join(", ")}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-1.5">
          {step === "plan" ? (
            <button
              type="button"
              onClick={start}
              disabled={list.every((item) => item.status !== "pending")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Play className="size-3.5" aria-hidden="true" />
              Start meeting
            </button>
          ) : null}
          {step === "live" ? (
            <>
              <button
                type="button"
                onClick={() => setRunning((value) => !value)}
                className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {running ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
                {running ? "Pause" : "Resume"}
              </button>
              <button
                type="button"
                onClick={endEarly}
                className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Square className="size-3.5" aria-hidden="true" />
                End
              </button>
            </>
          ) : null}
          {step === "done" ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-2.5 py-1.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Plan again
            </button>
          ) : null}
        </div>
      </header>

      <div className="flex items-center gap-2">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label="Agenda progress"
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{progress}%</span>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section aria-label="Agenda items" className="flex flex-col gap-1.5">
          <h3 className="text-sm font-semibold">Agenda</h3>
          <ol className="flex flex-col gap-1.5">
            {list.map((item, index) => {
              const isActive = item.id === activeId && step === "live";
              return (
                <li
                  key={item.id}
                  aria-current={isActive ? "step" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg border px-2.5 py-2",
                    isActive ? "border-primary/50 bg-primary/5" : "bg-background",
                    item.status === "skipped" && "opacity-60",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold",
                      item.status === "done"
                        ? "bg-primary text-primary-foreground"
                        : isActive
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground",
                    )}
                  >
                    {item.status === "done" ? (
                      <Check className="size-3.5" aria-hidden="true" />
                    ) : item.status === "skipped" ? (
                      <SkipForward className="size-3" aria-hidden="true" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={cn("break-words text-sm font-medium", item.status === "done" && "text-muted-foreground line-through")}>
                      {item.title}
                    </p>
                    <p className="break-words text-xs text-muted-foreground">
                      {item.duration} min · {presenter(item.presenterId)}
                    </p>
                  </div>
                  {isActive ? (
                    <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold tabular-nums text-primary-foreground">
                      {formatClock(remaining)}
                    </span>
                  ) : (
                    <span className="shrink-0 text-xs capitalize text-muted-foreground">{item.status}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-label="Meeting state" className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-3">
          {step === "plan" ? (
            <>
              <h3 className="text-sm font-semibold">Ready when you are</h3>
              <dl className="grid grid-cols-2 gap-1.5 text-sm">
                <dt className="text-muted-foreground">Items</dt>
                <dd className="text-right font-medium tabular-nums">{list.length}</dd>
                <dt className="text-muted-foreground">Planned</dt>
                <dd className="text-right font-medium tabular-nums">{planned} min</dd>
                <dt className="text-muted-foreground">Presenters</dt>
                <dd className="text-right font-medium tabular-nums">{presenters}</dd>
              </dl>
              <div className="mt-auto border-t pt-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">First up</p>
                <p className="mt-1 break-words text-sm font-medium">
                  {firstPending?.title ?? "No pending items."}
                </p>
                {firstPending ? (
                  <p className="text-xs text-muted-foreground">
                    {firstPending.duration} min · {presenter(firstPending.presenterId)}
                  </p>
                ) : null}
              </div>
            </>
          ) : null}

          {step === "live" && active ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Now</h3>
                <span className="text-xs text-muted-foreground">
                  item {activeIndex + 1} of {list.length}
                </span>
              </div>
              <div className="rounded-lg border bg-background px-3 py-4 text-center">
                <p className="text-4xl font-semibold tabular-nums tracking-[-0.02em]">{formatClock(remaining)}</p>
                <p className="text-xs text-muted-foreground">{active.duration} min planned</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none"
                    style={{ width: `${Math.min(100, activeProgress * 100)}%` }}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-semibold">{active.title}</p>
                <p className="text-xs text-muted-foreground">Presented by {presenter(active.presenterId)}</p>
                {active.notes ? <p className="mt-1 text-sm text-muted-foreground">{active.notes}</p> : null}
              </div>
              <div className="mt-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => advance("skipped")}
                  className="inline-flex items-center gap-1 rounded-lg border bg-background px-2.5 py-1.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <SkipForward className="size-3.5" aria-hidden="true" />
                  Skip
                </button>
                <span className="min-w-0 flex-1 break-words text-xs text-muted-foreground">
                  {nextItem ? `Next: ${nextItem.title}` : "Last item"}
                </span>
                <button
                  type="button"
                  onClick={() => advance("done")}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Check className="size-3.5" aria-hidden="true" />
                  {nextItem ? "Done & next" : "Finish"}
                </button>
              </div>
            </>
          ) : null}

          {step === "done" ? (
            <>
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">Meeting wrapped</h3>
                  <p className="text-xs text-muted-foreground">
                    {doneCount} done · {skippedCount} skipped · {covered} min covered
                  </p>
                </div>
              </div>
              <p className="mt-auto text-xs text-muted-foreground">
                {list.filter((item) => item.status === "pending").length} items stayed pending.
              </p>
            </>
          ) : null}
        </section>
      </div>

      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <Clock className="size-3" aria-hidden="true" />
        Timers advance the agenda automatically when an item reaches zero.
      </p>
      <p className="sr-only" role="status">
        {step === "done" ? "Meeting finished." : step === "live" && active ? `Now presenting ${active.title}.` : ""}
      </p>
    </div>
  );
}

export default MeetingAgenda;
