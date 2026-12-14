"use client";

import { useEffect, useRef, useState, type FocusEvent } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { BellOff, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type NotificationKind = "success" | "error" | "info";

export interface StackNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  createdAt: number;
}

export interface NotificationStackProps {
  title?: string;
  initialNotifications?: Omit<StackNotification, "id" | "createdAt">[];
  maxNotifications?: number;
  className?: string;
}

const KIND: Record<NotificationKind, { icon: typeof Info; tile: string; button: string; label: string }> = {
  success: {
    icon: CheckCircle2,
    tile: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    button: "text-emerald-600 dark:text-emerald-400",
    label: "Success",
  },
  error: {
    icon: XCircle,
    tile: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
    button: "text-rose-600 dark:text-rose-400",
    label: "Error",
  },
  info: {
    icon: Info,
    tile: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
    button: "text-sky-600 dark:text-sky-400",
    label: "Info",
  },
};

const POOL: Record<NotificationKind, { title: string; message: string }[]> = {
  success: [
    { title: "Payment received", message: "$2,400.00 from Northwind Labs" },
    { title: "Deploy succeeded", message: "Production is live on v2.4.1" },
    { title: "Invite accepted", message: "Ava Chen joined the Design team" },
  ],
  error: [
    { title: "Payment failed", message: "Card ending in 4242 was declined" },
    { title: "Build failed", message: "3 type errors in checkout.tsx" },
    { title: "Sync interrupted", message: "Couldn't reach Google Calendar" },
  ],
  info: [
    { title: "New comment", message: "Noah: Can we ship this on Friday?" },
    { title: "Scheduled maintenance", message: "Tonight, 02:00–02:30 UTC" },
    { title: "Weekly report ready", message: "Revenue is up 12% from last week" },
  ],
};

const DEFAULT_INITIAL: Omit<StackNotification, "id" | "createdAt">[] = [
  { kind: "success", ...POOL.success[1] },
  { kind: "info", ...POOL.info[0] },
  { kind: "error", ...POOL.error[1] },
];

const TOAST_H = 64;
const GAP = 8;
const AREA_H = 4 * TOAST_H + 3 * GAP + 8;

function timeAgo(ts: number, now: number) {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 45) return "now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.round(m / 60)}h ago`;
}

function Toast({
  item,
  index,
  expanded,
  now,
  onDismiss,
}: {
  item: StackNotification;
  index: number;
  expanded: boolean;
  now: number;
  onDismiss: (id: string) => void;
}) {
  const x = useMotionValue(0);
  const fade = useTransform(x, [-180, 0, 180], [0, 1, 0]);
  const meta = KIND[item.kind];
  const Icon = meta.icon;

  const collapsedVisible = index < 3;
  const expandedVisible = index < 4;
  const visible = expanded ? expandedVisible : collapsedVisible;

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const far = Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 600;
    if (far) {
      const dir = (info.offset.x || info.velocity.x) > 0 ? 1 : -1;
      animate(x, dir * 420, { duration: 0.22, ease: "easeOut" }).then(() => onDismiss(item.id));
    } else {
      animate(x, 0, { type: "spring", stiffness: 500, damping: 30 });
    }
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: -28, scale: 0.94 }}
      animate={{
        opacity: visible ? 1 : 0,
        y: expanded ? index * (TOAST_H + GAP) : index * 11,
        scale: expanded ? 1 : 1 - index * 0.05,
      }}
      exit={{ opacity: 0, scale: 0.9, y: (expanded ? index * (TOAST_H + GAP) : 0) - 8, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
      style={{ zIndex: 50 - index, transformOrigin: "50% 0%", pointerEvents: visible ? "auto" : "none" }}
      className="absolute inset-x-0 top-0 list-none"
    >
      <motion.div
        drag="x"
        dragMomentum={false}
        style={{ x, opacity: fade, height: TOAST_H }}
        onDragEnd={onDragEnd}
        className={cn(
          "flex cursor-grab touch-pan-y items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white px-3 active:cursor-grabbing",
          "shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-12px_rgba(0,0,0,0.16)]",
          "dark:border-zinc-700/70 dark:bg-zinc-800 dark:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.7)]",
        )}
      >
        <motion.div
          className="flex min-w-0 flex-1 items-center gap-3"
          animate={{ opacity: expanded || index === 0 ? 1 : 0 }}
          transition={{ duration: 0.18 }}
        >
          <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-xl", meta.tile)}>
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <p className="truncate text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">{item.title}</p>
              <span className="shrink-0 text-[10px] tabular-nums text-zinc-400 dark:text-zinc-500">
                {timeAgo(item.createdAt, now)}
              </span>
            </div>
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{item.message}</p>
          </div>
          <button
            type="button"
            aria-label={`Dismiss ${item.title}`}
            onClick={() => onDismiss(item.id)}
            onPointerDown={(e) => e.stopPropagation()}
            className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 dark:focus-visible:ring-white/30"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      </motion.div>
    </motion.li>
  );
}

