"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
// ---- inlined from brainless/grok-status ----

/**
 * GrokStatus — Grok CLI's top status bar.
 *
 * Captured grammar (v0.2.93): branch glyph + cwd on the left; optional MCP
 * spinner (`⠴ MCP (2/3)`), context usage (`16K / 500K`), and turn progress
 * (`│ 2/3 ✓`) on the right.
 */
const FG = "#e1e1e1";
const MUTED = "#8b8b90";
const DIM = "#808080"; // 38;5;8 — MCP spinner
const OK = "#00ff00"; // 38;5;10 — turn ✓

export function GrokStatus({
  branch = "main",
  directory = "~/dev/brainless",
  contextUsed = "16K",
  contextLimit = "500K",
  turn,
  turnTotal,
  mcp,
  mcpTotal,
  className,
}: {
  branch?: string;
  directory?: string;
  contextUsed?: string;
  contextLimit?: string;
  /** Completed steps in the current turn, e.g. 2 of 3. */
  turn?: number;
  turnTotal?: number;
  /** Connected MCP servers so far (shows spinner while loading). */
  mcp?: number;
  mcpTotal?: number;
  className?: string;
}) {
  const showTurn =
    typeof turn === "number" && typeof turnTotal === "number" && turnTotal > 0;
  const showMcp =
    typeof mcp === "number" && typeof mcpTotal === "number" && mcpTotal > 0;

  return (
    <div
      className={cn(
        "flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-mono text-[12px]",
        className,
      )}
      role="status"
      aria-label="Session status"
    >
      <div className="min-w-0 max-w-full truncate" style={{ color: MUTED }}>
        <span aria-hidden style={{ color: FG }}>
          {" "}
        </span>
        <span style={{ color: FG }}>{branch}</span>
        <span style={{ color: DIM }}> </span>
        <span>{directory}</span>
      </div>

      <div
        className="flex min-w-0 flex-wrap items-baseline gap-x-2 tabular-nums"
        style={{ color: MUTED }}
      >
        {showMcp ? (
          <span style={{ color: DIM }}>
            <span aria-hidden>⠴ </span>
            MCP ({mcp}/{mcpTotal})
          </span>
        ) : null}
        <span>
          {contextUsed}
          <span style={{ color: DIM }}> / </span>
          {contextLimit}
        </span>
        {showTurn ? (
          <>
            <span style={{ color: DIM }}>│</span>
            <span>
              {turn}/{turnTotal}
            </span>{" "}
            <span aria-hidden style={{ color: OK }}>
              ✓
            </span>
            <span className="sr-only"> steps complete</span>
          </>
        ) : null}
      </div>
    </div>
  );
}

// ---- inlined from brainless/grok-message ----

/**
 * GrokMessage — a Grok turn. User prompts carry the ❯ marker; the assistant
 * reply is plain text. Optional wall-clock `time` (e.g. `4:38 PM`) pins to the
 * right, matching the live CLI transcript.
 */
