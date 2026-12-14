"use client";

import { useEffect, useState, type ComponentType } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cable, Check, Copy, FastForward, Headphones, MessageCircle, Phone, PhoneOff, RotateCcw, Star, Watch } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TrackingStep {
  label: string;
  location: string;
  time: string;
  expected: string;
  status: string;
}

export interface TrackingProduct {
  name: string;
  icon: ComponentType<{ className?: string }>;
  tile: string;
}

export interface OrderTrackingCourier {
  name: string;
  role: string;
  avatar: string;
  rating: number;
}

export interface OrderTrackingProps {
  orderNumber?: string;
  placedOn?: string;
  total?: string;
  products?: TrackingProduct[];
  steps?: TrackingStep[];
  initialStep?: number;
  courier?: OrderTrackingCourier;
  className?: string;
}

const DEFAULT_PRODUCTS: TrackingProduct[] = [
  {
    name: "Studio headphones",
    icon: Headphones,
    tile: "from-violet-100 to-violet-50 text-violet-600 dark:from-violet-500/20 dark:to-violet-500/5 dark:text-violet-300",
  },
  {
    name: "Leather watch strap",
    icon: Watch,
    tile: "from-amber-100 to-amber-50 text-amber-600 dark:from-amber-500/20 dark:to-amber-500/5 dark:text-amber-300",
  },
  {
    name: "Braided USB-C cable",
    icon: Cable,
    tile: "from-sky-100 to-sky-50 text-sky-600 dark:from-sky-500/20 dark:to-sky-500/5 dark:text-sky-300",
  },
];

const DEFAULT_STEPS: TrackingStep[] = [
  { label: "Ordered", location: "Paid with Visa •• 4242", time: "Nov 24, 9:12 AM", expected: "", status: "Confirmed" },
  { label: "Packed", location: "Fulfillment center, Reno NV", time: "Nov 25, 2:40 PM", expected: "Nov 25", status: "Packed" },
  { label: "Shipped", location: "Sacramento hub, CA", time: "Nov 26, 7:05 AM", expected: "Nov 26", status: "In transit" },
  { label: "Out for delivery", location: "San Francisco, CA", time: "Today, 8:31 AM", expected: "Today", status: "Out for delivery" },
  { label: "Delivered", location: "Front door · signed by M. Chen", time: "Today, 2:14 PM", expected: "By 6:00 PM", status: "Delivered" },
];

const DEFAULT_COURIER: OrderTrackingCourier = {
  name: "Marcus Reid",
  role: "Your courier · Van 14",
  avatar: "https://cdn.21st.dev/assets/mirror/83/830f976a24975b5bde710b97f173f8172a7ee959e4a778d6af78fa36ed87735f.jpg",
  rating: 4.9,
};

const ROW = 38;

