"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Landmark,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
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

export type ExhibitRoom = {
  id: string;
  name: string;
  theme: string;
  description: string;
};

export type ExhibitArtwork = {
  id: string;
  roomId: string;
  title: string;
  artist: string;
  year: string;
  medium: string;
  palette: [string, string];
  summary: string;
  transcript: string[];
  curatorNote?: string;
};

export type MuseumExhibitGuideProps = React.ComponentProps<"div"> & {
  rooms: ExhibitRoom[];
  artworks: ExhibitArtwork[];
  venue?: string;
  startingArtworkId?: string;
  title?: string;
  description?: string;
  onVisit?: (payload: { artworkId: string; visited: boolean }) => void;
  onFavorite?: (payload: { artworkId: string; favorite: boolean }) => void;
};

function initials(text: string) {
  return text
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function MuseumExhibitGuide({
  rooms,
  artworks,
  venue = "West Wing Gallery",
  startingArtworkId,
  title = "Shapes of Light",
  description = "Pick a room, follow the audio guide and build your own route through the show.",
  onVisit,
  onFavorite,
  className,
  ...props
}: MuseumExhibitGuideProps) {
  const reduce = useHydratedReducedMotion();
  const ordered = React.useMemo(() => {
    const byRoom = rooms.map((room) => artworks.filter((artwork) => artwork.roomId === room.id));
    return byRoom.flat();
  }, [rooms, artworks]);

  const initialArtwork =
    ordered.find((artwork) => artwork.id === startingArtworkId) ?? ordered[0];
  const [roomId, setRoomId] = React.useState(
    initialArtwork?.roomId ?? rooms[0]?.id ?? "",
  );
  const [artworkId, setArtworkId] = React.useState(initialArtwork?.id ?? "");
  const [visited, setVisited] = React.useState<Set<string>>(() => new Set());
  const [favorites, setFavorites] = React.useState<Set<string>>(() => new Set());
  const [playing, setPlaying] = React.useState(false);
  const [line, setLine] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState("");
  const roomRef = React.useRef<Array<HTMLButtonElement | null>>([]);
  const stopRef = React.useRef<Array<HTMLButtonElement | null>>([]);

  const roomArtworks = React.useMemo(
    () => artworks.filter((artwork) => artwork.roomId === roomId),
    [artworks, roomId],
  );

  const active =
    artworks.find((artwork) => artwork.id === artworkId) ?? ordered[0] ?? artworks[0];

  React.useEffect(() => {
    if (!roomArtworks.some((artwork) => artwork.id === artworkId)) {
      const next = roomArtworks[0] ?? ordered[0];
      if (next) setArtworkId(next.id);
    }
  }, [roomId, roomArtworks, artworkId, ordered]);

  React.useEffect(() => {
    setPlaying(false);
    setLine(0);
  }, [artworkId]);

  React.useEffect(() => {
    if (!playing || !active) return;
    const timer = window.setInterval(() => {
      setLine((current) => {
        if (current >= active.transcript.length - 1) {
          setPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, 2600);
    return () => window.clearInterval(timer);
  }, [playing, active]);

  if (!active) {
    return (
      <div
        data-slot="museum-exhibit-guide"
        className={cn("rounded-2xl border bg-card p-6 text-sm text-muted-foreground", className)}
        {...props}
      >
        No artworks on display yet.
      </div>
    );
  }

  const activeRoom = rooms.find((room) => room.id === active.roomId);
  const visitedCount = visited.size;
  const total = artworks.length;
  const progress = total > 0 ? Math.round((visitedCount / total) * 100) : 0;
  const favoriteCount = favorites.size;
  const transcriptProgress =
    active.transcript.length > 0 ? ((line + 1) / active.transcript.length) * 100 : 0;
  const isVisited = visited.has(active.id);
  const isFavorite = favorites.has(active.id);
  const stopNumber = ordered.findIndex((artwork) => artwork.id === active.id) + 1;

  const roomProgress = (id: string) => {
    const list = artworks.filter((artwork) => artwork.roomId === id);
    const done = list.filter((artwork) => visited.has(artwork.id)).length;
    return { done, total: list.length };
  };

  const selectRoom = (id: string) => {
    setRoomId(id);
    const first = artworks.find((artwork) => artwork.roomId === id);
    if (first) setArtworkId(first.id);
  };

  const moveRoom = (index: number, direction: number) => {
    if (rooms.length === 0) return;
    const next = (index + direction + rooms.length) % rooms.length;
    const id = rooms[next]?.id;
    if (id) {
      selectRoom(id);
      roomRef.current[next]?.focus();
    }
  };

  const moveStop = (index: number, direction: number) => {
    if (roomArtworks.length === 0) return;
    const next = (index + direction + roomArtworks.length) % roomArtworks.length;
    const id = roomArtworks[next]?.id;
    if (id) {
      setArtworkId(id);
      stopRef.current[next]?.focus();
    }
  };

  const toggleVisited = () => {
    setVisited((current) => {
      const next = new Set(current);
      const was = next.has(active.id);
      if (was) next.delete(active.id);
      else next.add(active.id);
      setAnnouncement(
        was ? `${active.title} removed from your route.` : `${active.title} added to your route.`,
      );
      onVisit?.({ artworkId: active.id, visited: !was });
      return next;
    });
  };

  const toggleFavorite = () => {
    setFavorites((current) => {
      const next = new Set(current);
      const was = next.has(active.id);
      if (was) next.delete(active.id);
      else next.add(active.id);
      setAnnouncement(was ? `${active.title} unfavourited.` : `${active.title} saved for later.`);
      onFavorite?.({ artworkId: active.id, favorite: !was });
      return next;
    });
  };

  const nextStop = () => {
    const index = ordered.findIndex((artwork) => artwork.id === active.id);
    const next = ordered[(index + 1) % Math.max(1, ordered.length)];
    if (!next) return;
    setRoomId(next.roomId);
    setArtworkId(next.id);
    setPlaying(false);
    setVisited((current) => new Set(current).add(active.id));
    setAnnouncement(`${active.title} marked visited. Next stop: ${next.title}.`);
  };

  const previousStop = () => {
    const index = ordered.findIndex((artwork) => artwork.id === active.id);
    const prev = ordered[(index - 1 + ordered.length) % Math.max(1, ordered.length)];
    if (!prev) return;
    setRoomId(prev.roomId);
    setArtworkId(prev.id);
    setPlaying(false);
  };

  const jumpToLine = (index: number) => {
    setLine(index);
    setAnnouncement(`Transcript at line ${index + 1} of ${active.transcript.length}.`);
  };

  const reset = () => {
    const first = ordered[0];
    setRoomId(first?.roomId ?? rooms[0]?.id ?? "");
    setArtworkId(first?.id ?? "");
    setVisited(new Set());
    setFavorites(new Set());
    setPlaying(false);
    setLine(0);
    setAnnouncement("Tour reset. The gallery is fresh again.");
  };

  const route = ordered.filter((artwork) => visited.has(artwork.id));

  return (
    <div
      data-slot="museum-exhibit-guide"
      data-room={roomId}
      data-artwork={active.id}
      data-visited={visitedCount}
      data-total={total}
      data-favorites={favoriteCount}
      data-playing={playing ? "true" : "false"}
      data-line={line}
      data-progress={progress}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-5",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <Landmark className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
          <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <MapPin className="size-3" aria-hidden="true" />
            {venue} · {rooms.length} rooms · {total} works
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Route</span>
            <span className="text-sm font-semibold tabular-nums">
              {visitedCount} / {total}
            </span>
          </div>
          <div className="h-9 w-28 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <motion.div
              className="h-full rounded-full bg-violet-500"
              animate={{ width: `${progress}%` }}
              transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
            />
          </div>
          <span className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 text-[11px] text-muted-foreground">
            <Star className="size-3" aria-hidden="true" />
            {favoriteCount}
          </span>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <section className="flex min-w-0 flex-col gap-3" aria-label="Gallery rooms">
          <div
            role="radiogroup"
            aria-label="Rooms"
            className="flex flex-col gap-1.5"
          >
            {rooms.map((room, index) => {
              const selected = room.id === roomId;
              const p = roomProgress(room.id);
              return (
                <button
                  key={room.id}
                  ref={(node) => {
                    roomRef.current[index] = node;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectRoom(room.id)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
                      event.preventDefault();
                      moveRoom(index, 1);
                    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
                      event.preventDefault();
                      moveRoom(index, -1);
                    }
                  }}
                  className={cn(
                    "flex flex-col gap-1 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected ? "border-foreground/25 bg-muted/60" : "bg-background hover:bg-muted/50",
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{room.name}</span>
                    <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                      {p.done}/{p.total}
                    </span>
                  </span>
                  <span className="truncate text-[11px] text-muted-foreground">{room.theme}</span>
                  <span className="flex gap-0.5" aria-hidden="true">
                    {artworks
                      .filter((artwork) => artwork.roomId === room.id)
                      .map((artwork) => (
                        <span
                          key={artwork.id}
                          className={cn(
                            "h-1 flex-1 rounded-full",
                            visited.has(artwork.id) ? "bg-violet-500" : "bg-muted",
                          )}
                        />
                      ))}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex min-h-0 flex-col rounded-xl border bg-background p-2">
            <div className="flex items-center justify-between px-1 pb-1">
              <h3 className="text-xs font-semibold">Stops here</h3>
              <span className="text-[10px] text-muted-foreground">{roomArtworks.length}</span>
            </div>
            <div
              role="radiogroup"
              aria-label={`Artworks in ${activeRoom?.name ?? "this room"}`}
              className="flex max-h-56 flex-col gap-1 overflow-y-auto pr-0.5"
            >
              {roomArtworks.map((artwork, index) => {
                const selected = artwork.id === active.id;
                return (
                  <button
                    key={artwork.id}
                    ref={(node) => {
                      stopRef.current[index] = node;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setArtworkId(artwork.id)}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
                        event.preventDefault();
                        moveStop(index, 1);
                      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
                        event.preventDefault();
                        moveStop(index, -1);
                      }
                    }}
                    className={cn(
                      "flex items-center gap-2 rounded-lg border px-1.5 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected ? "border-foreground/20 bg-muted/60" : "bg-background hover:bg-muted/40",
                    )}
                  >
                    <span
                      className="size-8 shrink-0 rounded-md"
                      style={{
                        background: `linear-gradient(135deg, ${artwork.palette[0]}, ${artwork.palette[1]})`,
                      }}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] font-medium">{artwork.title}</span>
                      <span className="block truncate text-[10px] text-muted-foreground">{artwork.artist}</span>
                    </span>
                    {favorites.has(artwork.id) ? (
                      <Star className="size-3 shrink-0 fill-amber-400 text-amber-400" aria-hidden="true" />
                    ) : visited.has(artwork.id) ? (
                      <Check className="size-3 shrink-0 text-emerald-500" aria-label="Visited" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="min-w-0" aria-label="Artwork detail">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
              className="flex flex-col gap-3"
            >
              <div
                className="relative flex min-h-[12rem] items-end overflow-hidden rounded-xl border p-4"
                style={{
                  background: `linear-gradient(135deg, ${active.palette[0]}, ${active.palette[1]})`,
                }}
                role="img"
                aria-label={`${active.title} by ${active.artist}`}
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.4),transparent_55%)]" />
                <div className="absolute right-4 top-4 flex gap-1">
                  <button
                    type="button"
                    onClick={toggleFavorite}
                    aria-pressed={isFavorite}
                    aria-label={isFavorite ? `Remove ${active.title} from favourites` : `Save ${active.title} to favourites`}
                    className={cn(
                      "grid size-8 place-items-center rounded-full bg-black/25 text-white backdrop-blur-sm transition-colors hover:bg-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                      isFavorite && "text-amber-300",
                    )}
                  >
                    <Star className={cn("size-4", isFavorite && "fill-current")} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={toggleVisited}
                    aria-pressed={isVisited}
                    aria-label={isVisited ? `Remove ${active.title} from route` : `Add ${active.title} to route`}
                    className="grid size-8 place-items-center rounded-full bg-black/25 text-white backdrop-blur-sm transition-colors hover:bg-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <Bookmark className={cn("size-4", isVisited && "fill-current")} aria-hidden="true" />
                  </button>
                </div>
                <div className="relative flex flex-col gap-1 text-white drop-shadow-sm">
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-black/25 px-2 py-0.5 text-[11px] backdrop-blur-sm">
                    <Sparkles className="size-3" aria-hidden="true" />
                    Stop {stopNumber} of {total} · {activeRoom?.name}
                  </span>
                  <p className="text-xl font-semibold leading-tight">{active.title}</p>
                  <p className="text-xs opacity-90">
                    {active.artist} · {active.year} · {active.medium}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-5 text-muted-foreground">{active.summary}</p>

              <div className="rounded-xl border bg-background p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid size-7 place-items-center rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400">
                      <Headphones className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold">Audio guide</p>
                      <p className="text-[10px] text-muted-foreground">
                        Track {line + 1} of {active.transcript.length}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPlaying((value) => !value)}
                    aria-label={playing ? "Pause audio guide" : "Play audio guide"}
                    className="inline-flex items-center gap-1.5 rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    {playing ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
                    {playing ? "Pause" : "Play"}
                  </button>
                </div>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <motion.div
                    className="h-full rounded-full bg-violet-500"
                    animate={{ width: `${transcriptProgress}%` }}
                    transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
                  />
                </div>

                <div className="mt-2 flex max-h-40 flex-col gap-1 overflow-y-auto pr-0.5">
                  {active.transcript.map((text, index) => {
                    const isLine = index === line;
                    return (
                      <button
                        key={`${active.id}-line-${index}`}
                        type="button"
                        onClick={() => jumpToLine(index)}
                        aria-current={isLine ? "true" : undefined}
                        className={cn(
                          "flex items-start gap-2 rounded-md px-2 py-1 text-left text-[11px] leading-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          isLine
                            ? "bg-violet-500/10 text-foreground"
                            : "text-muted-foreground hover:bg-muted/60",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full text-[9px] font-semibold",
                            isLine ? "bg-violet-500 text-white" : "bg-muted text-muted-foreground",
                          )}
                          aria-hidden="true"
                        >
                          {index + 1}
                        </span>
                        <span>{text}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 flex items-center justify-between gap-2 border-t pt-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => jumpToLine(Math.max(0, line - 1))}
                      disabled={line === 0}
                      aria-label="Previous transcript line"
                      className="grid size-7 place-items-center rounded-md border bg-background text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ChevronLeft className="size-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToLine(Math.min(active.transcript.length - 1, line + 1))}
                      disabled={line >= active.transcript.length - 1}
                      aria-label="Next transcript line"
                      className="grid size-7 place-items-center rounded-md border bg-background text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ChevronRight className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {playing ? "Playing the room narration" : "Tap a line to skip ahead"}
                  </span>
                </div>
              </div>

              {active.curatorNote ? (
                <div className="rounded-lg border border-violet-500/30 bg-violet-500/[0.06] px-3 py-2 text-[11px] leading-4 text-violet-700 dark:text-violet-300">
                  <span className="font-semibold">Curator’s note.</span> {active.curatorNote}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={previousStop}
                    aria-label="Previous stop"
                    className="grid size-8 place-items-center rounded-md border bg-background text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={toggleVisited}
                    aria-pressed={isVisited}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isVisited
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "bg-background hover:bg-muted",
                    )}
                  >
                    <Check className="size-3.5" aria-hidden="true" />
                    {isVisited ? "Visited" : "Mark visited"}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={nextStop}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  Next stop
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </section>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <div className="flex min-w-0 flex-wrap items-center gap-1">
          <span className="text-[11px] text-muted-foreground">Your route:</span>
          {route.length === 0 ? (
            <span className="text-[11px] text-muted-foreground">empty. Mark a work to start.</span>
          ) : (
            route.slice(0, 6).map((artwork) => (
              <span
                key={artwork.id}
                className="inline-flex items-center gap-1 rounded-full border bg-background px-1.5 py-0.5 text-[10px]"
              >
                <span
                  className="size-1.5 rounded-full"
                  style={{ background: artwork.palette[0] }}
                  aria-hidden="true"
                />
                {artwork.title}
              </span>
            ))
          )}
          {route.length > 6 ? (
            <span className="text-[10px] text-muted-foreground">+{route.length - 6}</span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset tour
        </button>
      </footer>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default MuseumExhibitGuide;
