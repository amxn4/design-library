"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search } from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type CommandItem = {
  id: string;
  label: string;
  description?: string;
  /** Group heading shown above the item. */
  group: string;
  /** Optional leading icon element. */
  icon?: React.ReactNode;
  /** Shortcut rendered on the right, e.g. "G D". */
  shortcut?: string;
  /** Extra words matched by the search field. */
  keywords?: string[];
};

export type CommandPaletteProps = React.ComponentProps<"div"> & {
  /** Commands rendered in the palette. */
  items: CommandItem[];
  /** Label of the trigger button. @default "Search commands" */
  triggerLabel?: string;
  /** Input placeholder. @default "Type a command or search…" */
  placeholder?: string;
  /** Text shown when nothing matches. @default "No matching commands" */
  emptyLabel?: string;
  /** Label rendered in the trigger and footer hint. @default "⌘K" */
  shortcutLabel?: string;
  /** Open the palette on first render. @default false */
  defaultOpen?: boolean;
  /** Controlled open state. */
  open?: boolean;
  /** Called whenever the palette opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Enable the global Cmd/Ctrl+K shortcut. @default true */
  hotkey?: boolean;
  /** Called with the chosen command before the palette closes. */
  onSelect?: (item: CommandItem) => void;
  /** Extra content rendered in the footer. */
  footerNote?: React.ReactNode;
};

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border bg-muted px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground">
      {children}
    </kbd>
  );
}

/**
 * A command palette with a trigger button, a global Cmd/Ctrl+K shortcut, grouped
 * results, search over labels, descriptions, groups and keywords, an animated
 * active row and full keyboard navigation (arrows, Home, End, Enter, Escape).
 * Includes an empty state, a focus trap and a scroll lock while open.
 *
 * @requires react, motion/react, lucide-react
 */
