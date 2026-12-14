"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "framer-motion";

/* Liro System · ScrambleText. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */


/* ===================================================== scramble-text == */

/* ==========================================================================
   Scramble / Encrypted Text

   Text that starts as random characters and resolves, left to right, into
   the real words, like a message being decrypted.

     <ScrambleText text="Signed and sealed." trigger="view" />
     <ScrambleText as="span" text="View audit trail" trigger="hover" />

   The decisions inside it:

   - The real text is always the accessible text (a visually hidden copy);
     everything drawn is hidden from assistive tech, so a screen reader
     reads the words once, never the noise.
   - The final text holds its place from the start (invisible underneath),
     so the line does not change width as letters settle; the scramble is
     clipped to that box.
   - Spaces and punctuation stay put while the letters around them
     resolve, so the shape of the sentence is readable straight away.
   - "view" waits until it scrolls into view; "hover" plays on hover and
     on keyboard focus of the element or its parent link.
   - Reduced motion shows the text, no scramble.
   ========================================================================== */

export interface ScrambleTextProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  text: string;
  /** When it plays: once on load, when scrolled into view, or on hover and focus. Default "view". */
  trigger?: "mount" | "view" | "hover";
  /** Milliseconds for the whole text to resolve. Default 1200. */
  duration?: number;
  /** Characters to scramble through. Default letters, digits and a few symbols. */
  charset?: string;
  /** The element to render. Default "span". */
  as?: React.ElementType;
}

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=<>/";

export const ScrambleText = React.forwardRef<HTMLElement, ScrambleTextProps>(function ScrambleText(
  { text, trigger = "view", duration = 1200, charset = CHARS, as: Tag = "span", className, onPointerEnter, onFocus, ...rest },
  ref,
) {
  const reduced = useReducedMotion();
  const host = React.useRef<HTMLElement | null>(null);
  const [shown, setShown] = React.useState<string | null>(null);
  const raf = React.useRef(0);

  const play = React.useCallback(() => {
    if (reduced) return;
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    let lastSwap = 0;
    let noise = "";
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      /* Each letter settles at its own moment, roughly left to right. */
      const settled = t * (text.length + 4) - 4;
      if (now - lastSwap > 45 || !noise) {
        lastSwap = now;
        noise = Array.from(text, (ch) => (/\s|[.,!?;:'"’—–-]/.test(ch) ? ch : charset[Math.floor(Math.random() * charset.length)])).join("");
      }
      setShown(Array.from(text, (ch, i) => (i < settled ? ch : noise[i])).join(""));
      if (t < 1) raf.current = requestAnimationFrame(step);
      else setShown(null);
    };
    raf.current = requestAnimationFrame(step);
  }, [reduced, duration, text, charset]);

  React.useEffect(() => () => cancelAnimationFrame(raf.current), []);

  React.useEffect(() => {
    if (reduced) return;
    if (trigger === "mount") return play();
    if (trigger !== "view") return;
    const el = host.current;
    if (!el || typeof IntersectionObserver === "undefined") return play();
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (play(), io.disconnect()), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [trigger, play, reduced, text]);

  /* Hover: also when a parent link or button is hovered or focused. */
  React.useEffect(() => {
    if (trigger !== "hover") return;
    const parent = host.current?.closest("a, button") as HTMLElement | null;
    if (!parent || parent === host.current) return;
    parent.addEventListener("pointerenter", play);
    parent.addEventListener("focus", play);
    return () => (parent.removeEventListener("pointerenter", play), parent.removeEventListener("focus", play));
  }, [trigger, play]);

  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        host.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el;
      }}
      {...rest}
      onPointerEnter={(e: React.PointerEvent<HTMLElement>) => {
        onPointerEnter?.(e);
        if (trigger === "hover") play();
      }}
      onFocus={(e: React.FocusEvent<HTMLElement>) => {
        onFocus?.(e);
        if (trigger === "hover") play();
      }}
      className={cn("relative inline-block", className)}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden className="relative">
        <span className={cn(shown !== null && "invisible")}>{text}</span>
        {shown !== null && <span className="absolute inset-0 overflow-hidden whitespace-pre-wrap">{shown}</span>}
      </span>
    </Tag>
  );
});

export { ScrambleText as Component };
export default ScrambleText;
