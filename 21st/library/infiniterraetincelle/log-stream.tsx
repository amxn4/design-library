"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, CirclePause, CirclePlay, Pin, Search, Terminal } from "lucide-react";

type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};
function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(subscribe, () => true, () => false);
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type LogLevel = "debug" | "info" | "warn" | "error";

export type LogEntry = {
  /** Stable identifier used by list keys and pinning. */
  id: string;
  /** Severity used by filters and tones. */
  level: LogLevel;
  /** Origin service or subsystem. */
  source: string;
  /** Single-line summary shown in the table. */
  message: string;
  /** Preformatted timestamp. */
  time: string;
  /** Optional payload revealed by expanding the row. */
  detail?: string;
  /** Pinned entries sort to the top. */
  pinned?: boolean;
};

export type LogTemplate = Omit<LogEntry, "id" | "time" | "pinned">;

export type LogStreamProps = React.ComponentProps<"div"> & {
  /** Entries shown on mount. */
  initialEntries: LogEntry[];
  /** Templates appended on an interval. Omit for a static list. */
  stream?: LogTemplate[];
  /** Heading. @default "Log stream" */
  title?: string;
  /** Delay between streamed entries in milliseconds. @default 1800 */
  intervalMs?: number;
};

const LEVELS: { id: LogLevel; label: string; tone: string }[] = [
  { id: "error", label: "Error", tone: "bg-destructive/10 text-destructive" },
  { id: "warn", label: "Warn", tone: "bg-chart-4/15 text-chart-4" },
  { id: "info", label: "Info", tone: "bg-chart-1/15 text-chart-1" },
  { id: "debug", label: "Debug", tone: "bg-muted text-muted-foreground" },
];

const COLUMNS =
  "grid grid-cols-[3.25rem_3.5rem_minmax(0,1fr)_1.75rem] items-center gap-2 sm:grid-cols-[4rem_3.5rem_5rem_minmax(0,1fr)_1.75rem]";

