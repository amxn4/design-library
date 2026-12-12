"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "cn";

export interface TypedLine {
  /** `cmd` lines are typed character by character after the prompt; `out` lines appear whole. */
  type: "cmd" | "out";
  text: string;
  /** Colour of an output line. Default `muted`. */
  tone?: "default" | "muted" | "success" | "error" | "accent";
  /** Symbol before an output line, such as ✓ or →. */
  prefix?: string;
}

export interface TypedLinesProps {
  /** The script to play, in order. */
  lines: TypedLine[];
  /** Prompt shown before each command. Default "$". */
  prompt?: string;
  /** Milliseconds per typed character. Default 50. */
  speed?: number;
  /** Pause before each output line appears, in ms. Default 380. */
  outputDelay?: number;
  /** Pause after a command finishes typing, in ms. Default 500. */
  commandDelay?: number;
  /** Delay before the first line starts, in ms. Default 400. */
  startDelay?: number;
  /** Replay the script after it finishes. Default false. */
  loop?: boolean;
  /** How long the finished script stays on screen before it replays, in ms. Default 2600. */
  hold?: number;
  /** Show a blinking block caret on the active line. Default true. */
  caret?: boolean;
  /** Called once each time the whole script has played. */
  onComplete?: () => void;
  className?: string;
}

const TONES: Record<NonNullable<TypedLine["tone"]>, string> = {
  default: "text-foreground",
  muted: "text-muted-foreground",
  success: "text-emerald-600 dark:text-emerald-400",
  error: "text-red-600 dark:text-red-400",
  accent: "text-blue-600 dark:text-blue-400",
};

const Caret = () => (
  <span
    aria-hidden="true"
    className="typed-lines-caret ml-0.5 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-foreground"
  />
);

/**
 * Plays a terminal-style script: commands are typed one character at a time
 * behind a prompt, output lines appear whole. Reduced motion shows the final state.
 */
export const TypedLines = ({
  lines,
  prompt = "$",
  speed = 50,
  outputDelay = 380,
  commandDelay = 500,
  startDelay = 400,
  loop = false,
  hold = 2600,
  caret = true,
  onComplete,
  className,
}: TypedLinesProps) => {
  const reduce = useReducedMotion();
  // `line` is the line being revealed, `chars` how much of it is typed.
  // `line === -1` is the pause before the script starts.
  const [line, setLine] = useState(-1);
  const [chars, setChars] = useState(0);
  const done = reduce || line >= lines.length;
  // Restart only when the script content changes, not on every new array.
  const script = JSON.stringify(lines);

  useEffect(() => {
    setLine(-1);
    setChars(0);
  }, [script]);

  useEffect(() => {
    if (reduce) return;
    let timer: number;
    if (line === -1) {
      timer = window.setTimeout(() => setLine(0), startDelay);
    } else if (line >= lines.length) {
      if (!loop) return;
      timer = window.setTimeout(() => {
        setLine(-1);
        setChars(0);
      }, hold);
    } else if (lines[line].type === "out") {
      timer = window.setTimeout(() => {
        setLine((l) => l + 1);
        setChars(0);
      }, outputDelay);
    } else if (chars < lines[line].text.length) {
      timer = window.setTimeout(() => setChars((c) => c + 1), speed);
    } else {
      timer = window.setTimeout(() => {
        setLine((l) => l + 1);
        setChars(0);
      }, commandDelay);
    }
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    reduce,
    line,
    chars,
    script,
    loop,
    hold,
    speed,
    outputDelay,
    commandDelay,
    startDelay,
  ]);

  useEffect(() => {
    if (!reduce && line >= lines.length && lines.length > 0) onComplete?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line, lines.length, reduce]);

  const shown = done ? lines.length : Math.max(line, 0);
  const typing = !done && line >= 0 ? lines[line] : undefined;

  return (
    <div className={cn("font-mono text-[13px] leading-relaxed", className)}>
      <style>{`
        @keyframes typed-lines-blink { 50% { opacity: 0; } }
        .typed-lines-caret { animation: typed-lines-blink 1s steps(1) infinite; }
        @media (prefers-reduced-motion: reduce) { .typed-lines-caret { animation: none; } }
      `}</style>
      <div className="sr-only">
        {lines.map((l, i) => (
          <p key={i}>{l.type === "cmd" ? `${prompt} ${l.text}` : l.text}</p>
        ))}
      </div>
      <div aria-hidden="true" className="flex flex-col gap-1">
        {lines.slice(0, shown).map((l, i) => (
          <Row key={i} line={l} prompt={prompt} text={l.text} />
        ))}
        {typing?.type === "cmd" && (
          <Row
            line={typing}
            prompt={prompt}
            text={typing.text.slice(0, chars)}
            caret={caret}
          />
        )}
        {caret && (done || line === -1) && (
          <div className="flex gap-2.5">
            <span className="shrink-0 text-muted-foreground">{prompt}</span>
            <span>
              <Caret />
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

const Row = ({
  line,
  prompt,
  text,
  caret,
}: {
  line: TypedLine;
  prompt: string;
  text: string;
  caret?: boolean;
}) =>
  line.type === "cmd" ? (
    <div className="flex gap-2.5">
      <span className="shrink-0 text-muted-foreground">{prompt}</span>
      <span className="break-all text-foreground">
        {text}
        {caret && <Caret />}
      </span>
    </div>
  ) : (
    <div className={cn("flex gap-2.5", TONES[line.tone ?? "muted"])}>
      {line.prefix && <span className="shrink-0">{line.prefix}</span>}
      <span className="break-all whitespace-pre-wrap">{text}</span>
    </div>
  );

export interface UseTypewriterOptions {
  /** Pause the effect, returning the first phrase. Default true. */
  enabled?: boolean;
  /** Milliseconds per typed character. Default 40. */
  speed?: number;
  /** Milliseconds per deleted character. Default 20. */
  deleteSpeed?: number;
  /** How long a full phrase stays before it is deleted. Default 1800. */
  hold?: number;
}

/**
 * Cycles through phrases by typing and deleting them, for animated placeholders.
 * Returns the current text. With reduced motion it returns the first phrase.
 */
export const useTypewriter = (
  phrases: string[],
  {
    enabled = true,
    speed = 40,
    deleteSpeed = 20,
    hold = 1800,
  }: UseTypewriterOptions = {},
) => {
  const reduce = useReducedMotion();
  const [text, setText] = useState(phrases[0] ?? "");
  const key = phrases.join("\u0000");

  useEffect(() => {
    if (!enabled || reduce || phrases.length === 0) {
      setText(phrases[0] ?? "");
      return;
    }
    let index = 0;
    let char = 0;
    let deleting = false;
    let timer: number;
    const tick = () => {
      const current = phrases[index];
      if (!deleting) {
        char += 1;
        setText(current.slice(0, char));
        if (char >= current.length) {
          deleting = true;
          timer = window.setTimeout(tick, hold);
          return;
        }
        timer = window.setTimeout(tick, speed);
      } else {
        char -= 1;
        setText(current.slice(0, Math.max(char, 0)));
        if (char <= 0) {
          deleting = false;
          index = (index + 1) % phrases.length;
          timer = window.setTimeout(tick, 300);
          return;
        }
        timer = window.setTimeout(tick, deleteSpeed);
      }
    };
    setText("");
    timer = window.setTimeout(tick, 500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, reduce, speed, deleteSpeed, hold]);

  return text;
};
