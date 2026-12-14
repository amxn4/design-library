"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

/** A damped spring's position at progress t (0 to 1): overshoots a little, then settles at 1. */
function springAt(bounce: number) {
  const zeta = 1 - bounce;
  // Frequency chosen so the motion has all but settled by t = 1.
  const omega = 5 / zeta;
  const damped = omega * Math.sqrt(1 - zeta * zeta);
  return (t: number) =>
    t >= 1
      ? 1
      : 1 -
        Math.exp(-zeta * omega * t) *
          (Math.cos(damped * t) +
            ((zeta * omega) / damped) * Math.sin(damped * t));
}

/**
 * The same spring as a CSS easing, sampled into linear(): it runs as a plain CSS transition, off the
 * main thread, and a transition interrupted part way picks up smoothly from where it is.
 */
function spring(bounce = 0.2) {
  const at = springAt(bounce);
  return `linear(${Array.from({ length: 49 }, (_, i) => at(i / 48).toFixed(4)).join(", ")})`;
}

/** People who ask their system for less motion get none. */
const reducedMotion = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export interface DynamicIslandProps<V extends string> {
  /** Names the island for screen readers ("Live activity"). */
  label: string;
  /** Which activity is showing; '' rests as an empty pill. */
  view: V | "";
  /** Opened to show the activity's details; tapping the island toggles it. */
  expanded?: boolean;
  /** Called whenever open/closed changes (tap, outside press, Escape) — the React form of Svelte's bindable `expanded`. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Draws an activity, compact or opened. Keep changing values in fixed-width slots. */
  children: (view: V, expanded: boolean) => ReactNode;
  /** Name for the tap target that opens the details. */
  openLabel?: string;
  /** Whether an activity has details to open; all do by default. */
  expandable?: (view: V) => boolean;
  className?: string;
}

interface Slot<V extends string> {
  key: string;
  view: V | "";
  expanded: boolean;
  leaving: boolean;
}

// Content: in on a livelier spring, sharpening from a blur a beat after the shell starts to grow;
// out with a quick fade, unreachable while it goes.
const bouncySpring = spring(0.3);