export function CommandPalette({
  items,
  triggerLabel = "Search commands",
  placeholder = "Type a command or search…",
  emptyLabel = "No matching commands",
  shortcutLabel = "⌘K",
  defaultOpen = false,
  open,
  onOpenChange,
  hotkey = true,
  onSelect,
  footerNote,
  className,
  ...props
}: CommandPaletteProps) {
  const reduce = useHydratedReducedMotion();
  const prefix = React.useId().replace(/[^a-zA-Z0-9-]/g, "");
  const listId = `command-list-${prefix}`;
  const dialogId = `command-dialog-${prefix}`;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const itemRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const wasOpen = React.useRef(false);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange, open],
  );

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) => {
      const haystack = [
        item.label,
        item.description ?? "",
        item.group,
        ...(item.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [items, query]);

  const groups = React.useMemo(() => {
    const order: string[] = [];
    const map: Record<string, CommandItem[]> = {};
    for (const item of filtered) {
      if (!map[item.group]) {
        map[item.group] = [];
        order.push(item.group);
      }
      map[item.group]!.push(item);
    }
    return order.map((name) => ({ name, items: map[name] ?? [] }));
  }, [filtered]);

  const safeActive =
    filtered.length === 0 ? -1 : Math.min(active, filtered.length - 1);
  const activeItem = safeActive >= 0 ? filtered[safeActive] : undefined;

  const optionId = (item: CommandItem) =>
    `${prefix}-option-${item.id.replace(/[^a-zA-Z0-9-_]/g, "-")}`;

  React.useEffect(() => {
    if (isOpen) {
      wasOpen.current = true;
      setQuery("");
      setActive(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 0);
      return () => window.clearTimeout(timer);
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      triggerRef.current?.focus();
    }
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  React.useEffect(() => {
    if (!hotkey) return;
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!isOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey, isOpen, setOpen]);

  React.useEffect(() => {
    if (!isOpen) return;
    if (!activeItem) return;
    itemRefs.current[activeItem.id]?.scrollIntoView({ block: "nearest" });
  }, [activeItem, isOpen]);

  const choose = (item: CommandItem) => {
    onSelect?.(item);
    setOpen(false);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      return;
    }
    if (filtered.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((safeActive + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((safeActive - 1 + filtered.length) % filtered.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(filtered.length - 1);
    } else if (event.key === "Enter" && activeItem) {
      event.preventDefault();
      choose(activeItem);
    }
  };

  return (
    <div
      data-slot="command-palette"
      data-state={isOpen ? "open" : "closed"}
      className={cn("flex flex-col items-start gap-2", className)}
      {...props}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={dialogId}
        onClick={() => setOpen(true)}
        className="inline-flex w-full max-w-sm items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm text-muted-foreground shadow-sm transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="flex-1 text-left">{triggerLabel}</span>
        <Kbd>{shortcutLabel}</Kbd>
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[10vh] sm:pt-[14vh]"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.18, ease: EASE }}
          >
            <button
              type="button"
              aria-label="Close command palette"
              onClick={() => setOpen(false)}
              className="absolute inset-0 cursor-default bg-background/70 backdrop-blur-sm"
              tabIndex={-1}
            />

            <motion.div
              id={dialogId}
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              initial={
                reduce ? false : { opacity: 0, scale: 0.97, y: -8 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: -6 }
              }
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 420, damping: 32 }
              }
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  setOpen(false);
                } else if (event.key === "Tab") {
                  event.preventDefault();
                  inputRef.current?.focus();
                }
              }}
              className="relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-2xl"
            >
              <div className="flex items-center gap-2 border-b px-3">
                <Search
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={
                    activeItem ? optionId(activeItem) : undefined
                  }
                  aria-label="Search commands"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActive(0);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder={placeholder}
                  autoComplete="off"
                  spellCheck={false}
                  className="h-12 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/70"
                />
                <Kbd>Esc</Kbd>
              </div>

              <div
                id={listId}
                role="listbox"
                aria-label="Commands"
                className="flex max-h-80 flex-col overflow-y-auto p-1.5"
              >
                {filtered.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                    <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Search className="size-4" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-medium">{emptyLabel}</p>
                    <p className="text-xs text-muted-foreground">
                      Try another word or clear the field.
                    </p>
                  </div>
                ) : (
                  groups.map((group) => (
                    <div
                      key={group.name}
                      role="group"
                      aria-label={group.name}
                      className="flex flex-col"
                    >
                      <span
                        aria-hidden="true"
                        className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground"
                      >
                        {group.name}
                      </span>
                      {group.items.map((item) => {
                        const index = filtered.indexOf(item);
                        const isActive = index === safeActive;
                        return (
                          <button
                            key={item.id}
                            ref={(node) => {
                              itemRefs.current[item.id] = node;
                            }}
                            type="button"
                            role="option"
                            id={optionId(item)}
                            aria-selected={isActive}
                            tabIndex={-1}
                            onMouseEnter={() => setActive(index)}
                            onClick={() => choose(item)}
                            className={cn(
                              "relative flex items-center gap-3 rounded-md px-2.5 py-2 text-left outline-none",
                              isActive
                                ? "text-foreground"
                                : "text-muted-foreground",
                            )}
                          >
                            {isActive ? (
                              <motion.span
                                layoutId={`command-active-${prefix}`}
                                className="absolute inset-0 rounded-md bg-muted"
                                transition={
                                  reduce
                                    ? { duration: 0 }
                                    : {
                                        type: "spring",
                                        stiffness: 520,
                                        damping: 40,
                                      }
                                }
                              />
                            ) : null}
                            <span className="relative z-10 flex size-5 shrink-0 items-center justify-center [&_svg]:size-4">
                              {item.icon}
                            </span>
                            <span className="relative z-10 flex min-w-0 flex-1 flex-col">
                              <span className="truncate text-sm font-medium text-foreground">
                                {item.label}
                              </span>
                              {item.description ? (
                                <span className="truncate text-xs text-muted-foreground">
                                  {item.description}
                                </span>
                              ) : null}
                            </span>
                            {item.shortcut ? (
                              <span className="relative z-10 shrink-0 text-[10px] font-medium text-muted-foreground">
                                {item.shortcut}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd>
                  <span>navigate</span>
                  <Kbd>↵</Kbd>
                  <span>open</span>
                </span>
                {footerNote ?? (
                  <span className="flex items-center gap-1.5">
                    <Kbd>Esc</Kbd>
                    <span>close</span>
                  </span>
                )}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default CommandPalette;
