"use client";

import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

// Toast notifications that print like a till receipt. Free from DeliverWebsite UI: https://ui.deliverwebsite.com

const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");

const QUERY = "(prefers-reduced-motion: reduce)";
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(QUERY);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

// A printer feeds paper in jerks, not in a glide: the strip grows in this many steps.
const FEED_STEPS = 7;
const feed = (progress: number) => Math.round(progress * FEED_STEPS) / FEED_STEPS;
// The torn top edge of the paper, as a row of teeth.
const TEETH = Array.from({ length: 24 }, (_, index) => `${index * 10},8 ${index * 10 + 5},0`).join(" ");
// The strip keeps this many notices; printing another drops the oldest off the top.
const MAX_ENTRIES = 4;

export interface ReceiptEntry {
  id: number;
  time: string;
  title: string;
  detail: string;
  figure?: string;
}

export interface ReceiptNotice {
  action: string;
  title: string;
  detail: string;
  figure?: string;
}

interface ReceiptPrinterProps {
  entries: ReceiptEntry[];
  onDismiss: (id: number) => void;
  labels: { dismiss: string; empty: string; device: string };
  isReduced: boolean;
  className?: string;
}

export function ReceiptPrinter({ entries, onDismiss, labels, isReduced, className }: ReceiptPrinterProps) {
  return (
    <div className={cn("flex w-72 flex-col items-center", className)}>
      <div className="w-64 font-mono text-xs text-slate-900 drop-shadow-xl">
        {entries.length > 0 && (
          <svg aria-hidden viewBox="0 0 240 8" preserveAspectRatio="none" className="block h-2 w-full fill-white">
            <polygon points={`0,8 ${TEETH} 240,8`} />
          </svg>
        )}
        <ul aria-live="polite" className="flex flex-col bg-white">
          <AnimatePresence initial={false}>
            {entries.map((entry) => (
              <motion.li
                key={entry.id}
                initial={isReduced ? false : { height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.5, ease: feed }}
                className="overflow-hidden"
              >
                <div className="relative border-b border-dashed border-slate-300 px-4 py-3">
                  <p className="text-slate-500">{entry.time}</p>
                  <p className="mt-1 flex justify-between gap-3 pr-5 text-sm font-semibold">
                    <span>{entry.title}</span>
                    {entry.figure && <span className="tabular-nums">{entry.figure}</span>}
                  </p>
                  <p className="mt-0.5 text-slate-600">{entry.detail}</p>
                  <button
                    type="button"
                    onClick={() => onDismiss(entry.id)}
                    aria-label={`${labels.dismiss}: ${entry.title}`}
                    className="absolute top-2 right-2 grid size-6 place-items-center rounded-sm text-slate-400 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <X aria-hidden className="size-3.5" />
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
      <div className="relative z-10 -mt-px flex h-16 w-full items-end justify-between rounded-2xl bg-slate-900 px-5 pb-3 text-xs text-slate-400 shadow-2xl">
        <span aria-hidden className="absolute inset-x-3 top-0 h-2 rounded-b-md bg-black" />
        <span>{labels.device}</span>
        <span className="flex items-center gap-2">
          {entries.length === 0 && labels.empty}
          <span
            aria-hidden
            className={cn("size-1.5 rounded-full", entries.length > 0 ? "bg-emerald-400" : "bg-slate-600")}
          />
        </span>
      </div>
    </div>
  );
}

export interface ReceiptToastsProps {
  title?: string;
  description?: string;
  notices?: ReceiptNotice[];
  labels?: { dismiss: string; empty: string; device: string; clear: string };
  className?: string;
}

const DEFAULT_NOTICES: ReceiptNotice[] = [
  { action: "Take a payment", title: "Order paid", detail: "Trail boots, size 10. Card ending 4242.", figure: "$148.00" },
  {
    action: "Send a refund",
    title: "Refund sent",
    detail: "Wool socks, two pairs. Back to the card in 3 days.",
    figure: "$32.00",
  },
  { action: "Run low on stock", title: "Low stock", detail: "Rain shells, medium: 3 left. Reorder drafted." },
];

// Notifications that print. Each button sends a notice to a small receipt printer, which feeds it out on paper with
// the real time on it; earlier notices ride up the strip, and each can be dismissed or the whole strip torn off.
export function ReceiptToasts({
  title = "Notifications that print.",
  description = "Every notice feeds out of the printer on paper with the time on it. Send a few, dismiss one, or tear the whole strip off.",
  notices = DEFAULT_NOTICES,
  labels = { dismiss: "Dismiss", empty: "Nothing to print", device: "Till 2", clear: "Tear it off" },
  className,
}: ReceiptToastsProps) {
  const isReduced = usePrefersReducedMotion();
  const [entries, setEntries] = useState<ReceiptEntry[]>([]);

  const print = (notice: ReceiptNotice) => {
    const now = new Date();
    const entry = {
      id: now.getTime(),
      time: now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit" }),
      ...notice,
    };
    setEntries((current) => [...current, entry].slice(-MAX_ENTRIES));
  };

  return (
    <section className={cn("relative overflow-hidden bg-white px-5 py-20 text-slate-950 sm:py-28", className)}>
      <div className="mx-auto grid max-w-5xl items-end gap-14 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-8 self-center">
          <div>
            <h2 className="text-3xl font-medium tracking-tight text-balance sm:text-4xl">{title}</h2>
            <p className="mt-3 max-w-md text-pretty text-slate-600">{description}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {notices.map((notice) => (
              <button
                key={notice.action}
                type="button"
                onClick={() => print(notice)}
                className="h-10 rounded-full bg-white px-4 text-sm font-medium shadow-sm ring-1 ring-slate-200 transition duration-150 hover:ring-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 active:translate-y-px"
              >
                {notice.action}
              </button>
            ))}
            {entries.length > 0 && (
              <button
                type="button"
                onClick={() => setEntries([])}
                className="h-10 rounded-full px-3 text-sm text-slate-600 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-900"
              >
                {labels.clear}
              </button>
            )}
          </div>
        </div>
        <div className="flex justify-center">
          <ReceiptPrinter
            entries={entries}
            onDismiss={(id) => setEntries((current) => current.filter((entry) => entry.id !== id))}
            labels={labels}
            isReduced={isReduced}
            className="min-h-96 justify-end"
          />
        </div>
      </div>
    </section>
  );
}

export default ReceiptToasts;
