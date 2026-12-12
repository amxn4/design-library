"use client";

import { useMemo, useRef, type CSSProperties, type Ref } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { useReducedMotionSafe } from "../../hooks/use-reduced-motion-safe";
import { useWidthMorph } from "../../hooks/use-width-morph";
import { cn } from "../../lib/utils";

export interface TextMorphClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the letter part; no override by default. */
  letter?: string;
}

export interface TextMorphProps {
  /** A short label; when it changes, letters it shares with the old one slide into place and the rest fade. */
  children: string;
  /** HTML element used for the text or container. Defaults to "span". */
  as?: "span" | "div" | "p" | "strong" | "h1" | "h2" | "h3";
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** DOM id on the animated text root; omitted by default. */
  id?: string;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: TextMorphClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLElement>;
}

/** A short label that becomes its next state letter by letter: shared letters glide, new ones arrive, old ones leave,
 *  and the label's width eases with them, so whatever sits after it (a button, a counter) glides instead of jumping.
 *  Reduced motion swaps the text. Assistive tech reads the label once, not the letters. */
export function TextMorph({ children, as = "span", className, classNames, style, ref, id }: TextMorphProps) {
  const host = useRef<HTMLElement>(null);
  const attach = useComposedRef(host, ref);
  const motionTokens = useMotionTokens(host);
  const managedReduced = useReducedMotionSafe();
  const reduced = motionTokens.reduced || managedReduced;
  const Tag = motion[as];
  useWidthMorph(host, reduced ? null : children);
  // key each letter by its character and how many times it has appeared so far, so repeats map in order
  const letters = useMemo(() => {
    const seen: Record<string, number> = {};
    return [...children].map((ch) => {
      seen[ch] = (seen[ch] ?? 0) + 1;
      return { ch, key: `${ch}-${seen[ch]}` };
    });
  }, [children]);
  // a script written right to left is joined letter to letter and can't be split into glyphs: it swaps whole, like
  // reduced motion; everything else keeps its own left-to-right letter order even on a right-to-left page
  const rtlScript = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.test(children);
  if (reduced || rtlScript)
    return (
      <Tag ref={attach} id={id} data-slot="text-morph" className={cn(classNames?.root, className)} style={style}>
        {children}
      </Tag>
    );
  return (
    <Tag
      ref={attach}
      id={id}
      data-slot="text-morph"
      aria-label={children}
      dir="ltr"
      className={cn("inline-flex overflow-x-clip whitespace-pre", classNames?.root, className)}
      style={style}
    >
      <LayoutGroup>
        <AnimatePresence mode="popLayout" initial={false}>
          {letters.map(({ ch, key }) => (
            <motion.span
              key={key}
              aria-hidden
              layout="position"
              // the letters move only when the text changes: a re-render with the same words (a scroll, a resize, a
              // parent's update) leaves them still
              layoutDependency={children}
              data-slot="text-morph-letter"
              className={cn("inline-block", classNames?.letter)}
              initial={{ opacity: 0, filter: `blur(${motionTokens.blur.subtle}px)`, y: 3 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              exit={{ opacity: 0, filter: `blur(${motionTokens.blur.subtle}px)`, y: -3 }}
              transition={motionTokens.spring.morph}
            >
              {ch === " " ? " " : ch}
            </motion.span>
          ))}
        </AnimatePresence>
      </LayoutGroup>
    </Tag>
  );
}

export default TextMorph;
