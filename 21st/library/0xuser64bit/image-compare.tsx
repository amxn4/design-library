import "./base.css";
import "./source/interaction/ImageCompare.css";

export { ImageCompare } from "./source/interaction/ImageCompare";
import type { CSSProperties } from "react";
export function ArrowIcon({
  direction = "right",
  className = "",
  style,
}: {
  direction?: "up" | "down" | "left" | "right" | "diagonal";
  className?: string;
  style?: CSSProperties;
}) {
  const angle = { up: -90, down: 90, left: 180, right: 0, diagonal: -45 }[
    direction
  ];
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
      style={{
        display: "block",
        flexShrink: 0,
        transform: `rotate(${angle}deg)`,
        ...style,
      }}
    >
      <path d="M2 8h11M8 3l5 5-5 5" />
    </svg>
  );
}
export function GripIcon() {
  return (
    <svg
      width="16"
      height="20"
      viewBox="0 0 16 20"
      aria-hidden="true"
      fill="currentColor"
      style={{ display: "block" }}
    >
      {[4, 10, 16].flatMap((y) =>
        [5, 11].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1" />),
      )}
    </svg>
  );
}
export function CompareIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      style={{ display: "block" }}
    >
      <path d="M2 8h12M5 4L1 8l4 4M11 4l4 4-4 4" />
    </svg>
  );
}
"use client";
import { CompareIcon } from "../ui/icons";
import { useId, useRef, useState } from "react";
const whenBroken = (fail: () => void) => (img: HTMLImageElement | null) => {
  if (img?.complete && !img.naturalWidth) img.decode?.().catch(fail);
};
export function ImageCompare({
  before,
  after,
  value,
  onValueChange,
  label = "Image comparison",
  beforeLabel = "Before",
  afterLabel = "After",
  className = "",
}: {
  before: { src: string; alt: string };
  after: { src: string; alt: string };
  value: number;
  onValueChange: (value: number) => void;
  label?: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null),
    id = useId(),
    [failed, setFailed] = useState<string>(),
    current = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 50)),
    broken = failed === before.src || failed === after.src;
  const update = (x: number) => {
    const r = ref.current!.getBoundingClientRect();
    if (r.width)
      onValueChange(
        Math.round(Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100))),
      );
  };
  return (
    <figure className={`mizu-image-compare ${className}`}>
      <figcaption>{label}</figcaption>
      <div
        ref={ref}
        className="mizu-image-compare-stage"
        onPointerDown={(e) => {
          if (e.button === 0 && !broken) {
            e.currentTarget.setPointerCapture(e.pointerId);
            update(e.clientX);
          }
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) update(e.clientX);
        }}
        onPointerUp={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            e.currentTarget.releasePointerCapture(e.pointerId);
        }}
      >
        {broken ? (
          <p role="status">Comparison image unavailable.</p>
        ) : (
          <>
            <img
              ref={whenBroken(() => setFailed(before.src))}
              src={before.src}
              alt={before.alt}
              onError={() => setFailed(before.src)}
            />
            <img
              ref={whenBroken(() => setFailed(after.src))}
              className="mizu-image-compare-after"
              src={after.src}
              alt={after.alt}
              style={{ clipPath: `inset(0 ${100 - current}% 0 0)` }}
              onError={() => setFailed(after.src)}
            />
            <span
              className="mizu-image-compare-line"
              style={{ left: `${current}%` }}
              aria-hidden="true"
            >
              <span>
                <CompareIcon />
              </span>
            </span>
            <span className="mizu-image-compare-before" aria-hidden="true">
              {beforeLabel}
            </span>
            <span className="mizu-image-compare-label-after" aria-hidden="true">
              {afterLabel}
            </span>
          </>
        )}
      </div>
      <label htmlFor={id} className="mizu-sr-only">
        {label} reveal
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={current}
        disabled={broken}
        aria-valuetext={`${current}% ${afterLabel.toLowerCase()}`}
        onChange={(e) => onValueChange(Number(e.target.value))}
      />
      <div className="mizu-compare-legend">
        <span>{beforeLabel}</span>
        <output>
          {current}% {afterLabel.toLowerCase()}
        </output>
        <span>{afterLabel}</span>
      </div>
    </figure>
  );
}
@layer theme {
  :root,
  [data-theme="dark"] {
    --mizu-color-scheme: dark;
    --mizu-ink: #0f0e0c;
    --mizu-ink-2: #16130f;
    --mizu-ink-3: #201b15;
    --mizu-paper: #f4f0e8;
    --mizu-muted: #a8a193;
    --mizu-faint: #958d7e;
    --mizu-accent: #ff4d1c;
    --mizu-accent-fill: #d23e0e;
    --mizu-line: #29241d;
    --mizu-line-bright: rgba(244, 240, 232, 0.22);
    --mizu-success: #70bc96;
    --mizu-warning: #dbb66a;
    --mizu-danger: #ef9b8e;
  }

  :root {
    --mizu-ease-expo: cubic-bezier(0.16, 1, 0.3, 1);
    --mizu-ease-wipe: cubic-bezier(0.76, 0, 0.24, 1);
    --mizu-ease-spring: cubic-bezier(0.22, 1, 0.36, 1);

    --mizu-duration-fast: 180ms;
    --mizu-duration-med: 420ms;
    --mizu-duration-slow: 900ms;

    --mizu-space-1: 4px;
    --mizu-space-2: 8px;
    --mizu-space-3: 12px;
    --mizu-space-4: 16px;
    --mizu-space-5: 24px;
    --mizu-space-6: 32px;
    --mizu-space-7: 48px;
    --mizu-space-8: 64px;
    --mizu-space-9: 96px;

    --mizu-radius: 2px;
    --mizu-control-height: 44px;
    --mizu-z-base: 0;
    --mizu-z-raised: 10;
    --mizu-z-overlay: 60;
    --mizu-z-wipe: 90;
    --mizu-z-cursor: 96;
  }

  [data-theme="light"] {
    --mizu-color-scheme: light;
    --mizu-ink: #f4f0e8;
    --mizu-ink-2: #e9e3d5;
    --mizu-ink-3: #dcd4c1;
    --mizu-paper: #16130f;
    --mizu-muted: #585348;
    --mizu-faint: #605a50;
    --mizu-accent: #a72c0a;
    --mizu-accent-fill: #a72c0a;
    --mizu-line: #d9d2c2;
    --mizu-line-bright: rgba(22, 19, 15, 0.22);
    --mizu-success: #206442;
    --mizu-warning: #775100;
    --mizu-danger: #a12716;
  }

  :root,
  body {
    --mizu-font-display:
      var(--font-archivo, "Archivo Variable"), ui-sans-serif, system-ui,
      sans-serif;
    --mizu-font-serif:
      var(--font-instrument-serif, "Instrument Serif"), Georgia, serif;
    --mizu-font-mono:
      var(--font-jetbrains-mono, "JetBrains Mono"), ui-monospace, "SF Mono",
      monospace;
  }
}

