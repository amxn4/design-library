"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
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
const DIM = "#7a7a7a";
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
          <span style={{ color: DIM }}> · </span>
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
 * CodexSlashMenu — Codex CLI's slash-command palette.
 *
 * Flat list under the `›` composer: padded command name + description.
 * Type after `/` to filter; arrow keys move the active row.
 */
export type CodexSlashCommand = { name: string; description: string };

const DEFAULT: CodexSlashCommand[] = [
  { name: "/model", description: "choose what model and reasoning effort to use" },
  { name: "/permissions", description: "choose what Codex is allowed to do" },
  { name: "/diff", description: "show the unified diff for this session" },
  { name: "/review", description: "review a pull request or local changes" },
  { name: "/status", description: "show model, limits, and session info" },
  { name: "/compact", description: "summarize the conversation to save context" },
];

const ACTIVE = "#ededed";
const INACTIVE = "#7a7a7a";
const NAME_COLS = 16;

export function CodexSlashMenu({
  commands = DEFAULT,
  className,
}: {
  commands?: CodexSlashCommand[];
  className?: string;
}) {
  const [value, setValue] = React.useState("/");
  const [active, setActive] = React.useState(0);

  const query = value.startsWith("/") ? value.slice(1) : value;
  const list = commands.filter((c) =>
    c.name.slice(1).toLowerCase().startsWith(query.toLowerCase()),
  );
  const clampedActive = list.length ? Math.min(active, list.length - 1) : 0;

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!list.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % list.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + list.length) % list.length);
    }
  }

  return (
    <div className={cn("font-mono text-[13px] leading-[1.6]", className)}>
      <CodexPrompt
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
        placeholder=""
        mode="default"
      />

      <ul
        role="listbox"
        aria-label="Slash commands"
        aria-activedescendant={
          list.length ? `codex-slash-${clampedActive}` : undefined
        }
        className="mt-2 space-y-0.5 pl-[2ch]"
      >
        {list.map((c, i) => {
          const activeRow = i === clampedActive;
          return (
            <li
              key={c.name}
              id={`codex-slash-${i}`}
              role="option"
              aria-selected={activeRow}
              onMouseEnter={() => setActive(i)}
              className="cursor-pointer truncate"
              style={{ color: activeRow ? ACTIVE : INACTIVE }}
            >
              <span
                className="inline-block"
                style={{ width: `${NAME_COLS}ch` }}
              >
                {c.name}
              </span>
              {c.description}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default CodexSlashMenu;
