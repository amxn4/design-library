"use client";

import { useId, useRef, useState, type ComponentType, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  KanbanSquare,
  LayoutGrid,
  List,
  ShieldCheck,
  KeyRound,
  Smartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

/* ------------------------------------------------------------------ */
/* Reusable segmented control                                          */
/* ------------------------------------------------------------------ */

export interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: "md" | "sm";
  iconOnly?: boolean;
  ariaLabel: string;
  idPrefix?: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = "md",
  iconOnly = false,
  ariaLabel,
  idPrefix,
  className,
}: SegmentedControlProps<T>) {
  const layout = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = options.findIndex((o) => o.value === value);
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % options.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + options.length) % options.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = options.length - 1;
    if (n < 0) return;
    e.preventDefault();
    onChange(options[n].value);
    refs.current[n]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={onKey}
      className={cn(
        "inline-flex items-center rounded-full border border-zinc-200/70 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-800/60",
        className,
      )}
    >
      {options.map((o, i) => {
        const selected = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={idPrefix ? `${idPrefix}-tab-${o.value}` : undefined}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={idPrefix ? `${idPrefix}-panel` : undefined}
            aria-label={iconOnly ? o.label : undefined}
            title={iconOnly ? o.label : undefined}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative flex items-center justify-center gap-1.5 rounded-full font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-400/60",
              size === "md" ? "h-8 px-3.5 text-[13px]" : "h-7 text-xs",
              size === "sm" && (iconOnly ? "w-8" : "px-2.5"),
              selected
                ? "text-zinc-900 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200",
            )}
          >
            {selected && (
              <motion.span
                layoutId={`${layout}-thumb`}
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
                className="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06),0_2px_6px_-1px_rgba(0,0,0,0.08)] ring-1 ring-zinc-200/60 dark:bg-zinc-950 dark:ring-zinc-700/60 dark:shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
              />
            )}
            {o.icon && <span className="relative [&>svg]:h-3.5 [&>svg]:w-3.5">{o.icon}</span>}
            {!iconOnly && <span className="relative">{o.label}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Demo-ready composite                                                */
/* ------------------------------------------------------------------ */

type Tab = "overview" | "billing" | "team" | "security";
type View = "list" | "grid" | "board";

export interface SegmentedTabsProps {
  defaultTab?: Tab;
  defaultView?: View;
  onTabChange?: (tab: Tab) => void;
  onViewChange?: (view: View) => void;
  className?: string;
}

const TABS: SegmentedOption<Tab>[] = [
  { value: "overview", label: "Overview" },
  { value: "billing", label: "Billing" },
  { value: "team", label: "Team" },
  { value: "security", label: "Security" },
];

const VIEWS: SegmentedOption<View>[] = [
  { value: "list", label: "List view", icon: <List /> },
  { value: "grid", label: "Grid view", icon: <LayoutGrid /> },
  { value: "board", label: "Board view", icon: <KanbanSquare /> },
];

const BARS = [38, 52, 44, 68, 57, 80, 72];

function Overview() {
  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Monthly revenue</p>
          <p className="mt-0.5 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">$48,290</p>
        </div>
        <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
          <ArrowUpRight className="h-3 w-3" /> 12.4%
        </span>
      </div>
      <div className="mt-4 flex h-16 items-end gap-1.5">
        {BARS.map((h, i) => (
          <motion.span
            key={i}
            initial={{ height: 0 }}
            animate={{ height: `${h}%` }}
            transition={{ delay: i * 0.03, type: "spring", stiffness: 200, damping: 22 }}
            className={cn(
              "flex-1 rounded-md",
              i === BARS.length - 2 ? "bg-zinc-900 dark:bg-zinc-100" : "bg-zinc-100 dark:bg-zinc-800",
            )}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-zinc-400 dark:text-zinc-500">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <span key={d} className="flex-1 text-center">{d}</span>
        ))}
      </div>
    </div>
  );
}

function Billing() {
  const used = 72;
  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Current plan</p>
          <p className="mt-0.5 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Team · <span className="font-normal text-zinc-500 dark:text-zinc-400">$24 / seat / mo</span>
          </p>
        </div>
        <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
          Renews Dec 12
        </span>
      </div>
      <div className="mt-4">
        <div className="flex justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
          <span>Seats used</span>
          <span className="tabular-nums">18 of 25</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${used}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            className="h-full rounded-full bg-gradient-to-r from-violet-400 to-violet-500"
          />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-zinc-100 px-3 py-2.5 dark:border-zinc-800">
        <span className="grid h-7 w-10 place-items-center rounded-md bg-zinc-900 text-[9px] font-bold tracking-wider text-white dark:bg-zinc-100 dark:text-zinc-900">
          VISA
        </span>
        <div className="flex-1 text-xs">
          <p className="font-medium text-zinc-700 dark:text-zinc-200">•••• 4242</p>
          <p className="text-zinc-400 dark:text-zinc-500">Expires 08/28</p>
        </div>
        <button
          type="button"
          className="rounded-full px-2.5 py-1 text-[11px] font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          Update
        </button>
      </div>
    </div>
  );
}

const MEMBERS = [
  { name: "Chloe Bennett", role: "Owner", img: 47 },
  { name: "Ramesh Iyer", role: "Admin", img: 12 },
  { name: "Anna Kowalski", role: "Editor", img: 44 },
];

function Team() {
  return (
    <ul className="space-y-1">
      {MEMBERS.map((m, i) => (
        <motion.li
          key={m.name}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className="flex items-center gap-3 rounded-xl px-1 py-1.5"
        >
          <img src={`https://i.pravatar.cc/80?img=${m.img}`} alt="" className="h-8 w-8 rounded-full object-cover" />
          <div className="flex-1">
            <p className="text-[13px] font-medium text-zinc-800 dark:text-zinc-100">{m.name}</p>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
              {m.name.split(" ")[0].toLowerCase()}@northwind.studio
            </p>
          </div>
          <span className="rounded-full border border-zinc-200 px-2 py-0.5 text-[11px] text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            {m.role}
          </span>
        </motion.li>
      ))}
    </ul>
  );
}

