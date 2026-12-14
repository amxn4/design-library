"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  CornerDownLeft,
  CreditCard,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  SearchX,
  Settings,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  icon?: ReactNode;
  shortcut?: string[];
  keywords?: string[];
  hint?: string;
}

export interface CommandPaletteProps {
  items?: CommandItem[];
  placeholder?: string;
  defaultOpen?: boolean;
  onSelect?: (item: CommandItem) => void;
  className?: string;
}

const ic = "h-4 w-4";

const DEFAULT_ITEMS: CommandItem[] = [
  { id: "new-project", label: "Create new project", group: "Suggestions", icon: <Plus className={ic} />, shortcut: ["⌘", "N"] },
  { id: "calendar", label: "Open calendar", group: "Suggestions", icon: <Calendar className={ic} />, hint: "3 events today" },
  { id: "invite", label: "Invite teammate", group: "Suggestions", icon: <UserPlus className={ic} />, keywords: ["member", "add"] },
  { id: "dashboard", label: "Dashboard", group: "Pages", icon: <LayoutDashboard className={ic} />, shortcut: ["G", "D"] },
  { id: "projects", label: "Projects", group: "Pages", icon: <FolderKanban className={ic} />, shortcut: ["G", "P"] },
  { id: "team", label: "Team directory", group: "Pages", icon: <Users className={ic} />, keywords: ["people"] },
  { id: "billing", label: "Billing & invoices", group: "Pages", icon: <CreditCard className={ic} />, keywords: ["payment", "plan"] },
  { id: "docs", label: "Q4 launch brief", group: "Pages", icon: <FileText className={ic} />, hint: "Edited 2h ago" },
  { id: "theme", label: "Toggle dark mode", group: "Actions", icon: <Moon className={ic} />, shortcut: ["⌘", "⇧", "L"], keywords: ["theme"] },
  { id: "complete", label: "Mark all tasks complete", group: "Actions", icon: <CheckCircle2 className={ic} /> },
  { id: "settings", label: "Workspace settings", group: "Actions", icon: <Settings className={ic} />, shortcut: ["⌘", ","] },
];

/** Subsequence fuzzy match; returns a score (higher is better) and matched char indexes, or null. */
function fuzzy(text: string, query: string): { score: number; hits: number[] } | null {
  if (!query) return { score: 0, hits: [] };
  const t = text.toLowerCase();
  const q = query.toLowerCase().replace(/\s+/g, "");
  const hits: number[] = [];
  let ti = 0;
  let score = 0;
  let prev = -2;
  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found === -1) return null;
    hits.push(found);
    score += found === prev + 1 ? 3 : 1;
    if (found === 0 || t[found - 1] === " ") score += 2;
    prev = found;
    ti = found + 1;
  }
  return { score: score - t.length * 0.01, hits };
}

function Highlight({ text, hits }: { text: string; hits: number[] }) {
  if (!hits.length) return <>{text}</>;
  const set = new Set(hits);
  return (
    <>
      {text.split("").map((ch, i) =>
        set.has(i) ? (
          <span key={i} className="font-semibold text-zinc-900 dark:text-white">
            {ch}
          </span>
        ) : (
          <span key={i}>{ch}</span>
        ),
      )}
    </>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-grid h-5 min-w-[20px] place-items-center rounded-md border border-zinc-200 bg-white px-1 font-sans text-[10px] font-medium text-zinc-500 shadow-[0_1px_0_rgba(0,0,0,0.04)] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
      {children}
    </kbd>
  );
}

