"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
// ---- inlined from brainless/codex-header ----

/**
 * CodexHeader — Codex CLI's launch card. Monochrome and terse, matching the
 * real `>_ OpenAI Codex` box with its model / directory rows.
 */
export function CodexHeader({
  version = "v0.132.0",
  model = "gpt-5.6-sol low",
  directory = "~/dev/brainless",
  className,
}: {
  version?: string;
  model?: string;
  directory?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-[6px] border border-[#3a3a3a] px-3 py-3 font-mono text-[13px] leading-[1.7] text-[#ededed] sm:px-4",
        className,
      )}
    >
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
        <span aria-hidden className="shrink-0 text-[#7a7a7a]">
          {">_"}
        </span>
        <span className="font-medium">OpenAI Codex</span>
        <span className="text-[#7a7a7a]">({version})</span>
      </div>
      <div className="mt-2 grid min-w-0 grid-cols-[max-content_minmax(0,1fr)] gap-x-3">
        <span className="text-[#7a7a7a]">model:</span>
        <span className="min-w-0 break-words">
          {model}
          <span className="ml-3 text-[#5cc2e0]">/model</span>
          <span className="ml-1 text-[#7a7a7a]">to change</span>
        </span>
        <span className="text-[#7a7a7a]">directory:</span>
        <span className="truncate">{directory}</span>
      </div>
    </div>
  );
}

// ---- inlined from brainless/codex-message ----

/**
 * CodexMessage — a Codex turn. User prompts show a bold `›` marker (default
 * foreground — not cyan); the assistant reply is plain text.
 */
export function CodexMessage({
  role = "assistant",
  className,
  children,
}: {
  role?: "user" | "assistant";
  className?: string;
  children: React.ReactNode;
}) {
  if (role === "user") {
    return (
      <div
        className={cn(
          "flex min-w-0 gap-2 font-mono text-[13px] leading-[1.6] text-[#ededed]",
          className,
        )}
      >
        <span aria-hidden className="shrink-0 font-bold">
          ›
        </span>
        <span className="min-w-0 flex-1 break-words">{children}</span>
      </div>
    );
  }
  return (
    <div
      className={cn("font-mono text-[13px] leading-[1.6] text-[#c9c9c9]", className)}
    >
      {children}
    </div>
  );
}

// ---- inlined from brainless/codex-exec ----

/**
 * CodexExec — a Codex action/exec line: a command or edit with an optional
 * result count, and expandable output as a real <details> disclosure.
 */
type Status = "ok" | "error" | "run";

const DOT: Record<Status, string> = {
  ok: "#4ea96f",
  error: "#f7768e",
  run: "#e0af68",
};

export function CodexExec({
  command,
  result,
  status = "ok",
  defaultOpen = false,
  className,
  children,
}: {
  command: string;
  result?: string;
  status?: Status;
  defaultOpen?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const expandable = Boolean(children);
  return (
    <details
      open={defaultOpen}
      className={cn(
        "group font-mono text-[13px] leading-[1.55] [&_summary::-webkit-details-marker]:hidden",
        className,
      )}
    >
      <summary
        className={cn(
          "flex min-w-0 list-none items-baseline gap-2 outline-none",
          expandable ? "cursor-pointer" : "cursor-default",
          "focus-visible:ring-1 focus-visible:ring-[#5cc2e0]/60",
        )}
      >
        <span aria-hidden className="shrink-0" style={{ color: DOT[status] }}>
          •
        </span>
        <span className="min-w-0 break-words text-[#5cc2e0]">{command}</span>
        {result ? <span className="shrink-0 text-[#7a7a7a]">{result}</span> : null}
        {expandable ? (
          <span className="shrink-0 text-[#565656] group-open:hidden">▸</span>
        ) : null}
      </summary>
      {expandable ? (
        <pre className="mt-1 overflow-x-auto whitespace-pre-wrap pl-4 text-[#8a8a8a]">
          {children}
        </pre>
      ) : null}
    </details>
  );
}

// ---- inlined from brainless/codex-working ----

/**
 * CodexWorking — Codex's "Working" line.
 *
 * A static `•` bullet, the word Working with Codex's grayscale shimmer (a
 * bright band drifting left→right), and `(Ns • esc to interrupt)`. Polite
 * live region for screen readers.
 */
const BULLET = "#a7a7a7";
const DIM = "#7a7a7a";
const SHIMMER_DARK = "#808080";
const SHIMMER_LIGHT = "#e7e7e7";

export function CodexWorking({
  running = true,
  label = "Working",
  className,
}: {
  running?: boolean;
  label?: string;
  className?: string;
}) {
  const prefersReduced = usePrefersReducedMotion();
  const [secs, setSecs] = React.useState(0);

  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  if (!running) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-baseline gap-2 font-mono text-[13px] font-bold",
        className,
      )}
    >
      <style>{`
        .cx-working-shimmer {
          background-image: linear-gradient(
            90deg,
            ${SHIMMER_DARK} 0%,
            ${SHIMMER_DARK} 40%,
            ${SHIMMER_LIGHT} 50%,
            ${SHIMMER_DARK} 60%,
            ${SHIMMER_DARK} 100%
          );
          /* 200% size + 100%→−100% travel = one clean period (no loop hitch) */
          background-size: 200% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          -webkit-text-fill-color: transparent;
          animation: cx-working-shine 1.6s linear infinite;
        }
        @keyframes cx-working-shine {
          from { background-position: 100% 0; }
          to   { background-position: -100% 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .cx-working-shimmer {
            animation: none;
            background-image: none;
            color: ${SHIMMER_LIGHT};
            -webkit-text-fill-color: ${SHIMMER_LIGHT};
          }
        }
      `}</style>
      <span aria-hidden style={{ color: BULLET }}>
        •
      </span>
      <span
        className={prefersReduced ? undefined : "cx-working-shimmer"}
        style={prefersReduced ? { color: SHIMMER_LIGHT } : undefined}
      >
        {label}
      </span>
      <span className="font-normal" style={{ color: DIM }}>
        ({secs}s • esc to interrupt)
      </span>
    </div>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