export function GrokMessage({
  role = "assistant",
  time,
  className,
  children,
}: {
  role?: "user" | "assistant";
  time?: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (role === "user") {
    return (
      <div
        className={cn(
          "flex min-w-0 gap-2 font-mono text-[13px] leading-[1.6] text-[#e8e8e8]",
          className,
        )}
      >
        <span aria-hidden className="shrink-0">
          ❯
        </span>
        <span className="min-w-0 flex-1 break-words">{children}</span>
        {time ? (
          <span className="shrink-0 tabular-nums text-[#6c6c6c]">{time}</span>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex min-w-0 gap-2 font-mono text-[13px] leading-[1.6] text-[#cfcfd2]",
        className,
      )}
    >
      <span className="min-w-0 flex-1 break-words">{children}</span>
      {time ? (
        <span className="shrink-0 tabular-nums text-[#6c6c6c]">{time}</span>
      ) : null}
    </div>
  );
}

// ---- inlined from brainless/grok-event ----

/**
 * GrokEvent — a ◆ diamond event line from Grok's transcript.
 *
 * Captured examples: `◆ Thought for 0.2s`, `◆ user_prompt_submit  [hooks: 3/1]`,
 * `◆ stop  [hooks: 3/1]`, `◆ List .  [hooks: 3]`.
 */
const SILVER = "#c0c0c0"; // 38;5;7 — ◆ event diamonds
const FG_GROK_EVENT = "#e1e1e1";
const MUTED_GROK_EVENT = "#8b8b90";
const DIM_GROK_EVENT = "#6c6c6c";
const GREEN = "#00ff00"; // 38;5;10 — successful hook counts

export function GrokEvent({
  label,
  hooks,
  hooksOk,
  elapsed,
  className,
  children,
}: {
  label: string;
  /** Total hooks fired, e.g. 3. */
  hooks?: number;
  /** Successful hooks when shown as `3/1`. */
  hooksOk?: number;
  /** Optional elapsed suffix, e.g. `0.2s` → "Thought for 0.2s" style via label. */
  elapsed?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const hooksText =
    hooks == null
      ? null
      : hooksOk != null
        ? null // rendered with split colors below
        : (
            <span style={{ color: DIM_GROK_EVENT }}>
              [hooks: <span style={{ color: GREEN }}>{hooks}</span>]
            </span>
          );

  return (
    <div
      className={cn(
        "flex flex-wrap items-baseline gap-x-2 font-mono text-[13px] leading-[1.55]",
        className,
      )}
    >
      <span aria-hidden style={{ color: SILVER }}>
        ◆
      </span>
      <span style={{ color: FG_GROK_EVENT }}>
        {label}
        {elapsed ? (
          <>
            {" "}
            <span style={{ color: MUTED_GROK_EVENT }}>{elapsed}</span>
          </>
        ) : null}
      </span>
      {hooks != null && hooksOk != null ? (
        <span style={{ color: DIM_GROK_EVENT }}>
          [hooks:{" "}
          <span style={{ color: GREEN }}>{hooks}</span>
          <span>/{hooksOk}</span>]
        </span>
      ) : (
        hooksText
      )}
      {children}
    </div>
  );
}

// ---- inlined from brainless/grok-thought ----

/**
 * GrokThought — a completed or streaming thought block.
 *
 * Captured forms:
 *   `◆ Thought for 0.2s`                         (one-liner)
 *   `❙  ◆ Thought for 0.1s`                      (gutter)
 *   `┃  ◆ Thinking…` + body                      (bordered stream)
 */
const BORDER = "#808080"; // 38;5;8
const FG_GROK_THOUGHT = "#e1e1e1";
const MUTED_GROK_THOUGHT = "#c0c0c0"; // 38;5;7
const SILVER_GROK_THOUGHT = "#c0c0c0";

export function GrokThought({
  elapsed = "0.2s",
  streaming = false,
  gutter = false,
  className,
  children,
}: {
  elapsed?: string;
  streaming?: boolean;
  /** Use the `❙` gutter marker instead of a plain diamond line. */
  gutter?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const label = streaming ? "Thinking…" : `Thought for ${elapsed}`;

  if (children || streaming) {
    return (
      <div
        className={cn(
          "border-l-2 pl-3 font-mono text-[13px] leading-[1.55]",
          className,
        )}
        style={{ borderColor: BORDER }}
        role="status"
        aria-live={streaming ? "polite" : undefined}
      >
        <div className="flex items-baseline gap-2">
          <span aria-hidden style={{ color: BORDER }}>
            ◆
          </span>
          <span className="font-semibold" style={{ color: MUTED_GROK_THOUGHT }}>
            {label}
          </span>
        </div>
        {children ? (
          <div className="mt-1 whitespace-pre-wrap" style={{ color: FG_GROK_THOUGHT }}>
            {children}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-baseline gap-2 font-mono text-[13px] leading-[1.55]",
        className,
      )}
    >
      {gutter ? (
        <span aria-hidden style={{ color: BORDER }}>
          ❙
        </span>
      ) : null}
      <span aria-hidden style={{ color: SILVER_GROK_THOUGHT }}>
        ◆
      </span>
      <span style={{ color: MUTED_GROK_THOUGHT }}>{label}</span>
    </div>
  );
}

// ---- inlined from brainless/grok-tool ----

/**
 * GrokTool — a Grok action line.
 *
 * Two captured forms:
 *   1. Compact: `read app/page.tsx` (dim verb, blue path)
 *   2. Card:    `┃  ◆ Run Write …  [hooks: 3]` (left gutter + diamond)
 */
const GREEN_GROK_TOOL = "#00ff00"; // 38;5;10 — active Run tool cards
const MUTED_GROK_TOOL = "#8b8b90";
const DIM_GROK_TOOL = "#6c6c6c";
const BLUE = "#8db0ff";
const SILVER_GROK_TOOL = "#c0c0c0";

export function GrokTool({
  verb,
  path,
  meta,
  variant = "line",
  title,
  hooks,
  className,
  children,
}: {
  verb?: string;
  path?: string;
  meta?: string;
  variant?: "line" | "card";
  /** Card title, e.g. "Run Write permission probe output file". */
  title?: string;
  hooks?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  if (variant === "card") {
    const heading = title ?? [verb, path].filter(Boolean).join(" ");
    return (
      <div
        className={cn(
          "min-w-0 border-l-2 pl-3 font-mono text-[13px] leading-[1.55]",
          className,
        )}
        style={{ borderColor: GREEN_GROK_TOOL }}
      >
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <span aria-hidden className="shrink-0" style={{ color: GREEN_GROK_TOOL }}>
            ◆
          </span>
          <span className="min-w-0 break-words font-semibold" style={{ color: SILVER_GROK_TOOL }}>
            {heading}
          </span>
          {hooks != null ? (
            <span className="shrink-0" style={{ color: DIM_GROK_TOOL }}>
              [hooks: <span style={{ color: GREEN_GROK_TOOL }}>{hooks}</span>]
            </span>
          ) : null}
        </div>
        {children ? (
          <div className="mt-1 min-w-0 break-words" style={{ color: MUTED_GROK_TOOL }}>
            {children}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex min-w-0 flex-wrap items-baseline gap-2 font-mono text-[13px] leading-[1.6] text-[#8b8b90]",
        className,
      )}
    >
      {verb ? <span className="shrink-0">{verb}</span> : null}
      {path ? (
        <span className="min-w-0 break-all" style={{ color: BLUE }}>
          {path}
        </span>
      ) : null}
      {meta ? <span className="text-[#6a6a6a]">{meta}</span> : null}
      {children}
    </div>
  );
}

// ---- inlined from brainless/grok-write ----

/**
 * GrokWrite — Grok CLI's inline write/edit chrome.
 *
 * Captured grammar (v0.2.93): a `┃` gutter with line-numbered before/after
 * rows, a `───` rule, then optional hook sections with ✓ / ✗ results.
 */
export type GrokWriteLine = {
  n?: number;
  text: string;
  kind?: "before" | "after";
};

export type GrokHookResult = {
  label: string;
  ok: boolean;
  detail?: string;
  ms?: number;
};

const BORDER_GROK_WRITE = "#808080";
const FG_GROK_WRITE = "#e1e1e1";
const MUTED_GROK_WRITE = "#8b8b90";
const DIM_GROK_WRITE = "#6c6c6c";
const OK_GROK_WRITE = "#00ff00"; // 38;5;10
const BAD = "#ff0000"; // 38;5;9

export function GrokWrite({
  before = [{ n: 1, text: "hello" }],
  after = [{ n: 1, text: "world" }],
  hooks,
  className,
}: {
  before?: GrokWriteLine[];
  after?: GrokWriteLine[];
  hooks?: { pre?: GrokHookResult[]; post?: GrokHookResult[] };
  className?: string;
}) {
  return (
    <div
      className={cn(
        "min-w-0 border-l-2 pl-3 font-mono text-[13px] leading-[1.55]",
        className,
      )}
      style={{ borderColor: BORDER_GROK_WRITE }}
      role="region"
      aria-label="Write preview"
    >
      <div className="min-w-0 space-y-0.5" style={{ color: MUTED_GROK_WRITE }}>
        {before.map((l, i) => (
          <div key={`b-${i}`} className="flex min-w-0 gap-2">
            <span
              aria-hidden
              className="w-4 shrink-0 select-none text-right tabular-nums"
              style={{ color: DIM_GROK_WRITE }}
            >
              {l.n ?? ""}
            </span>
            <span className="sr-only">before: </span>
            <span className="min-w-0 break-all" style={{ color: FG_GROK_WRITE }}>
              {l.text}
            </span>
          </div>
        ))}
        {after.map((l, i) => (
          <div key={`a-${i}`} className="flex min-w-0 gap-2">
            <span
              aria-hidden
              className="w-4 shrink-0 select-none text-right tabular-nums"
              style={{ color: DIM_GROK_WRITE }}
            >
              {l.n ?? ""}
            </span>
            <span className="sr-only">after: </span>
            <span className="min-w-0 break-all" style={{ color: FG_GROK_WRITE }}>
              {l.text}
            </span>
          </div>
        ))}
      </div>

      {hooks ? (
        <div className="mt-2 space-y-1" style={{ color: MUTED_GROK_WRITE }}>
          <div aria-hidden style={{ color: DIM_GROK_WRITE }}>
            ───
          </div>
          {hooks.pre?.length ? (
            <HookBlock title="pre_tool_use" results={hooks.pre} />
          ) : null}
          {hooks.post?.length ? (
            <HookBlock title="post_tool_use" results={hooks.post} />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function HookBlock({
  title,
  results,
}: {
  title: string;
  results: GrokHookResult[];
}) {
  return (
    <div>
      <div style={{ color: DIM_GROK_WRITE }}>{title}</div>
      <ul className="mt-0.5 space-y-0.5 pl-2">
        {results.map((r, i) => (
          <li key={i}>
            <span style={{ color: r.ok ? OK_GROK_WRITE : BAD }} aria-hidden>
              {r.ok ? "✓" : "✗"}
            </span>{" "}
            <span style={{ color: MUTED_GROK_WRITE }}>{r.label}</span>
            {r.ms != null ? (
              <span style={{ color: DIM_GROK_WRITE }}> ({r.ms}ms)</span>
            ) : null}
            {r.detail ? (
              <div className="pl-4 text-[12px]" style={{ color: DIM_GROK_WRITE }}>
                {r.detail}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---- inlined from brainless/grok-working ----

/**
 * GrokWorking — Grok's in-turn status line (not the idle braille spinner).
 *
 * Captured grammar (v0.2.93):
 *   `⠹ Waiting for response… 0.1s          1.5s ⇣16.6k [stop]`
 *   `◆ Write permission probe… 1m17s       1m19s ⇣16.0k [↓][stop]`
 */
const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
const FG_GROK_WORKING = "#ffffff"; // 38;5;15 — spinner + label
const MUTED_GROK_WORKING = "#c0c0c0"; // 38;5;7 — elapsed / tokens
const DIM_GROK_WORKING = "#808080";
const GREEN_GROK_WORKING = "#00ff00"; // active tool ◆ line

function formatElapsed(secs: number) {
  if (secs < 60) return `${secs.toFixed(secs < 10 ? 1 : 0)}s`;
  const m = Math.floor(secs / 60);
  const s = Math.round(secs % 60);
  return `${m}m${String(s).padStart(2, "0")}s`;
}

export function GrokWorking({
  label = "Waiting for response…",
  tokens = "16.6k",
  running = true,
  diamond = false,
  showScrollHint = false,
  className,
}: {
  label?: string;
  tokens?: string;
  running?: boolean;
  /** Use ◆ instead of the braille spinner (active tool line). */
  diamond?: boolean;
  showScrollHint?: boolean;
  className?: string;
}) {
  const [f, setF] = React.useState(0);
  const [secs, setSecs] = React.useState(0.1);

  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setF((n) => (n + 1) % FRAMES.length), 90);
    return () => clearInterval(id);
  }, [running]);

  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecs((s) => s + 0.1), 100);
    return () => clearInterval(id);
  }, [running]);

  if (!running) return null;

  const elapsed = formatElapsed(secs);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-mono text-[13px]",
        className,
      )}
    >
      <div className="flex min-w-0 items-baseline gap-2">
        <span
          aria-hidden
          className="inline-block w-[2ch] shrink-0"
          style={{ color: diamond ? GREEN_GROK_WORKING : FG_GROK_WORKING }}
        >
          {diamond ? "◆" : FRAMES[f]}
        </span>
        <span style={{ color: diamond ? MUTED_GROK_WORKING : FG_GROK_WORKING }}>{label}</span>
        <span style={{ color: MUTED_GROK_WORKING }}>{elapsed}</span>
      </div>

      <div className="shrink-0 tabular-nums" style={{ color: MUTED_GROK_WORKING }}>
        <span>{elapsed}</span>
        <span style={{ color: DIM_GROK_WORKING }}> </span>
        <span aria-hidden>⇣</span>
        {tokens}
        <span style={{ color: DIM_GROK_WORKING }}> </span>
        {showScrollHint ? (
          <span style={{ color: DIM_GROK_WORKING }}>
            [<span style={{ color: FG_GROK_WORKING }}>↓</span>]
          </span>
        ) : null}
        <span style={{ color: DIM_GROK_WORKING }}>
          [<span style={{ color: FG_GROK_WORKING }}>stop</span>]
        </span>
      </div>
    </div>
  );
}

// ---- inlined from brainless/grok-prompt ----

/**
 * GrokPrompt — Grok CLI's rounded composer box.
 *
 * CSS border (no box-drawing glyphs) around a real text input. The model · mode
 * legend sits on the bottom edge like a fieldset legend. Plan mode tints the ❯
 * yellow; legend mode text stays muted gray.
 */
export type GrokMode =
  | "normal"
  | "plan"
  | "auto"
  | "always-approve"
  | "plan-approval";

const BORDER_GROK_PROMPT = "#505058";
const FG_GROK_PROMPT = "#e1e1e1";
const MUTED_GROK_PROMPT = "#6c6c6c";
const SEP = "#585858";
const PLAN = "#ffff00"; // 38;5;11 — plan caret only
const SURFACE = "#1a1a1a"; // matches --term-bg so the legend punches the border

const MODE_LABEL: Record<GrokMode, string | null> = {
  normal: null,
  plan: "plan",
  auto: "auto",
  "always-approve": "always-approve",
  "plan-approval": "plan approval",
};

export function GrokPrompt({
  value,
  defaultValue = "",
  onChange,
  onKeyDown,
  placeholder = "",
  mode = "always-approve",
  model = "Grok 4.5 (xhigh)",
  showShortcuts = true,
  busy = false,
  className,
  inputClassName,
}: {
  value?: string;
  defaultValue?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  placeholder?: string;
  mode?: GrokMode;
  model?: string;
  showShortcuts?: boolean;
  /** Mid-turn: insert Ctrl+c:cancel into the shortcut hint row. */
  busy?: boolean;
  className?: string;
  inputClassName?: string;
}) {
  const controlled = value !== undefined;
  const modeLabel = MODE_LABEL[mode];
  const caretColor = mode === "plan" || mode === "plan-approval" ? PLAN : FG_GROK_PROMPT;
  const legend = modeLabel ? `${model} · ${modeLabel}` : model;

  return (
    <div className={cn("min-w-0 font-mono text-[13px] leading-[1.5]", className)}>
      <div
        className="relative min-w-0 rounded-sm border px-2 py-1.5"
        style={{ borderColor: BORDER_GROK_PROMPT, background: SURFACE }}
      >
        <div className="flex min-w-0 items-center gap-0">
          <span
            aria-hidden
            className="shrink-0"
            style={{ color: caretColor }}
          >
            ❯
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
              "term-input min-w-0 flex-1 bg-transparent py-0.5 pl-[1ch] outline-none placeholder:text-[#6c6c6c]",
              inputClassName,
            )}
            style={
              {
                color: FG_GROK_PROMPT,
                caretColor,
                caretShape: "block",
              } as React.CSSProperties
            }
          />
        </div>

        {/* legend punched into the bottom border */}
        <span
          className="absolute -bottom-2.5 right-2 max-w-[calc(100%-1rem)] truncate px-1 text-[12px] sm:right-3"
          style={{ background: SURFACE, color: MUTED_GROK_PROMPT }}
          title={legend}
        >
          <span>{model}</span>
          {modeLabel ? (
            <>
              <span style={{ color: SEP }}> · </span>
              <span>{modeLabel}</span>
            </>
          ) : null}
        </span>
      </div>

      {showShortcuts ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px]" style={{ color: MUTED_GROK_PROMPT }}>
          <span>
            <span className="font-semibold" style={{ color: FG_GROK_PROMPT }}>
              Shift+Tab
            </span>
            :mode
          </span>
          {busy ? (
            <>
              <span
                aria-hidden
                className="inline-block h-3 w-px"
                style={{ background: SEP }}
              />
              <span>
                <span className="font-semibold" style={{ color: FG_GROK_PROMPT }}>
                  Ctrl+c
                </span>
                :cancel
              </span>
            </>
          ) : null}
          <span
            aria-hidden
            className="inline-block h-3 w-px"
            style={{ background: SEP }}
          />
          <span>
            <span className="font-semibold" style={{ color: FG_GROK_PROMPT }}>
              Ctrl+x
            </span>
            :shortcuts
          </span>
        </div>
      ) : null}
    </div>
  );
}

// ---- main ----

/**
 * GrokSessionActive — a mid-turn Grok CLI screen: status bar, live transcript
 * (hooks → streaming thought → tool card → write preview), the working footer
 * with token count / stop, and the composer in cancel mode.
 */
export function GrokSessionActive() {
  return (
    <div className="space-y-3 font-mono text-[13px] leading-[1.6] text-[#e8e8e8]">
      <GrokStatus
        branch="main"
        directory="~/dev/acme-app"
        contextUsed="16.6k"
        contextLimit="500K"
        turn={1}
        turnTotal={3}
      />

      <div className="space-y-2 pt-1">
        <GrokMessage role="user" time="4:51 PM">
          overwrite theme-toggle.tsx so the label reads &quot;Dark mode&quot;.
          Nothing else.
        </GrokMessage>

        <GrokEvent label="user_prompt_submit" hooks={3} hooksOk={1} />

        <GrokThought streaming>
          theme-toggle.tsx already exports ThemeToggle. I&apos;ll patch the
          visible label to &quot;Dark mode&quot;, then stop.
        </GrokThought>

        <GrokTool
          variant="card"
          title="Run Write components/theme-toggle.tsx"
          hooks={3}
        />

        <GrokWrite
          before={[{ n: 18, text: 'aria-label="Toggle theme"' }]}
          after={[{ n: 18, text: 'aria-label="Dark mode"' }]}
          hooks={{
            pre: [
              {
                label: "global/settings:pre_tool_use[0].hooks[0]",
                ok: true,
                ms: 11,
              },
            ],
          }}
        />

        <GrokWorking
          diamond
          label="Write components/theme-toggle.tsx…"
          tokens="16.6k"
          showScrollHint
        />
      </div>

      <div className="pt-3">
        <GrokPrompt mode="always-approve" busy showShortcuts />
      </div>
    </div>
  );
}

export default GrokSessionActive;
