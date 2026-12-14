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

// ---- inlined from brainless/grok-header ----

/**
 * GrokHeader — Grok CLI's launch card.
 *
 * The logo is Grok's braille mark, decoded to a 1-bit sprite and drawn as a
 * crisp SVG so there are no font seams. Grok's resting animation is a grayscale
 * shimmer sweeping across the mark — reproduced here with a masked gradient
 * that translates on a loop (and holds still under prefers-reduced-motion).
 */
const LOGO_BITS = [
  "00000000000000000000000001",
  "00000000000111110000000010",
  "00000000111111111110000100",
  "00000001111111111110001000",
  "00000011111000000000011000",
  "00000111100000000000110000",
  "00001111000000000001111000",
  "00001110000000000011111000",
  "00011100000000000110111000",
  "00011100000000001100011100",
  "00011100000000010000011100",
  "00011100000000100000011100",
  "00011100000001000000011100",
  "00011100000000000000011100",
  "00011100000000000000011000",
  "00001110000000000000111000",
  "00001110000000000001111000",
  "00001110000000000011110000",
  "00001100000000000111100000",
  "00011000011111111111000000",
  "00010000111111111110000000",
  "00100000001111111000000000",
  "01000000000000000000000000",
  "10000000000000000000000000",
];

const AMBER = "#e0af68";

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

