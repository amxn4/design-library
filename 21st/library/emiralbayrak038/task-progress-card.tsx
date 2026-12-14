"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Flag, Hexagon, Hourglass, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TaskItem {
  id: string;
  label: string;
  done?: boolean;
}

export interface TaskMember {
  name: string;
  avatar: string;
}

type Priority = "Low" | "Medium" | "High" | "Urgent";
type Status = "Todo" | "In Progress" | "In Review" | "Done";

const PRIORITY_STYLES: Record<Priority, string> = {
  Low: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  Medium: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
  High: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  Urgent: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
};

const STATUS_STYLES: Record<Status, string> = {
  Todo: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  "In Progress": "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  "In Review": "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
  Done: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
};

function Pill<T extends string>({
  value,
  options,
  styles,
  onChange,
}: {
  value: T;
  options: T[];
  styles: Record<T, string>;
  onChange: (v: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
          styles[value],
        )}
      >
        {value}
        <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-full z-20 mt-1.5 min-w-[140px] rounded-xl border border-zinc-200 bg-white p-1 shadow-lg shadow-zinc-200/50 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40"
          >
            {options.map((o) => (
              <li key={o}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(o);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <span className={cn("rounded-md px-2 py-0.5", styles[o])}>{o}</span>
                  {o === value && <Check className="h-3.5 w-3.5 text-zinc-400" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export interface TaskProgressCardProps {
  title?: string;
  tasks?: TaskItem[];
  members?: TaskMember[];
  priority?: Priority;
  status?: Status;
  className?: string;
}

const DEFAULT_TASKS: TaskItem[] = [
  { id: "tokens", label: "Design Tokens", done: true },
  { id: "color", label: "Color System", done: true },
  { id: "type", label: "Type System", done: true },
  { id: "docs", label: "Documentation", done: false },
];

const DEFAULT_MEMBERS: TaskMember[] = [
  { name: "Chloe", avatar: "https://cdn.21st.dev/assets/mirror/93/93a1ee3f10b9da51ac1432f03a0680fa3016b4a2eb6659aef46c25df091ab930.jpg" },
  { name: "Anna", avatar: "https://cdn.21st.dev/assets/mirror/b7/b75d060316c98cfd2dec3eab22d1eb010a9d8df4b26d5957d03eff7eb10ded12.jpg" },
  { name: "Ramesh", avatar: "https://cdn.21st.dev/assets/mirror/51/511e8a28ad384d1692e249771c5da88414ce778aec74ea21451d519db92e0038.jpg" },
];

export function TaskProgressCard({
  title = "Design System",
  tasks: initialTasks = DEFAULT_TASKS,
  members = DEFAULT_MEMBERS,
  priority: initialPriority = "Urgent",
  status: initialStatus = "In Progress",
  className,
}: TaskProgressCardProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [priority, setPriority] = useState<Priority>(initialPriority);
  const [status, setStatus] = useState<Status>(initialStatus);

  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  const toggle = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
            <Hexagon className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
          </div>
          <h3 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h3>
        </div>
        <button
          type="button"
          aria-label="More"
          className="grid h-8 w-8 place-items-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 inline-flex items-center gap-2.5 rounded-full border border-zinc-200 py-1 pl-1.5 pr-3 dark:border-zinc-700">
        <span className="grid h-4 w-4 place-items-center rounded-full border border-zinc-300 dark:border-zinc-600">
          <Check className="h-2.5 w-2.5 text-zinc-400" />
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {done} of {tasks.length}
        </span>
        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500"
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>
        <span className="w-8 text-right text-xs tabular-nums text-zinc-500 dark:text-zinc-400">{pct}%</span>
      </div>

      <ul className="relative mt-3 space-y-0.5 pl-5">
        <span className="absolute bottom-4 left-[9px] top-0 w-px bg-zinc-200 dark:bg-zinc-700" />
        {tasks.map((t) => (
          <li key={t.id} className="relative">
            <span className="absolute -left-[11px] top-1/2 h-px w-3 bg-zinc-200 dark:bg-zinc-700" />
            <button
              type="button"
              onClick={() => toggle(t.id)}
              className="group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
            >
              <span
                className={cn(
                  "grid h-4 w-4 place-items-center rounded-full border transition-colors",
                  t.done
                    ? "border-zinc-800 bg-zinc-800 dark:border-zinc-200 dark:bg-zinc-200"
                    : "border-zinc-300 dark:border-zinc-600",
                )}
              >
                <AnimatePresence>
                  {t.done && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 25 }}
                    >
                      <Check className="h-2.5 w-2.5 text-white dark:text-zinc-900" strokeWidth={3} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
              <span
                className={cn(
                  "text-sm transition-colors",
                  t.done ? "text-zinc-600 dark:text-zinc-400" : "text-zinc-500 dark:text-zinc-500",
                )}
              >
                {t.label}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-3 space-y-2.5">
        <div className="flex items-center gap-3">
          <span className="flex w-20 items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <Flag className="h-4 w-4" /> Priority
          </span>
          <Pill
            value={priority}
            options={["Low", "Medium", "High", "Urgent"]}
            styles={PRIORITY_STYLES}
            onChange={setPriority}
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="flex w-20 items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <Hourglass className="h-4 w-4" /> Status
          </span>
          <Pill
            value={status}
            options={["Todo", "In Progress", "In Review", "Done"]}
            styles={STATUS_STYLES}
            onChange={setStatus}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {members.map((m) => (
          <span
            key={m.name}
            className="flex items-center gap-1.5 rounded-full border border-zinc-200 py-0.5 pl-0.5 pr-3 text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
          >
            <img src={m.avatar} alt={m.name} className="h-6 w-6 rounded-full object-cover" />
            {m.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export default TaskProgressCard;
