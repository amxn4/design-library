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

function Icon({ name = "arrow", size = 18 }: { name?: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    archive: (
      <>
        <rect x="4" y="3" width="16" height="4" rx="1" />
        <path d="M5 7v14h14V7M9 11h6" />
      </>
    ),
    close: <path d="m7 7 10 10M7 17 17 7" />,
    check: <path d="m5 12 4 4L19 6" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] ?? paths.arrow}
    </svg>
  );
}

export default function InlineConfirmAction({
  title = "Archive draft",
  state,
  onStateChange,
  onAction,
  seeking = false,
  disabled = false,
  showContext = false,
}: Props) {
  const [v, set] = useValue({ active: 0 }, state, onStateChange);
  const root = React.useRef<HTMLDivElement>(null);
  const yes = React.useRef<HTMLButtonElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const undo = React.useRef<HTMLButtonElement>(null);
  const phase = v.active || 0;
  const id = React.useId();

  React.useEffect(() => {
    if (seeking) return;
    if (phase === 1) yes.current?.focus();
    if (phase === 2) undo.current?.focus();
  }, [phase, seeking]);

  const cancel = () => {
    set({ active: 0 });
    requestAnimationFrame(() => trigger.current?.focus());
  };

  React.useEffect(() => {
    if (phase !== 1 || seeking) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) set({ active: 0 });
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [phase, seeking, set]);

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
            A considered decision
          </p>
        )}

        <div
          className="flex items-center justify-center min-h-[54px] w-full max-w-[350px] relative"
          ref={root}
          onKeyDown={(e) => {
            if (e.key === "Escape" && phase === 1) {
              e.preventDefault();
              cancel();
            }
          }}
        >
          {phase === 0 ? (
            <button
              ref={trigger}
              disabled={disabled}
              type="button"
              onClick={() => set({ active: 1 })}
              aria-expanded="false"
              aria-controls={id}
              className="h-12 inline-flex items-center justify-center gap-3 border border-border rounded-xl bg-background px-5 font-medium text-[13px] relative whitespace-nowrap transition-colors duration-180 hover:bg-muted/50 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-45 disabled:cursor-not-allowed shadow-xs"
            >
              <Icon name="archive" size={17} />
              <span>{title}</span>
            </button>
          ) : phase === 1 ? (
            <div
              id={id}
              role="group"
              aria-label="Confirm archiving"
              style={
                seeking
                  ? {
                      opacity: v.reveal ?? 1,
                      transform: `scale(${0.97 + 0.03 * (v.reveal ?? 1)})`,
                    }
                  : undefined
              }
              className="flex items-center gap-2 border border-border bg-background rounded-xl p-1.5 shadow-sm animate-in fade-in zoom-in-95 duration-200"
            >
              <span className="text-xs px-3 text-muted-foreground font-medium">
                Archive this draft?
              </span>

              <button
                ref={yes}
                type="button"
                disabled={disabled}
                onClick={() => {
                  set({ active: 2 });
                  onAction?.("archive");
                }}
                className="h-9 px-3.5 bg-foreground text-background rounded-lg font-medium text-xs hover:bg-foreground/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                Confirm
              </button>

              <button
                type="button"
                aria-label="Cancel archiving"
                onClick={cancel}
                className="w-8 h-9 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon name="close" size={15} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-xs border border-border bg-background rounded-xl py-3 px-4 shadow-sm animate-in fade-in zoom-in-95 duration-200">
              <span className="text-emerald-600 dark:text-emerald-400">
                <Icon name="check" size={17} />
              </span>
              <span className="font-medium">Draft archived</span>
              <button
                ref={undo}
                type="button"
                onClick={() => {
                  cancel();
                  onAction?.("undo");
                }}
                className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-3 border-l border-border pl-3 ml-1 transition-colors"
              >
                Undo
              </button>
            </div>
          )}
        </div>

        {showContext && (
          <p className="text-[11px] leading-relaxed text-muted-foreground max-w-[280px] min-h-[37px] m-0" role="status">
            {phase === 2
              ? "Out of the way. Always reversible."
              : phase === 1
              ? "Keep it intentional. Confirm when you are ready."
              : "One click to consider. Another to confirm."}
          </p>
        )}
      </div>
    </div>
  );
}