// ---- inlined from brainless/codex-prompt ----

/**
 * CodexPrompt — Codex CLI's input composer.
 *
 * The input sits on a full-width gray surface (Codex `user_message_bg`: white
 * blended at 12% over the terminal background — `#353535` on `--term-bg`
 * `#1a1a1a`). No top/bottom rules. One blank row of that surface pads above
 * and below the `›` line; the status row sits outside it.
 */
export type CodexMode = "default" | "plan";

const MODEL = "#f6e2b7"; // 38;2;246;226;183
const CWD = "#abdfa7"; // 38;2;171;223;167
const PLAN = "#bb9af7"; // 38;5;5 → tokyo magenta (not hot pink)
const DIM_CODEX_PROMPT = "#7a7a7a";
const FG = "#ededed";
/** Codex `user_message_bg` for `--term-bg` #1a1a1a (white @ 12%). */
const INPUT_BG = "#353535";

export function CodexPrompt({
  value,
  defaultValue = "",
  onChange,
  onKeyDown,
  placeholder = "Use /skills to list available skills",
  mode = "default",
  model = "gpt-5.6-sol low",
  directory = "~/dev/brainless",
  className,
  inputClassName,
}: {
  value?: string;
  defaultValue?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  placeholder?: string;
  mode?: CodexMode;
  model?: string;
  directory?: string;
  className?: string;
  inputClassName?: string;
}) {
  const controlled = value !== undefined;
  const displayModel =
    mode === "plan" && model.includes(" low")
      ? model.replace(" low", " medium")
      : model;

  return (
    <div className={cn("min-w-0 font-mono text-[13px] leading-[1.6]", className)}>
      <div
        className="min-w-0 py-[1lh] pr-[1ch]"
        style={{ background: INPUT_BG, color: FG }}
      >
        <div className="flex min-w-0 items-center">
          <span aria-hidden className="inline-block w-[2ch] shrink-0 font-bold">
            ›
          </span>
          <input
            type="text"
            aria-label="Prompt"
            placeholder={placeholder}
            onKeyDown={onKeyDown}
            {...(controlled
              ? { value, onChange }
              : { defaultValue, onChange })}
            className={cn(
              "term-input min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#7a7a7a]",
              inputClassName,
            )}
            style={
              {
                color: FG,
                caretColor: FG,
                caretShape: "block",
              } as React.CSSProperties
            }
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 pl-[2ch] text-[12px]">
        <span className="min-w-0 break-words">
          <span style={{ color: MODEL }}>{displayModel}</span>
          <span style={{ color: DIM_CODEX_PROMPT }}> · </span>
          <span style={{ color: CWD }}>{directory}</span>
        </span>
        {mode === "plan" ? (
          <span className="ml-auto" style={{ color: PLAN }}>
            Plan mode (shift+tab to cycle)
          </span>
        ) : null}
      </div>
    </div>
  );
}

// ---- main ----

/**
 * CodexSession — a complete Codex CLI screen: launch card, a full turn
 * (prompt → reply → exec lines → working) and the pinned › composer.
 */
export function CodexSession() {
  return (
    <div className="space-y-3 font-mono text-[13px] leading-[1.6] text-[#ededed]">
      <CodexHeader directory="~/dev/acme-app" />

      <div className="text-[#e0af68]">
        <span aria-hidden>⚠ </span>
        MCP startup incomplete (failed: github)
      </div>

      <div className="space-y-3 pt-1">
        <CodexMessage role="user">
          add a dark-mode toggle to the settings page and run the tests
        </CodexMessage>

        <CodexMessage>
          I&apos;ll read the settings page, add the toggle, then run the suite.
        </CodexMessage>

        <div className="space-y-1">
          <CodexExec command="Read app/settings/page.tsx" />
          <CodexExec
            command="Edited app/settings/page.tsx"
            result="(+12 −1)"
          />
          <CodexExec command="Edited components/theme-toggle.tsx" result="(+48 −0)" />
          <CodexExec command="Ran bun test" result="→ passed">
            {`bun test v1.2.21
✓ settings > renders the theme toggle
✓ theme > persists across reloads
 12 pass
 0 fail`}
          </CodexExec>
        </div>

        <CodexWorking />
      </div>

      <div className="pt-2">
        <CodexPrompt directory="~/dev/acme-app" />
      </div>
    </div>
  );
}

export default CodexSession;