export function GrokLogo({
  scale = 4,
  className,
}: {
  scale?: number;
  className?: string;
}) {
  const uid = React.useId().replace(/[^a-z0-9]/gi, "");
  const reduced = usePrefersReducedMotion();
  const cols = LOGO_BITS[0].length;
  const rows = LOGO_BITS.length;

  // Grok renders each braille dot as a separate spaced dot, not filled strokes.
  const CELL = 10;
  const DOT = 5.2; // ~half the pitch, matching the real dot/gap ratio
  const off = (CELL - DOT) / 2;
  const W = cols * CELL;
  const H = rows * CELL;
  const dots: React.ReactElement[] = [];
  LOGO_BITS.forEach((row, y) => {
    for (let x = 0; x < cols; x += 1) {
      if (row[x] === "1") {
        dots.push(
          <rect
            key={`${x}-${y}`}
            x={x * CELL + off}
            y={y * CELL + off}
            width={DOT}
            height={DOT}
            rx={0.9}
          />,
        );
      }
    }
  });

  return (
    <svg
      aria-hidden
      width={cols * scale}
      height={rows * scale}
      viewBox={`0 0 ${W} ${H}`}
      className={className}
    >
      <defs>
        <mask id={`m${uid}`}>
          <g fill="#fff">{dots}</g>
        </mask>
        <linearGradient
          id={`g${uid}`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2={W * 0.42}
          y2={H * 0.18}
          spreadMethod="reflect"
        >
          <stop offset="0" stopColor="#616161" />
          <stop offset="1" stopColor="#d4d4d4" />
          {reduced ? null : (
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              from="0 0"
              to={`${W * 0.84} ${H * 0.36}`}
              dur="2.8s"
              repeatCount="indefinite"
            />
          )}
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#g${uid})`} mask={`url(#m${uid})`} />
    </svg>
  );
}

const MENU: { label: string; key?: string }[] = [
  { label: "New worktree", key: "ctrl+w" },
  { label: "Resume session", key: "ctrl+s" },
  { label: "Changelog" },
  { label: "Quit", key: "ctrl+q" },
];

export function GrokHeader({
  version = "0.2.93",
  headline = "Grok 4.5 is here!",
  subhead = "Grok 4.5 is now available. Try it out in the /model picker.",
  className,
}: {
  version?: string;
  headline?: string;
  subhead?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-[6px] border border-[#2f2f33] px-3 py-4 font-mono text-[13px] leading-[1.5] text-[#e8e8e8] sm:px-4",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-5">
        <GrokLogo className="hidden shrink-0 sm:block" />
        <div className="min-w-0 flex-1">
          <div className="break-words">
            <span className="font-semibold">Grok Build Beta</span>{" "}
            <span className="text-[#7a7a7a]">{version}</span>
          </div>
          <div className="mt-2 break-words font-semibold" style={{ color: AMBER }}>
            {headline}
          </div>
          <div className="truncate text-[#8b8b90]">{subhead}</div>

          <ul className="mt-2.5 min-w-0 space-y-0.5">
            {MENU.map((m) => (
              <li key={m.label}>
                <button
                  type="button"
                  className="flex w-full min-w-0 items-center justify-between gap-4 rounded px-1 py-0.5 text-left hover:bg-white/5"
                >
                  <span className="min-w-0 truncate">{m.label}</span>
                  {m.key ? (
                    <span className="shrink-0 text-[#6a6a6a]">{m.key}</span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        </div>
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

// ---- inlined from brainless/grok-permission ----

/**
 * GrokPermission — Grok CLI's left-border approval card.
 *
 * Captured grammar (v0.2.93): a `┃` gutter, title + command, then numbered
 * `(●)` / `(○)` radios. Footer hint: `1/3:select │ Ctrl+o:yolo │ Ctrl+c:cancel`.
 */
const BORDER_GROK_PERMISSION = "#808080"; // 38;5;8
const FG_GROK_PERMISSION = "#e1e1e1";
const MUTED_GROK_PERMISSION = "#8b8b90";
const DIM_GROK_PERMISSION = "#6c6c6c";

const DEFAULT_OPTIONS = [
  "Yes, and don't ask again for anything (always-approve mode)",
  "Yes, proceed",
  "No, reject (type to add feedback)",
];

export function GrokPermission({
  title = "Write permission probe output file",
  command = "echo permission-probe-ok > probe-out.txt",
  options = DEFAULT_OPTIONS,
  defaultSelected = 0,
  onChoose,
  className,
}: {
  title?: string;
  command?: string;
  options?: string[];
  defaultSelected?: number;
  onChoose?: (index: number) => void;
  className?: string;
}) {
  const [sel, setSel] = React.useState(defaultSelected);

  function onKey(e: React.KeyboardEvent, i: number) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next =
        e.key === "ArrowDown"
          ? (i + 1) % options.length
          : (i - 1 + options.length) % options.length;
      setSel(next);
      (e.currentTarget.parentElement?.children[next] as HTMLElement)?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSel(i);
      onChoose?.(i);
    }
  }

  return (
    <div className={cn("font-mono text-[13px] leading-[1.55]", className)}>
      <div
        className="border-l-2 pl-3"
        style={{ borderColor: BORDER_GROK_PERMISSION }}
        role="group"
        aria-label={title}
      >
        <div className="mb-1" style={{ color: FG_GROK_PERMISSION }}>
          {title}
        </div>
        <div className="mb-2" style={{ color: MUTED_GROK_PERMISSION }}>
          {command}
        </div>

        <div role="radiogroup" aria-label={title} className="space-y-0.5">
          {options.map((opt, i) => {
            const active = sel === i;
            return (
              <div
                key={i}
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                onKeyDown={(e) => onKey(e, i)}
                onClick={() => {
                  setSel(i);
                  onChoose?.(i);
                }}
                className={cn(
                  "flex cursor-pointer items-baseline gap-2 outline-none focus-visible:ring-1 focus-visible:ring-white/30",
                  active && "font-semibold",
                )}
                style={{ color: active ? FG_GROK_PERMISSION : MUTED_GROK_PERMISSION }}
              >
                <span aria-hidden className="shrink-0 tabular-nums">
                  {i + 1}{" "}
                  <span style={{ color: active ? FG_GROK_PERMISSION : DIM_GROK_PERMISSION }}>
                    {active ? "(●)" : "(○)"}
                  </span>
                </span>
                <span>{opt}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div
        className="mt-3 flex flex-wrap items-center gap-x-2 text-[12px]"
        style={{ color: DIM_GROK_PERMISSION }}
      >
        <span>
          <span className="font-semibold" style={{ color: FG_GROK_PERMISSION }}>
            {sel + 1}/{options.length}
          </span>
          :select
        </span>
        <span aria-hidden>│</span>
        <span>
          <span className="font-semibold" style={{ color: FG_GROK_PERMISSION }}>
            Ctrl+o
          </span>
          :yolo
        </span>
        <span aria-hidden>│</span>
        <span>
          <span className="font-semibold" style={{ color: FG_GROK_PERMISSION }}>
            Ctrl+c
          </span>
          :cancel
        </span>
      </div>
    </div>
  );
}

// ---- inlined from brainless/grok-turn-end ----

/**
 * GrokTurnEnd — the post-turn footer Grok prints after `◆ stop`.
 *
 * Captured: `Turn completed in 8.0s.`
 */
const MUTED_GROK_TURN_END = "#8b8b90";

export function GrokTurnEnd({
  elapsed = "8.0s",
  className,
}: {
  elapsed?: string;
  className?: string;
}) {
  return (
    <p
      className={cn("font-mono text-[13px] leading-[1.55]", className)}
      style={{ color: MUTED_GROK_TURN_END }}
      role="status"
    >
      Turn completed in {elapsed}.
    </p>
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
 * GrokSession — a complete Grok CLI screen: status bar, launch card, a full
 * turn (prompt → hooks → thought → tools → write → approval → stop) and the
 * rounded composer.
 */
export function GrokSession() {
  return (
    <div className="space-y-3 font-mono text-[13px] leading-[1.6] text-[#e8e8e8]">
      <GrokStatus
        branch="main"
        directory="~/dev/acme-app"
        contextUsed="16K"
        contextLimit="500K"
        turn={2}
        turnTotal={3}
      />

      <GrokHeader />

      <div className="text-[#6c6c6c]">
        Tip: Use Shift+Tab to cycle between modes, like Plan mode.
      </div>

      <div className="space-y-2 pt-1">
        <GrokMessage role="user" time="4:38 PM">
          add a dark-mode toggle to the settings page and run the tests
        </GrokMessage>

        <GrokEvent label="user_prompt_submit" hooks={3} hooksOk={1} />
        <GrokThought elapsed="0.4s" />

        <GrokMessage time="4:38 PM">
          I&apos;ll inspect the settings page, drop in a toggle, then run the
          suite.
        </GrokMessage>

        <GrokTool verb="read" path="app/settings/page.tsx" />
        <GrokTool
          variant="card"
          title="Run Write components/theme-toggle.tsx"
          hooks={3}
        />
        <GrokWrite
          before={[{ n: 12, text: "return <SettingsForm />" }]}
          after={[{ n: 12, text: "return <SettingsForm showThemeToggle />" }]}
        />

        <GrokPermission
          title="Edit app/settings/page.tsx"
          command="apply patch (+1 −1)"
        />

        <GrokEvent label="stop" hooks={3} hooksOk={1} />
        <GrokTurnEnd elapsed="12.4s" />
      </div>

      <div className="pt-3">
        <GrokPrompt mode="always-approve" showShortcuts={false} />
      </div>
    </div>
  );
}

export default GrokSession;
