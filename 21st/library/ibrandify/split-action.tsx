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
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m7 10 5 5 5-5" />,
    download: <path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4" />,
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

const formats = [
  ["PDF", "Share-ready"],
  ["PNG", "Raster image"],
  ["SVG", "Vector asset"],
];

export default function SplitAction({
  title = "Export file",
  state,
  onStateChange,
  onAction,
  seeking = false,
  disabled = false,
  showContext = false,
}: Props) {
  const [v, set] = useValue({ open: false, active: 0, notice: "" }, state, onStateChange);
  const selected = v.active || 0;
  const root = React.useRef<HTMLDivElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const id = React.useId();

  const close = (focus = true) => {
    set({ open: false });
    if (focus) trigger.current?.focus();
  };

  React.useEffect(() => {
    if (!v.open || seeking) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", outside);
    root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]')[selected]?.focus();
    return () => document.removeEventListener("pointerdown", outside);
  }, [v.open, seeking, selected]);

  return (
    <div
      className={`w-full relative text-center text-sm text-foreground ${
        seeking ? "[&_*]:!transition-none [&_*]:!animate-none" : ""
      }`}
      data-seek={seeking}
    >
      <div
        className={`flex flex-col items-center ${
          showContext ? "min-h-[285px] pt-6 gap-6" : ""
        }`}
      >
        {showContext && (
          <p className="text-[9px] font-semibold tracking-[0.17em] uppercase text-muted-foreground m-0">
            One action. A little more choice.
          </p>
        )}

        <div
          className="relative flex items-stretch border border-border rounded-xl bg-background shadow-xs isolate"
          ref={root}
        >
          <button
            className="flex items-center gap-3 h-12 px-5 text-[13px] font-medium rounded-l-xl hover:bg-muted/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:z-10 disabled:opacity-45 disabled:cursor-not-allowed"
            disabled={disabled}
            type="button"
            onClick={() => {
              set({ notice: formats[selected][0] + " export requested" });
              onAction?.("export:" + formats[selected][0]);
            }}
          >
            <Icon name="download" size={17} />
            <span>{title}</span>
          </button>

          <span className="w-px bg-border my-2.5" />

          <button
            ref={trigger}
            disabled={disabled}
            className="flex items-center justify-center gap-2 px-3 font-mono text-[11px] rounded-r-xl min-w-[76px] hover:bg-muted/50 aria-expanded:bg-muted/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:z-10 disabled:opacity-45 disabled:cursor-not-allowed"
            type="button"
            aria-label={"Choose export format, current " + formats[selected][0]}
            aria-haspopup="menu"
            aria-controls={id}
            aria-expanded={!!v.open}
            onClick={() => set({ open: !v.open })}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                set({ open: true });
              }
            }}
          >
            <span>{formats[selected][0]}</span>
            <Icon name="chevron" size={13} />
          </button>

          {v.open && (
            <div
              className="absolute top-[54px] right-0 w-52 bg-popover text-popover-foreground border border-border rounded-xl shadow-lg p-1.5 text-left z-20 origin-top-right animate-in fade-in zoom-in-95 duration-150"
              role="menu"
              aria-label="Export format"
              id={id}
              style={
                seeking
                  ? {
                      opacity: v.reveal ?? 1,
                      transform: `translateY(${(1 - (v.reveal ?? 1)) * -5}px)`,
                    }
                  : undefined
              }
              onKeyDown={(e) => {
                const items = [
                  ...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'),
                ];
                const i = items.indexOf(document.activeElement as HTMLButtonElement);
                const move: Record<string, number> = {
                  ArrowDown: (i + 1) % 3,
                  ArrowUp: (i + 2) % 3,
                  Home: 0,
                  End: 2,
                };
                if (e.key in move) {
                  e.preventDefault();
                  items[move[e.key]]?.focus();
                }
                if (e.key === "Escape") {
                  e.preventDefault();
                  close();
                }
                if (e.key === "Tab") close(false);
              }}
            >
              <p className="text-[9px] uppercase tracking-widest text-muted-foreground px-2.5 py-1.5 font-semibold m-0">
                Export as
              </p>

              {formats.map(([name, hint], i) => (
                <button
                  key={name}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected === i}
                  tabIndex={-1}
                  className="w-full flex gap-3 items-center p-2 rounded-lg text-xs hover:bg-muted focus-visible:bg-muted focus-visible:outline-none transition-colors"
                  onClick={() => {
                    set({ active: i, open: false, notice: "" });
                    onAction?.("format:" + name);
                    trigger.current?.focus();
                  }}
                >
                  <strong className="text-[11px] font-medium flex-1 text-foreground">
                    {name}
                  </strong>
                  <small className="text-[10px] text-muted-foreground">{hint}</small>
                  {selected === i ? (
                    <span className="text-primary flex-none">
                      <Icon name="check" size={13} />
                    </span>
                  ) : (
                    <span className="w-3.5 flex-none" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {showContext && (
          <p
            className="text-[11px] leading-relaxed text-muted-foreground max-w-[300px] min-h-[37px] m-0 mt-4"
            role="status"
          >
            {v.notice || "Choose a format. Keep your primary action close."}
          </p>
        )}
      </div>
    </div>
  );
}