export default function DynamicIsland<V extends string>({
  label,
  view,
  expanded: expandedProp,
  onExpandedChange,
  children,
  openLabel = "Show details",
  expandable = () => true,
  className,
}: DynamicIslandProps<V>) {
  const [expandedState, setExpandedState] = useState(false);
  const expanded = expandedProp ?? expandedState;
  const setExpanded = (next: boolean) => {
    setExpandedState(next);
    onExpandedChange?.(next);
  };

  const islandRef = useRef<HTMLDivElement>(null);

  // The shell's size follows its content. Width, height and radius are CSS transitions on a
  // spring: a change part way through a morph carries on from where it is, never restarting.
  const [size, setSize] = useState<{ w: number; h: number }>();
  const [room, setRoom] = useState<number>();
  const [ready, setReady] = useState(false);

  const EASE = useRef(spring(0.18)).current;
  // Closing is quicker and nearly bounceless: a card settling back into a pill shouldn't wobble.
  const CLOSE = useRef(spring(0.04)).current;

  const wasOpen = useRef(false);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    setClosing(wasOpen.current && !expanded);
    wasOpen.current = expanded;
  }, [expanded]);

  useEffect(() => {
    if (!view) setExpanded(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  // Opened, Escape anywhere or a press outside closes it.
  useEffect(() => {
    if (!expanded) return;
    const onPointerDown = (e: PointerEvent) => {
      if (islandRef.current && !islandRef.current.contains(e.target as Node))
        setExpanded(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setExpanded(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded]);

  // A soft rectangle while it's one line. Grown into a card, its corners are concentric with what's
  // inside: the system radius (0.75rem) plus the card's 1.25rem padding, so 32px.
  const radius = (h: number) => Math.min(h * 0.4, 32);

  // A keyed slot per `${view}:${expanded}`, mirroring Svelte's {#key} block: the previous slot stays
  // mounted (marked "leaving") just long enough to play its exit, the new one plays its entrance.
  const key = `${view}:${expanded}`;
  const [slots, setSlots] = useState<Slot<V>[]>([
    { key, view, expanded, leaving: false },
  ]);

  useEffect(() => {
    setSlots((prev) => {
      if (prev.some((s) => s.key === key && !s.leaving)) return prev;
      return [
        ...prev.map((s) => ({ ...s, leaving: true })),
        { key, view, expanded, leaving: false },
      ];
    });
    const duration = reducedMotion() ? 100 : 150;
    const timer = setTimeout(() => {
      setSlots((prev) => prev.filter((s) => s.key === key || !s.leaving));
    }, duration + 30);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Transitions only after the first paint, so the page doesn't open with a morph.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      ref={islandRef}
      className={["dynamic-island", ready && "dynamic-island-ready", className]
        .filter(Boolean)
        .join(" ")}
      role="region"
      aria-label={label}
      aria-live="polite"
      style={
        {
          width: size ? `${size.w}px` : undefined,
          height: size ? `${size.h}px` : undefined,
          borderRadius: size ? `${radius(size.h)}px` : undefined,
          "--ease": closing ? CLOSE : EASE,
          "--dur": closing ? "420ms" : "700ms",
          "--room": room ? `${room}px` : undefined,
        } as CSSProperties
      }
    >
      {slots.map((slot) => (
        <ActivityContent
          key={slot.key}
          view={slot.view}
          expanded={slot.expanded}
          leaving={slot.leaving}
          closing={closing}
          expandable={expandable}
          openLabel={openLabel}
          onOpen={() => setExpanded(true)}
          onMeasure={(next) => {
            if (slot.leaving) return;
            setSize(next.size);
            if (next.room !== undefined) setRoom(next.room);
          }}
        >
          {children}
        </ActivityContent>
      ))}
    </div>
  );
}

function ActivityContent<V extends string>({
  view,
  expanded,
  leaving,
  closing,
  expandable,
  openLabel,
  onOpen,
  onMeasure,
  children,
}: {
  view: V | "";
  expanded: boolean;
  leaving: boolean;
  closing: boolean;
  expandable: (view: V) => boolean;
  openLabel: string;
  onOpen: () => void;
  onMeasure: (next: { size: { w: number; h: number }; room?: number }) => void;
  children: (view: V, expanded: boolean) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  // The width its container allows: content wraps within it instead of growing past it. Measured
  // against the island's own parent (not the content's parent), matching the original action.
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const islandEl = node.closest(".dynamic-island") as HTMLElement | null;
    const parent = islandEl?.parentElement ?? null;
    const fit = () => {
      let room: number | undefined;
      if (parent) {
        const cs = getComputedStyle(parent);
        room =
          parent.clientWidth -
          parseFloat(cs.paddingLeft || "0") -
          parseFloat(cs.paddingRight || "0");
      }
      onMeasure({ size: { w: node.offsetWidth, h: node.offsetHeight }, room });
    };
    fit();
    const seen = new ResizeObserver(fit);
    seen.observe(node);
    if (parent) seen.observe(parent);
    return () => seen.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (leaving && ref.current) ref.current.inert = true;
  }, [leaving]);

  const reduce = reducedMotion();

  let style: CSSProperties;
  if (leaving) {
    // out:vanish — a quick fade, unreachable while it goes.
    const duration = reduce ? 100 : 150;
    style = {
      transition: `opacity ${duration}ms linear, transform ${duration}ms linear`,
      opacity: 0,
      transform: `scale(${reduce ? 1 : 0.96})`,
    };
  } else if (mounted) {
    // in:appear — a livelier spring, sharpening from a blur a beat after the shell starts to grow.
    // Closing, the compact content waits until the shell is nearly a pill again.
    style = reduce
      ? { transition: "opacity 150ms linear", opacity: 1 }
      : {
          transitionProperty: "opacity, transform, filter",
          transitionDuration: "600ms",
          transitionDelay: closing ? "260ms" : "70ms",
          transitionTimingFunction: bouncySpring,
          opacity: 1,
          transform: "scale(1)",
          filter: "blur(0px)",
        };
  } else {
    // Pre-mount: the state in:appear animates FROM.
    style = reduce
      ? { opacity: 0 }
      : { opacity: 0, transform: "scale(0.9)", filter: "blur(6px)" };
  }

  return (
    <div ref={ref} className="dynamic-island-content" style={style}>
      {view ? (
        <>
          {children(view, expanded)}
          {!expanded && expandable(view) && (
            // Compact: the whole island is the tap target that opens it.
            <button
              type="button"
              className="dynamic-island-open"
              aria-label={openLabel}
              aria-expanded="false"
              onClick={onOpen}
            />
          )}
        </>
      ) : (
        <span className="dynamic-island-rest" aria-hidden="true" />
      )}
    </div>
  );
}