function stamp() {
  const date = new Date();
  return [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

/**
 * A live log stream with pause and resume, level filters and counts, search,
 * expandable detail rows and pinning. Entry data comes from props.
 *
 * @requires react, motion/react, lucide-react
 */
export function LogStream({
  initialEntries,
  stream = [],
  title = "Log stream",
  intervalMs = 1800,
  className,
  ...props
}: LogStreamProps) {
  const reduce = useHydratedReducedMotion();
  const [entries, setEntries] = React.useState<LogEntry[]>(initialEntries);
  const [paused, setPaused] = React.useState(false);
  const [levels, setLevels] = React.useState<Set<LogLevel>>(
    () => new Set<LogLevel>(["error", "warn", "info", "debug"]),
  );
  const [query, setQuery] = React.useState("");
  const [expanded, setExpanded] = React.useState<Set<string>>(new Set());
  const [announcement, setAnnouncement] = React.useState("");
  const counter = React.useRef(initialEntries.length);

  React.useEffect(() => {
    if (paused || stream.length === 0) return;
    const timer = window.setInterval(() => {
      counter.current += 1;
      const template = stream[counter.current % stream.length];
      if (!template) return;
      setEntries((current) =>
        [...current, { ...template, id: `live-${counter.current}`, time: stamp() }].slice(-80),
      );
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [paused, stream, intervalMs]);

  const counts = entries.reduce<Record<LogLevel, number>>(
    (accumulator, entry) => {
      accumulator[entry.level] += 1;
      return accumulator;
    },
    { debug: 0, info: 0, warn: 0, error: 0 },
  );

  const needle = query.trim().toLowerCase();
  const filtered = entries
    .filter((entry) => levels.has(entry.level))
    .filter(
      (entry) =>
        entry.message.toLowerCase().includes(needle) ||
        entry.source.toLowerCase().includes(needle),
    )
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  const toneFor = (level: LogLevel) =>
    LEVELS.find((entry) => entry.id === level)?.tone ?? "bg-muted text-muted-foreground";

  const toggleLevel = (level: LogLevel) => {
    setLevels((current) => {
      const next = new Set(current);
      if (next.has(level)) next.delete(level);
      else next.add(level);
      return next;
    });
  };

  const toggleExpanded = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePin = (entry: LogEntry) => {
    setEntries((current) =>
      current.map((item) => (item.id === entry.id ? { ...item, pinned: !item.pinned } : item)),
    );
    setAnnouncement(entry.pinned ? "Entry unpinned." : "Entry pinned to the top.");
  };

  return (
    <div
      data-slot="log-stream"
      data-paused={paused}
      data-count={entries.length}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Terminal className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {filtered.length} of {entries.length} entries shown
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
              paused ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary",
            )}
          >
            <motion.span
              animate={paused || reduce ? undefined : { opacity: [1, 0.35, 1] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              className={cn(
                "size-1.5 rounded-full",
                paused ? "bg-muted-foreground" : "bg-primary",
              )}
              aria-hidden="true"
            />
            {paused ? "Paused" : "Streaming"}
          </span>
          <button
            type="button"
            onClick={() => {
              setPaused((value) => !value);
              setAnnouncement(paused ? "Stream resumed." : "Stream paused.");
            }}
            className="inline-flex h-7 items-center gap-1 rounded-lg border bg-background px-2 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {paused ? (
              <CirclePlay className="size-3" aria-hidden="true" />
            ) : (
              <CirclePause className="size-3" aria-hidden="true" />
            )}
            {paused ? "Resume" : "Pause"}
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-1.5">
        {LEVELS.map((entry) => {
          const on = levels.has(entry.id);
          return (
            <button
              key={entry.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggleLevel(entry.id)}
              className={cn(
                "inline-flex h-6 items-center gap-1 rounded-full border px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                on
                  ? toneFor(entry.id)
                  : "bg-background text-muted-foreground opacity-60 hover:opacity-100",
              )}
            >
              {entry.label}
              <span className="rounded-full bg-background/70 px-1 text-xs tabular-nums text-foreground">
                {counts[entry.id]}
              </span>
            </button>
          );
        })}
        <label className="relative ml-auto min-w-40 flex-1 sm:max-w-56">
          <span className="sr-only">Search logs</span>
          <Search
            className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search logs"
            className="h-7 w-full rounded-lg border bg-background pl-7 pr-2 text-xs outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <div
          className={cn(
            COLUMNS,
            "border-b bg-muted/40 px-3 py-1.5 text-xs font-medium text-muted-foreground",
          )}
        >
          <span>Time</span>
          <span>Level</span>
          <span className="hidden sm:block">Source</span>
          <span>Message</span>
          <span className="sr-only">Actions</span>
        </div>
        <div role="list" className="max-h-[28rem] overflow-y-auto">
          <AnimatePresence initial={false}>
            {filtered.map((entry) => {
              const isOpen = expanded.has(entry.id);
              return (
                <motion.div
                  key={entry.id}
                  role="listitem"
                  layout={reduce ? false : true}
                  initial={reduce ? false : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                  className={cn("border-b last:border-b-0", entry.pinned && "bg-accent/40")}
                >
                  <div className={cn(COLUMNS, "px-3 py-2")}>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      {entry.time}
                    </span>
                    <span
                      className={cn(
                        "w-fit rounded px-1 py-px text-xs font-bold uppercase",
                        toneFor(entry.level),
                      )}
                    >
                      {entry.level}
                    </span>
                    <span className="hidden truncate font-mono text-xs text-muted-foreground sm:block">
                      {entry.source}
                    </span>
                    {entry.detail ? (
                      <button
                        type="button"
                        onClick={() => toggleExpanded(entry.id)}
                        aria-expanded={isOpen}
                        className="flex min-w-0 items-center gap-1.5 rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="min-w-0 flex-1 break-words font-mono text-xs leading-4 sm:truncate">
                          {entry.message}
                        </span>
                        <ChevronDown
                          className={cn(
                            "size-3.5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none",
                            isOpen && "rotate-180",
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    ) : (
                      <span className="min-w-0 break-words font-mono text-xs leading-4 sm:truncate">{entry.message}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => togglePin(entry)}
                      aria-label={entry.pinned ? "Unpin log entry" : "Pin log entry"}
                      aria-pressed={Boolean(entry.pinned)}
                      className={cn(
                        "grid size-7 place-items-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        entry.pinned
                          ? "text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <Pin
                        className={cn("size-3.5", entry.pinned && "fill-current")}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  <AnimatePresence initial={false}>
                    {isOpen && entry.detail ? (
                      <motion.div
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-dashed bg-muted/20 px-3 py-2 font-mono text-xs leading-5 text-muted-foreground">
                          {entry.detail}
                        </p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filtered.length === 0 ? (
            <p className="px-3 py-10 text-center text-sm text-muted-foreground">
              No entries match the current filters.
            </p>
          ) : null}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Pinned entries stay at the top through new events.
      </p>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default LogStream;
