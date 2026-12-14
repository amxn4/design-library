/**
 * Badge — adapted from may-ui (https://github.com/adit-firdaus/may-ui)
 *
 * MIT License
 *
 * Copyright (c) 2026 Adit Firdaus
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * This adaptation inlines the handful of may-ui internals the component
 * depends on (cx, useReducedMotion, the spring-token vocabulary) so it has no
 * runtime dependency on the rest of the may-ui package. API, behavior, and
 * visual design are unchanged. All demo data below is synthetic placeholder
 * content — no third-party names, logos, or real user data.
 */
import type { HTMLAttributes, ReactNode } from "react";
import { useEffect, useRef, useSyncExternalStore } from "react";

/** Join truthy class names. (inlined from may-ui's utils/cx) */
function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/* ------------------------------------------------------------------ *
 * Inlined from may-ui's hooks/useReducedMotion — one MediaQueryList for
 * the page, resolved lazily so nothing touches `window` during SSR.
 * ------------------------------------------------------------------ */
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
let reducedMotionList: MediaQueryList | null = null;

function reducedMotionMedia(): MediaQueryList | null {
  if (reducedMotionList) return reducedMotionList;
  if (typeof window === "undefined" || !window.matchMedia) return null;
  return (reducedMotionList = window.matchMedia(REDUCED_MOTION_QUERY));
}

function subscribeReducedMotion(onChange: () => void): () => void {
  const mq = reducedMotionMedia();
  if (!mq) return () => {};
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const getReducedMotionSnapshot = () => reducedMotionMedia()?.matches ?? false;

/** Whether the user has asked for reduced motion. */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );
}

/* ------------------------------------------------------------------ *
 * Inlined from may-ui's motion/springs — the vocabulary for handing a
 * named spring curve to the Web Animations API.
 * ------------------------------------------------------------------ */
const spring = (name: "snappy" | "smooth" | "bouncy" | "playful") =>
  `var(--may-spring-${name})`;

const duration = {
  instant: 80,
  fast: 150,
  settle: 340,
  sheetIn: 500,
  sheetOut: 300,
  follow: 90,
} as const;

/** Resolve a curve token to its computed value, for WAAPI (which needs a real string). */
function resolveCurve(el: Element, token: string): string {
  const name = token.match(/var\((--[\w-]+)\)/)?.[1];
  if (!name) return token;
  const value = getComputedStyle(el).getPropertyValue(name).trim();
  return value || "ease-out";
}

/* Shared design-system types, inlined from may-ui's types.ts (only the two this component needs). */
type MayTone = "tint" | "neutral" | "success" | "warning" | "danger";
type MaySize = "xs" | "sm" | "md" | "lg";

/**
 * `tinted` is a wash of the tone carrying tone-coloured text — the weight iOS
 * uses inline next to a label. `solid` is the tone as a fill, for the one
 * badge on screen that has to be seen from across the room.
 */
export type BadgeVariant = "tinted" | "solid";

/** A badge annotates something else, so it never reaches the `lg` control rung's neighbour `xs`. */
export type BadgeSize = Exclude<MaySize, "xs">;

export interface BadgeProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  "children"
> {
  children?: ReactNode;
  /** @default 'tinted' */
  variant?: BadgeVariant;
  /** @default 'tint' */
  tone?: MayTone;
  /** @default 'sm' */
  size?: BadgeSize;
  /** Leading status dot. With no label the badge collapses to the dot alone. */
  dot?: boolean;
  /**
   * Notification-count shape: circular at one digit, growing into a pill as
   * digits are added. Takes precedence over `children`.
   */
  count?: number;
  /** Counts above this render as `${max}+`. @default 99 */
  max?: number;
}

/**
 * A status pill.
 *
 * The count shape is the interesting one. iOS badges *pop* when the number
 * changes — the badge jumps oversized and springs back — and that motion is
 * how you notice a count moved without watching for it. It is driven from a
 * ref rather than a CSS class because a class-toggle cannot restart an
 * animation that is already at rest without a second frame of bookkeeping.
 */
export function Badge({
  children,
  variant = "tinted",
  tone = "tint",
  size = "sm",
  dot = false,
  count,
  max = 99,
  className,
  "aria-label": ariaLabel,
  ...rest
}: BadgeProps) {
  const isCount = count !== undefined;
  const dotOnly = dot && !isCount && children == null;
  /*
   * A dot-only badge renders an empty span. `aria-label` is PROHIBITED on a
   * generic element — a nameless role cannot take a name, and axe flags it as
   * a serious aria-prohibited-attr failure — so the label was being dropped by
   * the very readers it was written for. `img` is the role for a graphic that
   * carries meaning through a text alternative, which is exactly what a
   * coloured dot labelled "Unread" is.
   */
  const named = dotOnly && ariaLabel !== undefined;
  const rootRef = useRef<HTMLSpanElement>(null);
  const previousCount = useRef(count);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = rootRef.current;
    if (count === undefined || previousCount.current === count) return;
    previousCount.current = count;
    // A pop the user did not ask for is noise, so it only ever plays on a
    // change — never on first paint, and never under reduced motion.
    if (!el || reducedMotion || typeof el.animate !== "function") return;
    el.animate([{ transform: "scale(1.34)" }, { transform: "scale(1)" }], {
      duration: duration.settle,
      // The spring overshoots past 1, so the badge settles with a second,
      // smaller bounce — the same curve every press in the system rides.
      easing: resolveCurve(el, spring("bouncy")),
    });
  }, [count, reducedMotion]);

  return (
    <span
      {...rest}
      ref={rootRef}
      data-slot="badge"
      data-variant={variant}
      data-tone={tone}
      data-size={size}
      data-shape={isCount ? "count" : undefined}
      role={named ? "img" : undefined}
      aria-label={ariaLabel}
      className={cx(
        "may-badge",
        isCount && "may-badge--count",
        dotOnly && "may-badge--dot-only",
        className,
      )}
    >
      {dot && !dotOnly && !isCount && (
        <span className="may-badge__dot" aria-hidden />
      )}
      {isCount ? (count > max ? `${max}+` : count) : children}
    </span>
  );
}

export default Badge;
