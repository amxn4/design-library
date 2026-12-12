"use client";

import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useRef, type ComponentProps, type CSSProperties, type ReactNode, type Ref } from "react";
import { AnimatePresence, LazyMotion, m } from "motion/react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useHeightMorph } from "../../hooks/use-height-morph";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { useReducedMotionSafe } from "../../hooks/use-reduced-motion-safe";
import { useActive } from "../../hooks/use-active";
import { cn } from "../../lib/utils";

// Motion's animation features arrive in a deferred chunk; the swap is instant until they land.
const features = () => import("./motion-features").then((module) => module.default);

export interface SkeletonClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the placeholder part; no override by default. */
  placeholder?: string;
  /** Classes for the avatar part; no override by default. */
  avatar?: string;
  /** Classes for the lines part; no override by default. */
  lines?: string;
  /** Classes for the line part; no override by default. */
  line?: string;
  /** Classes for the content part; no override by default. */
  content?: string;
}

export interface SkeletonProps {
  /** Announced to assistive tech while loading. */
  label?: string;
  /** Text lines in the placeholder; the last is shorter. */
  lines?: number;
  /** A round avatar before the lines. */
  avatar?: boolean;
  /** With children: the placeholder shows while true, the children after. */
  loading?: boolean;
  /** The real content. */
  children?: ReactNode;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: SkeletonClassNames;
}

// The sheen (utilities.css .sheen) slides a gradient layer with transform, so the compositor moves it without repainting
// the placeholder on every frame; it pauses with the block (play state) and stops for reduced motion (data-still). A
// scope's own motion choice (data-motion) and the OS preference also still it in CSS, so a block or group needs no
// reader of the look's motion values: a part that only shows a placeholder stays small.
const SHEEN = "sheen";

/** One placeholder shape: give it the width, height and radius of what will be there. */
export function SkeletonBlock({
  className,
  style,
  ref,
}: {
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLSpanElement>;
}) {
  const host = useRef<HTMLSpanElement>(null);
  const attach = useComposedRef(host, ref);
  const active = useActive(host);
  const reduced = useReducedMotionSafe();
  return (
    <span
      ref={attach}
      aria-hidden
      data-slot="skeleton-block"
      data-still={reduced ? "" : undefined}
      className={cn("block h-3 rounded-chip", SHEEN, className)}
      style={{ "--pui-sheen-play": active ? "running" : "paused", ...style } as CSSProperties}
    />
  );
}

/**
 * Many placeholder shapes under one visibility and motion check: a heatmap's cells, a chart's bars. Each shape is a
 * plain element with the `sheen` class anywhere inside the group, which pauses them off screen and stills them under
 * reduced motion together, so a 500-cell placeholder is one component instead of 500, and a list's loading rows can
 * keep the real rows' structure (and so their height).
 */
export function SkeletonGroup({ className, style, ref, ...props }: ComponentProps<"div">) {
  const host = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(host, ref);
  const active = useActive(host);
  const reduced = useReducedMotionSafe();
  return (
    <div
      ref={attach}
      data-slot="skeleton-group"
      className={className}
      style={{ "--pui-sheen-play": active ? "running" : "paused", ...style } as CSSProperties}
      {...props}
      // the shapes' styles key on these, so a caller's own data-slot (a chart's loading area) keeps its name
      data-skeleton-group=""
      data-still={reduced ? "" : undefined}
    />
  );
}

/**
 * One line of text that has not arrived, inside a SkeletonGroup: an inline box exactly one line of the surrounding text
 * style tall (a zero-width character holds the line), with the shape centred in it. Put the real text's classes on it
 * (`text-sm`, `font-figure text-2xl leading-none`) and a width, and the loaded line takes its place without a shift.
 */
export function SkeletonLine({
  className,
  style,
}: {
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
}) {
  return (
    <span
      aria-hidden
      data-slot="skeleton-line"
      className={cn("relative inline-block w-24 align-top", className)}
      style={style}
    >
      {"\u200b"}
      <span className="sheen absolute inset-x-0 top-1/2 block h-[0.7em] -translate-y-1/2 rounded-chip" />
    </span>
  );
}

/** Holds the shape of content while it loads, then crossfades into it; if the content is taller or shorter than its
 *  placeholder, the height eases from one to the other, so what sits below glides instead of jumping. */
export function Skeleton({
  label: labelProp,
  lines = 3,
  avatar = false,
  loading = true,
  children,
  className,
  classNames,
  style,
  ref,
}: SkeletonProps) {
  const i18n = useMessages("skeleton", englishMessages);
  const label = labelProp === undefined ? i18n("label") : labelProp;

  const host = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(host, ref);
  const motionTokens = useMotionTokens(host);
  const managedReduced = useReducedMotionSafe();
  const reduced = motionTokens.reduced || managedReduced;
  const showPlaceholder = children === undefined || loading;
  // the swap keeps its path: the box eases between the placeholder's height and the content's
  useHeightMorph(host, showPlaceholder, { clip: true, duration: "standard", reduced });
  // A crossfade: reduced motion keeps it restrained, none removes it (APPEARANCE A06).
  const fade = {
    duration: motionTokens.mode === "none" ? 0 : reduced ? motionTokens.fade.in : motionTokens.duration.standard,
    ease: motionTokens.ease.default,
  };
  return (
    <div
      ref={attach}
      data-slot="skeleton"
      data-state={showPlaceholder ? "loading" : "loaded"}
      aria-busy={showPlaceholder || undefined}
      className={cn("relative", classNames?.root, className)}
      style={style}
    >
      <LazyMotion features={features}>
        <AnimatePresence mode="popLayout" initial={false}>
          {showPlaceholder ? (
            <m.div
              key="placeholder"
              role="status"
              aria-label={label}
              data-slot="skeleton-placeholder"
              className={cn("flex items-start gap-3", classNames?.placeholder)}
              exit={{ opacity: 0 }}
              transition={fade}
            >
              {avatar && <SkeletonBlock className={cn("size-9 shrink-0 rounded-full", classNames?.avatar)} />}
              <div
                data-slot="skeleton-lines"
                className={cn("flex min-w-0 flex-1 flex-col gap-2.5 py-1", classNames?.lines)}
              >
                {Array.from({ length: Math.max(1, lines) }, (_, i) => (
                  <SkeletonBlock
                    key={i}
                    className={classNames?.line}
                    style={{ width: i === lines - 1 && lines > 1 ? "62%" : i === 0 ? "88%" : "100%" }}
                  />
                ))}
              </div>
            </m.div>
          ) : (
            <m.div
              data-slot="skeleton-content"
              className={classNames?.content}
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={fade}
            >
              {children}
            </m.div>
          )}
        </AnimatePresence>
      </LazyMotion>
    </div>
  );
}

export default Skeleton;