.mizu-root {
  color-scheme: var(--mizu-color-scheme);
  background: var(--mizu-ink);
  color: var(--mizu-paper);
  font-family: var(--mizu-font-display);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.mizu-root ::selection {
  background: var(--mizu-accent);
  color: var(--mizu-ink);
}

:where(.mizu-root, [class*="mizu-"]) :focus-visible,
[class*="mizu-"]:focus-visible {
  outline: 2px solid var(--mizu-accent);
  outline-offset: 3px;
  border-radius: var(--mizu-radius);
}

.mizu-font-wide {
  font-stretch: 118%;
}

.mizu-font-narrow {
  font-stretch: 88%;
}

.mizu-text-outline {
  color: transparent;
  -webkit-text-stroke: 1px var(--mizu-line-bright);
}

.mizu-text-outline-accent {
  color: transparent;
  -webkit-text-stroke: 1px var(--mizu-accent);
}

.mizu-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.mizu-field-hint {
  margin: 0;
  font-size: 12px;
  color: var(--mizu-muted);
  line-height: 1.6;
}

@media (prefers-reduced-motion: reduce) {
  .mizu-root *,
  .mizu-root *::before,
  .mizu-root *::after,
  [class*="mizu-"] {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

:where([class*="mizu-"]) {
  box-sizing: border-box;
}

:where([class*="mizu-"]) :where(button, input, textarea, select) {
  margin: 0;
  font: inherit;
}

:where([class*="mizu-"]) :where(button, input, textarea, select):disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

:where([class*="mizu-"]) :where(input, textarea) {
  caret-color: var(--mizu-accent);
}

.mizu-root select option {
  box-sizing: border-box;
  background: var(--mizu-ink-2);
  color: var(--mizu-paper);
}

@supports (appearance: base-select) {
  .mizu-root select:not([multiple]):not([size]),
  .mizu-root select:not([multiple]):not([size])::picker(select) {
    box-sizing: border-box;
    appearance: base-select;
  }
  .mizu-root select:not([multiple]):not([size])::picker(select) {
    min-width: anchor-size(width);
    max-height: min(320px, 50dvh);
    overflow: auto;
    padding: 4px;
    border: 1px solid var(--mizu-line-bright);
    border-radius: var(--mizu-radius);
    background: var(--mizu-ink-2);
    color: var(--mizu-paper);
    box-shadow: 0 16px 40px rgb(0 0 0 / 24%);
  }
  .mizu-root select:not([multiple]):not([size]) option {
    min-height: 44px;
    padding: 10px 12px;
    border-radius: var(--mizu-radius);
    background: transparent;
    color: var(--mizu-paper);
    font: inherit;
  }
  .mizu-root select:not([multiple]):not([size]) option:checked,
  .mizu-root select:not([multiple]):not([size]) option:is(:hover, :focus) {
    background: var(--mizu-ink-3);
  }
  .mizu-root select:not([multiple]):not([size])::picker-icon,
  .mizu-root select:not([multiple]):not([size]) option::checkmark {
    color: var(--mizu-accent);
  }
}

[data-tone="success"] {
  --mizu-status-color: var(--mizu-success);
}

[data-tone="warning"] {
  --mizu-status-color: var(--mizu-warning);
}

[data-tone="error"] {
  --mizu-status-color: var(--mizu-danger);
}

[data-motion="reduced"] *,
[data-motion="reduced"] *::before,
[data-motion="reduced"] *::after {
  animation: none !important;
  transition-duration: 0s !important;
  scroll-behavior: auto !important;
}

[data-tone="accent"] {
  --mizu-tone: var(--mizu-accent);
}

[data-tone="paper"] {
  --mizu-tone: var(--mizu-paper);
}

[data-tone="muted"],
[data-tone="neutral"] {
  --mizu-tone: var(--mizu-muted);
}

[data-tone="success"] {
  --mizu-tone: var(--mizu-success);
}

[data-tone="warning"] {
  --mizu-tone: var(--mizu-warning);
}

[data-tone="danger"] {
  --mizu-tone: var(--mizu-danger);
}

.mizu-image-compare input {
  width: 100%;
  min-height: 44px;
  accent-color: var(--mizu-accent);
  cursor: pointer;
}
.mizu-image-compare {
  margin: 0;
}
.mizu-image-compare figcaption {
  margin-bottom: 16px;
  font-size: 14px;
  font-weight: 500;
}
.mizu-image-compare-stage {
  position: relative;
  overflow: hidden;
  touch-action: pan-y;
  cursor: col-resize;
}
.mizu-image-compare-stage > img {
  display: block;
  width: 100%;
  height: auto;
  user-select: none;
  pointer-events: none;
}
.mizu-image-compare-stage > .mizu-image-compare-after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.mizu-image-compare-line {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--mizu-paper);
  display: grid;
  place-items: center;
}
.mizu-image-compare-line > span {
  display: grid;
  place-items: center;
  background: var(--mizu-paper);
  color: var(--mizu-ink);
  border-radius: 50%;
  width: 36px;
  height: 36px;
}
.mizu-image-compare-before,
.mizu-image-compare-label-after {
  position: absolute;
  top: 12px;
  padding: 6px 8px;
  background: #141413;
  color: #f4f0e8;
  font: 10px var(--mizu-font-mono);
  pointer-events: none;
}
.mizu-image-compare-before {
  right: 12px;
}
.mizu-image-compare-label-after {
  left: 12px;
}
.mizu-compare-legend {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: var(--mizu-muted);
  font: 11px var(--mizu-font-mono);
}
.mizu-image-compare-stage > p {
  margin: 0;
  padding: 40px 20px;
  border: 1px solid var(--mizu-line);
  font-size: 13px;
  color: var(--mizu-muted);
}
