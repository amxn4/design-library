"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { CornerDownLeft, Search } from "lucide-react";

const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const SPRING_SOFT = { type: "spring", stiffness: 240, damping: 30 } as const;
const SPRING_SETTLE = { type: "spring", stiffness: 420, damping: 41 } as const;

export interface GoItem {
  label: string;
  // The id of the section to scroll to, as "#id".
  href: string;
}

export interface TypeToGoNavbarProps {
  logo: ReactNode;
  items: GoItem[];
  cta?: { label: string; href: string };
  className?: string;
}

function scrollToHref(href: string) {
  const element = document.getElementById(href.replace("#", ""));
  if (!element) return;
  const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - margin, behavior: "smooth" });
}

// Labels that start with the query come first, then labels that merely contain it.
function matchItems(items: GoItem[], query: string): GoItem[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return items;
  const starts = items.filter((item) => item.label.toLowerCase().startsWith(needle));
  const contains = items.filter((item) => !starts.includes(item) && item.label.toLowerCase().includes(needle));
  return [...starts, ...contains];
}

// What's typed, which match is picked, and the faint completion after the cursor.
function useCommand(items: GoItem[], onGo: (item: GoItem) => void) {
  const [query, setQuery] = useState("");
  const [pick, setPick] = useState(0);
  const matches = useMemo(() => matchItems(items, query), [items, query]);
  const selected = matches[Math.min(pick, matches.length - 1)];
  const isPrefix = Boolean(selected && query && selected.label.toLowerCase().startsWith(query.toLowerCase()));
  const ghost = isPrefix && selected ? selected.label.slice(query.length) : "";

  const type = (value: string) => {
    setQuery(value);
    setPick(0);
  };
  const move = (step: number) => setPick((current) => (current + step + matches.length) % Math.max(1, matches.length));
  const complete = () => selected && type(selected.label);
  const go = (item: GoItem | undefined = selected) => {
    if (!item) return;
    onGo(item);
    type("");
  };
  return { query, type, matches, selected, ghost, move, complete, go };
}

// Types each word out, holds it, deletes it, then moves to the next: the live hint in the empty field.
function useTypewriter(words: string[], isRunning: boolean): string {
  const [text, setText] = useState("");
  useEffect(() => {
    if (!isRunning || words.length === 0) return;
    let wordIndex = 0;
    let length = 0;
    let isDeleting = false;
    let timer = 0;
    const tick = () => {
      const word = words[wordIndex];
      length += isDeleting ? -1 : 1;
      setText(word.slice(0, length));
      let delay = isDeleting ? 35 : 75;
      if (!isDeleting && length === word.length) {
        isDeleting = true;
        delay = 1400;
      } else if (isDeleting && length === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 300;
      }
      timer = window.setTimeout(tick, delay);
    };
    timer = window.setTimeout(tick, 300);
    return () => window.clearTimeout(timer);
  }, [words, isRunning]);
  return text;
}

// The typed part of a label in bold, so you can see why each result matched.
function Highlight({ label, query }: { label: string; query: string }) {
  const start = query ? label.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (start < 0) return <>{label}</>;
  return (
    <>
      {label.slice(0, start)}
      <strong className="font-semibold text-foreground">{label.slice(start, start + query.length)}</strong>
      {label.slice(start + query.length)}
    </>
  );
}

const KEY_ACTIONS: Record<string, (command: ReturnType<typeof useCommand>) => void> = {
  ArrowDown: (command) => command.move(1),
  ArrowUp: (command) => command.move(-1),
  Tab: (command) => command.complete(),
  Enter: (command) => command.go(),
};

// The navbar is a "Go to" field. Idle, it types out where you can go. Type a few letters and the rest
// appears faintly; Tab completes, arrows pick, Enter takes you there. Press "/" anywhere to start.
export function TypeToGoNavbar({ logo, items, cta, className }: TypeToGoNavbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const highlightId = useId();
  const [isFocused, setIsFocused] = useState(false);
  const command = useCommand(items, (item) => {
    inputRef.current?.blur();
    scrollToHref(item.href);
  });
  const labels = useMemo(() => items.map((item) => item.label), [items]);
  const hint = useTypewriter(labels, !isFocused && !command.query);

  const focusField = useCallback((event: globalThis.KeyboardEvent) => {
    if (event.key !== "/" || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)
      return;
    event.preventDefault();
    inputRef.current?.focus();
  }, []);
  useEffect(() => {
    window.addEventListener("keydown", focusField);
    return () => window.removeEventListener("keydown", focusField);
  }, [focusField]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") return inputRef.current?.blur();
    const action = KEY_ACTIONS[event.key];
    // Tab only completes when there's something to complete; otherwise focus moves on as usual.
    if (!action || (event.key === "Tab" && !command.ghost)) return;
    event.preventDefault();
    action(command);
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
        className={cn("fixed inset-x-0 top-3 z-50 px-3", className)}
      >
        <div
          className={cn(
            "mx-auto max-w-3xl overflow-hidden rounded-2xl border border-border bg-background/90 shadow-lg backdrop-blur-xl transition-colors",
            isFocused && "border-primary",
          )}
        >
          <div className="flex h-14 items-center gap-3 pr-2 pl-4">
            <a href="#top" aria-label="Home" className="shrink-0 text-foreground">
              {logo}
            </a>
            <label className="relative flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-muted px-3 py-2">
              <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              {/* An invisible copy of the typed text pushes the faint completion to sit right after the cursor. */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-9 flex items-center text-sm whitespace-pre"
              >
                <span className="invisible">{command.query}</span>
                <span className="text-muted-foreground">{command.query ? command.ghost : `Go to ${hint}`}</span>
              </span>
              <input
                ref={inputRef}
                value={command.query}
                onChange={(event) => command.type(event.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                role="combobox"
                aria-label="Go to a section"
                aria-expanded={isFocused}
                aria-controls={listId}
                className="relative min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none"
              />
              <kbd className="shrink-0 text-xs text-muted-foreground">{isFocused ? "Esc" : "/"}</kbd>
            </label>
            {cta && (
              <a
                href={cta.href}
                className="hidden h-9 shrink-0 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 sm:inline-flex"
              >
                {cta.label}
              </a>
            )}
          </div>
          <AnimatePresence>
            {isFocused && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={SPRING_SOFT}
                className="overflow-hidden"
              >
                <ul id={listId} role="listbox" aria-label="Sections" className="border-t border-border p-1.5">
                  {command.matches.map((item) => {
                    const isSelected = item === command.selected;
                    return (
                      <li key={item.href} role="option" aria-selected={isSelected}>
                        <button
                          type="button"
                          tabIndex={-1}
                          // Keep focus in the field while clicking a result.
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => command.go(item)}
                          className={cn(
                            "relative z-0 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm",
                            isSelected ? "text-foreground" : "text-muted-foreground",
                          )}
                        >
                          {isSelected && (
                            <motion.span
                              layoutId={highlightId}
                              transition={SPRING_SETTLE}
                              className="absolute inset-0 -z-10 rounded-lg bg-muted"
                            />
                          )}
                          <span className="flex-1">
                            <Highlight label={item.label} query={command.query.trim()} />
                          </span>
                          {isSelected && <CornerDownLeft className="size-3.5 text-muted-foreground" aria-hidden />}
                        </button>
                      </li>
                    );
                  })}
                  {command.matches.length === 0 && (
                    <li className="px-3 py-2 text-sm text-muted-foreground">
                      No section called &ldquo;{command.query}&rdquo;
                    </li>
                  )}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>
    </MotionConfig>
  );
}
 