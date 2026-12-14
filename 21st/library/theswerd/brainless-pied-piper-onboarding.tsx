"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
// ---- inlined from brainless/claude-message ----

/**
 * ClaudeMessage — a conversation turn. User turns render as Claude Code's
 * full-width prompt row (`❯` + one cell of space, dark background across the
 * row, white text); assistant turns are plain text.
 */
export function ClaudeMessage({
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
          "flex w-full min-w-0 items-baseline font-mono text-[13px] leading-[1.55]",
          className,
        )}
        style={{ background: "#3a3a3a" }}
      >
        <span aria-hidden className="shrink-0" style={{ color: "#4e4e4e" }}>
          ❯
        </span>
        {/* one terminal cell between caret and text — a trailing space inside
            a flex child collapses, so use an explicit width */}
        <span aria-hidden className="shrink-0" style={{ display: "inline-block", width: "1ch" }} />
        <span className="min-w-0 flex-1 break-words" style={{ color: "#ffffff" }}>
          {children}
        </span>
      </div>
    );
  }
  return (
    <div
      className={cn("font-mono text-[13px] leading-[1.6] text-[#c0caf5]", className)}
    >
      {children}
    </div>
  );
}

// ---- inlined from brainless/claude-thinking ----

/**
 * ClaudeThinking — Claude Code's "working" line.
 *
 * A pulsing sparkle glyph, a whimsical verb, and a live elapsed / interrupt
 * hint. The verb carries Claude's understated shimmer: a lighter highlight
 * drifts across the terracotta word like a gradient wave (done with
 * background-clip: text so the DOM text stays selectable and announced). The
 * whole line is a polite live region for screen readers.
 */
// Captured cycle from claude/thinking frames: · ✢ ✳ ✶ ✻ ✽ ✻ ✶ ✳ ✢
const GLYPHS = ["·", "✢", "✳", "✶", "✻", "✽", "✻", "✶", "✳", "✢"];
const VERBS = [
  "Thinking",
  "Levitating",
  "Schlepping",
  "Herding",
  "Percolating",
  "Noodling",
  "Conjuring",
];

const CLAUDE = "#cd694a"; // terracotta base
const HILITE = "#e79475"; // the highlight the wave carries
const DIM = "#7d7d7d";

