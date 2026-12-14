"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "framer-motion";

/* Liro System · Typewriter. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */


/* ======================================================== typewriter == */

/* ==========================================================================
   Typewriter / Text Generate

   Text that types itself out, or arrives word by word out of a blur, the
   way a model's answer streams in. Give it several lines to cycle through.

     <Typewriter as="h1" text="Contracts signed before the meeting ends." />
     <Typewriter text={["for sales teams.", "for landlords.", "for agencies."]} loop />
     <Typewriter mode="fade-words" text={answer} speed={60} />

   The decisions inside it:

   - The whole text is in the page from the first render, for search
     engines and screen readers, as the element's accessible text; the
     animation is drawn over it and hidden from assistive tech. Nobody
     hears a sentence one letter at a time.
   - The space the text will take is held from the start (the untyped part
     is there, invisible), so a heading that types out never pushes the
     page down line by line.
   - `startOnView` waits until it scrolls into view, so text below the fold
     has not finished before anyone gets there.
   - When cycling, it deletes faster than it types and pauses on each line
     long enough to read it.
   - Reduced motion shows the finished text (the first line, when there
     are several) and stays still.
   ========================================================================== */

export interface TypewriterProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The text, or several lines to cycle through. */
  text: string | string[];
  /** "type" letter by letter, or "fade-words" word by word out of a blur. Default "type". */
  mode?: "type" | "fade-words";
  /** Milliseconds per letter (type) or per word (fade-words). Default 45 or 70. */
  speed?: number;
  /** Start again after the last line. Default true for several lines, false for one. */
  loop?: boolean;
  /** A blinking caret after the text while typing. Default true in type mode. */
  cursor?: boolean;
  /** Wait until it scrolls into view. Default true. */
  startOnView?: boolean;
  /** The element to render, e.g. "h1" or "p". Default "span". */
  as?: React.ElementType;
  /** Milliseconds a finished line stays before it is deleted. Default 1600. */
  pause?: number;
}

export const Typewriter = React.forwardRef<HTMLElement, TypewriterProps>(function Typewriter(
  { text, mode = "type", speed, loop, cursor, startOnView = true, as: Tag = "span", pause = 1600, className, style, ...rest },
  ref,
) {
  const reduce = useReducedMotion();
  const lines = Array.isArray(text) ? text : [text];
  const cycling = lines.length > 1;
  const repeat = loop ?? cycling;
  const showCaret = cursor ?? mode === "type";
  const per = speed ?? (mode === "type" ? 45 : 70);

  const [started, setStarted] = React.useState(!startOnView);
  const [line, setLine] = React.useState(0);
  const [n, setN] = React.useState(0);
  const [deleting, setDeleting] = React.useState(false);
  const host = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (!startOnView || reduce) return;
    const el = host.current;
    if (!el || typeof IntersectionObserver === "undefined") return setStarted(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setStarted(true), io.disconnect()), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [startOnView, reduce]);

  const current = lines[line] ?? "";
  const units = mode === "type" ? current.length : current.split(/(\s+)/).filter((w) => w.trim()).length;

  React.useEffect(() => {
    if (!started || reduce) return;
    if (!deleting && n < units) {
      const t = setTimeout(() => setN((x) => x + 1), mode === "type" ? per * (0.7 + Math.random() * 0.6) : per);
      return () => clearTimeout(t);
    }
    if (!deleting && n >= units) {
      const lastLine = line === lines.length - 1;
      if (!cycling && !repeat) return;
      if (lastLine && !repeat) return;
      const t = setTimeout(() => (mode === "type" ? setDeleting(true) : (setN(0), setLine((l) => (l + 1) % lines.length))), pause);
      return () => clearTimeout(t);
    }
    if (deleting && n > 0) {
      const t = setTimeout(() => setN((x) => x - 1), per * 0.45);
      return () => clearTimeout(t);
    }
    if (deleting && n === 0) {
      const t = setTimeout(() => {
        setDeleting(false);
        setLine((l) => (l + 1) % lines.length);
      }, 240);
      return () => clearTimeout(t);
    }
  }, [started, reduce, n, units, deleting, line, lines.length, cycling, repeat, per, pause, mode]);

  /* Restart when the text itself changes. */
  const key = lines.join("\u0000");
  React.useEffect(() => {
    setLine(0);
    setN(0);
    setDeleting(false);
  }, [key]);

  const setRef = (el: HTMLElement | null) => {
    host.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el;
  };

  const full = cycling ? lines.join(" ") : current;
  const typing = started && !reduce && (n < units || deleting);

  let visual: React.ReactNode;
  if (reduce) visual = lines[0];
  else if (mode === "type") {
    visual = (
      <>
        <span>{current.slice(0, n)}</span>
        {showCaret && (
          <span
            aria-hidden
            className={cn("ml-[0.04em] inline-block h-[1em] w-[0.07em] min-w-[2px] translate-y-[0.12em] bg-current", !typing && "motion-safe:animate-[liro-caret_1.1s_steps(1)_infinite]")}
          />
        )}
        {!cycling && <span className="invisible">{current.slice(n)}</span>}
      </>
    );
  } else {
    let i = 0;
    visual = current.split(/(\s+)/).map((w, k) => {
      if (!w.trim()) return w;
      const shown = i++ < n;
      return (
        <span key={`${line}-${k}`} className={cn("inline-block", shown ? "motion-safe:animate-[liro-word-in_.5s_ease-out_both]" : "invisible")}>
          {w}
        </span>
      );
    });
  }

  return (
    <Tag ref={setRef} {...rest} style={style} className={cn("relative", className)}>
      <span className="sr-only">{full}</span>
      <span aria-hidden>{visual}</span>
    </Tag>
  );
});

export { Typewriter as Component };
export default Typewriter;
