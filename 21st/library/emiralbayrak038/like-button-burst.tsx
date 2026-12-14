"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  Heart,
  Laugh,
  Lightbulb,
  MessageCircle,
  MoreHorizontal,
  PartyPopper,
  Share2,
  ThumbsUp,
  HandHeart,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface LikeButtonBurstProps {
  author?: { name: string; handle: string; avatar: string };
  image?: string;
  caption?: string;
  postedAt?: string;
  initialLikes?: number;
  initialLiked?: boolean;
  initialSaved?: boolean;
  comments?: number;
  className?: string;
}

type ReactionId = "like" | "love" | "haha" | "celebrate" | "insightful" | "support";

interface Reaction {
  id: ReactionId;
  label: string;
  icon: LucideIcon;
  color: string;
  bubble: string;
}

const REACTIONS: Reaction[] = [
  { id: "like", label: "Like", icon: ThumbsUp, color: "text-sky-500 dark:text-sky-400", bubble: "bg-sky-500" },
  { id: "love", label: "Love", icon: Heart, color: "text-rose-500 dark:text-rose-400", bubble: "bg-rose-500" },
  { id: "haha", label: "Haha", icon: Laugh, color: "text-amber-500 dark:text-amber-400", bubble: "bg-amber-500" },
  {
    id: "celebrate",
    label: "Celebrate",
    icon: PartyPopper,
    color: "text-violet-500 dark:text-violet-400",
    bubble: "bg-violet-500",
  },
  {
    id: "insightful",
    label: "Insightful",
    icon: Lightbulb,
    color: "text-yellow-500 dark:text-yellow-400",
    bubble: "bg-yellow-500",
  },
  {
    id: "support",
    label: "Support",
    icon: HandHeart,
    color: "text-emerald-500 dark:text-emerald-400",
    bubble: "bg-emerald-500",
  },
];

const PARTICLE_COLORS = ["bg-rose-400", "bg-amber-400", "bg-violet-400", "bg-sky-400", "bg-emerald-400", "bg-pink-400"];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-zinc-500 dark:focus-visible:ring-offset-zinc-900";

