"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type BeforeAfterSide = {
  /** Image URL, shown as a cover. */
  src?: string;
  alt?: string;
  /** Any content, such as a video or a drawn scene. Takes priority over src. */
  content?: ReactNode;
  /** Text on the corner tag. */
  label?: string;
};

export type BeforeAfterProps = {
  before: BeforeAfterSide;
  after: BeforeAfterSide;
  /** "horizontal" puts before on the left, "vertical" puts it on top. */
  orientation?: "horizontal" | "vertical";
  /** Controlled divider position, 0 to 100. */
  value?: number;
  /** Starting position when uncontrolled, 0 to 100. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** CSS aspect ratio of the frame. */
  aspectRatio?: string;
  /** Percent moved by one arrow key press. Page Up and Page Down move four times that. */
  step?: number;
  /** The divider follows a mouse without pressing. Touch still drags. */
  followPointer?: boolean;
  /** Nudges the divider once when it first scrolls into view. Uncontrolled only. */
  hint?: boolean;
  /** Show the corner tags. */
  showLabels?: boolean;
  /** Color of the divider and its grip. */
  color?: string;
  /** Accessible name of the slider. */
  label?: string;
  className?: string;
};

const clamp = (v: number) => Math.min(100, Math.max(0, v));

function Layer({ side }: { side: BeforeAfterSide }) {
  if (side.content !== undefined) return <>{side.content}</>;
  if (side.src) {
    return <span role="img" aria-label={side.alt ?? ""} className="block size-full bg-cover bg-center" style={{ backgroundImage: `url("${side.src}")` }} />;
  }
  return null;
}