export function ClaudeThinking({
  running = true,
  verbs = VERBS,
  showTokens = true,
  className,
}: {
  running?: boolean;
  verbs?: string[];
  showTokens?: boolean;
  className?: string;
}) {
  const prefersReduced = usePrefersReducedMotion();
  const [glyph, setGlyph] = React.useState(0);
  const [verbIdx, setVerbIdx] = React.useState(0);
  const [secs, setSecs] = React.useState(0);

  React.useEffect(() => {
    if (!running || prefersReduced) return;
    const id = setInterval(() => setGlyph((g) => (g + 1) % GLYPHS.length), 110);
    return () => clearInterval(id);
  }, [running, prefersReduced]);

  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  React.useEffect(() => {
    if (!running) return;
    // Verbs change slowly, like the real thing — not every second.
    const id = setInterval(() => setVerbIdx((v) => (v + 1) % verbs.length), 5200);
    return () => clearInterval(id);
  }, [running, verbs.length]);

  if (!running) return null;

  const verb = verbs[verbIdx % verbs.length];
  const tokens = showTokens ? ` · ↑ ${Math.max(0, secs * 137)} tokens` : "";

  return (
    <div
      role="status"
      aria-live="polite"
      className={className}
      style={{
        fontFamily: "var(--font-geist-mono, ui-monospace, monospace)",
        fontSize: 13,
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <style>{`
        .cw-verb {
          background-image: linear-gradient(100deg, ${CLAUDE} 43%, ${HILITE} 50%, ${CLAUDE} 57%);
          background-size: 200% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          -webkit-text-fill-color: transparent;
          animation: cw-shine 2.8s linear infinite;
        }
        @keyframes cw-shine {
          from { background-position: 100% 0; }
          to   { background-position: -100% 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .cw-verb {
            animation: none;
            background-image: none;
            color: ${CLAUDE};
            -webkit-text-fill-color: ${CLAUDE};
          }
        }
      `}</style>
      <span aria-hidden style={{ color: CLAUDE, width: "1ch", display: "inline-block" }}>
        {prefersReduced ? "✳" : GLYPHS[glyph]}
      </span>
      <span className="cw-verb">{verb}…</span>
      <span style={{ color: DIM }}>
        ({secs}s{tokens} · esc to interrupt)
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

// ---- inlined from brainless/claude-prompt ----

/**
 * ClaudePrompt — Claude Code's input composer.
 *
 * Dual CSS rules around a real text input (❯ prefix), effort chip above, and a
 * mode line below. Mode colors/glyphs match shift+tab captures:
 *   auto          ⏵⏵ gold
 *   manual        ⏸  gray
 *   accept-edits  ⏵⏵ lavender
 *   plan          ⏸  teal
 *
 * Effort chips match `/effort` captures (glyph fills as effort rises):
 *   low ○ · medium ◐ · high ● · xhigh ◉ · max ◈ · ultracode ✦
 * Ultracode also paints the prompt rules as a rainbow cycle.
 */
export type ClaudeMode = "auto" | "manual" | "accept-edits" | "plan";

export type ClaudeEffort =
  | "low"
  | "medium"
  | "high"
  | "xhigh"
  | "max"
  | "ultracode";

const FG = "#c0caf5";
const GRAY = "#949494";
const RULE = "#808080"; // 38;5;244

/** Ultracode prompt-rule cycle from live captures (38;5;146→182→210→216→222→151). */
const ULTRACODE_RAINBOW =
  "linear-gradient(90deg,#afafd7,#d7afd7,#ff87af,#ffaf87,#ffd787,#afd787,#afafd7)";

const MODES: Record<
  ClaudeMode,
  { glyph: string; label: string; color: string; hint: string }
> = {
  auto: {
    glyph: "⏵⏵",
    label: "auto mode on",
    color: "#ffd700", // 38;5;220
    hint: "(shift+tab to cycle) · ← for agents",
  },
  manual: {
    glyph: "⏸",
    label: "manual mode on",
    color: GRAY,
    hint: "· ? for shortcuts · ← for agents",
  },
  "accept-edits": {
    glyph: "⏵⏵",
    label: "accept edits on",
    color: "#afafd7", // 38;5;147
    hint: "(shift+tab to cycle) · ← for agents",
  },
  plan: {
    glyph: "⏸",
    label: "plan mode on",
    color: "#5fafaf", // 38;5;73
    hint: "(shift+tab to cycle) · ← for agents",
  },
};

const EFFORTS: Record<
  ClaudeEffort,
  { glyph: string; label: string; rainbow?: boolean }
> = {
  low: { glyph: "○", label: "low · /effort" },
  medium: { glyph: "◐", label: "medium · /effort" },
  high: { glyph: "●", label: "high · /effort" },
  xhigh: { glyph: "◉", label: "xhigh · /effort" },
  max: { glyph: "◈", label: "max · /effort" },
  ultracode: {
    glyph: "✦",
    label: "ultracode · xhigh effort + dynamic workflows for maximum thoroughness",
    rainbow: true,
  },
};

export function ClaudePrompt({
  value,
  defaultValue = "",
  onChange,
  onKeyDown,
  placeholder = "",
  mode = "auto",
  effort = "xhigh",
  className,
  inputClassName,
}: {
  value?: string;
  defaultValue?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  placeholder?: string;
  mode?: ClaudeMode;
  /** Effort chip above the prompt. Pass `false` to hide. */
  effort?: ClaudeEffort | false;
  className?: string;
  inputClassName?: string;
}) {
  const m = MODES[mode];
  const e = effort === false ? null : EFFORTS[effort];
  const controlled = value !== undefined;
  const rainbow = Boolean(e?.rainbow);

  return (
    <div className={cn("min-w-0 font-mono text-[13px] leading-[1.6]", className)}>
      {e ? (
        <div
          className="flex justify-end px-1 pb-1 text-[12px]"
          style={{ color: GRAY }}
        >
          <span className="min-w-0 break-words text-right">
            <span aria-hidden>{e.glyph}</span> {e.label}
          </span>
        </div>
      ) : null}

      <div
        className="flex min-w-0 items-center gap-0 border-y py-0.5"
        style={
          rainbow
            ? {
                borderImageSource: ULTRACODE_RAINBOW,
                borderImageSlice: 1,
                borderTopWidth: 1,
                borderBottomWidth: 1,
                borderTopStyle: "solid",
                borderBottomStyle: "solid",
              }
            : { borderColor: RULE }
        }
      >
        <span aria-hidden className="shrink-0 pl-0 pr-0" style={{ color: FG }}>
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
            "term-input min-w-0 flex-1 bg-transparent py-0.5 pl-[1ch] outline-none placeholder:text-[#565f89]",
            inputClassName,
          )}
          style={{ color: FG, caretColor: FG, caretShape: "block" } as React.CSSProperties}
        />
      </div>

      <div className="mt-1.5 min-w-0 break-words px-1 text-[12px]">
        <span style={{ color: m.color }}>
          <span aria-hidden>{m.glyph} </span>
          {m.label}
        </span>
        {m.hint ? <span style={{ color: GRAY }}> {m.hint}</span> : null}
      </div>
    </div>
  );
}

// ---- inlined from brainless/claude-todo-list ----

/**
 * ClaudeTodoList — Claude Code's task list (TaskCreate / TaskUpdate).
 *
 * Capture grammar (v2.1.207), with one intentional deviation: icons stay in a
 * single column. Real Claude puts `  ⎿\u00a0` before the first ✔ (space + nbsp),
 * which shoves that check a cell right of a natural `⎿ ` pairing — we use a
 * single space after ⎿ so ✔ / ◼ / ◻ line up.
 *
 *   ⎿ ✔ done     (green + strikethrough)
 *     ◼ active   (terracotta + bold)
 *     ◻ pending  (default foreground)
 */
export type Todo = {
  label: string;
  status: "done" | "active" | "todo";
};

const DONE = "#87d787"; // 38;5;114
const ACTIVE = "#d78787"; // 38;5;174 — Claude terracotta
const DIM_CLAUDE_TODO_LIST = "#949494"; // 38;5;246

const ICON: Record<Todo["status"], string> = {
  done: "✔",
  active: "◼",
  todo: "◻",
};

export function ClaudeTodoList({
  todos,
  className,
}: {
  todos: Todo[];
  className?: string;
}) {
  return (
    <ol className={cn("font-mono text-[13px] leading-[1.6]", className)}>
      {todos.map((t, i) => {
        const iconColor =
          t.status === "done"
            ? DONE
            : t.status === "active"
              ? ACTIVE
              : undefined;

        return (
          <li key={i} className="whitespace-pre">
            {/*
              First row: "  ⎿ " then icon. Later rows: four spaces so the
              icon column lines up under ✔ (no capture-style nbsp jump).
            */}
            <span aria-hidden style={{ color: DIM_CLAUDE_TODO_LIST }}>
              {i === 0 ? "  ⎿ " : "    "}
            </span>
            <span aria-hidden style={{ color: iconColor }}>
              {ICON[t.status]}{" "}
            </span>
            <span
              className={cn(
                t.status === "done" && "line-through",
                t.status === "active" && "font-semibold",
              )}
              style={{
                color: t.status === "done" ? DIM_CLAUDE_TODO_LIST : undefined,
              }}
            >
              {t.label}
              <span className="sr-only">
                {" "}
                ({t.status === "done"
                  ? "completed"
                  : t.status === "active"
                    ? "in progress"
                    : "pending"})
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// ---- main ----

/**
 * PiedPiperOnboarding — an interactive sign-up flow built from brainless
 * components. A Claude-style header with a terminal Pied Piper logo, typed
 * assistant lines, thinking between turns, and the real ❯ composer for input.
 */

const GREEN = "#39b54a";
const GREEN_DIM = "#2a8a38";
const GRAY_MAIN = "#949494";
const FG_MAIN = "#c0caf5";

// Side-view flute / pipe — Silicon Valley Pied Piper, as a 1-bit terminal sprite.
const LOGO_BITS = [
  "000000001111000000",
  "000000111111110000",
  "000011111111111100",
  "001111010101011110",
  "011111111111111111",
  "001111010101011110",
  "000011111111111100",
  "000000111111110000",
  "000000001111000000",
];

function PiedPiperLogo({
  scale = 3.5,
  color = GREEN,
  className,
}: {
  scale?: number;
  color?: string;
  className?: string;
}) {
  const w = LOGO_BITS[0].length;
  const h = LOGO_BITS.length;
  const PH = 2.2;
  const rects: React.ReactElement[] = [];
  LOGO_BITS.forEach((row, y) => {
    let x = 0;
    while (x < w) {
      if (row[x] === "1") {
        let end = x;
        while (end < w && row[end] === "1") end += 1;
        rects.push(
          <rect key={`${x}-${y}`} x={x} y={y * PH} width={end - x} height={PH} />,
        );
        x = end;
      } else {
        x += 1;
      }
    }
  });
  return (
    <svg
      aria-hidden
      width={w * scale}
      height={h * PH * scale}
      viewBox={`0 0 ${w} ${h * PH}`}
      shapeRendering="crispEdges"
      fill={color}
      className={className}
    >
      {rects}
    </svg>
  );
}

function PiedPiperHeader({ className }: { className?: string }) {
  return (
    <fieldset
      className={cn(
        "rounded-[6px] border px-4 pb-3.5 pt-1 font-mono text-[13px] leading-[1.5]",
        className,
      )}
      style={{ borderColor: GREEN, color: FG_MAIN }}
    >
      <legend className="px-2" style={{ color: GREEN }}>
        Pied Piper <span style={{ color: GRAY_MAIN }}>v3.1.4</span>
      </legend>

      <div className="grid gap-4 sm:grid-cols-[1fr_1px_1.1fr]">
        <div className="flex flex-col items-center gap-2 py-1 text-center">
          <div className="font-semibold">Welcome to Pied Piper</div>
          <PiedPiperLogo className="my-1.5" />
          <div className="space-y-0.5" style={{ color: GRAY_MAIN }}>
            <div>compression · middle-out</div>
            <div>onboarding · new account</div>
          </div>
        </div>

        <div
          aria-hidden
          className="hidden sm:block"
          style={{ background: `${GREEN}55` }}
        />

        <div className="min-w-0 space-y-1">
          <div className="font-semibold" style={{ color: GREEN }}>
            Tips for getting started
          </div>
          <div className="truncate">Tell us your name</div>
          <div className="truncate">Say what you&apos;re looking for</div>
          <div className="my-1.5 h-px" style={{ background: GREEN }} />
          <div className="font-semibold" style={{ color: GREEN }}>
            What&apos;s new
          </div>
          <div className="truncate">Middle-out compression is live</div>
          <div className="truncate">Sign-up now fits in one turn</div>
          <div className="truncate italic" style={{ color: GRAY_MAIN }}>
            /release-notes for more
          </div>
        </div>
      </div>
    </fieldset>
  );
}

type Phase =
  | "greeting"
  | "await-name"
  | "think-name"
  | "ask-looking"
  | "await-looking"
  | "think-looking"
  | "done"
  | "complete";

type ChatLine =
  | { kind: "assistant"; text: string; typing?: boolean }
  | { kind: "user"; text: string };

function useTypewriter(
  text: string,
  active: boolean,
  ms = 22,
): { displayed: string; done: boolean } {
  const [displayed, setDisplayed] = React.useState("");
  const prefersReduced = usePrefersReducedMotion_MAIN();

  React.useEffect(() => {
    if (!active) return;
    if (prefersReduced) {
      setDisplayed(text);
      return;
    }
    setDisplayed("");
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, ms);
    return () => clearInterval(id);
  }, [text, active, ms, prefersReduced]);

  const done = active && displayed.length >= text.length;
  return { displayed, done };
}

function usePrefersReducedMotion_MAIN() {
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

function todosFor(phase: Phase, name: string): Todo[] {
  const named = name.trim() || "your name";
  const askName: Todo["status"] =
    phase === "greeting" || phase === "await-name"
      ? "active"
      : "done";
  const askLooking: Todo["status"] =
    phase === "ask-looking" || phase === "await-looking" || phase === "think-name"
      ? "active"
      : phase === "greeting" || phase === "await-name"
        ? "todo"
        : "done";
  const finish: Todo["status"] =
    phase === "think-looking" || phase === "done"
      ? "active"
      : phase === "complete"
        ? "done"
        : "todo";

  return [
    { label: `Collect ${named === "your name" ? "a name" : named}`, status: askName },
    { label: "Learn what they're looking for", status: askLooking },
    { label: "Create the account", status: finish },
  ];
}

/**
 * PiedPiperOnboarding — interactive demo block.
 */
export function PiedPiperOnboarding() {
  const [phase, setPhase] = React.useState<Phase>("greeting");
  const [lines, setLines] = React.useState<ChatLine[]>([]);
  const [name, setName] = React.useState("");
  const [lookingFor, setLookingFor] = React.useState("");
  const [draft, setDraft] = React.useState("");
  const rootRef = React.useRef<HTMLDivElement>(null);

  const greeting = "Hey — what's your name?";
  const followUp = React.useMemo(() => {
    const first = name.trim().split(/\s+/)[0] || "friend";
    return `Nice to meet you, ${first}. And what are you looking for?`;
  }, [name]);
  const finale = React.useMemo(() => {
    const first = name.trim().split(/\s+/)[0] || "friend";
    const want = lookingFor.trim() || "something great";
    return `You're in, ${first}. We've got you down for "${want}". Welcome to Pied Piper — compression so good, it feels illegal.`;
  }, [name, lookingFor]);

  const typingText =
    phase === "greeting"
      ? greeting
      : phase === "ask-looking"
        ? followUp
        : phase === "done"
          ? finale
          : "";

  const { displayed, done: typed } = useTypewriter(
    typingText,
    phase === "greeting" || phase === "ask-looking" || phase === "done",
  );

  // Commit typed lines into the transcript, then wait for input / finish.
  React.useEffect(() => {
    if (!typed) return;

    const commit = (text: string, next: Phase) => {
      setLines((prev) => {
        const last = prev[prev.length - 1];
        if (last?.kind === "assistant" && last.text === text) return prev;
        return [...prev, { kind: "assistant", text }];
      });
      setPhase(next);
    };

    if (phase === "greeting") commit(greeting, "await-name");
    else if (phase === "ask-looking") commit(followUp, "await-looking");
    else if (phase === "done") commit(finale, "complete");
  }, [typed, phase, greeting, followUp, finale]);

  // Thinking delays.
  React.useEffect(() => {
    if (phase !== "think-name" && phase !== "think-looking") return;
    const ms = 1400 + Math.random() * 600;
    const id = setTimeout(() => {
      if (phase === "think-name") setPhase("ask-looking");
      else setPhase("done");
    }, ms);
    return () => clearTimeout(id);
  }, [phase]);

  // Focus the composer when waiting for input — never scroll the page.
  React.useEffect(() => {
    if (phase !== "await-name" && phase !== "await-looking" && phase !== "complete") {
      return;
    }
    const input = rootRef.current?.querySelector<HTMLInputElement>(
      'input[aria-label="Prompt"]',
    );
    input?.focus({ preventScroll: true });
  }, [phase]);

  function submit() {
    const value = draft.trim();
    if (!value && phase !== "complete") return;

    if (phase === "await-name") {
      setName(value);
      setLines((prev) => [...prev, { kind: "user", text: value }]);
      setDraft("");
      setPhase("think-name");
      return;
    }

    if (phase === "await-looking") {
      setLookingFor(value);
      setLines((prev) => [...prev, { kind: "user", text: value }]);
      setDraft("");
      setPhase("think-looking");
      return;
    }

    if (phase === "complete") {
      setPhase("greeting");
      setLines([]);
      setName("");
      setLookingFor("");
      setDraft("");
    }
  }

  const waiting =
    phase === "await-name" || phase === "await-looking" || phase === "complete";
  const thinking = phase === "think-name" || phase === "think-looking";
  const showTyping =
    phase === "greeting" || phase === "ask-looking" || phase === "done";

  const placeholder =
    phase === "await-name"
      ? "your name"
      : phase === "await-looking"
        ? "e.g. lossless video compression"
        : phase === "complete"
          ? "press enter to restart"
          : "";

  return (
    <div
      ref={rootRef}
      className="space-y-3 font-mono text-[13px] leading-[1.6]"
      style={{ color: FG_MAIN }}
    >
      <PiedPiperHeader />

      <ClaudeTodoList todos={todosFor(phase, name)} />

      <div className="space-y-3 pt-1">
        {lines.map((line, i) =>
          line.kind === "user" ? (
            <ClaudeMessage key={i} role="user">
              {line.text}
            </ClaudeMessage>
          ) : (
            <ClaudeMessage key={i}>{line.text}</ClaudeMessage>
          ),
        )}

        {showTyping ? (
          <ClaudeMessage>
            {displayed}
            {!typed ? (
              <span
                aria-hidden
                className="ml-0.5 inline-block w-[0.55ch] animate-pulse"
                style={{
                  background: GREEN,
                  height: "1.1em",
                  verticalAlign: "text-bottom",
                }}
              />
            ) : null}
          </ClaudeMessage>
        ) : null}

        {thinking ? (
          <ClaudeThinking
            verbs={
              phase === "think-name"
                ? ["Remembering", "Indexing", "Noodling"]
                : ["Compressing", "Provisioning", "Conjuring"]
            }
            showTokens={false}
          />
        ) : null}
      </div>

      <div className="pt-2">
        <ClaudePrompt
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (waiting) submit();
            }
          }}
          placeholder={placeholder}
          mode="auto"
          effort={false}
          className={cn(!waiting && "pointer-events-none opacity-50")}
        />
      </div>

      {phase === "complete" ? (
        <div className="pt-1 text-[12px]" style={{ color: GREEN_DIM }}>
          ✓ account created · press enter to run it again
        </div>
      ) : null}
    </div>
  );
}

export default PiedPiperOnboarding;