function Security() {
  const [twoFa, setTwoFa] = useState(true);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3 rounded-2xl bg-emerald-50/70 px-3 py-2.5 dark:bg-emerald-500/10">
        <ShieldCheck className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
        <p className="flex-1 text-xs text-emerald-700 dark:text-emerald-300">Your account security is strong.</p>
      </div>
      <div className="flex items-center gap-3 px-1 py-1.5">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          <Smartphone className="h-4 w-4" />
        </span>
        <div className="flex-1">
          <p className="text-[13px] font-medium text-zinc-800 dark:text-zinc-100">Two-factor auth</p>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">Authenticator app</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={twoFa}
          aria-label="Two-factor authentication"
          onClick={() => setTwoFa((v) => !v)}
          className={cn(
            "relative h-5 w-9 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60",
            twoFa ? "bg-zinc-900 dark:bg-zinc-100" : "bg-zinc-200 dark:bg-zinc-700",
          )}
        >
          <motion.span
            layout
            transition={{ type: "spring", stiffness: 600, damping: 32 }}
            className={cn(
              "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm dark:bg-zinc-900",
              twoFa ? "right-0.5" : "left-0.5",
            )}
          />
        </button>
      </div>
      <div className="flex items-center gap-3 px-1 py-1.5">
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          <KeyRound className="h-4 w-4" />
        </span>
        <div className="flex-1">
          <p className="text-[13px] font-medium text-zinc-800 dark:text-zinc-100">Passkeys</p>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">2 devices · last used today</p>
        </div>
        <span className="text-[11px] text-zinc-400 dark:text-zinc-500">Manage</span>
      </div>
    </div>
  );
}

const PANELS: Record<Tab, ComponentType> = {
  overview: Overview,
  billing: Billing,
  team: Team,
  security: Security,
};

const PROJECTS = [
  { name: "Brand refresh", tag: "Design", color: "bg-rose-400" },
  { name: "Mobile onboarding", tag: "Product", color: "bg-sky-400" },
  { name: "Pricing page", tag: "Growth", color: "bg-amber-400" },
  { name: "API v3 docs", tag: "Eng", color: "bg-emerald-400" },
];

function ViewPreview({ view }: { view: View }) {
  if (view === "list") {
    return (
      <div className="space-y-1">
        {PROJECTS.slice(0, 3).map((p) => (
          <div key={p.name} className="flex items-center gap-2 rounded-lg px-2 py-1 text-xs text-zinc-600 dark:text-zinc-300">
            <span className={cn("h-1.5 w-1.5 rounded-full", p.color)} />
            <span className="flex-1">{p.name}</span>
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">{p.tag}</span>
          </div>
        ))}
      </div>
    );
  }
  if (view === "grid") {
    return (
      <div className="grid grid-cols-2 gap-1.5">
        {PROJECTS.map((p) => (
          <div key={p.name} className="rounded-xl border border-zinc-100 px-2 py-1.5 dark:border-zinc-800">
            <span className={cn("block h-1 w-5 rounded-full", p.color)} />
            <p className="mt-1 truncate text-[11px] font-medium text-zinc-700 dark:text-zinc-200">{p.name}</p>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {["To do", "Doing", "Done"].map((col, ci) => (
        <div key={col} className="rounded-xl bg-zinc-50 p-1.5 dark:bg-zinc-800/50">
          <p className="px-0.5 text-[10px] font-medium text-zinc-400 dark:text-zinc-500">{col}</p>
          {PROJECTS.filter((_, i) => i % 3 === ci).map((p) => (
            <div
              key={p.name}
              className="mt-1 truncate rounded-md bg-white px-1.5 py-1 text-[10px] text-zinc-600 shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:bg-zinc-900 dark:text-zinc-300"
            >
              {p.name}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function SegmentedTabs({
  defaultTab = "overview",
  defaultView = "grid",
  onTabChange,
  onViewChange,
  className,
}: SegmentedTabsProps) {
  const [tab, setTab] = useState<Tab>(defaultTab);
  const [view, setView] = useState<View>(defaultView);
  const ids = useId();
  const Panel = PANELS[tab];

  return (
    <div className={cn("w-full max-w-sm space-y-3 font-sans", className)}>
      <div className="rounded-3xl border border-zinc-200/80 bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.1)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-[0_1px_2px_rgba(0,0,0,0.4)]">
        <SegmentedControl
          ariaLabel="Workspace sections"
          idPrefix={ids}
          options={TABS}
          value={tab}
          onChange={(t) => {
            setTab(t);
            onTabChange?.(t);
          }}
          className="flex w-full [&>button]:flex-1"
        />
        <div
          id={`${ids}-panel`}
          role="tabpanel"
          aria-labelledby={`${ids}-tab-${tab}`}
          className="relative h-[176px] overflow-hidden px-3 pb-2 pt-4"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <Panel />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="rounded-3xl border border-zinc-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between pl-1">
          <div>
            <p className="text-[13px] font-semibold text-zinc-800 dark:text-zinc-100">Projects</p>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">4 active · view as</p>
          </div>
          <SegmentedControl ariaLabel="Layout" options={VIEWS} value={view} onChange={(v) => {
            setView(v);
            onViewChange?.(v);
          }} size="sm" iconOnly />
        </div>
        <div className="relative mt-3 h-[96px] overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={view}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.15 }}
            >
              <ViewPreview view={view} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default SegmentedTabs;
