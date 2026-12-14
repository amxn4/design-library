"use client";

import * as React from "react";

export type State = {
  open?: boolean;
  active?: number;
  query?: string;
  notice?: string;
  selected?: string;
  reveal?: number;
  previous?: number;
  blend?: number;
  expanded?: number;
  highlighted?: boolean;
};

export type Props = {
  title?: string;
  state?: State;
  onStateChange?: (state: State) => void;
  onAction?: (action: string) => void;
  seeking?: boolean;
  className?: string;
};

function useValue(
  initial: State,
  controlled: State | undefined,
  notify: Props["onStateChange"],
) {
  const [local, setLocal] = React.useState(initial);
  const value = controlled ?? local;
  const set = (patch: Partial<State>) => {
    const next = { ...value, ...patch };
    setLocal(next);
    notify?.(next);
  };
  return [value, set] as const;
}

function Icon({ name = "copy", size = 14 }: { name?: string; size?: number }) {
  if (name === "copy") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
      </svg>
    );
  }
  if (name === "highlight") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m18 2 4 4-14 14H4v-4L18 2z" />
        <path d="m14.5 5.5 4 4" />
      </svg>
    );
  }
  if (name === "comment") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
      </svg>
    );
  }
  return null;
}

function menuKeys(
  event: React.KeyboardEvent,
  host: HTMLElement,
  close: () => void,
) {
  const items = [...host.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
  const index = items.indexOf(document.activeElement as HTMLButtonElement);
  const moves: Record<string, number> = {
    ArrowRight: (index + 1) % items.length,
    ArrowDown: (index + 1) % items.length,
    ArrowLeft: (index - 1 + items.length) % items.length,
    ArrowUp: (index - 1 + items.length) % items.length,
    Home: 0,
    End: items.length - 1,
  };
  if (event.key in moves) {
    event.preventDefault();
    items[moves[event.key]]?.focus();
  }
  if (event.key === "Escape") {
    event.preventDefault();
    close();
  }
  if (event.key === "Tab") close();
}

const defaultPassage =
  "Good design makes room for what matters. It removes the unnecessary, gives every detail a purpose, and lets the work speak for itself.";

export default function SelectionContextMenu({
  title = "A little less, but better.",
  state,
  onStateChange,
  onAction,
  seeking = false,
  className = "",
}: Props) {
  const [v, set] = useValue(
    { open: false, selected: "", notice: "", highlighted: false },
    state,
    onStateChange,
  );

  const textRef = React.useRef<HTMLParagraphElement>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const id = React.useId();

  const close = () => {
    set({ open: false });
    triggerRef.current?.focus();
  };

  const select = () => {
    set({ open: true, selected: defaultPassage });
    setTimeout(
      () =>
        rootRef.current
          ?.querySelector<HTMLButtonElement>('[role="menuitem"]')
          ?.focus(),
      0,
    );
  };

  React.useEffect(() => {
    if (!v.open || seeking) return;
    const outside = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        set({ open: false });
      }
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [v.open, seeking]);

  const capture = () => {
    const s = window.getSelection();
    if (
      s?.toString().trim() &&
      textRef.current?.contains(s.anchorNode) &&
      textRef.current.contains(s.focusNode)
    ) {
      set({ selected: s.toString(), open: true });
    }
  };

  const action = async (name: string) => {
    if (name === "Copy") {
      try {
        await navigator.clipboard.writeText(v.selected || defaultPassage);
        set({ notice: "Selected passage copied.", open: false });
      } catch {
        set({
          notice: "Clipboard unavailable. Use your browser Copy command.",
          open: false,
        });
      }
    } else if (name === "Highlight") {
      set({
        highlighted: !v.highlighted,
        notice: v.highlighted
          ? "Highlight removed."
          : "Passage highlighted locally.",
        open: false,
      });
    } else {
      set({
        notice: "Comment added to this passage · Local demo",
        open: false,
      });
    }
    onAction?.(name);
    triggerRef.current?.focus();
  };

  const activeSelection = v.selected || defaultPassage;
  const showMark =
    (v.highlighted || v.open) && defaultPassage.includes(activeSelection);

  return (
    <article
      ref={rootRef}
      className={`w-full max-w-lg mx-auto rounded-2xl border border-border bg-card text-card-foreground p-6 sm:p-8 shadow-sm transition-colors ${className}`}
      data-seeking={seeking}
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-4 mb-7 border-b border-border pb-4">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Notes on craft
        </span>
        <span className="inline-flex items-center rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-medium text-foreground">
          Reading / 02
        </span>
      </header>

      {/* Content Canvas */}
      <div className="relative pt-4">
        {/* Floating Context Toolbar */}
        {v.open && (
          <div
            id={id}
            role="menu"
            aria-label="Selection actions"
            onKeyDown={(e) => menuKeys(e, e.currentTarget, close)}
            style={
              v.reveal === undefined
                ? undefined
                : {
                    opacity: v.reveal,
                    transform: `translateX(-50%) translateY(${(1 - v.reveal) * 6}px)`,
                  }
            }
            className="absolute left-1/2 -top-5 -translate-x-1/2 z-20 flex items-center gap-1 rounded-xl border border-border bg-popover text-popover-foreground p-1 shadow-lg backdrop-blur-sm animate-in fade-in zoom-in-95 duration-150"
          >
            {[
              { icon: "copy", label: "Copy" },
              { icon: "highlight", label: "Highlight" },
              { icon: "comment", label: "Comment" },
            ].map(({ icon, label }, i) => (
              <button
                key={label}
                type="button"
                role="menuitem"
                data-active={seeking && v.active === i}
                onClick={() => action(label)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer ${
                  seeking && v.active === i
                    ? "bg-accent text-accent-foreground font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon name={icon} size={13} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Title */}
        <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-foreground mb-4">
          {title}
        </h2>

        {/* Passage Text */}
        <p
          ref={textRef}
          onPointerUp={capture}
          onKeyUp={capture}
          onContextMenu={(e) => {
            e.preventDefault();
            set({
              open: true,
              selected: window.getSelection()?.toString() || defaultPassage,
            });
          }}
          className="font-serif text-base sm:text-lg leading-relaxed text-muted-foreground select-text selection:bg-primary/20 selection:text-foreground"
        >
          {showMark ? (
            <>
              {defaultPassage.slice(0, defaultPassage.indexOf(activeSelection))}
              <mark className="bg-primary/15 text-foreground rounded-sm px-1 py-0.5 transition-colors">
                {activeSelection}
              </mark>
              {defaultPassage.slice(
                defaultPassage.indexOf(activeSelection) + activeSelection.length,
              )}
            </>
          ) : (
            defaultPassage
          )}
        </p>
      </div>

      {/* Footer controls */}
      <footer className="flex items-center justify-between gap-4 mt-8 pt-4 border-t border-border flex-wrap">
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={Boolean(v.open)}
          aria-controls={id}
          onClick={select}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          <Icon name="highlight" size={13} />
          <span>Select passage</span>
        </button>
        <span className="text-[11px] text-muted-foreground">
          Highlight text or right-click
        </span>
      </footer>

      {/* Comment Callout Box */}
      {v.notice?.includes("Comment") && (
        <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-xs text-foreground animate-in fade-in duration-200">
          <div className="font-semibold text-primary mb-1">You · Just now</div>
          <p className="text-muted-foreground leading-relaxed">
            A useful principle for our next design review.
          </p>
        </div>
      )}

      {/* Status Notice */}
      {v.notice && !v.notice.includes("Comment") && (
        <p
          role="status"
          className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400 animate-in fade-in duration-150"
        >
          {v.notice}
        </p>
      )}
    </article>
  );
}
