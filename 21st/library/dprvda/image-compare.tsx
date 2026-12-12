"use client";

import { useMessages } from "../../runtime/localization";
import { useDrag } from "../../hooks/use-drag";
import { english as englishMessages } from "./messages";
import type { Ref } from "react";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ChevronsLeftRight, ChevronsUpDown } from "lucide-react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { resolveCssEasing, resolveCssTime } from "../../lib/css-values";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import styles from "./image-compare.module.css";

export type ImageCompareClassNames = Partial<
  Record<"root" | "after" | "before" | "caption" | "divider" | "handle", string>
>;

export interface ImageCompareProps {
  classNames?: ImageCompareClassNames;
  before: ReactNode;
  after: ReactNode;
  /** Where the divider sits, 0–100 (percent from the start or top). */
  position?: number;
  defaultPosition?: number;
  onPositionChange?: (position: number) => void;
  orientation?: "horizontal" | "vertical";
  /** Corner captions, or false for none. Default ["Before", "After"]. */
  labels?: false | { before?: string; after?: string } | /** @deprecated Use { before, after }. */ [string, string];
  /** The comparison's name: "Colour grade". */
  label: string;
  /** CSS aspect-ratio of the frame. Default "16/9". */
  aspectRatio?: string;
  /** The first time the frame comes into view, the divider nudges once to show that it moves (not after a touch, not
   *  under reduced motion). Default true. */
  hint?: boolean;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
  className?: string;
}

/**
 * Two images in one frame with a divider between them: drag anywhere and it follows the finger; click or use the keys
 * and it glides there (arrows, Shift for 10%, Home and End for the ends; double-click to go back to where it
 * started). A caption steps aside when its side has too little room to hold it. The first time it comes into view the
 * divider nudges once, so a person sees it can be moved.
 */
