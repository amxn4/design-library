"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CalendarCheck,
  CalendarDays,
  Check,
  Clock,
  RotateCcw,
  Sparkles,
  UserRound,
  Users,
  Video,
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

export type InterviewCandidate = {
  id: string;
  name: string;
  role: string;
  stage: string;
};

export type Interviewer = {
  id: string;
  name: string;
  title: string;
  /** Slot keys in the form `dayId:time`. */
  unavailable?: string[];
};

export type InterviewDay = { id: string; label: string; date: string };

export type InterviewSchedulerProps = React.ComponentProps<"div"> & {
  candidates: InterviewCandidate[];
  interviewers: Interviewer[];
  days: InterviewDay[];
  times: string[];
  title?: string;
  defaultCandidate?: string;
  onSchedule?: (payload: { candidateId: string; slot: string; panel: string[] }) => void;
};

type Slot = { dayId: string; time: string };

const MODES = [
  { id: "video", label: "Video call", icon: Video },
  { id: "onsite", label: "On site", icon: Users },
] as const;

export function InterviewScheduler({
  candidates,
  interviewers,
  days,
  times,
  title = "Schedule an interview",
  defaultCandidate,
  onSchedule,
  className,
  ...props
}: InterviewSchedulerProps) {
  const reduce = useHydratedReducedMotion();
  const [candidateId, setCandidateId] = React.useState(
    defaultCandidate ?? candidates[0]?.id ?? "",
  );
  const [panel, setPanel] = React.useState<Set<string>>(
    () => new Set(interviewers.slice(0, 2).map((entry) => entry.id)),
  );
  const [slot, setSlot] = React.useState<Slot | null>(null);
  const [duration, setDuration] = React.useState(45);
  const [mode, setMode] = React.useState<"video" | "onsite">("video");
  const [step, setStep] = React.useState<"pick" | "confirm" | "done">("pick");
  const [announcement, setAnnouncement] = React.useState("");
  const slotRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const firstRender = React.useRef(true);

  React.useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const candidate = candidates.find((entry) => entry.id === candidateId) ?? candidates[0];
  const panelMembers = interviewers.filter((entry) => panel.has(entry.id));

  const availableFor = (dayId: string, time: string) => {
    const key = `${dayId}:${time}`;
    return panelMembers.filter((entry) => !(entry.unavailable ?? []).includes(key));
  };

  const counts = React.useMemo(() => {
    const result: Record<string, number> = {};
    days.forEach((day) => {
      times.forEach((time) => {
        const key = `${day.id}:${time}`;
        result[key] = panelMembers.filter(
          (entry) => !(entry.unavailable ?? []).includes(key),
        ).length;
      });
    });
    return result;
  }, [days, times, panelMembers]);

  const bestSlot = React.useMemo<{ key: string; count: number } | null>(() => {
    let best: { key: string; count: number } | null = null;
    for (const day of days) {
      for (const time of times) {
        const key = `${day.id}:${time}`;
        const count = counts[key] ?? 0;
        if (best === null || count > best.count) best = { key, count };
      }
    }
    return best;
  }, [counts, days, times]);

  const fullPanelSlot = React.useMemo(() => {
    for (const day of days) {
      for (const time of times) {
        if (counts[`${day.id}:${time}`] === panelMembers.length && panelMembers.length > 0) {
          return { dayId: day.id, time };
        }
      }
    }
    return null;
  }, [counts, days, times, panelMembers.length]);

  const selectSlot = (next: Slot) => {
    setSlot(next);
    const day = days.find((entry) => entry.id === next.dayId);
    setAnnouncement(`${day?.label} ${next.time} selected.`);
  };

  const togglePanel = (id: string) => {
    const person = interviewers.find((entry) => entry.id === id);
    const wasOn = panel.has(id);
    setPanel((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setSlot(null);
    setAnnouncement(`${person?.name ?? "Panel member"} ${wasOn ? "removed from" : "added to"} the panel.`);
  };

  const schedule = () => {
    if (!slot) return;
    setStep("done");
    setAnnouncement(
      `Interview scheduled on ${days.find((day) => day.id === slot.dayId)?.label} at ${slot.time}.`,
    );
    onSchedule?.({ candidateId, slot: `${slot.dayId}:${slot.time}`, panel: [...panel] });
  };

  const reset = () => {
    setCandidateId(defaultCandidate ?? candidates[0]?.id ?? "");
    setPanel(new Set(interviewers.slice(0, 2).map((entry) => entry.id)));
    setSlot(null);
    setDuration(45);
    setMode("video");
    setStep("pick");
    setAnnouncement("Scheduler reset.");
  };

  const onSlotKeyDown = (event: React.KeyboardEvent, dayIndex: number, timeIndex: number) => {
    let nextDay = dayIndex;
    let nextTime = timeIndex;
    if (event.key === "ArrowRight") nextDay = Math.min(days.length - 1, dayIndex + 1);
    else if (event.key === "ArrowLeft") nextDay = Math.max(0, dayIndex - 1);
    else if (event.key === "ArrowDown") nextTime = Math.min(times.length - 1, timeIndex + 1);
    else if (event.key === "ArrowUp") nextTime = Math.max(0, timeIndex - 1);
    else return;
    event.preventDefault();
    for (let attempt = 0; attempt < days.length + times.length; attempt += 1) {
      const key = `${days[nextDay].id}:${times[nextTime]}`;
      const target = slotRefs.current.get(key);
      if (target && !target.disabled) {
        target.focus();
        return;
      }
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        nextDay = Math.max(0, Math.min(days.length - 1, nextDay + (event.key === "ArrowRight" ? 1 : -1)));
      } else {
        nextTime = Math.max(0, Math.min(times.length - 1, nextTime + (event.key === "ArrowDown" ? 1 : -1)));
      }
      if (
        (event.key === "ArrowRight" && nextDay === days.length - 1) ||
        (event.key === "ArrowLeft" && nextDay === 0) ||
        (event.key === "ArrowDown" && nextTime === times.length - 1) ||
        (event.key === "ArrowUp" && nextTime === 0)
      ) {
        break;
      }
    }
  };

  const chosenDay = days.find((day) => day.id === slot?.dayId);
  const slotKey = slot ? `${slot.dayId}:${slot.time}` : null;

  return (
    <div
      data-slot="interview-scheduler"
      data-step={step}
      data-slot-key={slotKey ?? ""}
      data-panel={panel.size}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <CalendarDays className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              Pick a candidate, assemble the panel and find the overlap.
            </p>
          </div>
        </div>
        <div className="rounded-lg border bg-muted/30 px-2.5 py-1.5 text-right">
          <p className="text-[9px] uppercase tracking-wide text-muted-foreground">Panel</p>
          <p className="text-sm font-semibold">{panel.size} people</p>
        </div>
      </div>

      <div role="radiogroup" aria-label="Candidate" className="flex flex-wrap gap-1.5">
        {candidates.map((entry) => (
          <label
            key={entry.id}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] transition-colors focus-within:ring-2 focus-within:ring-ring",
              candidateId === entry.id
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground hover:bg-muted",
            )}
          >
            <input
              type="radio"
              name="interview-candidate"
              className="sr-only"
              checked={candidateId === entry.id}
              onChange={() => {
                setCandidateId(entry.id);
                setSlot(null);
                setAnnouncement(`${entry.name} selected.`);
              }}
            />
            <UserRound className="size-3" aria-hidden="true" />
            {entry.name}
            <span className={cn("text-[9px]", candidateId === entry.id ? "text-primary-foreground/70" : "text-muted-foreground")}>
              {entry.stage}
            </span>
          </label>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Availability</h3>
            <button
              type="button"
              disabled={!bestSlot || bestSlot.count === 0 || bestSlot.count < panelMembers.length}
              onClick={() => {
                if (!bestSlot) return;
                const [dayId, time] = bestSlot.key.split(":");
                selectSlot({ dayId, time });
              }}
              className="inline-flex items-center gap-1 rounded-full border bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Sparkles className="size-3" aria-hidden="true" />
              Best overlap
            </button>
          </div>
          <div className="max-w-full overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[24rem] border-collapse text-[11px]">
              <caption className="sr-only">Interview availability by day and time</caption>
              <thead>
                <tr className="bg-muted/50">
                  <th scope="col" className="w-14 px-2 py-1.5 text-left font-medium text-muted-foreground">Time</th>
                  {days.map((day) => (
                    <th key={day.id} scope="col" className="px-1 py-1.5 text-center font-medium">
                      <span className="flex flex-col">
                        <span>{day.label}</span>
                        <span className="text-[9px] text-muted-foreground">{day.date}</span>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {times.map((time, timeIndex) => (
                  <tr key={time} className="border-t">
                    <th scope="row" className="px-2 py-1 text-left font-normal text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-2.5" aria-hidden="true" />
                        {time}
                      </span>
                    </th>
                    {days.map((day, dayIndex) => {
                      const key = `${day.id}:${time}`;
                      const count = counts[key] ?? 0;
                      const isSelected = slotKey === key;
                      const disabled = count === 0 || panelMembers.length === 0;
                      return (
                        <td key={key} className="p-0.5">
                          <button
                            ref={(node) => {
                              if (node) slotRefs.current.set(key, node);
                              else slotRefs.current.delete(key);
                            }}
                            type="button"
                            disabled={disabled}
                            aria-pressed={isSelected}
                            aria-label={`${day.label} ${day.date} at ${time}, ${count} of ${panelMembers.length} panel members free`}
                            onClick={() => selectSlot({ dayId: day.id, time })}
                            onKeyDown={(event) => onSlotKeyDown(event, dayIndex, timeIndex)}
                            className={cn(
                              "flex w-full flex-col items-center rounded-md border px-1 py-1.5 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              isSelected
                                ? "border-primary bg-primary text-primary-foreground"
                                : disabled
                                  ? "cursor-not-allowed border-dashed text-muted-foreground/40"
                                  : count === panelMembers.length
                                    ? "border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300"
                                    : "bg-background text-muted-foreground hover:bg-muted",
                            )}
                          >
                            <span className="tabular-nums">{count}/{panelMembers.length || 0}</span>
                            {isSelected ? <Check className="mt-0.5 size-2.5" aria-hidden="true" /> : null}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[9px] text-muted-foreground sm:hidden">
            Scroll sideways to see every day.
          </p>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="text-muted-foreground">Panel:</span>
            {interviewers.map((entry) => {
              const on = panel.has(entry.id);
              return (
                <label
                  key={entry.id}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 transition-colors focus-within:ring-2 focus-within:ring-ring",
                    on ? "border-primary/50 bg-primary/[0.08]" : "bg-background text-muted-foreground hover:bg-muted",
                  )}
                  title={entry.title}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => togglePanel(entry.id)}
                    className="sr-only"
                  />
                  <span className={cn("grid size-3 place-items-center rounded-full border", on ? "border-primary bg-primary text-primary-foreground" : "")}>
                    {on ? <Check className="size-2" /> : null}
                  </span>
                  {entry.name.split(" ")[0]}
                </label>
              );
            })}
            <button
              type="button"
              disabled={!fullPanelSlot}
              onClick={() => {
                if (!fullPanelSlot) return;
                selectSlot(fullPanelSlot);
              }}
              className="ml-auto rounded-full border px-2 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Find full panel slot
            </button>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2 rounded-xl border bg-muted/20 p-3">
          <AnimatePresence mode="wait" initial={false}>
            {step === "done" ? (
              <motion.div
                key="done"
                initial={reduce ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center"
              >
                <span className="grid size-10 place-items-center rounded-full bg-emerald-500 text-white">
                  <CalendarCheck className="size-5" aria-hidden="true" />
                </span>
                <h3 ref={headingRef} tabIndex={-1} className="rounded-md text-sm font-semibold text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-emerald-300">
                  Interview scheduled
                </h3>
                <p className="text-[11px] leading-5 text-muted-foreground">
                  {candidate?.name} · {chosenDay?.label} {chosenDay?.date} · {slot?.time} ·{" "}
                  {duration} min · {mode === "video" ? "video call" : "on site"}
                </p>
                <p className="text-[10px] text-muted-foreground">{panelMembers.map((entry) => entry.name).join(", ")}</p>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={reduce ? false : { opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-1 flex-col gap-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Session</span>
                  <span className="rounded-full bg-background px-2 py-0.5 text-[10px] font-medium">
                    {candidate?.role}
                  </span>
                </div>
                <div className="rounded-lg border bg-background px-2.5 py-2 text-[11px]">
                  <p className="font-medium">{candidate?.name}</p>
                  <p className="text-[10px] text-muted-foreground">{candidate?.stage} interview</p>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Duration</span>
                  <div role="radiogroup" aria-label="Duration" className="flex gap-1">
                    {[30, 45, 60].map((value) => (
                      <label
                        key={value}
                        className={cn(
                          "flex-1 cursor-pointer rounded-md border py-1 text-center text-[10px] font-medium transition-colors focus-within:ring-2 focus-within:ring-ring",
                          duration === value ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted",
                        )}
                      >
                        <input
                          type="radio"
                          name="interview-duration"
                          className="sr-only"
                          checked={duration === value}
                          onChange={() => setDuration(value)}
                        />
                        {value} min
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Format</span>
                  <div role="radiogroup" aria-label="Interview format" className="flex gap-1">
                    {MODES.map((entry) => {
                      const Icon = entry.icon;
                      return (
                        <label
                          key={entry.id}
                          className={cn(
                            "flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-md border py-1 text-[10px] font-medium transition-colors focus-within:ring-2 focus-within:ring-ring",
                            mode === entry.id ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted",
                          )}
                        >
                          <input
                            type="radio"
                            name="interview-mode"
                            className="sr-only"
                            checked={mode === entry.id}
                            onChange={() => setMode(entry.id)}
                          />
                          <Icon className="size-3" aria-hidden="true" />
                          {entry.label}
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-auto rounded-lg border bg-background px-2.5 py-2 text-[11px]">
                  {slot ? (
                    <div className="flex flex-col gap-1.5">
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex flex-col">
                          <span className="font-medium">
                            {chosenDay?.label} {chosenDay?.date}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {slot.time} · {availableFor(slot.dayId, slot.time).length} of{" "}
                            {panelMembers.length} free
                          </span>
                        </span>
                        <Check className="size-4 text-emerald-500" aria-hidden="true" />
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {panelMembers.map((member) => {
                          const free = !(member.unavailable ?? []).includes(slotKey ?? "");
                          return (
                            <span
                              key={member.id}
                              className={cn(
                                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-px text-[9px] font-medium",
                                free
                                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                  : "bg-rose-500/10 text-rose-700 dark:text-rose-300",
                              )}
                            >
                              {free ? (
                                <Check className="size-2.5" aria-hidden="true" />
                              ) : (
                                <X className="size-2.5" aria-hidden="true" />
                              )}
                              {member.name.split(" ")[0]}
                            </span>
                          );
                        })}
                      </div>
                      {availableFor(slot.dayId, slot.time).length < panelMembers.length ? (
                        <p className="text-[9px] leading-4 text-amber-700 dark:text-amber-300">
                          Not everyone is free — pick another slot for a full panel.
                        </p>
                      ) : (
                        <p className="text-[9px] leading-4 text-emerald-700 dark:text-emerald-300">
                          Full panel available at this time.
                        </p>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">Select an available slot in the grid.</span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!slot || panelMembers.length === 0}
                  onClick={() => setStep("confirm")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Review session
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {step === "confirm" ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-2 rounded-xl border border-primary/30 bg-primary/[0.04] p-3">
              <h3 ref={headingRef} tabIndex={-1} className="rounded-md text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Confirm {candidate?.name} on {chosenDay?.label} at {slot?.time}
              </h3>
              <p className="text-[11px] leading-5 text-muted-foreground">
                {duration} minutes, {mode === "video" ? "video call" : "on site"}, with{" "}
                {panelMembers.map((entry) => entry.name).join(", ")}. A calendar invite will be sent
                to everyone.
              </p>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStep("pick")}
                  className="rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={schedule}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <CalendarCheck className="size-3.5" aria-hidden="true" />
                  Schedule interview
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex items-center justify-between gap-2 border-t pt-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </button>
        {step === "done" ? (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Schedule another
          </button>
        ) : null}
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default InterviewScheduler;