export function OrderTracking({
  orderNumber = "A-48213",
  placedOn = "Placed Nov 24",
  total = "$412.00",
  products = DEFAULT_PRODUCTS,
  steps = DEFAULT_STEPS,
  initialStep = 2,
  courier = DEFAULT_COURIER,
  className,
}: OrderTrackingProps) {
  const [current, setCurrent] = useState(Math.min(initialStep, steps.length - 1));
  const [copied, setCopied] = useState(false);
  const last = steps.length - 1;
  const delivered = current === last;

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(t);
  }, [copied]);

  const [calling, setCalling] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [chat, setChat] = useState<"idle" | "typing" | "reply">("idle");

  useEffect(() => {
    if (!calling) return;
    setSeconds(0);
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [calling]);

  useEffect(() => {
    if (chat !== "typing") return;
    const t = setTimeout(() => setChat("reply"), 1100);
    return () => clearTimeout(t);
  }, [chat]);

  const courierLine = calling
    ? `Calling · ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
    : chat === "typing"
      ? `${courier.name.split(" ")[0]} is typing…`
      : chat === "reply"
        ? delivered
          ? "“Left it at the front door, enjoy!”"
          : "“Running about 10 min early today!”"
        : courier.role;

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(`#${orderNumber}`);
    } catch {
      /* clipboard may be unavailable in sandboxed previews */
    }
    setCopied(true);
  };

  const eta = delivered
    ? { label: "Delivered", value: steps[last].time.replace(/^Today, /, "Today · ") }
    : current >= last - 1
      ? { label: "Arriving", value: `Today, ${steps[last].expected.charAt(0).toLowerCase()}${steps[last].expected.slice(1)}` }
      : { label: "Estimated delivery", value: "Fri, Nov 29" };

  const statusTone = delivered
    ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
    : current >= last - 1
      ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
      : "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400";

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Order #{orderNumber}</h3>
            <button
              type="button"
              onClick={copy}
              aria-label={copied ? "Order number copied" : "Copy order number"}
              className="grid h-6 w-6 place-items-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 dark:focus-visible:ring-white/30"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={copied ? "y" : "n"}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{placedOn}</p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={steps[current].status}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium", statusTone)}
          >
            <span className="relative flex h-1.5 w-1.5">
              {!delivered && <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60" />}
              <span className="relative h-1.5 w-1.5 rounded-full bg-current" />
            </span>
            {steps[current].status}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Products + ETA */}
      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-zinc-100 bg-zinc-50/70 p-2 dark:border-zinc-800 dark:bg-zinc-800/40">
        <div className="flex items-center gap-2.5">
          <div className="flex -space-x-2">
            {products.slice(0, 3).map((p, i) => {
              const Icon = p.icon;
              return (
                <motion.span
                  key={p.name}
                  title={p.name}
                  whileHover={{ y: -3, zIndex: 10 }}
                  style={{ zIndex: 3 - i }}
                  className={cn(
                    "relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ring-2 ring-white dark:ring-zinc-900",
                    p.tile,
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </motion.span>
              );
            })}
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-800 dark:text-zinc-100">
              {products.length} item{products.length === 1 ? "" : "s"}
            </p>
            <p className="text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">{total}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">{eta.label}</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={eta.value}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className={cn(
                "text-sm font-semibold tracking-tight",
                delivered ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-900 dark:text-zinc-50",
              )}
            >
              {eta.value}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Timeline */}
      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Tracking</p>
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => setCurrent((c) => (c >= last ? 0 : c + 1))}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-white/30"
        >
          {delivered ? <RotateCcw className="h-3 w-3" /> : <FastForward className="h-3 w-3" />}
          {delivered ? "Replay" : "Simulate next step"}
        </motion.button>
      </div>

      <ol className="relative mt-1" aria-label="Shipment progress">
        <span
          aria-hidden
          className="absolute left-[9px] w-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800"
          style={{ top: ROW / 2, height: last * ROW }}
        />
        <motion.span
          aria-hidden
          className="absolute left-[9px] w-0.5 origin-top rounded-full bg-gradient-to-b from-emerald-400 to-emerald-500"
          style={{ top: ROW / 2 }}
          initial={false}
          animate={{ height: current * ROW }}
          transition={{ type: "spring", stiffness: 90, damping: 18 }}
        />
        {steps.map((s, i) => {
          const done = i < current || delivered;
          const isCurrent = i === current && !delivered;
          return (
            <li
              key={s.label}
              style={{ height: ROW }}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex items-center gap-3"
            >
              <span className="relative grid h-5 w-5 shrink-0 place-items-center">
                {isCurrent && (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-sky-400/40 dark:bg-sky-400/30"
                    animate={{ scale: [1, 1.9], opacity: [0.7, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                <motion.span
                  initial={false}
                  animate={{ scale: isCurrent ? 1 : done ? 1 : 0.6 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24, delay: done || isCurrent ? 0.15 : 0 }}
                  className={cn(
                    "relative grid h-5 w-5 place-items-center rounded-full border-2 transition-colors duration-300",
                    done
                      ? "border-emerald-500 bg-emerald-500 dark:border-emerald-400 dark:bg-emerald-400"
                      : isCurrent
                        ? "border-sky-500 bg-white dark:border-sky-400 dark:bg-zinc-900"
                        : "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900",
                  )}
                >
                  {done && <Check className="h-2.5 w-2.5 text-white dark:text-zinc-900" strokeWidth={3.5} />}
                  {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-sky-500 dark:bg-sky-400" />}
                </motion.span>
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    "truncate text-[13px] font-medium leading-tight transition-colors",
                    done || isCurrent ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-400 dark:text-zinc-500",
                  )}
                >
                  {s.label}
                </p>
                <p className="truncate text-[11px] leading-tight text-zinc-400 dark:text-zinc-500">
                  {done || isCurrent ? s.location : "Pending"}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 text-right text-[11px] tabular-nums",
                  done || isCurrent ? "text-zinc-500 dark:text-zinc-400" : "text-zinc-300 dark:text-zinc-600",
                )}
              >
                {done || isCurrent ? s.time : s.expected}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Courier */}
      <div className="mt-3 flex items-center gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <img src={courier.avatar} alt={courier.name} className="h-9 w-9 rounded-full object-cover" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {courier.name}
            <span className="flex items-center gap-0.5 text-[11px] font-normal text-zinc-400 dark:text-zinc-500">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {courier.rating.toFixed(1)}
            </span>
          </p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={calling ? "call" : chat === "reply" ? `reply-${delivered}` : chat}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              aria-live="polite"
              className={cn(
                "truncate text-[11px] tabular-nums",
                calling
                  ? "text-emerald-600 dark:text-emerald-400"
                  : chat === "reply"
                    ? "text-zinc-600 dark:text-zinc-300"
                    : "text-zinc-400 dark:text-zinc-500",
              )}
            >
              {courierLine}
            </motion.p>
          </AnimatePresence>
        </div>
        <button
          type="button"
          aria-label={`Message ${courier.name}`}
          aria-pressed={chat !== "idle"}
          onClick={() => {
            setCalling(false);
            setChat((c) => (c === "idle" ? "typing" : "idle"));
          }}
          className={cn(
            "grid h-9 w-9 place-items-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:focus-visible:ring-white/30",
            chat !== "idle"
              ? "border-sky-200 bg-sky-50 text-sky-600 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-400"
              : "border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800",
          )}
        >
          <MessageCircle className="h-4 w-4" />
        </button>
        <motion.button
          type="button"
          aria-label={calling ? `End call with ${courier.name}` : `Call ${courier.name}`}
          aria-pressed={calling}
          whileTap={{ scale: 0.92 }}
          onClick={() => {
            setChat("idle");
            setCalling((c) => !c);
          }}
          className={cn(
            "grid h-9 w-9 place-items-center rounded-xl text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900",
            calling
              ? "bg-rose-500 hover:bg-rose-600 focus-visible:ring-rose-400/50 dark:bg-rose-500 dark:text-white dark:hover:bg-rose-400"
              : "bg-zinc-900 hover:bg-zinc-800 focus-visible:ring-zinc-900/30 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200",
          )}
        >
          {calling ? <PhoneOff className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
        </motion.button>
      </div>
    </div>
  );
}

export default OrderTracking;