export function ImageCompare({
  before,
  after,
  position: positionProp,
  defaultPosition = 50,
  onPositionChange,
  orientation = "horizontal",
  labels: labelsProp,
  label,
  aspectRatio = "16/9",
  hint = true,
  className,
  classNames,
  style,
  ref,
}: ImageCompareProps) {
  const i18n = useMessages("image-compare", englishMessages);
  const labels: false | [string, string] =
    labelsProp === false
      ? false
      : Array.isArray(labelsProp)
        ? labelsProp
        : [labelsProp?.before ?? i18n("before"), labelsProp?.after ?? i18n("after")];

  const [pos, setPos] = useControllable(positionProp, defaultPosition, onPositionChange);
  const root = useRef<HTMLDivElement>(null);
  const rootRef = useComposedRef(root, ref);
  // the frame's size and each caption's, read when either changes: a caption shows only while its side can hold it
  const [room, setRoom] = useState({ w: 0, h: 0, before: 0, after: 0 });
  // A controlled wipe can provide a fresh labels tuple on every frame. Its words, not the tuple's identity, decide
  // when captions need measuring; otherwise each position commit disconnects the observer and forces layout again.
  const beforeLabel = labels ? labels[0] : null;
  const afterLabel = labels ? labels[1] : null;
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || beforeLabel === null || typeof ResizeObserver === "undefined") return;
    const read = () => {
      const caps = el.querySelectorAll<HTMLElement>("[data-slot=image-compare-caption]");
      const span = (c?: HTMLElement) => (c ? (orientation === "horizontal" ? c.offsetWidth : c.offsetHeight) : 0);
      const next = { w: el.clientWidth, h: el.clientHeight, before: span(caps[0]), after: span(caps[1]) };
      setRoom((r) =>
        r.w === next.w && r.h === next.h && r.before === next.before && r.after === next.after ? r : next,
      );
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [beforeLabel, afterLabel, orientation]);
  // first view: one nudge of the divider says it moves (away and past its place, then home, about a second on the
  // motion tokens, read from the frame when it fires); never after the person has touched it, never under reduced or
  // no motion; a press or a key ends it
  const touched = useRef(false);
  const nudge = useRef<Animation | null>(null);
  const latest = useRef(pos);
  latest.current = pos;
  useEffect(() => {
    const el = root.current;
    if (!hint || !el?.animate || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (touched.current) return;
        const calm =
          !!el.closest('[data-motion="reduced"], [data-motion="none"]') ||
          matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (calm) return;
        const beat = resolveCssTime(el, "--pui-duration-considered", 0.36);
        const p = latest.current;
        const at = (d: number) => `${Math.max(4, Math.min(96, p + d))}%`;
        nudge.current = el.animate(
          [
            { "--pui-compare-pos": `${p}%` },
            { "--pui-compare-pos": at(-7), offset: 0.4 },
            { "--pui-compare-pos": at(4), offset: 0.75 },
            { "--pui-compare-pos": `${p}%` },
          ],
          {
            duration: beat * 3 * 1000,
            delay: beat * 1000,
            easing: resolveCssEasing(el, "--pui-ease-in-out"),
          },
        );
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      nudge.current?.cancel();
    };
  }, [hint]);
  const handsOn = () => {
    touched.current = true;
    nudge.current?.cancel();
  };
  const set = (p: number) => {
    const v = Math.max(0, Math.min(100, p));
    setPos(v);
  };
  const h = orientation === "horizontal";
  const at = (x: number, y: number) => {
    const el = root.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === "rtl";
    set(h ? ((rtl ? r.right - x : x - r.left) / r.width) * 100 : ((y - r.top) / r.height) * 100);
  };
  // the shared drag (BUILDING §7): a mouse press glides the divider to the point at once, a finger waits for a tap or a
  // drag along the divider's axis (the page keeps the other axis), the drag follows with no easing, Escape puts it back
  const from = useRef(pos);
  const { dragging } = useDrag(
    root,
    {
      onPress: (p, e) => {
        handsOn();
        from.current = pos;
        if (e.pointerType === "mouse") at(p.x, p.y);
      },
      onStart: (p) => at(p.x, p.y),
      onMove: (p) => at(p.x, p.y),
      onTap: (p) => at(p.x, p.y),
      onCancel: () => set(from.current),
    },
    { axis: h ? "x" : "y" },
  );
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 1;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const map: Record<string, number> = {
      ArrowLeft: rtl ? step : -step,
      ArrowRight: rtl ? -step : step,
      ArrowUp: -step,
      ArrowDown: step,
    };
    if (e.key in map) {
      e.preventDefault();
      set(pos + map[e.key]);
    } else if (e.key === "Home") {
      e.preventDefault();
      set(0);
    } else if (e.key === "End") {
      e.preventDefault();
      set(100);
    }
  };
  // run-time geometry reaches the stylesheet as a registered property, so a click or a key glides the divider and the
  // clip together while a drag follows the finger
  const vars = { "--pui-compare-pos": `${pos}%`, aspectRatio } as CSSProperties;
  // a caption needs its own size and the inset on both sides of it (about 12px each) on its side of the divider
  const extent = h ? room.w : room.h;
  const fits = (share: number, size: number) => !extent || (share / 100) * extent >= size + 24;
  const showBefore = fits(pos, room.before);
  const showAfter = fits(100 - pos, room.after);
  return (
    <div
      data-slot="image-compare"
      ref={rootRef}
      data-orientation={orientation}
      data-dragging={dragging || undefined}
      className={cn(styles.root, classNames?.root, className)}
      style={{ ...vars, ...style }}
      // a double click anywhere on the frame returns the divider to where it started
      onDoubleClick={() => set(defaultPosition)}
    >
      <div
        data-slot="image-compare-after"
        className={cn(styles.layer, classNames?.after)}
        aria-label={labels ? labels[1] : i18n("after")}
        role="img"
      >
        {after}
      </div>
      <div
        data-slot="image-compare-before"
        className={cn(styles.layer, styles.before, classNames?.before)}
        role="img"
        aria-label={labels ? labels[0] : i18n("before")}
      >
        {before}
      </div>
      {labels && (
        <>
          <span
            aria-hidden
            data-slot="image-compare-caption"
            data-side="before"
            data-hidden={!showBefore || undefined}
            className={cn(styles.caption, classNames?.caption)}
          >
            {labels[0]}
          </span>
          <span
            aria-hidden
            data-slot="image-compare-caption"
            data-side="after"
            data-hidden={!showAfter || undefined}
            className={cn(styles.caption, classNames?.caption)}
          >
            {labels[1]}
          </span>
        </>
      )}
      <div className={styles.travel}>
        <div aria-hidden data-slot="image-compare-divider" className={cn(styles.line, classNames?.divider)} />
        <div
          role="slider"
          tabIndex={0}
          data-slot="image-compare-handle"
          aria-label={i18n("divider", { label: label })}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={i18n("position", {
            percent: i18n.number(pos / 100, { style: "percent", maximumFractionDigits: 0 }),
            label: labels ? labels[0] : i18n("before"),
          })}
          aria-orientation={orientation}
          onKeyDown={(e) => {
            handsOn();
            onKey(e);
          }}
          className={cn(styles.knob, classNames?.handle)}
        >
          {h ? <ChevronsLeftRight /> : <ChevronsUpDown />}
        </div>
      </div>
    </div>
  );
}

export default ImageCompare;
