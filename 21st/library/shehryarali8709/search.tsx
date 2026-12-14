"use client";

import { Fragment, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

/* ─────────────────────────────────────────────────────────
 * COMMAND SEARCH
 * A command palette: a search field over grouped commands, each
 * with an icon, a short description and an optional shortcut.
 * One highlight layer glides between rows as you hover or move
 * with the arrow keys; Enter runs the command, Esc clears the
 * query. Matches are marked inside the label, and an empty state
 * appears when nothing fits.
 *
 * Props
 *   commands     [{ id, label, group?, description?, icon?, shortcut? }]
 *   placeholder  input placeholder
 *   label        accessible name for the input
 *   emptyTitle   heading of the empty state
 *   emptyHint    secondary line of the empty state
 *   hints        footer key hints ({ keys, label }[]); [] hides the footer
 *   onSelect     called with the picked command
 *
 * Themed with the shadcn variables (popover, muted, accent, border,
 * foreground, ring), so light and dark both work.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const KEYFRAMES = `
@keyframes cs-fade{from{opacity:0}to{opacity:1}}
@keyframes cs-rise{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.cs-fade{animation:cs-fade 160ms ease-out both}
.cs-rise{animation:cs-rise 240ms cubic-bezier(0.23,1,0.32,1) both}
.cs-glide{transition:top 220ms cubic-bezier(0.23,1,0.32,1),height 220ms cubic-bezier(0.23,1,0.32,1),opacity 150ms ease}
@media (prefers-reduced-motion:reduce){.cs-fade,.cs-rise{animation:none}.cs-glide{transition:opacity 150ms ease}}
`;

export type Command = {
  id: string;
  label: string;
  /** section heading the command is listed under */
  group?: string;
  /** one short line under the label */
  description?: string;
  icon?: ReactNode;
  /** keys shown on the right, e.g. ["⌘", "K"] */
  shortcut?: string[];
};

export type CommandHint = { keys: string[]; label: string };

export type SearchProps = {
  commands: Command[];
  placeholder?: string;
  label?: string;
  emptyTitle?: string;
  emptyHint?: string;
  hints?: CommandHint[];
  onSelect?: (command: Command) => void;
  className?: string;
};

const DEFAULT_HINTS: CommandHint[] = [
  { keys: ["↑", "↓"], label: "Navigate" },
  { keys: ["↵"], label: "Run" },
  { keys: ["esc"], label: "Clear" },
];

function SearchGlyph({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-[6px] border border-border bg-background px-1.5 font-sans text-[12px] font-medium text-muted-foreground shadow-[0_1px_0_rgba(0,0,0,0.05)]">
      {children}
    </kbd>
  );
}

/* wraps the part of a label that matches the query */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  const at = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-[3px] bg-primary/15 px-px text-foreground">{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}

