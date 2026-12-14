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
    close: <path d="m7 7 10 10M7 17 17 7" />,
    upload: <path d="M12 17V3m-5 5 5-5 5 5M4 15v6h16v-6" />,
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

function useAbort() {
  const abort = React.useRef<AbortController | null>(null);
  React.useEffect(() => () => abort.current?.abort(), []);
  return abort;
}

function localProgress(signal: AbortSignal, report: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    let step = 0;
    const cleanup = () => {
      clearInterval(timer);
      signal.removeEventListener("abort", stop);
    };
    const stop = () => {
      cleanup();
      reject(new DOMException("Cancelled", "AbortError"));
    };
    const timer = setInterval(() => {
      if (signal.aborted) return stop();
      step++;
      report(step / 24);
      if (step === 24) {
        cleanup();
        resolve();
      }
    }, 60);
    signal.addEventListener("abort", stop, { once: true });
    if (signal.aborted) stop();
  });
}

export default function UploadProgressButton({
  title = "Choose a file",
  state,
  onStateChange,
  onAction,
  onUpload,
  seeking = false,
  disabled = false,
  showContext = false,
}: Props) {
  const [v, set] = useValue({ active: 0, reveal: 0, selected: "", notice: "" }, state, onStateChange);
  const input = React.useRef<HTMLInputElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const file = React.useRef<File | null>(null);
  const controller = useAbort();

  const phase = v.active || 0;
  const progress = Math.max(0, Math.min(1, v.reveal || 0));

  const begin = async (chosen: File) => {
    controller.current?.abort();
    const operation = new AbortController();
    controller.current = operation;
    file.current = chosen;
    set({ active: 1, reveal: 0, selected: chosen.name, notice: "" });

    try {
      await (onUpload
        ? onUpload(chosen, operation.signal, (p) => set({ reveal: Math.max(0, Math.min(1, p)) }))
        : localProgress(operation.signal, (p) => set({ reveal: p })));

      if (operation.signal.aborted) return;
      set({ active: 2, reveal: 1, notice: onUpload ? "Upload complete." : "File prepared locally. Demo complete." });
      onAction?.("uploaded:" + chosen.name);
    } catch {
      if (operation.signal.aborted) return;
      set({ active: 0, reveal: 0, notice: "Upload failed. Choose a file to try again." });
    }
  };

  const cancel = () => {
    controller.current?.abort();
    set({ active: 0, reveal: 0, notice: "Upload cancelled. You can choose another file." });
    onAction?.("cancelled");
    button.current?.focus();
  };

  return (
    <div
      className={`w-full relative text-center text-sm text-foreground ${
        seeking ? "[&_*]:!transition-none [&_*]:!animate-none" : ""
      }`}
      data-seek={seeking}
    >
      <div className={`flex flex-col items-center justify-center ${showContext ? "min-h-[220px] py-5 gap-6" : ""}`}>
        {showContext && (
          <p className="text-[9px] font-semibold tracking-[0.17em] uppercase text-muted-foreground m-0">
            Every step, accounted for
          </p>
        )}

        <input
          className="sr-only"
          ref={input}
          type="file"
          tabIndex={-1}
          aria-label="Choose upload file"
          disabled={disabled}
          onChange={(e) => {
            const chosen = e.currentTarget.files?.[0];
            e.currentTarget.value = "";
            if (chosen) begin(chosen);
          }}
        />

        <div
          className={`flex items-center gap-2 relative max-w-full transition-transform duration-200 ${
            phase === 1 ? "-translate-x-4" : ""
          }`}
        >
          <button
            ref={button}
            type="button"
            disabled={disabled}
            aria-disabled={phase === 1}
            aria-busy={phase === 1}
            onClick={() => {
              if (phase !== 1) input.current?.click();
            }}
            className="h-12 min-w-[220px] overflow-hidden inline-flex items-center justify-center gap-3 border border-border rounded-xl bg-background px-5 font-medium text-[13px] relative isolate whitespace-nowrap transition-colors duration-180 hover:bg-muted/40 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-45 disabled:cursor-not-allowed group"
          >
            {/* Progress Fill bar */}
            <span
              className="absolute inset-0 bg-primary/10 dark:bg-primary/20 origin-left -z-10 transition-transform duration-100 ease-linear pointer-events-none"
              style={{ transform: `scaleX(${phase === 0 ? 0 : progress})` }}
            />

            <span className="w-5 h-5 flex items-center justify-center flex-none">
              <span className="transition-transform duration-200 group-hover:-translate-y-0.5">
                <Icon name={phase === 2 ? "check" : "upload"} size={18} />
              </span>
            </span>

            <span className="min-w-[105px] text-left">
              {phase === 1 ? "Uploading" : phase === 2 ? "File ready" : title}
            </span>

            {phase === 1 && (
              <span className="font-mono text-[11px] text-muted-foreground w-8 text-right">
                {Math.round(progress * 100)}%
              </span>
            )}
          </button>

          {phase === 1 && (
            <button
              type="button"
              aria-label="Cancel upload"
              onClick={cancel}
              className="w-7 h-7 rounded-full border border-border bg-background flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring animate-in fade-in zoom-in-90 duration-150"
            >
              <Icon name="close" size={13} />
            </button>
          )}
        </div>

        {v.selected && (
          <p className="text-[11px] text-muted-foreground max-w-[260px] truncate m-0 font-medium -mt-2">
            {v.selected}
          </p>
        )}

        <p
          className={`text-[11px] leading-relaxed max-w-[290px] min-h-[37px] m-0 ${
            v.notice?.startsWith("Upload failed")
              ? "text-destructive font-medium"
              : phase === 2
              ? "text-emerald-600 dark:text-emerald-400 font-medium"
              : "text-muted-foreground"
          }`}
          role="status"
        >
          {v.notice ||
            (phase === 1
              ? "A clear view of what is happening."
              : "Choose a file to try the local demonstration.")}
        </p>

        {phase === 2 && !seeking && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="text-[11px] text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors -mt-2"
          >
            Choose another file
          </button>
        )}
      </div>
    </div>
  );
}