/** A before/after comparison with a divider you drag, tap or move with the arrow keys. */
export function BeforeAfter({
  before,
  after,
  orientation = "horizontal",
  value,
  defaultValue = 50,
  onValueChange,
  aspectRatio = "16 / 10",
  step = 4,
  followPointer = false,
  hint = false,
  showLabels = true,
  color = "#ff784f",
  label = "Compare before and after",
  className = "",
}: BeforeAfterProps) {
  const vertical = orientation === "vertical";
  const [internal, setInternal] = useState(() => clamp(defaultValue));
  const [dragging, setDragging] = useState(false);
  const pos = clamp(value ?? internal);

  const frame = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const latest = useRef(pos);
  const target = useRef<number | null>(null);
  const raf = useRef(0);
  const notify = useRef(onValueChange);
  const gesture = useRef<{ id: number; x: number; y: number; grab: number; active: boolean; touch: boolean } | null>(null);

  useEffect(() => {
    latest.current = pos;
    notify.current = onValueChange;
  }, [pos, onValueChange]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function commit(next: number) {
    const v = Math.round(clamp(next) * 100) / 100;
    if (v === latest.current) return;
    latest.current = v;
    setInternal(v);
    notify.current?.(v);
  }

  function stop() {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    target.current = null;
  }

  // Eases toward a target. New targets just replace the old one, so quick key presses and pointer moves stay smooth.
  function glide(to: number) {
    const dest = clamp(to);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stop();
      commit(dest);
      return;
    }
    target.current = dest;
    if (raf.current) return;
    let last = performance.now();
    const tick = (now: number) => {
      const goal = target.current;
      if (goal === null) return;
      const dt = Math.min(48, now - last);
      last = now;
      const next = latest.current + (goal - latest.current) * (1 - Math.exp(-dt * 0.016));
      if (Math.abs(goal - next) < 0.05) {
        commit(goal);
        stop();
        return;
      }
      commit(next);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }

  // One soft swing that fades out, so people see the divider moves before they touch it.
  const uncontrolled = value === undefined;
  useEffect(() => {
    const el = frame.current;
    if (!hint || !uncontrolled || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        const base = latest.current;
        const start = performance.now() + 250;
        const tick = (now: number) => {
          // Any real interaction cancels this through gesture or target.
          if (gesture.current || target.current !== null) return;
          const t = (now - start) / 1500;
          if (t >= 1) {
            setInternal(base);
            latest.current = base;
            return;
          }
          if (t > 0) {
            const v = clamp(base + Math.sin(t * Math.PI * 2) * 14 * (1 - t));
            latest.current = v;
            setInternal(v);
          }
          id = requestAnimationFrame(tick);
        };
        id = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(id);
    };
  }, [hint, uncontrolled]);

  function percentAt(e: PointerEvent<HTMLElement>) {
    const box = frame.current?.getBoundingClientRect();
    if (!box) return latest.current;
    const ratio = vertical ? (e.clientY - box.top) / box.height : (e.clientX - box.left) / box.width;
    return clamp(ratio * 100);
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    const onHandle = Boolean(handle.current?.contains(e.target as Node));
    const touch = e.pointerType !== "mouse";
    const at = percentAt(e);
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, grab: onHandle ? latest.current - at : 0, active: false, touch };
    // A mouse or the grip takes hold at once. A finger on the image waits, because it might be scrolling the page.
    if (!touch || onHandle) {
      gesture.current.active = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
      if (!onHandle) glide(at);
    }
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g) {
      if (followPointer && e.pointerType === "mouse") glide(percentAt(e));
      return;
    }
    if (g.id !== e.pointerId) return;
    if (!g.active) {
      const dx = e.clientX - g.x;
      const dy = e.clientY - g.y;
      // Vertical mode keeps swipes for page scrolling, so only the grip strip drags on touch.
      if (vertical || Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(dy)) return;
      g.active = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    }
    stop();
    commit(percentAt(e) + g.grab);
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    setDragging(false);
    // A tap on the image moves the divider there.
    if (!g.active) glide(percentAt(e));
  }

  function onPointerCancel() {
    gesture.current = null;
    setDragging(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const from = target.current ?? latest.current;
    const forward = vertical ? ["ArrowDown", "ArrowRight"] : ["ArrowRight", "ArrowUp"];
    const backward = vertical ? ["ArrowUp", "ArrowLeft"] : ["ArrowLeft", "ArrowDown"];
    let next: number | null = null;
    if (forward.includes(e.key)) next = from + step;
    else if (backward.includes(e.key)) next = from - step;
    else if (e.key === "PageUp") next = from + step * 4;
    else if (e.key === "PageDown") next = from - step * 4;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 100;
    if (next === null) return;
    e.preventDefault();
    glide(next);
  }

  const beforeName = before.label ?? "Before";
  const afterName = after.label ?? "After";
  const shown = Math.round(pos);
  const tag =
    "pointer-events-none absolute rounded-full bg-ink-950/70 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-bone backdrop-blur transition-opacity duration-200";

  return (
    <div
      ref={frame}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onDragStart={(e) => e.preventDefault()}
      // Stops the browser from dropping focus on the page, so the arrow keys work right after a click.
      onMouseDown={(e) => {
        e.preventDefault();
        handle.current?.focus({ preventScroll: true });
      }}
      className={`group/frame relative w-full touch-pan-y select-none overflow-hidden rounded-3xl bg-ink-800 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)] ${
        vertical ? "cursor-ns-resize" : "cursor-ew-resize"
      } ${className}`}
      style={{ aspectRatio }}
    >
      <div className="absolute inset-0">
        <Layer side={after} />
        {showLabels ? (
          <span aria-hidden="true" className={`${tag} ${vertical ? "bottom-3 left-3" : "right-3 top-3"}`} style={{ opacity: pos > 84 ? 0 : 1 }}>
            {afterName}
          </span>
        ) : null}
      </div>

      <div
        className="absolute inset-0"
        style={{ clipPath: vertical ? `inset(0 0 ${100 - pos}% 0)` : `inset(0 ${100 - pos}% 0 0)` }}
      >
        <Layer side={before} />
        {showLabels ? (
          <span aria-hidden="true" className={`${tag} left-3 top-3`} style={{ opacity: pos < 16 ? 0 : 1 }}>
            {beforeName}
          </span>
        ) : null}
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10" />

      {/* The strip is the slider: wide enough to grab, and it holds the line and the grip. */}
      <div
        ref={handle}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation={orientation}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={shown}
        aria-valuetext={`${shown}% ${beforeName}, ${100 - shown}% ${afterName}`}
        onKeyDown={onKeyDown}
        className={`group/handle absolute flex items-center justify-center outline-none ${
          vertical ? "inset-x-0 h-11 -translate-y-1/2 touch-none" : "inset-y-0 w-11 -translate-x-1/2 touch-pan-y"
        }`}
        style={vertical ? { top: `${pos}%` } : { left: `${pos}%` }}
      >
        <span
          aria-hidden="true"
          className={`absolute ${vertical ? "inset-x-0 h-0.5" : "inset-y-0 w-0.5"}`}
          style={{
            background: color,
            boxShadow: `0 0 ${dragging ? 22 : 12}px color-mix(in srgb, ${color} 75%, transparent)`,
            transition: "box-shadow 200ms ease-out",
          }}
        />
        <span
          aria-hidden="true"
          className={`relative grid size-11 place-items-center rounded-full text-ink-950 shadow-[0_8px_24px_-6px_rgb(0_0_0/0.8)] ring-4 transition-transform duration-200 ease-out group-hover/frame:scale-105 group-focus-visible/handle:outline-2 group-focus-visible/handle:outline-offset-4 group-focus-visible/handle:outline-bone motion-reduce:transition-none ${
            dragging ? "!scale-110" : ""
          }`}
          style={{ background: color, "--tw-ring-color": `color-mix(in srgb, ${color} 30%, transparent)` } as CSSProperties}
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`size-5 ${vertical ? "rotate-90" : ""}`}
          >
            <path d="M7.5 5.5 3 10l4.5 4.5M12.5 5.5 17 10l-4.5 4.5" />
          </svg>
        </span>
      </div>
    </div>
  );
}
