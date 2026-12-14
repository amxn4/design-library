"use client";

import * as React from "react";
import {
  Search,
  X,
  LayoutGrid,
  Plus,
  Zap,
  Sun,
  CornerDownLeft,
} from "lucide-react";

export interface CommandItem {
  id: string;
  label: string;
  group: string;
  hint: string;
  icon?: "grid" | "plus" | "bolt" | "sun";
}

export interface CommandPaletteProps {
  title?: string;
  commands?: CommandItem[];
  defaultOpen?: boolean;
  onAction?: (item: CommandItem) => void;
  className?: string;
}

const defaultCommands: CommandItem[] = [
  {
    id: "overview",
    label: "Open project overview",
    group: "Navigate",
    icon: "grid",
    hint: "Project",
  },
  {
    id: "new-doc",
    label: "Create a new document",
    group: "Create",
    icon: "plus",
    hint: "Document",
  },
  {
    id: "activity",
    label: "View recent activity",
    group: "Navigate",
    icon: "bolt",
    hint: "Activity",
  },
  {
    id: "appearance",
    label: "Open appearance settings",
    group: "Settings",
    icon: "sun",
    hint: "Preferences",
  },
];

function CommandIcon({ name }: { name?: CommandItem["icon"] }) {
  switch (name) {
    case "plus":
      return <Plus className="h-4 w-4" aria-hidden="true" />;
    case "bolt":
      return <Zap className="h-4 w-4" aria-hidden="true" />;
    case "sun":
      return <Sun className="h-4 w-4" aria-hidden="true" />;
    case "grid":
    default:
      return <LayoutGrid className="h-4 w-4" aria-hidden="true" />;
  }
}

export default function CommandPalette({
  title = "Find your next move.",
  commands = defaultCommands,
  defaultOpen = true,
  onAction,
  className = "",
}: CommandPaletteProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [notice, setNotice] = React.useState("");

  const inputRef = React.useRef<HTMLInputElement>(null);
  const launcherRef = React.useRef<HTMLButtonElement>(null);
  const uid = React.useId();

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q)
    );
  }, [commands, query]);

  const safeActive = Math.min(activeIndex, Math.max(0, results.length - 1));

  const closePalette = React.useCallback(() => {
    setOpen(false);
    launcherRef.current?.focus();
  }, []);

  const execute = React.useCallback(
    (item: CommandItem) => {
      setOpen(false);
      setNotice(`Executed "${item.label}"`);
      onAction?.(item);
      launcherRef.current?.focus();
    },
    [onAction]
  );

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) {
            setTimeout(() => inputRef.current?.focus(), 0);
          }
          return next;
        });
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <div
      className={`w-full max-w-lg mx-auto p-4 font-sans text-foreground ${className}`}
    >
      {/* Trigger Launcher Button */}
      <button
        ref={launcherRef}
        type="button"
        aria-expanded={open}
        aria-controls={`${uid}-dialog`}
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) setTimeout(() => inputRef.current?.focus(), 0);
        }}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:border-foreground/30 shadow-xs transition-all text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="flex-1 text-left truncate">{title}</span>
        <kbd className="px-2 py-0.5 text-[11px] font-mono rounded border border-border bg-muted text-muted-foreground">
          ⌘K
        </kbd>
      </button>

      {/* Command Palette Panel */}
      {open && (
        <section
          id={`${uid}-dialog`}
          aria-label="Workspace command palette"
          className="mt-3 rounded-xl border border-border bg-card text-card-foreground shadow-lg overflow-hidden transition-all"
        >
          {/* Search Input Row */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
            <Search
              className="h-4 w-4 text-muted-foreground shrink-0"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={`${uid}-listbox`}
              aria-activedescendant={
                results.length ? `${uid}-option-${safeActive}` : undefined
              }
              aria-autocomplete="list"
              aria-label="Search commands"
              placeholder="Type a command or search…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  closePalette();
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  if (results.length) {
                    setActiveIndex((safeActive + 1) % results.length);
                  }
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  if (results.length) {
                    setActiveIndex(
                      (safeActive - 1 + results.length) % results.length
                    );
                  }
                } else if (e.key === "Enter" && results[safeActive]) {
                  e.preventDefault();
                  execute(results[safeActive]);
                }
              }}
              className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              type="button"
              aria-label="Close command palette"
              onClick={closePalette}
              className="p-1 rounded-md text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Options List */}
          <div
            id={`${uid}-listbox`}
            role="listbox"
            aria-label="Commands"
            className="p-2 min-h-[190px]"
          >
            <div
              role="presentation"
              className="px-2.5 pt-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
            >
              {query ? "Search results" : "Suggested for you"}
            </div>

            {results.map((item, i) => {
              const isSelected = safeActive === i;
              return (
                <div
                  key={item.id}
                  id={`${uid}-option-${i}`}
                  role="option"
                  aria-selected={isSelected}
                  onPointerMove={() => setActiveIndex(i)}
                  onClick={() => execute(item)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm transition-colors ${
                    isSelected
                      ? "bg-muted text-foreground"
                      : "text-foreground/80 hover:bg-muted/60"
                  }`}
                >
                  <span
                    className={`shrink-0 ${
                      isSelected ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    <CommandIcon name={item.icon} />
                  </span>
                  <span className="font-medium flex-1 truncate">
                    {item.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {item.hint}
                  </span>
                  {isSelected && (
                    <CornerDownLeft
                      className="h-3.5 w-3.5 text-muted-foreground shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}

            {!results.length && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No commands found. Try “project” or “document”.
              </p>
            )}
          </div>

          {/* Footer Hints */}
          <footer className="flex items-center justify-between gap-4 px-4 py-2.5 border-t border-border bg-muted/30 text-[11px] text-muted-foreground">
            <span>↑ ↓ Navigate · ↵ Select</span>
            <span>ESC to close</span>
          </footer>
        </section>
      )}

      {/* Status Notice */}
      <p role="status" className="mt-3 text-xs text-muted-foreground min-h-[18px]">
        {notice || "A faster way through your workspace."}
      </p>
    </div>
  );
}
