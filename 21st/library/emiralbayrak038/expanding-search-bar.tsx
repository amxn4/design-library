"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Clock, Search, TrendingUp, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ExpandingSearchBarProps {
  placeholder?: string;
  recent?: string[];
  trending?: string[];
  defaultExpanded?: boolean;
  onSearch?: (query: string) => void;
  className?: string;
}

const DEFAULT_RECENT = ["Minimal workspace setups", "Scandinavian living room", "Ceramic mug glaze ideas", "Brutalist typography"];
const DEFAULT_TRENDING = ["Spring palettes", "Bento grids", "Matcha recipes", "Soft UI", "Film photography"];

export function ExpandingSearchBar({
  placeholder = "Search ideas, boards, people…",
  recent: initialRecent = DEFAULT_RECENT,
  trending = DEFAULT_TRENDING,
  defaultExpanded = true,
  onSearch,
  className,
}: ExpandingSearchBarProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState(initialRecent);
  const [active, setActive] = useState(-1);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const hl = useId();

  const visibleRecent = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? recent.filter((r) => r.toLowerCase().includes(q)) : recent;
  }, [recent, query]);

  useEffect(() => setActive(-1), [query]);

  useEffect(() => {
    if (!expanded) return;
    const close = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node) && !query) setExpanded(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [expanded, query]);

  useEffect(() => {
    if (!submitted) return;
    const t = setTimeout(() => setSubmitted(null), 1800);
    return () => clearTimeout(t);
  }, [submitted]);

  const expand = () => {
    setExpanded(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const collapse = () => {
    setExpanded(false);
    setQuery("");
    requestAnimationFrame(() => buttonRef.current?.focus());
  };

  const submit = (value: string) => {
    const v = value.trim();
    if (!v) return;
    setRecent((prev) => [v, ...prev.filter((r) => r.toLowerCase() !== v.toLowerCase())].slice(0, 5));
    setQuery("");
    setSubmitted(v);
    onSearch?.(v);
    inputRef.current?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      if (query) setQuery("");
      else collapse();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (visibleRecent.length) setActive((a) => (a + 1) % visibleRecent.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (visibleRecent.length) setActive((a) => (a <= 0 ? visibleRecent.length - 1 : a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      submit(active >= 0 ? visibleRecent[active] : query);
    }
  };

  const spring = { type: "spring" as const, stiffness: 320, damping: 30 };

  return (
    <div ref={wrapRef} className={cn("relative flex w-full max-w-sm flex-col items-end font-sans", className)}>
      <motion.div
        initial={false}
        animate={{ width: expanded ? "100%" : 44 }}
        transition={spring}
        className={cn(
          "relative flex h-11 items-center overflow-hidden rounded-full border bg-white transition-[box-shadow,border-color] dark:bg-zinc-900",
          expanded
            ? "border-zinc-200 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-10px_rgba(0,0,0,0.12)] focus-within:border-zinc-300 focus-within:ring-4 focus-within:ring-zinc-100 dark:border-zinc-700 dark:focus-within:border-zinc-600 dark:focus-within:ring-zinc-800/80"
            : "border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-zinc-800",
        )}
      >
        <button
          ref={buttonRef}
          type="button"
          aria-label={expanded ? "Search" : "Open search"}
          aria-expanded={expanded}
          onClick={() => (expanded ? submit(query) : expand())}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-zinc-500 transition-colors hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400/60 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <motion.span
            key={expanded ? "open" : "closed"}
            initial={{ scale: 0.7, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={spring}
          >
            <Search className="h-[18px] w-[18px]" />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.input
              key="input"
              ref={inputRef}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.18, delay: 0.05 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKey}
              placeholder={placeholder}
              aria-label="Search"
              role="combobox"
              aria-expanded
              aria-controls={listId}
              aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
              className="h-full min-w-0 flex-1 bg-transparent pr-2 text-sm text-zinc-800 outline-none placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.button
              key="close"
              type="button"
              aria-label={query ? "Clear search" : "Close search"}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.15 }}
              onClick={() => {
                if (query) {
                  setQuery("");
                  inputRef.current?.focus();
                } else collapse();
              }}
              className="mr-2 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
            >
              <X className="h-3.5 w-3.5" />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 32, delay: 0.05 }}
            style={{ transformOrigin: "top center" }}
            className="absolute inset-x-0 top-full z-20 mt-2 rounded-3xl border border-zinc-200/80 bg-white p-2 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_16px_40px_-12px_rgba(0,0,0,0.14)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.7)]"
          >
            <div className="flex items-center justify-between px-2.5 pb-1 pt-1.5">
              <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Recent</p>
              {recent.length > 0 && (
                <button
                  type="button"
                  onClick={() => setRecent([])}
                  className="rounded-md px-1 text-[11px] text-zinc-400 transition-colors hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 dark:text-zinc-500 dark:hover:text-zinc-200"
                >
                  Clear all
                </button>
              )}
            </div>

            <ul id={listId} role="listbox" aria-label="Recent searches" onMouseLeave={() => setActive(-1)}>
              <AnimatePresence initial={false}>
                {visibleRecent.map((r, i) => (
                  <motion.li
                    key={r}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={active === i}
                    layout
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18 }}
                    onMouseEnter={() => setActive(i)}
                    className="group relative"
                  >
                    {active === i && (
                      <motion.span
                        layoutId={`${hl}-row`}
                        transition={{ type: "spring", stiffness: 500, damping: 38 }}
                        className="absolute inset-0 rounded-xl bg-zinc-100 dark:bg-zinc-800"
                      />
                    )}
                    <div className="relative flex items-center gap-2.5 px-2.5 py-2">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => submit(r)}
                        className="min-w-0 flex-1 truncate text-left text-[13px] text-zinc-600 outline-none dark:text-zinc-300"
                      >
                        {r}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${r} from recent searches`}
                        onClick={() => setRecent((prev) => prev.filter((x) => x !== r))}
                        className={cn(
                          "grid h-5 w-5 place-items-center rounded-full text-zinc-400 transition-opacity hover:bg-zinc-200 hover:text-zinc-700 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 dark:text-zinc-500 dark:hover:bg-zinc-700 dark:hover:text-zinc-200",
                          active === i ? "opacity-100" : "opacity-0",
                        )}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {visibleRecent.length === 0 && (
              <p className="px-2.5 py-2 text-[12px] text-zinc-400 dark:text-zinc-500">
                {query ? (
                  <>
                    Press <kbd className="rounded border border-zinc-200 px-1 font-sans text-[10px] dark:border-zinc-700">Enter</kbd> to search “{query}”
                  </>
                ) : (
                  "No recent searches"
                )}
              </p>
            )}

            <div className="mx-2.5 my-2 h-px bg-zinc-100 dark:bg-zinc-800" />

            <p className="flex items-center gap-1 px-2.5 pb-2 text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              <TrendingUp className="h-3 w-3" /> Trending
            </p>
            <div className="flex flex-wrap gap-1.5 px-2 pb-1.5">
              {trending.map((t, i) => (
                <motion.button
                  key={t}
                  type="button"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.03 }}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => submit(t)}
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[12px] text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-white hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
                >
                  {t}
                  {i === 0 && <ArrowUpRight className="h-3 w-3 text-zinc-400" />}
                </motion.button>
              ))}
            </div>

            <AnimatePresence>
              {submitted && (
                <motion.div
                  key={submitted}
                  role="status"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="mx-2 mt-2 flex items-center gap-2 rounded-2xl bg-zinc-900 px-3 py-2 text-xs text-white dark:bg-white dark:text-zinc-900"
                >
                  <Search className="h-3.5 w-3.5 opacity-70" />
                  <span className="truncate">
                    Searching for <span className="font-semibold">“{submitted}”</span>
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ExpandingSearchBar;