export function CommandPalette({
  items = DEFAULT_ITEMS,
  placeholder = "Search or jump to…",
  defaultOpen = true,
  onSelect,
  className,
}: CommandPaletteProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState<{ key: number; label: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  const results = useMemo(() => {
    const scored = items
      .map((item) => {
        const m = fuzzy(item.label, query);
        const kw = !m && query ? item.keywords?.some((k) => fuzzy(k, query)) : false;
        if (!m && !kw) return null;
        return { item, hits: m?.hits ?? [], score: m?.score ?? 0.5 };
      })
      .filter((x): x is { item: CommandItem; hits: number[]; score: number } => x !== null);
    if (query) scored.sort((a, b) => b.score - a.score);
    const groups: { name: string; rows: typeof scored }[] = [];
    const order = query ? [] : Array.from(new Set(items.map((i) => i.group)));
    for (const r of scored) {
      let g = groups.find((x) => x.name === r.item.group);
      if (!g) {
        g = { name: r.item.group, rows: [] };
        groups.push(g);
      }
      g.rows.push(r);
    }
    if (order.length) groups.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
    return groups;
  }, [items, query]);

  const flat = useMemo(() => results.flatMap((g) => g.rows), [results]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const onGlobal = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onGlobal);
    return () => window.removeEventListener("keydown", onGlobal);
  }, []);

  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (!list || !el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top < list.scrollTop + 28) list.scrollTop = Math.max(0, top - 28);
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 6;
  }, [active]);

  const run = (item: CommandItem) => {
    onSelect?.(item);
    setToast({ key: Date.now(), label: item.label });
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (flat.length) setActive((a) => (a + 1) % flat.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (flat.length) setActive((a) => (a - 1 + flat.length) % flat.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const r = flat[active];
      if (r) run(r.item);
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (query) setQuery("");
      else setOpen(false);
    }
  };

  const activeId = flat[active] ? `${uid}-opt-${flat[active].item.id}` : undefined;

  return (
    <div className={cn("relative w-full max-w-md font-sans", className)}>
      <AnimatePresence mode="wait" initial={false}>
        {!open ? (
          <motion.button
            key="trigger"
            type="button"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            onClick={() => {
              setOpen(true);
              requestAnimationFrame(() => inputRef.current?.focus());
            }}
            className="flex w-full items-center gap-2.5 rounded-2xl border border-zinc-200/80 bg-white px-3.5 py-2.5 text-sm text-zinc-400 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:border-zinc-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500 dark:hover:border-zinc-700"
          >
            <Search className="h-4 w-4" />
            <span className="flex-1 text-left">{placeholder}</span>
            <span className="flex gap-1">
              <Kbd>⌘</Kbd>
              <Kbd>K</Kbd>
            </span>
          </motion.button>
        ) : (
          <motion.div
            key="palette"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_16px_40px_-12px_rgba(0,0,0,0.14)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.7)]"
          >
            <div className="flex items-center gap-2.5 border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
              <Search className="h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500" />
              <input
                ref={inputRef}
                autoFocus={false}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKey}
                placeholder={placeholder}
                role="combobox"
                aria-expanded
                aria-controls={`${uid}-list`}
                aria-activedescendant={activeId}
                aria-label="Search commands"
                className="min-w-0 flex-1 bg-transparent text-sm text-zinc-800 outline-none placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
              {query ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  className="grid h-5 w-5 place-items-center rounded-full bg-zinc-100 text-zinc-500 transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
                >
                  <X className="h-3 w-3" />
                </button>
              ) : (
                <span className="flex gap-1">
                  <Kbd>⌘</Kbd>
                  <Kbd>K</Kbd>
                </span>
              )}
            </div>

            <div
              ref={listRef}
              id={`${uid}-list`}
              role="listbox"
              aria-label="Commands"
              className="relative max-h-[292px] overflow-y-auto p-1.5 [scrollbar-width:thin]"
            >
              {flat.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center px-6 py-10 text-center"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
                    <SearchX className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-sm font-medium text-zinc-700 dark:text-zinc-200">No results for “{query}”</p>
                  <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">Try “billing”, “invite” or “theme”.</p>
                </motion.div>
              ) : (
                results.map((g) => (
                  <div key={g.name} role="group" aria-label={g.name} className="pb-1">
                    <p className="px-2.5 pb-1 pt-2 text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      {g.name}
                    </p>
                    {g.rows.map((r) => {
                      const index = flat.indexOf(r);
                      const isActive = index === active;
                      return (
                        <div
                          key={r.item.id}
                          id={`${uid}-opt-${r.item.id}`}
                          role="option"
                          aria-selected={isActive}
                          data-index={index}
                          onMouseMove={() => !isActive && setActive(index)}
                          onClick={() => run(r.item)}
                          className={cn(
                            "relative flex cursor-pointer select-none items-center gap-3 rounded-xl px-2.5 py-2 text-[13px] transition-colors",
                            isActive ? "text-zinc-900 dark:text-zinc-50" : "text-zinc-600 dark:text-zinc-300",
                          )}
                        >
                          {isActive && (
                            <motion.span
                              layoutId={`${uid}-active`}
                              transition={{ type: "spring", stiffness: 520, damping: 40 }}
                              className="absolute inset-0 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                            />
                          )}
                          <span
                            className={cn(
                              "relative grid h-7 w-7 shrink-0 place-items-center rounded-lg border transition-colors",
                              isActive
                                ? "border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                                : "border-zinc-100 bg-zinc-50 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-500",
                            )}
                          >
                            {r.item.icon ?? <ArrowRight className={ic} />}
                          </span>
                          <span className="relative min-w-0 flex-1 truncate">
                            <Highlight text={r.item.label} hits={r.hits} />
                            {r.item.hint && (
                              <span className="ml-2 text-[11px] text-zinc-400 dark:text-zinc-500">{r.item.hint}</span>
                            )}
                          </span>
                          {r.item.shortcut ? (
                            <span className="relative flex gap-1">
                              {r.item.shortcut.map((k, ki) => (
                                <Kbd key={ki}>{k}</Kbd>
                              ))}
                            </span>
                          ) : (
                            isActive && (
                              <CornerDownLeft className="relative h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
                            )
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50/60 px-4 py-2 text-[11px] text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-500">
              <span className="flex items-center gap-1.5">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd>
                navigate
                <span className="ml-1.5 inline-flex items-center gap-1.5">
                  <Kbd>↵</Kbd> open
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <Kbd>esc</Kbd> close
              </span>
            </div>

            <AnimatePresence>
              {toast && (
                <motion.div
                  key={toast.key}
                  role="status"
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 500, damping: 32 }}
                  className="pointer-events-none absolute inset-x-0 bottom-12 mx-auto flex w-max items-center gap-2 whitespace-nowrap rounded-full bg-zinc-900 py-1.5 pl-2 pr-3.5 text-xs font-medium text-white shadow-lg shadow-zinc-900/20 dark:bg-white dark:text-zinc-900"
                >
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-emerald-500 text-white">
                    <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                  </span>
                  Opened {toast.label}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CommandPalette;
