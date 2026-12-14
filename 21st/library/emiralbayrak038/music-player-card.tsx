"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Heart,
  ListMusic,
  MoreHorizontal,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  cover: string;
  /** Duration in seconds */
  duration: number;
}

export interface MusicPlayerCardProps {
  tracks?: MusicTrack[];
  initialIndex?: number;
  autoPlay?: boolean;
  className?: string;
}

type RepeatMode = "off" | "all" | "one";

const DEFAULT_TRACKS: MusicTrack[] = [
  {
    id: "t1",
    title: "Golden Hour Drive",
    artist: "Neon Harbor",
    cover: "https://cdn.21st.dev/assets/mirror/1a/1a83afbec4070810cd3284a11fbd5231838147c6ef14828dfced6ff3b16d6473.jpg",
    duration: 214,
  },
  {
    id: "t2",
    title: "Paper Satellites",
    artist: "Lune & The Static",
    cover: "https://cdn.21st.dev/assets/mirror/17/1796485e608b611a05d89b6ee4b1f757f185b8b8dfe0a13fb7e3d4ff2b54bb38.jpg",
    duration: 187,
  },
  {
    id: "t3",
    title: "Velvet Static",
    artist: "Mira Okafor",
    cover: "https://cdn.21st.dev/assets/mirror/1f/1f6d1a1b9f82b9428fcbafc75e18102586512049fd9ad164305605e01ab97204.jpg",
    duration: 242,
  },
  {
    id: "t4",
    title: "Northbound Lights",
    artist: "The Quiet Hours",
    cover: "https://cdn.21st.dev/assets/mirror/71/71423cd0b1bb2e8a35d8e1b66899b73538ca38add6b72818c1a0f5abf970951e.jpg",
    duration: 199,
  },
];

function formatTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function Equalizer({ playing, className }: { playing: boolean; className?: string }) {
  const bars = [0.55, 1, 0.7, 0.85];
  return (
    <span className={cn("flex h-3.5 items-end gap-[2px]", className)} aria-hidden>
      {bars.map((h, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-current"
          initial={false}
          animate={
            playing
              ? { height: ["30%", `${h * 100}%`, "45%", `${h * 80}%`, "30%"] }
              : { height: "25%" }
          }
          transition={
            playing
              ? { duration: 0.9 + i * 0.15, repeat: Infinity, ease: "easeInOut", delay: i * 0.1 }
              : { duration: 0.3 }
          }
        />
      ))}
    </span>
  );
}

const iconBtn =
  "grid place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-zinc-500 dark:focus-visible:ring-offset-zinc-900";

