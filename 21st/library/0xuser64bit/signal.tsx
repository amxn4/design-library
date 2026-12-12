import "./base.css";
import "./shared/slider-input.css";
import "./source/lab/Signal.css";

export { Signal } from "./source/lab/Signal";
"use client";
import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { MotionConfig } from "motion/react";
const Preference = createContext<boolean | undefined>(undefined);
export function MotionPreferences({
  reduced,
  children,
}: {
  reduced?: boolean;
  children: ReactNode;
}) {
  return (
    <Preference.Provider value={reduced}>
      <MotionConfig
        reducedMotion={
          reduced === undefined ? "user" : reduced ? "always" : "never"
        }
      >
        <div
          data-motion={reduced ? "reduced" : undefined}
          style={{ display: "contents" }}
        >
          {children}
        </div>
      </MotionConfig>
    </Preference.Provider>
  );
}
const QUERY = "(prefers-reduced-motion: reduce)";
function subscribe(change: () => void) {
  const list = window.matchMedia(QUERY);
  list.addEventListener("change", change);
  return () => list.removeEventListener("change", change);
}
export function useReducedMotion() {
  const local = useContext(Preference),
    platform = useSyncExternalStore(
      subscribe,
      () => window.matchMedia(QUERY).matches,
      () => false,
    );
  return local ?? platform;
}
"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useReducedMotion } from "../motion/Preferences";

export type CanvasColors = { paper: string; accent: string; line: string };

export function useCanvasLoop(
  draw: (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    t: number,
    colors: CanvasColors,
  ) => void,
): RefObject<HTMLCanvasElement | null> {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  const redraw = useRef<() => void>(() => {});
  const reduce = useReducedMotion();
  useEffect(() => {
    drawRef.current = draw;
    if (reduce) redraw.current();
  });
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0,
      w = 0,
      h = 0,
      pixelRatio = 0,
      visible = true;
    let colors: CanvasColors = {
      paper: "#f4f0e8",
      accent: "#ff4d1c",
      line: "#29241d",
    };
    const start = performance.now();
    const paint = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      drawRef.current(ctx, w, h, reduce ? 1400 : now - start, colors);
    };
    const frame = (now: number) => {
      paint(now);
      raf = requestAnimationFrame(frame);
    };
    const resume = () => {
      cancelAnimationFrame(raf);
      if (!visible || document.hidden) return;
      if (reduce) paint(start + 1400);
      else raf = requestAnimationFrame(frame);
    };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (w !== r.width || h !== r.height || pixelRatio !== dpr) {
        w = r.width;
        h = r.height;
        pixelRatio = dpr;
        canvas.width = Math.max(1, Math.round(w * dpr));
        canvas.height = Math.max(1, Math.round(h * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const css = getComputedStyle(canvas);
      colors = {
        paper: css.getPropertyValue("--mizu-paper").trim() || colors.paper,
        accent: css.getPropertyValue("--mizu-accent").trim() || colors.accent,
        line: css.getPropertyValue("--mizu-line-bright").trim() || colors.line,
      };
      paint(performance.now());
    };
    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      resume();
    });
    const tokens = (style: string | null) =>
      (style?.match(/--mizu-[^;]+/g) ?? []).join(";");
    const mo = new MutationObserver((records) => {
      if (
        records.some(
          (r) =>
            r.attributeName !== "style" ||
            tokens(r.oldValue) !==
              tokens((r.target as HTMLElement).getAttribute("style")),
        )
      )
        resize();
    });
    ro.observe(canvas);
    io.observe(canvas);
    for (
      let parent: HTMLElement | null = canvas;
      parent;
      parent = parent.parentElement
    )
      mo.observe(parent, {
        attributes: true,
        attributeFilter: ["data-theme", "class", "style"],
        attributeOldValue: true,
      });
    document.addEventListener("visibilitychange", resume);
    redraw.current = () => paint(performance.now());
    resize();
    resume();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", resume);
      redraw.current = () => {};
    };
  }, [reduce]);
  return ref;
}
"use client";
import { useReducedMotion } from "../motion/Preferences";

import { useRef, useState, type CSSProperties } from "react";

import { useCanvasLoop } from "./useCanvas";

export function Signal({
  density = 14,
  speed = 1,
  className = "",
  style,
  label = "Signal phase",
}: {
  density?: number;
  speed?: number;
  className?: string;
  style?: CSSProperties;
  label?: string;
}) {
  const [phase, setPhase] = useState(0);
  const drag = useRef<number | null>(null);
  const reduce = useReducedMotion();
  const ref = useCanvasLoop((ctx, w, h, t, colors) => {
    const p =
      phase + (reduce || drag.current !== null ? 0 : t * 0.00021 * speed);
    const n = Math.max(24, Math.floor(w / Math.max(4, density))),
      bw = w / n,
      mid = h * 0.55;
    ctx.strokeStyle = colors.line;
    ctx.beginPath();
    ctx.moveTo(0, mid);
    ctx.lineTo(w, mid);
    ctx.stroke();
    for (let i = 0; i < n; i++) {
      const v =
        Math.sin(i * 0.22 + p) * 0.6 + Math.sin(i * 0.07 - p * 0.6) * 0.4;
      const bh = Math.abs(v) * h * 0.32 + 2;
      ctx.fillStyle = i % 7 === 0 ? colors.accent : colors.paper;
      ctx.globalAlpha = i % 7 === 0 ? 0.9 : 0.35;
      ctx.fillRect(i * bw + bw * 0.22, v > 0 ? mid - bh : mid, bw * 0.56, bh);
    }
    ctx.globalAlpha = 1;
  });
  return (
    <div>
      <canvas
        ref={ref}
        className={`mizu-canvas-drag ${className}`}
        style={style}
        aria-hidden="true"
        onPointerDown={(e) => {
          drag.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current !== null) {
            const dx = e.clientX - drag.current;
            drag.current = e.clientX;
            setPhase((p) => p + dx * 0.012);
          }
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      />
      <input
        className="mizu-slider-input"
        style={{ width: "100%" }}
        type="range"
        aria-label={label}
        min={-6.28}
        max={6.28}
        step={0.01}
        value={phase}
        onChange={(e) => setPhase(Number(e.target.value))}
      />
    </div>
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


.mizu-slider-input {
  -webkit-appearance: none;
  appearance: none;
  height: 16px;
  background: transparent;
}

.mizu-slider-input::-webkit-slider-runnable-track {
  height: 1px;
  background: var(--mizu-line-bright);
}

.mizu-slider-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 10px;
  height: 10px;
  margin-top: -5px;
  background: var(--mizu-accent);
  transform: rotate(45deg);
  transition: background var(--mizu-duration-fast) ease;
}

.mizu-slider-input:hover::-webkit-slider-thumb {
  background: var(--mizu-paper);
}

.mizu-slider-input::-moz-range-track {
  height: 1px;
  background: var(--mizu-line-bright);
}

.mizu-slider-input::-moz-range-thumb {
  width: 10px;
  height: 10px;
  border: none;
  border-radius: 0;
  background: var(--mizu-accent);
  transform: rotate(45deg);
}

.mizu-slider-input:focus-visible {
  outline: 2px solid var(--mizu-accent);
  outline-offset: 4px;
}

.mizu-canvas-drag {
  width: 100%;
  height: 280px;
  display: block;
}
.mizu-canvas-drag {
  touch-action: pan-y;
}