/** Odometer-style number where each digit rolls independently. */
function RollingNumber({ value, className }: { value: number; className?: string }) {
  const digits = String(value).split("");
  return (
    <span className={cn("inline-flex h-5 overflow-hidden tabular-nums leading-5", className)} aria-label={String(value)}>
      {digits.map((d, i) => {
        const n = Number(d);
        // key from the right so units stay aligned when the length changes
        const key = digits.length - i;
        return (
          <span key={key} className="relative inline-block h-5 w-[0.6em]" aria-hidden>
            <motion.span
              className="absolute left-0 top-0 flex flex-col"
              initial={false}
              animate={{ y: -n * 20 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
            >
              {Array.from({ length: 10 }, (_, k) => (
                <span key={k} className="block h-5 text-center">
                  {k}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

function Burst({ id }: { id: number }) {
  const particles = Array.from({ length: 10 }, (_, i) => {
    const angle = (i / 10) * Math.PI * 2 + (id % 2 ? 0.3 : 0);
    const dist = 22 + (i % 3) * 5;
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, color: PARTICLE_COLORS[i % PARTICLE_COLORS.length], size: i % 2 ? 4 : 6 };
  });
  return (
    <span className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
      <motion.span
        className="absolute h-8 w-8 rounded-full border-2 border-rose-400 dark:border-rose-500"
        initial={{ scale: 0.3, opacity: 1 }}
        animate={{ scale: 1.6, opacity: 0, borderWidth: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      />
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className={cn("absolute rounded-full", p.color)}
          style={{ width: p.size, height: p.size }}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{ x: p.x, y: p.y, scale: [0, 1.2, 0], opacity: [1, 1, 0] }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      ))}
    </span>
  );
}

export function LikeButtonBurst({
  author = { name: "Maya Lindqvist", handle: "@mayaframes", avatar: "https://cdn.21st.dev/assets/mirror/ff/ff69e06d986306dd387813d2e4f8afda62c6ee5f9fbc7bb83dc69b323b9d3869.jpg" },
  image = "https://cdn.21st.dev/assets/mirror/0d/0d6dab54e9f4766eab1e8f8547f61dba0b074cfa11c5a9caf2cff99bef30ae16.jpg",
  caption = "First light over the ridge. Worth the 4am alarm.",
  postedAt = "2h",
  initialLikes = 358,
  initialLiked = false,
  initialSaved = false,
  comments = 24,
  className,
}: LikeButtonBurstProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [likes, setLikes] = useState(initialLikes);
  const [burstKey, setBurstKey] = useState(0);
  const [bigHeart, setBigHeart] = useState(0);
  const [saved, setSaved] = useState(initialSaved);
  const [savedToast, setSavedToast] = useState(false);
  const [reaction, setReaction] = useState<ReactionId | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [hovered, setHovered] = useState<ReactionId | null>(null);
  const [shared, setShared] = useState(false);

  const hoverTimer = useRef<number>();
  const pressTimer = useRef<number>();
  const longPressed = useRef(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  const doLike = (force?: boolean) => {
    const next = force ?? !liked;
    if (next === liked) return;
    setLiked(next);
    setLikes((n) => n + (next ? 1 : -1));
    if (next) setBurstKey((k) => k + 1);
  };

  const toggleSave = () => {
    setSaved((s) => {
      const next = !s;
      if (next) {
        setSavedToast(true);
        window.setTimeout(() => setSavedToast(false), 1400);
      }
      return next;
    });
  };

  useEffect(() => {
    if (!pickerOpen) return;
    const close = (e: MouseEvent) => {
      if (!pickerRef.current?.contains(e.target as Node)) setPickerOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPickerOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [pickerOpen]);

  useEffect(
    () => () => {
      window.clearTimeout(hoverTimer.current);
      window.clearTimeout(pressTimer.current);
    },
    [],
  );

  const openSoon = () => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setPickerOpen(true), 380);
  };
  const closeSoon = () => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setPickerOpen(false), 260);
  };

  const current = REACTIONS.find((r) => r.id === reaction);
  const CurrentIcon = current?.icon ?? ThumbsUp;

  const share = () => {
    try {
      void navigator.clipboard?.writeText(window.location.href).catch(() => undefined);
    } catch {
      /* clipboard unavailable – feedback still shown */
    }
    setShared(true);
    window.setTimeout(() => setShared(false), 1400);
  };

  const reactorCount = 128;

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      {/* Author */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src={author.avatar}
            alt={author.name}
            className="h-9 w-9 rounded-full bg-zinc-200 object-cover ring-2 ring-white dark:bg-zinc-700 dark:ring-zinc-900"
          />
          <div className="leading-tight">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{author.name}</p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">
              {author.handle} · {postedAt}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Post options"
          className={cn(
            "grid h-8 w-8 place-items-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200",
            focusRing,
          )}
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Image – double-click to like */}
      <div
        className="relative mt-3 aspect-[16/10] select-none overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-200 to-zinc-300 dark:from-zinc-800 dark:to-zinc-700"
        onDoubleClick={() => {
          doLike(true);
          setBigHeart((k) => k + 1);
        }}
      >
        <img src={image} alt={caption} draggable={false} className="h-full w-full object-cover" />
        <AnimatePresence>
          {bigHeart > 0 && (
            <motion.span
              key={bigHeart}
              className="pointer-events-none absolute inset-0 grid place-items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: 0.9, times: [0, 0.15, 0.7, 1] }}
              onAnimationComplete={() => setBigHeart(0)}
            >
              <motion.span
                initial={{ scale: 0.2, rotate: -15 }}
                animate={{ scale: [0.2, 1.2, 1], rotate: [-15, 8, 0] }}
                transition={{ duration: 0.45 }}
              >
                <Heart className="h-20 w-20 fill-white text-white drop-shadow-[0_8px_24px_rgba(0,0,0,0.35)]" />
              </motion.span>
            </motion.span>
          )}
        </AnimatePresence>
        <span className="absolute bottom-2 left-2 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
          Double-tap to like
        </span>
      </div>

      {/* Action bar */}
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {/* Heart */}
          <motion.button
            type="button"
            aria-label={liked ? "Unlike" : "Like"}
            aria-pressed={liked}
            whileTap={{ scale: 0.85 }}
            onClick={() => doLike()}
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium transition-colors",
              liked
                ? "bg-rose-50 text-rose-500 dark:bg-rose-500/10 dark:text-rose-400"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800",
              focusRing,
            )}
          >
            <span className="relative grid h-5 w-5 place-items-center">
              {burstKey > 0 && liked && <Burst key={burstKey} id={burstKey} />}
              <motion.span
                key={liked ? "on" : "off"}
                initial={{ scale: liked ? 0.3 : 1 }}
                animate={{ scale: liked ? [0.3, 1.3, 1] : 1 }}
                transition={{ duration: 0.4 }}
              >
                <Heart className={cn("h-5 w-5", liked && "fill-current")} />
              </motion.span>
            </span>
            <RollingNumber value={likes} />
          </motion.button>

          {/* Comment */}
          <button
            type="button"
            aria-label={`${comments} comments`}
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800",
              focusRing,
            )}
          >
            <MessageCircle className="h-5 w-5" />
            <span className="tabular-nums">{comments}</span>
          </button>

          {/* Reactions */}
          <div
            ref={pickerRef}
            className="relative"
            onMouseEnter={openSoon}
            onMouseLeave={closeSoon}
          >
            <AnimatePresence>
              {pickerOpen && (
                <motion.div
                  role="menu"
                  aria-label="Pick a reaction"
                  initial={{ opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className="absolute bottom-full left-0 z-20 mb-2 flex origin-bottom-left items-center gap-0.5 rounded-full border border-zinc-200 bg-white p-1 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.22)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-black/50"
                >
                  {REACTIONS.map((r, i) => {
                    const Icon = r.icon;
                    const active = r.id === reaction;
                    return (
                      <motion.button
                        key={r.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        aria-label={r.label}
                        initial={{ opacity: 0, y: 14, scale: 0.3 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 22, delay: i * 0.04 }}
                        whileHover={{ scale: 1.35, y: -4 }}
                        whileTap={{ scale: 0.9 }}
                        onHoverStart={() => setHovered(r.id)}
                        onHoverEnd={() => setHovered((h) => (h === r.id ? null : h))}
                        onFocus={() => setHovered(r.id)}
                        onBlur={() => setHovered((h) => (h === r.id ? null : h))}
                        onClick={() => {
                          setReaction(r.id);
                          setPickerOpen(false);
                        }}
                        className={cn(
                          "relative grid h-9 w-9 place-items-center rounded-full transition-colors",
                          active ? "bg-zinc-100 dark:bg-zinc-800" : "hover:bg-zinc-50 dark:hover:bg-zinc-800/60",
                          focusRing,
                        )}
                      >
                        <Icon className={cn("h-5 w-5", r.color)} />
                        <AnimatePresence>
                          {hovered === r.id && (
                            <motion.span
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 4 }}
                              transition={{ duration: 0.12 }}
                              className="pointer-events-none absolute -top-7 whitespace-nowrap rounded-md bg-zinc-900 px-1.5 py-0.5 text-[10px] font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                            >
                              {r.label}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              aria-haspopup="menu"
              aria-expanded={pickerOpen}
              aria-label={current ? `Reacted ${current.label}. Click to remove` : "React"}
              whileTap={{ scale: 0.92 }}
              onPointerDown={(e) => {
                if (e.pointerType === "mouse") return;
                longPressed.current = false;
                pressTimer.current = window.setTimeout(() => {
                  longPressed.current = true;
                  setPickerOpen(true);
                }, 450);
              }}
              onPointerUp={() => window.clearTimeout(pressTimer.current)}
              onPointerLeave={() => window.clearTimeout(pressTimer.current)}
              onContextMenu={(e) => e.preventDefault()}
              onClick={() => {
                if (longPressed.current) {
                  longPressed.current = false;
                  return;
                }
                window.clearTimeout(hoverTimer.current);
                setPickerOpen(false);
                setReaction((r) => (r ? null : "like"));
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setPickerOpen(true);
                }
              }}
              className={cn(
                "flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium transition-colors",
                current
                  ? cn("bg-zinc-100 dark:bg-zinc-800", current.color)
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800",
                focusRing,
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={reaction ?? "none"}
                  initial={{ scale: 0.3, rotate: -30, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={{ scale: 0.3, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                  className="flex items-center gap-1.5"
                >
                  <CurrentIcon className="h-5 w-5" />
                  <span>{current?.label ?? "React"}</span>
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </div>

        <div className="flex items-center gap-0.5">
          {/* Share */}
          <div className="relative">
            <AnimatePresence>
              {shared && (
                <motion.span
                  initial={{ opacity: 0, y: 4, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.9 }}
                  className="pointer-events-none absolute -top-8 right-0 whitespace-nowrap rounded-md bg-zinc-900 px-2 py-1 text-[10px] font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                  Link copied
                </motion.span>
              )}
            </AnimatePresence>
            <motion.button
              type="button"
              aria-label="Share post"
              whileTap={{ scale: 0.88 }}
              onClick={share}
              className={cn(
                "grid h-9 w-9 place-items-center rounded-full text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800",
                focusRing,
              )}
            >
              <Share2 className="h-[18px] w-[18px]" />
            </motion.button>
          </div>

          {/* Bookmark */}
          <div className="relative">
            <AnimatePresence>
              {savedToast && (
                <motion.span
                  initial={{ opacity: 0, y: 4, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.9 }}
                  className="pointer-events-none absolute -top-8 right-0 whitespace-nowrap rounded-md bg-zinc-900 px-2 py-1 text-[10px] font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                  Saved to collection
                </motion.span>
              )}
            </AnimatePresence>
            <motion.button
              type="button"
              aria-label={saved ? "Remove bookmark" : "Bookmark post"}
              aria-pressed={saved}
              whileTap={{ scale: 0.85 }}
              onClick={toggleSave}
              className={cn(
                "relative grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800",
                saved ? "text-amber-500 dark:text-amber-400" : "text-zinc-600 dark:text-zinc-300",
                focusRing,
              )}
            >
              <motion.span
                className="relative block h-5 w-5"
                animate={saved ? { y: [0, -3, 0], scaleY: [1, 1.12, 1] } : { y: 0, scaleY: 1 }}
                transition={{ duration: 0.35 }}
              >
                <Bookmark className="absolute inset-0 h-5 w-5" />
                <motion.span
                  className="absolute inset-0"
                  initial={false}
                  animate={{ clipPath: saved ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)" }}
                  transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                >
                  <Bookmark className="h-5 w-5 fill-current" />
                </motion.span>
              </motion.span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Reaction summary */}
      <div className="mt-2 flex items-center gap-2 px-1">
        <div className="flex -space-x-1.5">
          {(["love", "haha", "like"] as ReactionId[]).map((id) => {
              const r = REACTIONS.find((x) => x.id === id)!;
              const Icon = r.icon;
              return (
                <span
                  key={id}
                  className={cn(
                    "grid h-5 w-5 place-items-center rounded-full ring-2 ring-white dark:ring-zinc-900",
                    r.bubble,
                  )}
                >
                  <Icon className="h-2.5 w-2.5 text-white" strokeWidth={2.5} />
                </span>
              );
            })}
          <AnimatePresence>
            {current && !["love", "haha", "like"].includes(current.id) && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className={cn(
                  "grid h-5 w-5 place-items-center rounded-full ring-2 ring-white dark:ring-zinc-900",
                  current.bubble,
                )}
              >
                <current.icon className="h-2.5 w-2.5 text-white" strokeWidth={2.5} />
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {reaction ? (
            <>
              <span className="font-medium text-zinc-700 dark:text-zinc-200">You</span>, Theo and{" "}
              {reactorCount.toLocaleString("en-US")} others
            </>
          ) : (
            <>
              <span className="font-medium text-zinc-700 dark:text-zinc-200">Theo Park</span> and{" "}
              {reactorCount.toLocaleString("en-US")} others
            </>
          )}
        </p>
      </div>
      <p className="mt-1.5 px-1 text-sm text-zinc-600 dark:text-zinc-300">
        <span className="font-semibold text-zinc-900 dark:text-zinc-50">{author.handle.replace("@", "")}</span>{" "}
        {caption}
      </p>
    </div>
  );
}

export default LikeButtonBurst;
