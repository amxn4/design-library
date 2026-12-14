"use client";

import * as React from "react";

/**
 * Ported from Sina UI (https://ebnsina.github.io/sinaui) by ebnsina — MIT License.
 * Original: src/lib/ui/Segmented.svelte (+ glide.ts, motion.ts). Translated faithfully
 * from Svelte 5 to React: same markup, class names, CSS and thumb-glide animation logic.
 */

export interface SegmentedOption {
  value: string;
  label: string;
}

export interface SegmentedProps {
  /** What the choice is about. Visible by default; hideLabel keeps it for screen readers only. */
  label: string;
  hideLabel?: boolean;
  options: SegmentedOption[];
  value?: string;
  /** Called when the user picks a different option (the React equivalent of Svelte's bind:value). */
  onValueChange?: (value: string) => void;
  /** Form field name. Defaults to a unique id so separate controls never merge. */
  name?: string;
  disabled?: boolean;
  className?: string;
}

const ease = {
  standard: "cubic-bezier(0.22, 1, 0.36, 1)",
};

/** People who ask their system for less motion get none. */
const reduced = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * One highlight that glides to the active item (menus, listboxes, tabs, nav links) instead of each item
 * lighting up on its own. It moves and resizes with FLIP: jump to the final box, then animate a transform
 * from where it visually was, so only transform animates and an interrupted move continues smoothly.
 * Pointer moves glide; keyboard moves and first appearances snap. The highlight needs
 * `position: absolute; top: 0; left: 0; transform-origin: 0 0` and an opacity transition for fading.
 */
function glide(
  highlight: HTMLElement,
  item: HTMLElement | null | undefined,
  animate: boolean,
  /** ms; hover-speed by default, longer for deliberate moves like changing page. */
  duration = 160,
) {
  if (!item) {
    highlight.style.opacity = "0";
    return;
  }
  const appearing = highlight.style.opacity !== "1";
  const was = new DOMMatrix(getComputedStyle(highlight).transform);
  const from = {
    x: was.e,
    y: was.f,
    w: was.a * highlight.offsetWidth,
    h: was.d * highlight.offsetHeight,
  };
  for (const a of highlight.getAnimations())
    if (!(a instanceof CSSTransition)) a.cancel();

  const to = {
    x: item.offsetLeft,
    y: item.offsetTop,
    w: item.offsetWidth,
    h: item.offsetHeight,
  };
  const end = `translate(${to.x}px, ${to.y}px)`;
  highlight.style.transform = end;
  highlight.style.inlineSize = `${to.w}px`;
  highlight.style.blockSize = `${to.h}px`;
  highlight.style.opacity = "1";

  if (!animate || appearing || !from.w || reduced()) return;
  highlight.animate(
    [
      {
        transform: `translate(${from.x}px, ${from.y}px) scale(${from.w / to.w}, ${from.h / to.h})`,
      },
      { transform: end },
    ],
    { duration, easing: ease.standard },
  );
}

/** Native radios in a fieldset: one Tab stop, arrow keys, forms and screen readers for free. */
export default function Segmented({
  label,
  hideLabel = false,
  options,
  value,
  onValueChange,
  name,
  disabled = false,
  className,
}: SegmentedProps) {
  const uid = React.useId();
  const fieldName = name ?? uid;
  const trackRef = React.useRef<HTMLDivElement>(null);
  const thumbRef = React.useRef<HTMLSpanElement>(null);
  const [ready, setReady] = React.useState(false);
  // Clicks glide the thumb; arrow keys snap it (as the tabs do).
  const viaPointerRef = React.useRef(false);

  const place = React.useCallback((animate: boolean) => {
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return;
    const checked = track
      .querySelector<HTMLElement>("input:checked")
      ?.closest("label");
    glide(thumb, checked as HTMLElement | null | undefined, animate, 240);
  }, []);

  React.useEffect(() => {
    place(viaPointerRef.current);
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, options, place]);

  // Re-place on resize: stretching, wrapping, or first layout inside a dialog that opened after mount.
  React.useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(track);
    return () => ro.disconnect();
  }, [place]);

  return (
    <fieldset
      className={["segmented", className].filter(Boolean).join(" ")}
      disabled={disabled}
    >
      <legend className={hideLabel ? "sr-only" : undefined}>{label}</legend>
      {/* These handlers only note pointer vs keyboard for the thumb's motion; the radios are the controls. */}
      <div
        ref={trackRef}
        className="track"
        data-ready={ready ? "" : undefined}
        onPointerDown={() => (viaPointerRef.current = true)}
        onKeyDown={() => (viaPointerRef.current = false)}
      >
        <span className="thumb" aria-hidden="true" ref={thumbRef} />
        {options.map((o) => (
          <label className="segment" key={o.value}>
            <input
              type="radio"
              name={fieldName}
              value={o.value}
              checked={value === o.value}
              onChange={() => onValueChange?.(o.value)}
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
