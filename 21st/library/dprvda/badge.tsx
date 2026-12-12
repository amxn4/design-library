"use client";

import { useComponentDefaults } from "../../runtime/appearance";
import type { BadgeDefaults } from "./defaults";
export type { BadgeDefaults } from "./defaults";

import type { CSSProperties, HTMLAttributes, PointerEvent, ReactNode, Ref } from "react";
import { cn } from "../../lib/utils";
import styles from "./badge.module.css";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";
export type BadgeSize = "sm" | "md";

export interface BadgeClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the dot part; no override by default. */
  dot?: string;
  /** Classes for the label part; no override by default. */
  label?: string;
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Semantic colour; pair it with a word or icon (colour is never the only signal). */
  tone?: BadgeTone;
  /** Height 20 / 22 px. */
  size?: BadgeSize;
  /** A leading icon element. */
  icon?: ReactNode;
  /** A leading status dot in the tone colour, instead of an icon. */
  dot?: boolean;
  /** A category's own colour, for a label the user matches across places (a card's "Billing" and the filter that
   *  shows it): a dot in it before the word, ringed in the badge's ink so a pale or dark colour reads on any surface.
   *  Take it from `identity(i, n)` in `@/lib/tone`, never a status tone. Omitted by default: no dot. */
  color?: string;
  /** With `color`, the pill takes a light tint of it as well (the word stays in ink). Default false: a neutral pill. */
  tint?: boolean;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLSpanElement>;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: BadgeClassNames;
}

/** A short label for status, category or count; a category the user matches across places takes `color` (a dot,
 *  optionally a tint, from the identity ramp). A tone that changes (Pending → Paid) eases its colours in place;
 *  nothing else moves, so it costs nothing in a dense table. In a cell too narrow for it, the label ends in "…" and the
 *  whole label shows on hover. Reads scoped presentation defaults. A look may outline it (pop makes it a sticker). */
export function Badge({
  tone: toneProp,
  size: sizeProp,
  icon,
  dot = false,
  color,
  tint = false,
  className,
  classNames,
  children,
  ref,
  onPointerEnter,
  ...props
}: BadgeProps) {
  const scopeDefaults = useComponentDefaults<BadgeDefaults>("badge", ["tone", "size"]);
  const tone = toneProp ?? scopeDefaults.tone ?? "neutral";
  const size = sizeProp ?? scopeDefaults.size ?? "md";

  // a label cut by a narrow cell names itself on hover; nothing is measured until someone points at it
  const nameIfCut = (e: PointerEvent<HTMLSpanElement>) => {
    onPointerEnter?.(e);
    const label = e.currentTarget.querySelector<HTMLElement>("[data-slot=badge-label]");
    if (!label || props.title !== undefined) return;
    e.currentTarget.title = label.scrollWidth > label.clientWidth + 1 ? (label.textContent ?? "") : "";
  };
  return (
    <span
      ref={ref}
      data-slot="badge"
      data-tone={tone}
      data-color={color ? (tint ? "tint" : "dot") : undefined}
      onPointerEnter={nameIfCut}
      {...props}
      style={color ? ({ "--_label-color": color, ...props.style } as CSSProperties) : props.style}
      className={cn(
        styles.root,
        size === "sm" && styles.sm,
        tone !== "neutral" && styles[tone],
        classNames?.root,
        className,
      )}
    >
      {(dot || (color && !icon)) && (
        <span data-slot="badge-dot" aria-hidden className={cn(styles.dot, classNames?.dot)} />
      )}
      {icon}
      {children != null && children !== false && (
        <span data-slot="badge-label" className={cn(styles.label, classNames?.label)}>
          {children}
        </span>
      )}
    </span>
  );
}

export default Badge;