export function NotificationStack({
  title = "Notifications",
  initialNotifications = DEFAULT_INITIAL,
  maxNotifications = 6,
  className,
}: NotificationStackProps) {
  const [items, setItems] = useState<StackNotification[]>(() => {
    const base = Date.now();
    return initialNotifications.map((n, i) => ({ ...n, id: `seed-${i}`, createdAt: base - (i * 4 + 1) * 60_000 }));
  });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const seq = useRef(0);
  const cursor = useRef<Record<NotificationKind, number>>({ success: 0, error: 0, info: 1 });

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);

  const expanded = (hovered || focused || pinned) && items.length > 1;

  const push = (kind: NotificationKind) => {
    const pool = POOL[kind];
    const entry = pool[cursor.current[kind] % pool.length];
    cursor.current[kind] += 1;
    seq.current += 1;
    const ts = Date.now();
    setNow(ts);
    setItems((prev) => [{ id: `n-${seq.current}`, kind, ...entry, createdAt: ts }, ...prev].slice(0, maxNotifications));
  };

  const dismiss = (id: string) => setItems((prev) => prev.filter((n) => n.id !== id));

  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
  };

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h3>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={items.length}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
              className="rounded-full bg-zinc-900 px-1.5 text-[10px] font-semibold tabular-nums leading-4 text-white dark:bg-white dark:text-zinc-900"
            >
              {items.length}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPinned((p) => !p)}
            aria-pressed={pinned}
            disabled={items.length < 2}
            className="rounded-lg px-2 py-1 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 disabled:opacity-40 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-white/30"
          >
            {pinned ? "Collapse" : "Expand"}
          </button>
          <button
            type="button"
            onClick={() => setItems([])}
            disabled={items.length === 0}
            className="rounded-lg px-2 py-1 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 disabled:opacity-40 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-white/30"
          >
            Clear all
          </button>
        </div>
      </div>

      <div
        role="region"
        aria-label="Notification stack"
        aria-live="polite"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={onBlur}
        className="relative mt-3 rounded-2xl border border-zinc-100 bg-zinc-50 bg-[radial-gradient(circle,rgba(0,0,0,0.07)_1px,transparent_1px)] p-2.5 [background-size:14px_14px] dark:border-zinc-800 dark:bg-zinc-950/60 dark:bg-[radial-gradient(circle,rgba(255,255,255,0.06)_1px,transparent_1px)]"
        style={{ height: AREA_H + 20 }}
      >
        <ol className="relative">
          <AnimatePresence initial={false}>
            {items.map((n, i) => (
              <Toast key={n.id} item={n} index={i} expanded={expanded} now={now} onDismiss={dismiss} />
            ))}
          </AnimatePresence>
        </ol>

        <AnimatePresence>
          {items.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2, delay: 0.1 }}
              className="absolute inset-0 grid place-items-center"
            >
              <div className="text-center">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-2xl bg-white text-zinc-400 shadow-sm dark:bg-zinc-900 dark:text-zinc-500">
                  <BellOff className="h-4 w-4" />
                </span>
                <p className="mt-2 text-sm font-medium text-zinc-700 dark:text-zinc-200">You're all caught up</p>
                <p className="text-xs text-zinc-400 dark:text-zinc-500">New alerts will stack up here</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {!expanded && items.length > 1 && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-0 text-center text-[11px] text-zinc-400 dark:text-zinc-500"
              style={{ top: TOAST_H + Math.min(items.length - 1, 2) * 11 + 26 }}
            >
              Hover to expand · swipe to dismiss
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {(Object.keys(KIND) as NotificationKind[]).map((k) => {
          const meta = KIND[k];
          const Icon = meta.icon;
          return (
            <motion.button
              key={k}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => push(k)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white py-2 text-xs font-medium text-zinc-700 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:focus-visible:ring-white/30"
            >
              <Icon className={cn("h-3.5 w-3.5", meta.button)} />
              {meta.label}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export default NotificationStack;
