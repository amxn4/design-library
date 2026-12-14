"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  Clock,
  Copy,
  MapPin,
  RotateCcw,
  Star,
  UserRound,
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

export type EventTrack = { id: string; name: string; color: string };
export type EventSession = {
  id: string;
  title: string;
  trackId: string;
  start: string;
  end: string;
  speaker: string;
  room: string;
  abstract: string;
};

export type EventAgendaProps = React.ComponentProps<"div"> & {
  eventName: string;
  dayLabel: string;
  tracks: EventTrack[];
  sessions: EventSession[];
  initialFavorites?: string[];
  title?: string;
};

function minutes(value: string) {
  const [hours, mins] = value.split(":").map(Number);
  return hours * 60 + mins;
}

function overlaps(a: EventSession, b: EventSession) {
  return minutes(a.start) < minutes(b.end) && minutes(b.start) < minutes(a.end);
}

export function EventAgenda({
  eventName,
  dayLabel,
  tracks,
  sessions,
  initialFavorites = [],
  title = "Event agenda",
  className,
  ...props
}: EventAgendaProps) {
  const reduce = useHydratedReducedMotion();
  const [favorites, setFavorites] = React.useState<Set<string>>(new Set(initialFavorites));
  const [trackFilter, setTrackFilter] = React.useState("all");
  const [favoritesOnly, setFavoritesOnly] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string | null>(sessions[0]?.id ?? null);
  const [copied, setCopied] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");

  const selected = sessions.find((session) => session.id === selectedId) ?? null;
  const favoriteSessions = sessions.filter((session) => favorites.has(session.id));
  const conflicts = favoriteSessions.filter((session) =>
    favoriteSessions.some((other) => other.id !== session.id && overlaps(session, other)),
  );

  const visible = sessions
    .filter((session) => trackFilter === "all" || session.trackId === trackFilter)
    .filter((session) => !favoritesOnly || favorites.has(session.id))
    .sort((a, b) => minutes(a.start) - minutes(b.start));

  const grouped = visible.reduce<Record<string, EventSession[]>>((accumulator, session) => {
    accumulator[session.start] = [...(accumulator[session.start] ?? []), session];
    return accumulator;
  }, {});
  const starts = Object.keys(grouped).sort((a, b) => minutes(a) - minutes(b));

  const trackOf = (id: string) => tracks.find((track) => track.id === id);

  const clock = (value: number) =>
    `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
  const dayStart = sessions.length === 0 ? 9 * 60 : Math.min(...sessions.map((session) => minutes(session.start)));
  const dayEnd = sessions.length === 0 ? 17 * 60 : Math.max(...sessions.map((session) => minutes(session.end)));
  const daySpan = Math.max(1, dayEnd - dayStart);
  const favoriteMinutes = favoriteSessions.reduce(
    (sum, session) => sum + (minutes(session.end) - minutes(session.start)),
    0,
  );
  const trackMix = tracks.map((track) => ({
    ...track,
    count: sessions.filter((session) => session.trackId === track.id).length,
  }));
  const scheduleBlocks = favoriteSessions
    .map((session) => {
      const track = trackOf(session.trackId);
      return {
        ...session,
        left: ((minutes(session.start) - dayStart) / daySpan) * 100,
        width: ((minutes(session.end) - minutes(session.start)) / daySpan) * 100,
        color: track?.color ?? "#64748b",
        conflict: conflicts.some((entry) => entry.id === session.id),
      };
    })
    .sort((a, b) => a.left - b.left);

  const toggleFavorite = (session: EventSession) => {
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(session.id)) next.delete(session.id);
      else next.add(session.id);
      return next;
    });
    setAnnouncement(
      favorites.has(session.id) ? `${session.title} removed from your schedule.` : `${session.title} added to your schedule.`,
    );
  };

  const copySchedule = async () => {
    const text = [
      `${eventName} — ${dayLabel}`,
      ...favoriteSessions
        .sort((a, b) => minutes(a.start) - minutes(b.start))
        .map((session) => `${session.start}–${session.end} ${session.title} (${session.room})`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setAnnouncement("Personal schedule copied.");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setAnnouncement("Clipboard access was blocked.");
    }
  };

  const reset = () => {
    setFavorites(new Set(initialFavorites));
    setTrackFilter("all");
    setFavoritesOnly(false);
    setSelectedId(sessions[0]?.id ?? null);
    setAnnouncement("Agenda reset.");
  };

  return (
    <div
      data-slot="event-agenda"
      data-favorites={favorites.size}
      data-conflicts={conflicts.length}
      data-track={trackFilter}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <CalendarDays className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-col gap-0.5">
            <h2 className="truncate text-lg font-semibold tracking-[-0.01em]">{eventName}</h2>
            <p className="text-sm text-muted-foreground">
              {title} · {dayLabel} · {sessions.length} sessions · {favorites.size} in your schedule
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {conflicts.length > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[9px] font-semibold text-amber-700 dark:text-amber-300">
              <AlertTriangle className="size-3" aria-hidden="true" />
              {conflicts.length} clashes
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300">
              <Check className="size-3" aria-hidden="true" />
              No clashes
            </span>
          )}
          <button
            type="button"
            onClick={copySchedule}
            disabled={favorites.size === 0}
            className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {copied ? <Check className="size-3" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
            {copied ? "Copied" : "Copy schedule"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
        {(
          [
            {
              id: "sessions",
              label: "Sessions shown",
              value: `${visible.length}/${sessions.length}`,
              sub: trackFilter === "all" ? "All tracks" : (trackOf(trackFilter)?.name ?? "Filtered"),
              share: sessions.length === 0 ? 0 : Math.round((visible.length / sessions.length) * 100),
              bar: "bg-sky-500",
              frame: "border-sky-500/25 bg-sky-500/[0.04]",
              tone: "text-sky-700 dark:text-sky-300",
            },
            {
              id: "schedule",
              label: "In your schedule",
              value: `${favorites.size}`,
              sub: `${favoriteMinutes} min booked`,
              share: sessions.length === 0 ? 0 : Math.round((favorites.size / sessions.length) * 100),
              bar: "bg-amber-500",
              frame: "border-amber-500/25 bg-amber-500/[0.04]",
              tone: "text-amber-700 dark:text-amber-300",
            },
            {
              id: "clashes",
              label: "Clashes",
              value: `${conflicts.length}`,
              sub: conflicts.length === 0 ? "No overlaps" : "Review flagged sessions",
              share: favorites.size === 0 ? 0 : Math.round((conflicts.length / favorites.size) * 100),
              bar: "bg-rose-500",
              frame: "border-rose-500/25 bg-rose-500/[0.04]",
              tone: "text-rose-700 dark:text-rose-300",
            },
          ] as const
        ).map((lane) => (
          <div key={lane.id} className={cn("flex flex-col gap-1 rounded-lg border px-2 py-1.5", lane.frame)}>
            <div className="flex items-center justify-between gap-1 text-[9px] font-semibold">
              <span className={lane.tone}>{lane.label}</span>
              <span className="tabular-nums">{lane.value}</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
              <motion.span
                className={cn("block h-full rounded-full", lane.bar)}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${Math.max(0, Math.min(100, lane.share))}%` }}
                transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
              />
            </div>
            <span className="truncate text-[8px] text-muted-foreground">{lane.sub}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/20 px-2.5 py-1.5">
        <span className="text-[8px] font-semibold uppercase tracking-wide text-muted-foreground">Track mix</span>
        <div className="flex h-1.5 min-w-24 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          {trackMix.map((track) => (
            <motion.span
              key={track.id}
              className="block h-full"
              style={{ background: track.color }}
              initial={reduce ? false : { width: 0 }}
              animate={{ width: sessions.length === 0 ? "0%" : `${(track.count / sessions.length) * 100}%` }}
              transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {trackMix.map((track) => (
            <span key={track.id} className="inline-flex items-center gap-1 text-[8px] text-muted-foreground">
              <span className="size-1.5 rounded-full" style={{ background: track.color }} aria-hidden="true" />
              {track.name}
              <span className="font-semibold tabular-nums text-foreground">{track.count}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <div role="radiogroup" aria-label="Track filter" className="flex flex-wrap gap-1 rounded-lg border bg-muted/30 p-0.5">
          <label
            className={cn(
              "cursor-pointer rounded-md px-2 py-1 text-[9px] font-medium transition-colors",
              trackFilter === "all" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
            )}
          >
            <input
              type="radio"
              name="event-track"
              className="sr-only"
              checked={trackFilter === "all"}
              onChange={() => setTrackFilter("all")}
            />
            All tracks
          </label>
          {tracks.map((track) => (
            <label
              key={track.id}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[9px] font-medium transition-colors",
                trackFilter === track.id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
              )}
            >
              <input
                type="radio"
                name="event-track"
                className="sr-only"
                checked={trackFilter === track.id}
                onChange={() => setTrackFilter(track.id)}
              />
              <span className="size-1.5 rounded-full" style={{ background: track.color }} aria-hidden="true" />
              {track.name}
            </label>
          ))}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={favoritesOnly}
          onClick={() => setFavoritesOnly((value) => !value)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-full border bg-background px-2 py-0.5 text-[9px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span
            className={cn(
              "relative inline-flex h-3.5 w-6 items-center rounded-full transition-colors",
              favoritesOnly ? "bg-primary" : "bg-muted-foreground/30",
            )}
            aria-hidden="true"
          >
            <motion.span
              layout={reduce ? false : true}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 600, damping: 34 }}
              className={cn("absolute size-2.5 rounded-full bg-white shadow-sm", favoritesOnly ? "left-3" : "left-0.5")}
            />
          </span>
          My schedule
        </button>
      </div>

      <div className="rounded-xl border bg-muted/20 px-2.5 py-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[8px] font-semibold uppercase tracking-wide text-muted-foreground">My schedule</span>
          <span className="text-[8px] text-muted-foreground">
            {favoriteSessions.length} sessions · {favoriteMinutes} min booked
          </span>
        </div>
        <div className="relative mt-1.5 h-9 w-full overflow-hidden rounded-lg bg-background/70">
          {[0, 25, 50, 75, 100].map((tick) => (
            <span
              key={tick}
              className="absolute inset-y-0 w-px bg-border/70"
              style={{ left: `${tick}%` }}
              aria-hidden="true"
            />
          ))}
          {scheduleBlocks.map((block) => (
            <button
              key={block.id}
              type="button"
              onClick={() => setSelectedId(block.id)}
              title={`${block.start}–${block.end} · ${block.title}`}
              aria-label={`Open ${block.title} in your schedule`}
              style={{ left: `${block.left}%`, width: `max(3%, ${block.width}%)`, background: block.color }}
              className={cn(
                "absolute inset-y-1 overflow-hidden rounded px-1 text-left text-[7px] font-semibold leading-7 text-white shadow-sm transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                block.conflict && "ring-2 ring-amber-400 ring-offset-1 ring-offset-background",
              )}
            >
              <span className="block truncate">{block.title}</span>
            </button>
          ))}
          {scheduleBlocks.length === 0 ? (
            <span className="absolute inset-0 grid place-items-center text-[8px] text-muted-foreground">
              Star a session to build your personal timeline.
            </span>
          ) : null}
        </div>
        <div className="mt-1 flex justify-between text-[7px] tabular-nums text-muted-foreground">
          <span>{clock(dayStart)}</span>
          <span>{clock(dayEnd)}</span>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_15rem]">
        <div className="flex max-h-[36rem] flex-col gap-2 overflow-y-auto pr-0.5">
          {starts.map((start) => (
            <section key={start} aria-label={`Sessions at ${start}`} className="flex gap-2">
              <div className="flex w-10 shrink-0 flex-col items-end pt-0.5">
                <span className="rounded bg-muted px-1 py-0.5 text-[8px] font-semibold tabular-nums text-muted-foreground">
                  {start}
                </span>
                <span className="mt-1 h-full w-px bg-border" aria-hidden="true" />
              </div>
              <ul className="flex flex-1 flex-col gap-1">
                <AnimatePresence initial={false}>
                  {grouped[start].map((session) => {
                    const track = trackOf(session.trackId);
                    const isFavorite = favorites.has(session.id);
                    const conflict = conflicts.some((entry) => entry.id === session.id);
                    const isSelected = selectedId === session.id;
                    return (
                      <motion.li
                        key={session.id}
                        layout={reduce ? false : true}
                        initial={reduce ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={cn(
                          "flex items-start gap-1.5 rounded-lg border px-2 py-1.5 transition-colors",
                          isSelected ? "border-primary/50 bg-primary/[0.04]" : "bg-background",
                          conflict && isFavorite && "border-amber-500/50",
                        )}
                      >
                        <span
                          className="mt-0.5 h-8 w-1 shrink-0 rounded-full"
                          style={{ background: track?.color }}
                          aria-hidden="true"
                        />
                        <button
                          type="button"
                          onClick={() => setSelectedId(session.id)}
                          aria-pressed={isSelected}
                          className="flex min-w-0 flex-1 flex-col gap-0.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="flex items-center gap-1">
                            <span className="text-[8px] tabular-nums text-muted-foreground">
                              {session.start}–{session.end}
                            </span>
                            <span
                              className="rounded px-1 py-px text-[7px] font-semibold"
                              style={{ background: `${track?.color}1f`, color: track?.color }}
                            >
                              {track?.name}
                            </span>
                            {conflict && isFavorite ? (
                              <span className="rounded bg-amber-500/10 px-1 text-[7px] font-semibold text-amber-700 dark:text-amber-300">
                                clash
                              </span>
                            ) : null}
                          </span>
                          <span className="truncate text-[10px] font-medium">{session.title}</span>
                          <span className="flex items-center gap-1.5 text-[8px] text-muted-foreground">
                            <UserRound className="size-2" aria-hidden="true" />
                            {session.speaker}
                            <MapPin className="size-2" aria-hidden="true" />
                            {session.room}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(session)}
                          aria-pressed={isFavorite}
                          aria-label={`${isFavorite ? "Remove" : "Add"} ${session.title} ${isFavorite ? "from" : "to"} your schedule`}
                          className={cn(
                            "rounded p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isFavorite ? "text-amber-500" : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <Star className={cn("size-3.5", isFavorite && "fill-current")} aria-hidden="true" />
                        </button>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </section>
          ))}
          {starts.length === 0 ? (
            <p className="rounded-xl border border-dashed px-3 py-8 text-center text-[10px] text-muted-foreground">
              No session matches this filter.
            </p>
          ) : null}
        </div>

        <aside className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-2.5">
          <AnimatePresence mode="wait" initial={false}>
            {selected ? (
              <motion.div
                key={selected.id}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="rounded-full px-1.5 py-0.5 text-[8px] font-semibold"
                    style={{
                      background: `${trackOf(selected.trackId)?.color}1f`,
                      color: trackOf(selected.trackId)?.color,
                    }}
                  >
                    {trackOf(selected.trackId)?.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(selected)}
                    aria-pressed={favorites.has(selected.id)}
                    className={cn(
                      "rounded p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      favorites.has(selected.id) ? "text-amber-500" : "text-muted-foreground hover:text-foreground",
                    )}
                    aria-label={`${favorites.has(selected.id) ? "Remove" : "Add"} ${selected.title} ${favorites.has(selected.id) ? "from" : "to"} your schedule`}
                  >
                    <Star className={cn("size-3.5", favorites.has(selected.id) && "fill-current")} aria-hidden="true" />
                  </button>
                </div>
                <h3 className="text-xs font-semibold leading-4">{selected.title}</h3>
                <p className="text-[10px] leading-4 text-muted-foreground">{selected.abstract}</p>
                <dl className="flex flex-col gap-1 text-[9px]">
                  <div className="flex items-center gap-1.5">
                    <Clock className="size-2.5 text-muted-foreground" aria-hidden="true" />
                    <dt className="text-muted-foreground">Time</dt>
                    <dd className="ml-auto font-medium tabular-nums">
                      {selected.start}–{selected.end}
                    </dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <UserRound className="size-2.5 text-muted-foreground" aria-hidden="true" />
                    <dt className="text-muted-foreground">Speaker</dt>
                    <dd className="ml-auto font-medium">{selected.speaker}</dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="size-2.5 text-muted-foreground" aria-hidden="true" />
                    <dt className="text-muted-foreground">Room</dt>
                    <dd className="ml-auto font-medium">{selected.room}</dd>
                  </div>
                </dl>
                {favorites.has(selected.id) && conflicts.some((entry) => entry.id === selected.id) ? (
                  <p className="rounded-lg bg-amber-500/10 px-2 py-1 text-[8px] leading-3 text-amber-800 dark:text-amber-200">
                    This session overlaps another session in your schedule.
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => toggleFavorite(selected)}
                  className={cn(
                    "mt-auto inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1 text-[9px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    favorites.has(selected.id)
                      ? "border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                      : "bg-primary text-primary-foreground hover:opacity-90",
                  )}
                >
                  <Star className={cn("size-3", favorites.has(selected.id) && "fill-current")} aria-hidden="true" />
                  {favorites.has(selected.id) ? "In my schedule" : "Add to my schedule"}
                </button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </aside>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="text-[9px] text-muted-foreground">
          Star sessions to build a personal schedule and surface overlaps.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset agenda
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default EventAgenda;
