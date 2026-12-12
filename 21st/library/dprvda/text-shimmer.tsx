"use client";

import { useMessages } from "../../runtime/localization";
import type { Translator } from "../../runtime/messages";
import { english } from "./messages";
import { useEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useActive } from "../../hooks/use-active";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { useWidthMorph } from "../../hooks/use-width-morph";
import { useReducedMotionSafe } from "../../hooks/use-reduced-motion-safe";
import { cn } from "../../lib/utils";
import styles from "./text-shimmer.module.css";

export interface TextShimmerClassNames {
  root?: string;
  elapsed?: string;
}

export interface TextShimmerProps {
  children: string;
  /** While work runs a calm band of light crosses the words; false shows plain text. Default true. */
  running?: boolean;
  /** Seconds per pass. Default 2. */
  duration?: number;
  /** After two seconds of work, how long it has taken ("· 12s"), counted while it runs and kept when it stops. */
  elapsed?: boolean;
  as?: "span" | "div" | "p" | "h2" | "h3" | "h4";
  className?: string;
  id?: string;
  classNames?: TextShimmerClassNames;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

function took(s: number, i18n: Translator<typeof english>, spoken = false) {
  const part = (value: number, unit: "second" | "minute", pad = false) =>
    i18n.number(value, {
      style: "unit",
      unit,
      unitDisplay: spoken ? "long" : "narrow",
      useGrouping: false,
      minimumIntegerDigits: pad && !spoken ? 2 : 1,
    });
  return s < 60
    ? part(s, "second")
    : i18n("durationParts", { minutes: part(Math.floor(s / 60), "minute"), seconds: part(s % 60, "second", true) });
}

/** Ongoing work said in words ("Thinking…", "Syncing"), with a band of light passing across them, in the reading
 *  direction. It costs a background-position animation and stops when it is not running or off screen; when the work
 *  ends the words settle into plain ink instead of snapping, and a screen reader hears the end once. With `elapsed`,
 *  work that takes longer than two seconds says how long. Reduced motion keeps the text still. */
export function TextShimmer({
  children,
  running = true,
  duration = 2,
  elapsed = false,
  as: Tag = "span",
  className,
  id,
  classNames,
  style,
  ref,
}: TextShimmerProps) {
  const i18n = useMessages("text-shimmer", english);
  const host = useRef<HTMLElement>(null);
  const attach = useComposedRef(host, ref);
  const active = useActive(host);
  const tokens = useMotionTokens(host);
  const managedReduced = useReducedMotionSafe();
  const moving = running && !(tokens.reduced || managedReduced);
  // seconds of work: counted once a second while it runs (a timer that ends with the work), kept when it stops
  const [seconds, setSeconds] = useState(0);
  const [wasRunning, setWasRunning] = useState(running);
  // a line that has run stays a status: the region is there before its words change, so the end is read once
  const [ran, setRan] = useState(running);
  if (running !== wasRunning) {
    setWasRunning(running);
    if (running) setSeconds(0);
    if (running && !ran) setRan(true);
  }
  // the room changes shape only at a minute and at ten (· 00s → · 0m 00s → · 00m 00s): there it eases, so the
  // line widens in a glide rather than in one frame; reduced motion and an off-screen line take it at once
  const room = took(seconds < 60 ? 10 : seconds, i18n).replace(/\p{Number}/gu, i18n.number(0));
  const clock = useRef<HTMLSpanElement>(null);
  useWidthMorph(clock, room);
  useEffect(() => {
    if (!elapsed || !running) return;
    const start = Date.now();
    // organism-allow: elapsed-copy -- the count holds its last value once the work stops ("took 12s")
    const tick = window.setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => window.clearInterval(tick);
  }, [elapsed, running]);
  return (
    <Tag
      ref={attach}
      id={id}
      data-slot="text-shimmer"
      data-running={running ? "" : undefined}
      data-moving={moving ? "" : undefined}
      role={running || ran ? "status" : undefined}
      className={cn(
        styles.root,
        moving && "motion-safe:animate-[pui-shimmer_var(--_shimmer)_linear_infinite] rtl:[animation-direction:reverse]",
        classNames?.root,
        className,
      )}
      // the pass length follows the global speed (O1 §14.1)
      style={
        {
          "--_shimmer": `calc(${duration}s * var(--pui-motion-scale, 1) * var(--pui-motion-look, 1))`,
          animationPlayState: active ? "running" : "paused",
          ...style,
        } as CSSProperties
      }
    >
      {children}
      {elapsed && (running || seconds >= 2) && (
        // its own ink, so the band never crosses it; silent while it counts (never announced every second), read
        // once in words when the work ends. The room the time needs ("· 00s") is held from the start of the work, so
        // nothing beside the line moves when the time shows at two seconds or goes from 9s to 10s
        <span ref={clock} data-slot="text-shimmer-elapsed" className={cn(styles.elapsed, classNames?.elapsed)}>
          {/* drawn by CSS from data-room, so the held room adds no words to the line's text */}
          <span aria-hidden className={styles.room} data-room={` · ${room}`} />
          {seconds >= 2 && (
            <span aria-hidden className="animate-enter-fade">
              {" "}
              · {took(seconds, i18n)}
            </span>
          )}
          {!running && seconds >= 2 && (
            <span className="sr-only">, {i18n("took", { duration: took(seconds, i18n, true) })}</span>
          )}
        </span>
      )}
    </Tag>
  );
}

export default TextShimmer;