export function MusicPlayerCard({
  tracks = DEFAULT_TRACKS,
  initialIndex = 0,
  autoPlay = false,
  className,
}: MusicPlayerCardProps) {
  const [index, setIndex] = useState(() => Math.min(Math.max(initialIndex, 0), Math.max(tracks.length - 1, 0)));
  const [playing, setPlaying] = useState(autoPlay);
  const [time, setTime] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [liked, setLiked] = useState<Record<string, boolean>>({ t2: true });
  const [queueOpen, setQueueOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [direction, setDirection] = useState(1);
  const barRef = useRef<HTMLDivElement>(null);

  const track = tracks[index];
  const duration = track?.duration ?? 1;

  const goTo = useCallback(
    (next: number, dir: number) => {
      if (!tracks.length) return;
      setDirection(dir);
      setIndex(((next % tracks.length) + tracks.length) % tracks.length);
      setTime(0);
    },
    [tracks.length],
  );

  const nextTrack = useCallback(() => {
    if (shuffle && tracks.length > 1) {
      let r = index;
      while (r === index) r = Math.floor(Math.random() * tracks.length);
      goTo(r, 1);
    } else {
      goTo(index + 1, 1);
    }
  }, [goTo, index, shuffle, tracks.length]);

  const prevTrack = () => {
    if (time > 3) setTime(0);
    else goTo(index - 1, -1);
  };

  // Ticking playback clock
  useEffect(() => {
    if (!playing || dragging) return;
    const id = window.setInterval(() => setTime((t) => t + 0.25), 250);
    return () => window.clearInterval(id);
  }, [playing, dragging]);

  // End of track handling
  useEffect(() => {
    if (time < duration) return;
    if (repeat === "one") {
      setTime(0);
    } else if (repeat === "off" && index === tracks.length - 1 && !shuffle) {
      setPlaying(false);
      setTime(duration);
    } else {
      nextTrack();
    }
  }, [time, duration, repeat, index, tracks.length, shuffle, nextTrack]);

  const seekFromClientX = (clientX: number) => {
    const el = barRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    setTime(pct * duration);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    seekFromClientX(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) seekFromClientX(e.clientX);
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
  };
  const onBarKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") setTime((t) => Math.min(t + 5, duration - 0.5));
    else if (e.key === "ArrowLeft") setTime((t) => Math.max(t - 5, 0));
    else if (e.key === "Home") setTime(0);
    else return;
    e.preventDefault();
  };

  if (!track) return null;
  const pct = Math.min((time / duration) * 100, 100);
  const isLiked = !!liked[track.id];
  const upNext = tracks.map((t, i) => ({ t, i })).filter(({ i }) => i !== index);

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          <Equalizer playing={playing} className="text-emerald-500 dark:text-emerald-400" />
          {playing ? "Now playing" : "Paused"}
        </div>
        <button
          type="button"
          aria-label="More options"
          className={cn(iconBtn, "h-7 w-7 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200")}
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Art + meta */}
      <div className="mt-3 flex items-center gap-4">
        <div className="relative h-24 w-24 shrink-0">
          <motion.div
            className="absolute inset-2 rounded-2xl bg-zinc-300/60 blur-xl dark:bg-zinc-700/60"
            animate={{ opacity: playing ? 0.9 : 0.4, scale: playing ? 1.05 : 0.9 }}
            transition={{ duration: 0.6 }}
          />
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={track.id}
              custom={direction}
              initial={{ opacity: 0, x: direction * 24, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: playing ? 1 : 0.94 }}
              exit={{ opacity: 0, x: direction * -24, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="relative h-24 w-24 overflow-hidden rounded-2xl bg-zinc-200 ring-1 ring-black/5 dark:bg-zinc-800 dark:ring-white/10"
            >
              <motion.img
                src={track.cover}
                alt={`${track.title} cover art`}
                className="h-full w-full object-cover"
                animate={{ rotate: playing ? [0, 2, 0, -2, 0] : 0, scale: playing ? 1.08 : 1 }}
                transition={
                  playing
                    ? { rotate: { duration: 8, repeat: Infinity, ease: "easeInOut" }, scale: { duration: 0.6 } }
                    : { duration: 0.5 }
                }
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={track.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <p className="truncate text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                {track.title}
              </p>
              <p className="mt-0.5 truncate text-sm text-zinc-500 dark:text-zinc-400">{track.artist}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-3 flex items-center gap-1.5">
            <button
              type="button"
              aria-label={isLiked ? "Remove from liked songs" : "Add to liked songs"}
              aria-pressed={isLiked}
              onClick={() => setLiked((l) => ({ ...l, [track.id]: !l[track.id] }))}
              className={cn(
                iconBtn,
                "h-8 w-8 border",
                isLiked
                  ? "border-rose-200 bg-rose-50 text-rose-500 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
                  : "border-zinc-200 text-zinc-400 hover:text-zinc-700 dark:border-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200",
              )}
            >
              <motion.span
                key={String(isLiked)}
                initial={{ scale: 0.6 }}
                animate={{ scale: [0.6, 1.25, 1] }}
                transition={{ duration: 0.35 }}
              >
                <Heart className={cn("h-4 w-4", isLiked && "fill-current")} />
              </motion.span>
            </button>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
              {index + 1} / {tracks.length}
            </span>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="mt-4 px-1">
        <div
          ref={barRef}
          role="slider"
          tabIndex={0}
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(time)}
          aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onKeyDown={onBarKey}
          className="group relative flex h-4 cursor-pointer touch-none items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-500"
        >
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-zinc-900 dark:bg-zinc-100"
              style={{ width: `${pct}%`, transition: dragging ? "none" : "width 250ms linear" }}
            />
          </div>
          <motion.span
            className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-zinc-900 shadow-md dark:border-zinc-900 dark:bg-zinc-100"
            style={{ left: `${pct}%`, transition: dragging ? "none" : "left 250ms linear" }}
            animate={{ scale: dragging ? 1.25 : 1 }}
            initial={false}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
          <span>{formatTime(time)}</span>
          <span>-{formatTime(duration - time)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-2 flex items-center justify-between px-1">
        <button
          type="button"
          aria-label="Shuffle"
          aria-pressed={shuffle}
          onClick={() => setShuffle((s) => !s)}
          className={cn(
            iconBtn,
            "relative h-9 w-9",
            shuffle
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200",
          )}
        >
          <Shuffle className="h-4 w-4" />
          {shuffle && <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-current" />}
        </button>
        <motion.button
          type="button"
          aria-label="Previous track"
          whileTap={{ scale: 0.9 }}
          onClick={prevTrack}
          className={cn(iconBtn, "h-11 w-11 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800")}
        >
          <SkipBack className="h-5 w-5 fill-current" />
        </motion.button>
        <motion.button
          type="button"
          aria-label={playing ? "Pause" : "Play"}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => {
            if (!playing && time >= duration) setTime(0);
            setPlaying((p) => !p);
          }}
          className={cn(
            iconBtn,
            "h-14 w-14 bg-zinc-900 text-white shadow-[0_8px_20px_-6px_rgba(0,0,0,0.45)] dark:bg-zinc-50 dark:text-zinc-900",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={playing ? "pause" : "play"}
              initial={{ scale: 0.4, opacity: 0, rotate: -90 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.4, opacity: 0, rotate: 90 }}
              transition={{ duration: 0.18 }}
            >
              {playing ? <Pause className="h-6 w-6 fill-current" /> : <Play className="ml-0.5 h-6 w-6 fill-current" />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        <motion.button
          type="button"
          aria-label="Next track"
          whileTap={{ scale: 0.9 }}
          onClick={nextTrack}
          className={cn(iconBtn, "h-11 w-11 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800")}
        >
          <SkipForward className="h-5 w-5 fill-current" />
        </motion.button>
        <button
          type="button"
          aria-label={`Repeat: ${repeat}`}
          onClick={() => setRepeat((r) => (r === "off" ? "all" : r === "all" ? "one" : "off"))}
          className={cn(
            iconBtn,
            "relative h-9 w-9",
            repeat !== "off"
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200",
          )}
        >
          {repeat === "one" ? <Repeat1 className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}
          {repeat !== "off" && <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-current" />}
        </button>
      </div>

      {/* Queue */}
      <div className="mt-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-950/40">
        <button
          type="button"
          aria-expanded={queueOpen}
          onClick={() => setQueueOpen((o) => !o)}
          className="flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-500"
        >
          <span className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
            <ListMusic className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
            Up next
            <span className="text-zinc-400 dark:text-zinc-500">· {upNext.length} songs</span>
          </span>
          <ChevronDown
            className={cn("h-4 w-4 text-zinc-400 transition-transform dark:text-zinc-500", queueOpen && "rotate-180")}
          />
        </button>
        <AnimatePresence initial={false}>
          {queueOpen && (
            <motion.ul
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="overflow-hidden px-1.5"
            >
              {upNext.map(({ t, i }, n) => (
                <motion.li
                  key={t.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: n * 0.04 }}
                  className="last:pb-1.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      goTo(i, i > index ? 1 : -1);
                      setPlaying(true);
                    }}
                    className="group flex w-full items-center gap-3 rounded-xl px-1.5 py-1.5 text-left transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:hover:bg-zinc-800/70 dark:focus-visible:ring-zinc-500"
                  >
                    <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800">
                      <img src={t.cover} alt="" className="h-full w-full object-cover" />
                      <span className="absolute inset-0 grid place-items-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                        <Play className="h-3 w-3 fill-white text-white" />
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-zinc-800 dark:text-zinc-100">{t.title}</span>
                      <span className="block truncate text-[11px] text-zinc-400 dark:text-zinc-500">{t.artist}</span>
                    </span>
                    <span className="text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">{formatTime(t.duration)}</span>
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default MusicPlayerCard;
