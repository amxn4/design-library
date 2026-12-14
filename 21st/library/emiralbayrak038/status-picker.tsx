"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";

export type StatusValue = "draft" | "in-progress" | "in-review" | "completed";

export interface StatusOption {
  value: StatusValue;
  label: string;
  hint: string;
}

export interface StatusPickerProps {
  title?: string;
  options?: StatusOption[];
  defaultValue?: StatusValue;
  onChange?: (value: StatusValue) => void;
  className?: string;
}

const DEFAULT_OPTIONS: StatusOption[] = [
  { value: "draft", label: "Draft", hint: "Only visible to you" },
  { value: "in-progress", label: "In progress", hint: "Work has started" },
  { value: "in-review", label: "In review", hint: "Waiting on feedback" },
  { value: "completed", label: "Completed", hint: "Shipped and closed" },
];

const PILL: Record<StatusValue, string> = {
  draft: "bg-zinc-100 dark:bg-zinc-800",
  "in-progress": "bg-orange-50 dark:bg-orange-500/10",
  "in-review": "bg-sky-50 dark:bg-sky-500/10",
  completed: "bg-emerald-50 dark:bg-emerald-500/10",
};

const LABEL: Record<StatusValue, string> = {
  draft: "text-zinc-800 dark:text-zinc-100",
  "in-progress": "text-orange-700 dark:text-orange-300",
  "in-review": "text-sky-700 dark:text-sky-300",
  completed: "text-emerald-700 dark:text-emerald-300",
};

function StatusIcon({ value }: { value: StatusValue }) {
  switch (value) {
    case "draft":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4 text-zinc-400 dark:text-zinc-500" aria-hidden>
          <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2.2 2.2" />
        </svg>
      );
    case "in-progress":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4 text-orange-500 dark:text-orange-400" aria-hidden>
          <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 4a4 4 0 0 1 0 8z" fill="currentColor" />
        </svg>
      );
    case "in-review":
      return (
        <svg viewBox="0 0 16 16" className="h-4 w-4 text-sky-500 dark:text-sky-400" aria-hidden>
          <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 4a4 4 0 1 1-4 4h4z" fill="currentColor" />
        </svg>
      );
    case "completed":
      return (
        <span className="grid h-4 w-4 place-items-center rounded-full bg-emerald-500 dark:bg-emerald-400" aria-hidden>
          <Check className="h-2.5 w-2.5 text-white dark:text-emerald-950" strokeWidth={3.5} />
        </span>
      );
  }
}

function timeAgo(ms: number) {
  const s = Math.floor(ms / 1000);
  if (s < 10) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  return `${m} min ago`;
}

export function StatusPicker({
  title = "Status",
  options = DEFAULT_OPTIONS,
  defaultValue = "in-progress",
  onChange,
  className,
}: StatusPickerProps) {
  const [value, setValue] = useState<StatusValue>(defaultValue);
  const [updatedAt, setUpdatedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const group = useId();
  const labelId = useId();

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(t);
  }, []);

  const select = (v: StatusValue) => {
    if (v === value) return;
    setValue(v);
    setUpdatedAt(Date.now());
    setNow(Date.now());
    onChange?.(v);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = options.findIndex((o) => o.value === value);
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % options.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + options.length) % options.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = options.length - 1;
    if (next < 0) return;
    e.preventDefault();
    select(options[next].value);
    refs.current[next]?.focus();
  };

  const current = options.find((o) => o.value === value);

  return (
    <div
      className={cn(
        "w-full max-w-xs rounded-3xl border border-zinc-200/80 bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.1)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-[0_1px_2px_rgba(0,0,0,0.4)]",
        className,
      )}
    >
      <div className="flex items-center justify-between px-3 pb-2 pt-2">
        <p id={labelId} className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          {title}
        </p>
        <span className="text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">
          {options.findIndex((o) => o.value === value) + 1}/{options.length}
        </span>
      </div>

      <div role="radiogroup" aria-labelledby={labelId} onKeyDown={onKey} className="space-y-0.5">
        {options.map((o, i) => {
          const selected = o.value === value;
          return (
            <button
              key={o.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(o.value)}
              className={cn(
                "group relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-400/50",
                !selected && "hover:bg-zinc-50 dark:hover:bg-zinc-800/50",
              )}
            >
              {selected && (
                <motion.span
                  layoutId={`${group}-pill`}
                  transition={{ type: "spring", stiffness: 480, damping: 36 }}
                  className={cn("absolute inset-0 rounded-2xl", PILL[o.value])}
                />
              )}
              <motion.span
                className="relative"
                animate={selected ? { scale: [1, 1.2, 1] } : { scale: 1 }}
                transition={{ duration: 0.35 }}
              >
                <StatusIcon value={o.value} />
              </motion.span>
              <span className="relative flex-1">
                <span
                  className={cn(
                    "block text-sm font-medium transition-colors",
                    selected ? LABEL[o.value] : "text-zinc-600 dark:text-zinc-300",
                  )}
                >
                  {o.label}
                </span>
                <span className="block text-[11px] text-zinc-400 dark:text-zinc-500">{o.hint}</span>
              </span>
              <span className="relative grid h-4 w-4 place-items-center">
                <AnimatePresence>
                  {selected && (
                    <motion.span
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 26 }}
                    >
                      <Check className={cn("h-4 w-4", LABEL[o.value])} strokeWidth={2.5} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex items-center gap-1.5 border-t border-zinc-100 px-3 pb-1.5 pt-2.5 text-[11px] text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
        <Clock3 className="h-3 w-3" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={`${value}-${timeAgo(now - updatedAt)}`}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.15 }}
          >
            Updated {timeAgo(now - updatedAt)}
            {current && (
              <>
                {" · "}
                <span className="text-zinc-500 dark:text-zinc-400">{current.label}</span>
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default StatusPicker;
