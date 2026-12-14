"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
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

const BORDER = "#505058";
const FG = "#e1e1e1";
const MUTED = "#6c6c6c";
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
  const caretColor = mode === "plan" || mode === "plan-approval" ? PLAN : FG;
  const legend = modeLabel ? `${model} · ${modeLabel}` : model;

  return (
    <div className={cn("min-w-0 font-mono text-[13px] leading-[1.5]", className)}>
      <div
        className="relative min-w-0 rounded-sm border px-2 py-1.5"
        style={{ borderColor: BORDER, background: SURFACE }}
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
                color: FG,
                caretColor,
                caretShape: "block",
              } as React.CSSProperties
            }
          />
        </div>

        {/* legend punched into the bottom border */}
        <span
          className="absolute -bottom-2.5 right-2 max-w-[calc(100%-1rem)] truncate px-1 text-[12px] sm:right-3"
          style={{ background: SURFACE, color: MUTED }}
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
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px]" style={{ color: MUTED }}>
          <span>
            <span className="font-semibold" style={{ color: FG }}>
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
                <span className="font-semibold" style={{ color: FG }}>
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
            <span className="font-semibold" style={{ color: FG }}>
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
 * GrokPlan — Grok CLI's plan.md approval card.
 *
 * Captured grammar (v0.2.93): a framed `plan.md` viewer with line numbers,
 * an action row (`a approve | s request changes | c comment | q quit plan`),
 * a yellow `◆ Waiting on plan approval` status (38;5;11 — plan accent only),
 * and the composer in `· plan approval` mode.
 */
const BORDER_MAIN = "#808080";
const FG_MAIN = "#e1e1e1";
const MUTED_MAIN = "#8b8b90";
const DIM = "#6c6c6c";
const PLAN_MAIN = "#ffff00"; // 38;5;11 — plan-mode accent only

const DEFAULT_LINES = [
  "Plan: Touch planned.txt",
  "",
  "Context",
  "",
  "Create an empty marker file planned.txt in the workspace root so a planned touch can be verified. No other files or changes.",
  "",
  "Steps",
  "",
  "1. Create planned.txt — Write (or touch) an empty file at the workspace root.",
  "2. Verify — Confirm the file exists (e.g. read or ls) and stop.",
  "",
  "Critical files",
  "",
  "• planned.txt (new) — workspace root",
];

const ACTIONS = [
  { key: "a", label: "approve" },
  { key: "s", label: "request changes" },
  { key: "c", label: "comment" },
  { key: "q", label: "quit plan" },
] as const;

export function GrokPlan({
  filename = "plan.md",
  lines = DEFAULT_LINES,
  status = "Waiting on plan approval",
  onAction,
  className,
}: {
  filename?: string;
  lines?: string[];
  status?: string;
  onAction?: (key: (typeof ACTIONS)[number]["key"]) => void;
  className?: string;
}) {
  return (
    <div className={cn("space-y-3 font-mono text-[13px] leading-[1.5]", className)}>
      <div
        className="overflow-hidden rounded-sm border"
        style={{ borderColor: BORDER_MAIN }}
        role="region"
        aria-label={`${filename} plan`}
      >
        <div
          className="flex items-center justify-between border-b px-2 py-1 text-[12px]"
          style={{ borderColor: BORDER_MAIN, color: MUTED_MAIN }}
        >
          <span>
            <span aria-hidden>─ </span>
            {filename}
          </span>
          <span aria-hidden title="Open">
            [↗]
          </span>
        </div>

        <ol className="max-h-[16rem] overflow-auto px-2 py-1.5" style={{ color: FG_MAIN }}>
          {lines.map((line, i) => (
            <li key={i} className="flex gap-2">
              <span
                aria-hidden
                className="w-5 shrink-0 select-none text-right tabular-nums"
                style={{ color: DIM }}
              >
                {i + 1}
              </span>
              <span className="min-w-0 whitespace-pre-wrap">{line || "\u00a0"}</span>
            </li>
          ))}
        </ol>

        <div
          className="flex flex-wrap items-center justify-center gap-x-2 border-t px-2 py-1.5 text-[12px]"
          style={{ borderColor: BORDER_MAIN, color: MUTED_MAIN }}
        >
          {ACTIONS.map((a, i) => (
            <React.Fragment key={a.key}>
              {i > 0 ? <span aria-hidden>|</span> : null}
              <button
                type="button"
                onClick={() => onAction?.(a.key)}
                className="rounded-none px-0.5 outline-none hover:text-white focus-visible:ring-1 focus-visible:ring-white/40"
              >
                <span className="font-semibold" style={{ color: FG_MAIN }}>
                  {a.key}
                </span>{" "}
                {a.label}
              </button>
            </React.Fragment>
          ))}
        </div>
      </div>

      <div
        className="flex items-baseline gap-2"
        role="status"
        aria-live="polite"
        style={{ color: PLAN_MAIN }}
      >
        <span aria-hidden>◆</span>
        <span>{status}</span>
      </div>

      <GrokPrompt mode="plan-approval" showShortcuts={false} />

      <div
        className="flex flex-wrap items-center gap-x-2 text-[12px]"
        style={{ color: DIM }}
      >
        <span>
          <span className="font-semibold" style={{ color: FG_MAIN }}>
            c
          </span>
          :comment
        </span>
        <span aria-hidden>│</span>
        <span>
          <span className="font-semibold" style={{ color: FG_MAIN }}>
            a
          </span>
          :approve
        </span>
        <span aria-hidden>│</span>
        <span>
          <span className="font-semibold" style={{ color: FG_MAIN }}>
            q
          </span>
          :quit plan
        </span>
        <span aria-hidden>│</span>
        <span>
          <span className="font-semibold" style={{ color: FG_MAIN }}>
            Tab
          </span>
          :prompt
        </span>
      </div>
    </div>
  );
}

export default GrokPlan;