export default function Search({
  commands,
  placeholder = "Type a command or search…",
  label = "Search commands",
  emptyTitle = "No commands found",
  emptyHint = "Try a different word",
  hints = DEFAULT_HINTS,
  onSelect,
  className = "",
}: SearchProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [box, setBox] = useState<{ top: number; height: number } | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const q = query.trim().toLowerCase();
  const results = q
    ? commands.filter((c) => `${c.label} ${c.description ?? ""} ${c.group ?? ""}`.toLowerCase().includes(q))
    : commands;
  const empty = results.length === 0;

  /* the glide layer follows the active row */
  useLayoutEffect(() => {
    const list = listRef.current;
    const row = active >= 0 ? list?.querySelectorAll<HTMLElement>("[data-cmd-row]")[active] : null;
    if (!list || !row) return;
    setBox({ top: row.offsetTop, height: row.offsetHeight });
    const view = list.parentElement;
    if (view && (row.offsetTop < view.scrollTop || row.offsetTop + row.offsetHeight > view.scrollTop + view.clientHeight)) {
      row.scrollIntoView({ block: "nearest" });
    }
  }, [active, results.length, query]);

  const pick = (command: Command) => onSelect?.(command);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && results.length) {
      event.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (event.key === "ArrowUp" && results.length) {
      event.preventDefault();
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      pick(results[active]);
    } else if (event.key === "Escape" && query) {
      event.preventDefault();
      setQuery("");
      setActive(0);
    }
  };

  let lastGroup: string | undefined;

  return (
    <div
      className={`w-full max-w-[560px] overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-20px_rgba(0,0,0,0.22)] dark:shadow-[0_24px_48px_-16px_rgba(0,0,0,0.6)] ${className}`}
    >
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />

      {/* input row */}
      <div className="flex h-14 items-center gap-3 border-b border-border px-4 text-muted-foreground transition-colors duration-100 focus-within:text-foreground">
        <SearchGlyph />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={!empty}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={!empty ? `${listId}-${active}` : undefined}
          aria-label={label}
          value={query}
          placeholder={placeholder}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 bg-transparent text-[16px] text-foreground focus:outline-none placeholder:text-muted-foreground"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              setActive(0);
              inputRef.current?.focus();
            }}
            className="cs-fade flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-100 hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        ) : (
          <Kbd>⌘K</Kbd>
        )}
      </div>

      {/* results / empty state */}
      {empty ? (
        <div role="status" className="cs-rise flex h-[340px] flex-col items-center justify-center gap-1 px-6 text-center">
          <span className="mb-2 flex size-10 items-center justify-center rounded-xl border border-border bg-muted/60 text-muted-foreground">
            <SearchGlyph size={18} />
          </span>
          <span className="text-[15px] font-medium text-foreground">{emptyTitle}</span>
          <span className="text-[13.5px] text-muted-foreground">{emptyHint}</span>
        </div>
      ) : (
        <div className="h-[340px] overflow-y-auto p-2">
          <div
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            className="relative flex flex-col"
          >
            <span
              aria-hidden
              className="cs-glide pointer-events-none absolute inset-x-0 rounded-[10px] bg-accent"
              style={{ top: box?.top ?? 0, height: box?.height ?? 0, opacity: box ? 1 : 0 }}
            />
            {results.map((command, index) => {
              const heading = command.group && command.group !== lastGroup ? command.group : null;
              lastGroup = command.group;
              const selected = index === active;
              return (
                <Fragment key={command.id}>
                  {heading && (
                    <div role="presentation" className={`px-2.5 pb-1.5 text-[12px] font-medium uppercase tracking-[0.06em] text-muted-foreground ${index === 0 ? "pt-1" : "pt-3"}`}>
                      {heading}
                    </div>
                  )}
                  <div
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={selected}
                    data-cmd-row
                    onMouseMove={() => active !== index && setActive(index)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => pick(command)}
                    className="cs-fade relative z-10 flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-[10px] px-2.5 py-2 text-left"
                  >
                    {command.icon && (
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-lg border border-border transition-colors duration-150 ${
                          selected ? "bg-background text-foreground" : "bg-muted/50 text-muted-foreground"
                        }`}
                      >
                        {command.icon}
                      </span>
                    )}
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[14.5px] font-medium text-foreground">
                        <Highlight text={command.label} query={query} />
                      </span>
                      {command.description && (
                        <span className="truncate text-[13px] text-muted-foreground">{command.description}</span>
                      )}
                    </span>
                    {command.shortcut && (
                      <span className="flex shrink-0 items-center gap-1">
                        {command.shortcut.map((key) => (
                          <Kbd key={key}>{key}</Kbd>
                        ))}
                      </span>
                    )}
                  </div>
                </Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* footer */}
      {hints.length > 0 && (
        <div className="flex h-11 items-center gap-4 border-t border-border bg-muted/40 px-4 text-[12.5px] text-muted-foreground">
          {hints.map((hint) => (
            <span key={hint.label} className="flex items-center gap-1.5">
              {hint.keys.map((key) => (
                <Kbd key={key}>{key}</Kbd>
              ))}
              {hint.label}
            </span>
          ))}
          <span className="ml-auto tabular-nums">
            {results.length} {results.length === 1 ? "result" : "results"}
          </span>
        </div>
      )}
    </div>
  );
}
