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
  disabled?: boolean;
  showContext?: boolean;
  text?: string;
  href?: string;
  onSave?: (signal: AbortSignal, report: (progress: number) => void) => Promise<void>;
  onUpload?: (file: File, signal: AbortSignal, report: (progress: number) => void) => Promise<void>;
};

function useValue(initial: State, controlled: State | undefined, notify: Props["onStateChange"]) {
  const [local, setLocal] = React.useState(initial);
  const value = controlled ?? local;
  const ref = React.useRef(value);
  const callback = React.useRef(notify);
  ref.current = value;
  callback.current = notify;
  const set = React.useCallback((patch: Partial<State>) => {
    const next = { ...ref.current, ...patch };
    ref.current = next;
    setLocal(next);
    callback.current?.(next);
  }, []);
  return [value, set] as const;
}

export default function BookmarkFold({
  title = "Save for later",
  state,
  onStateChange,
  onAction,
  seeking = false,
  disabled = false,
  showContext = false,
}: Props) {
  const [v, set] = useValue({ active: 0, open: false }, state, onStateChange);
  const saved = v.active === 1;
  const isHovered = !!v.open;
  const fill = v.reveal ?? (saved ? 1 : 0);

  return (
    <div
      className={`w-full relative text-center text-sm text-foreground ${
        seeking ? "[&_*]:!transition-none [&_*]:!animate-none" : ""
      }`}
      data-seek={seeking}
    >
      <div
        className={`flex flex-col items-center justify-center ${
          showContext ? "min-h-[220px] py-5 gap-6" : ""
        }`}
      >
        {showContext && (
          <p className="text-[9px] font-semibold tracking-[0.17em] uppercase text-muted-foreground m-0">
            Your reading list
          </p>
        )}

        <button
          className="h-12 min-w-[220px] inline-flex items-center justify-center gap-3 border border-border rounded-xl bg-background px-5 font-medium text-[13px] relative whitespace-nowrap transition-colors duration-180 hover:bg-muted/50 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-45 disabled:cursor-not-allowed group shadow-xs select-none"
          type="button"
          disabled={disabled}
          aria-pressed={saved}
          aria-label={saved ? "Remove from reading list" : title}
          onPointerEnter={() => set({ open: true })}
          onPointerLeave={() => set({ open: false })}
          onFocus={() => set({ open: true })}
          onBlur={() => set({ open: false })}
          onClick={() => {
            const next = saved ? 0 : 1;
            set({ active: next });
            onAction?.(next === 1 ? "save" : "unsave");
          }}
        >
          {/* Bookmark Icon with folding corner */}
          <span
            className="w-6 h-6 relative flex items-center justify-center [perspective:80px]"
            style={
              seeking ? { transform: `translateY(${(v.blend ?? 0) * 3}px)` } : undefined
            }
          >
            <svg
              viewBox="0 0 24 26"
              width="22"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinejoin="round"
              aria-hidden="true"
              className="text-foreground transition-transform duration-200"
            >
              {/* Bookmark Main Body */}
              <path
                d="M6 3h9l4 4v16l-6.5-4L6 23Z"
                fill={saved ? "currentColor" : "none"}
                className="transition-colors duration-200"
              />
              {/* Foldable Top Corner */}
              <path
                d="M15 3v5h4Z"
                className={`transition-all duration-300 origin-[14px_7px] ${
                  saved
                    ? "fill-background stroke-foreground"
                    : isHovered
                    ? "fill-muted stroke-foreground [transform:rotateX(-42deg)_rotateZ(-12deg)]"
                    : "fill-muted/40 stroke-foreground"
                }`}
              />
            </svg>
          </span>

          {/* Crossfading Label */}
          <span className="relative min-w-[110px] text-left h-5 overflow-hidden flex items-center">
            <span
              className="block transition-all duration-200 ease-out"
              style={{
                opacity: 1 - fill,
                transform: `translateY(${-fill * 6}px)`,
              }}
            >
              {title}
            </span>
            <span
              className="absolute inset-0 block text-foreground font-medium transition-all duration-200 ease-out"
              style={{
                opacity: fill,
                transform: `translateY(${(1 - fill) * 6}px)`,
              }}
            >
              Saved for later
            </span>
          </span>

          {/* Saved Status Dot */}
          <span
            className={`w-1.5 h-1.5 rounded-full bg-emerald-500 absolute right-3.5 transition-opacity duration-200 ${
              saved ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden="true"
          />
        </button>

        {showContext && (
          <p className="text-[11px] leading-relaxed text-muted-foreground max-w-[280px] min-h-[37px] m-0" role="status">
            {saved
              ? "Kept in your collection. One less thing to remember."
              : "A small gesture. A place to come back to."}
          </p>
        )}
      </div>
    </div>
  );
}
