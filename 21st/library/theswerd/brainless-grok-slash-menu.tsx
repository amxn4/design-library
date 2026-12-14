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
 * GrokSlashMenu — Grok CLI's slash-command palette.
 *
 * Overlay above the rounded composer: active row marked with `❯`, inactive
 * rows indented. Type after `/` to filter; arrow keys move selection.
 */
export type GrokSlashCommand = { name: string; description: string };

const DEFAULT: GrokSlashCommand[] = [
  { name: "/quit", description: "Quit the application" },
  { name: "/help", description: "Browse commands and keyboard shortcuts" },
  { name: "/docs", description: "Open How-to Guides or online Build docs" },
  { name: "/home", description: "Return to the welcome screen" },
  { name: "/new", description: "Start a new session" },
  { name: "/fork", description: "Branch the current session into a peer agent" },
];

const ACTIVE = "#e1e1e1";
const INACTIVE = "#8b8b90";
const RULE = "#505058";
const NAME_COLS = 16;

export function GrokSlashMenu({
  commands = DEFAULT,
  className,
}: {
  commands?: GrokSlashCommand[];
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
    <div className={cn("font-mono text-[13px] leading-[1.55]", className)}>
      <div
        className="mb-2 border-y py-1.5"
        style={{ borderColor: RULE }}
        role="listbox"
        aria-label="Slash commands"
        aria-activedescendant={
          list.length ? `grok-slash-${clampedActive}` : undefined
        }
      >
        <ul className="space-y-0.5">
          {list.map((c, i) => {
            const activeRow = i === clampedActive;
            return (
              <li
                key={c.name}
                id={`grok-slash-${i}`}
                role="option"
                aria-selected={activeRow}
                onMouseEnter={() => setActive(i)}
                className="flex cursor-pointer items-baseline gap-2 truncate px-1"
                style={{ color: activeRow ? ACTIVE : INACTIVE }}
              >
                <span
                  aria-hidden
                  className="inline-block w-[2ch] shrink-0"
                  style={{ color: activeRow ? ACTIVE : "transparent" }}
                >
                  ❯
                </span>
                <span
                  className="inline-block shrink-0"
                  style={{ width: `${NAME_COLS}ch` }}
                >
                  {c.name}
                </span>
                <span className="min-w-0 truncate">{c.description}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <GrokPrompt
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
        mode="always-approve"
        showShortcuts={false}
      />
    </div>
  );
}

export default GrokSlashMenu;
