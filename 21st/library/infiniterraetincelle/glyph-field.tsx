"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { useInView, useReducedMotion } from "motion/react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

function usePageVisible() {
  const [visible, setVisible] = React.useState(true);
  React.useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return visible;
}

function seeded(index: number, salt = 1) {
  const value = Math.sin(index * 127.1 * salt + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const GLYPHS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·+-*/<>[]{}";

type TrailPoint = { x: number; y: number; at: number };
type Wave = { x: number; y: number; at: number; strength: number };

export type GlyphFieldProps = React.ComponentProps<"div"> & {
  /** Font size of the monospace grid in pixels. @default 12 */
  fontSize?: number;
  /** Animation speed multiplier. @default 1 */
  speed?: number;
  /** Freeze the field. @default false */
  paused?: boolean;
  /** Paint a trail under the pointer and emit waves on click. @default true */
  interactive?: boolean;
  /** Highlight colour for the brightest glyphs. @default "#22d3ee" */
  accentColor?: string;
};

/**
 * A canvas field of monospace characters lit by a slow automatic scanner, a
 * static centre glow and expanding waves. The result resembles a living
 * terminal or a data playground without any external asset.
 *
 * @requires react, motion/react
 */
export function GlyphField({
  fontSize = 12,
  speed = 1,
  paused = false,
  interactive = true,
  accentColor = "#22d3ee",
  className,
  children,
  onPointerMove,
  onPointerDown,
  ...props
}: GlyphFieldProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const inView = useInView(ref);
  const pageVisible = usePageVisible();
  const reduce = useHydratedReducedMotion();
  const playing = inView && pageVisible && !reduce && !paused;
  const rate = Math.max(0.1, speed);
  const timeRef = React.useRef(0);
  const trail = React.useRef<TrailPoint[]>([]);
  const waves = React.useRef<Wave[]>([]);
  const nextWave = React.useRef(0);
  const drawRef = React.useRef<(time: number) => void>(() => {});

  const draw = React.useCallback(
    (time: number) => {
      const canvas = canvasRef.current;
      const container = ref.current;
      if (!canvas || !container) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width < 2 || height < 2) return;

      const dpr = canvas.width / Math.max(1, width);
      const cellHeight = fontSize * 1.5;
      const cellWidth = fontSize * 0.8;
      const columns = Math.ceil(width / cellWidth);
      const rows = Math.ceil(height / cellHeight);
      const base =
        getComputedStyle(container).color || "#e5e5e5";
      const epoch = Math.floor(time / 720);

      const scanX = width * (0.5 + 0.34 * Math.sin(time * 0.0009 * rate));
      const scanY = height * (0.5 + 0.28 * Math.sin(time * 0.0013 * rate + 0.6));
      const sigma = Math.max(70, Math.min(width, height) * 0.16);

      const field = new Float32Array(columns * rows);
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const x = column * cellWidth + cellWidth / 2;
          const y = row * cellHeight + cellHeight / 2;
          let value = 0.05;

          const cdx = x - width * 0.5;
          const cdy = y - height * 0.46;
          value +=
            0.5 *
            Math.exp(-(cdx * cdx + cdy * cdy) / (2 * (sigma * 1.8) ** 2));

          const dx = x - scanX;
          const dy = y - scanY;
          value +=
            0.85 *
            Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));

          for (const point of trail.current) {
            const age = (time - point.at) / 760;
            if (age < 0 || age > 1) continue;
            const px = x - point.x;
            const py = y - point.y;
            value +=
              0.62 *
              (1 - age) *
              (1 - age) *
              Math.exp(-(px * px + py * py) / 3400);
          }

          for (const wave of waves.current) {
            const age = (time - wave.at) / 4200;
            if (age < 0 || age > 1) continue;
            const radius = (620 * age) / (1 + 0.68 * age);
            const distance =
              Math.hypot(x - wave.x, y - wave.y) - radius;
            value +=
              Math.exp(-(distance * distance) / 190) *
              Math.exp(-Math.max(0, age - 0.35) / 1.2) *
              wave.strength;
          }

          field[row * columns + column] = Math.min(1, value);
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.font = `${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const passes = [
        { min: 0.06, max: 0.18, color: base, alpha: 0.12 },
        { min: 0.18, max: 0.42, color: base, alpha: 0.34 },
        { min: 0.42, max: 1.01, color: accentColor, alpha: 0.88 },
      ];

      for (const pass of passes) {
        ctx.globalAlpha = pass.alpha;
        ctx.fillStyle = pass.color;
        for (let row = 0; row < rows; row++) {
          for (let column = 0; column < columns; column++) {
            const value = field[row * columns + column]!;
            if (value < pass.min || value >= pass.max) continue;
            const index = row * columns + column;
            const glyph =
              GLYPHS[
                Math.floor(seeded(index + epoch * 977, 1.3) * GLYPHS.length)
              ] ?? "·";
            ctx.fillText(
              glyph,
              column * cellWidth + cellWidth / 2,
              row * cellHeight + cellHeight / 2,
            );
          }
        }
      }
      ctx.globalAlpha = 1;
    },
    [accentColor, fontSize, rate],
  );

  drawRef.current = draw;

  React.useEffect(() => {
    const container = ref.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      drawRef.current(reduce ? 0 : timeRef.current);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    window.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [reduce]);

  React.useEffect(() => {
    if (!playing) {
      drawRef.current(reduce ? 0 : timeRef.current);
      return;
    }
    let frame = 0;
    let last = performance.now();
    let waited = 0;
    const tick = (now: number) => {
      const delta = Math.min(64, now - last);
      last = now;
      waited += delta;
      if (waited >= 33) {
        timeRef.current += waited;
        waited = 0;

        const rect = ref.current?.getBoundingClientRect();
        if (rect && timeRef.current > nextWave.current) {
          waves.current = [
            ...waves.current.slice(-3),
            {
              x: rect.width * (0.5 + 0.34 * Math.sin(timeRef.current * 0.0009 * rate)),
              y:
                rect.height *
                (0.5 + 0.28 * Math.sin(timeRef.current * 0.0013 * rate + 0.6)),
              at: timeRef.current,
              strength: 0.95,
            },
          ];
          nextWave.current = timeRef.current + 2400;
        }

        trail.current = trail.current.filter(
          (point) => timeRef.current - point.at < 760,
        );
        waves.current = waves.current.filter(
          (wave) => timeRef.current - wave.at < 4300,
        );
        drawRef.current(timeRef.current);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, rate, reduce]);

  const point = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  return (
    <div
      ref={ref}
      data-slot="glyph-field"
      className={cn(
        "relative size-full overflow-hidden bg-[#f4f2ec] text-[#2b2930] dark:bg-[#07070b] dark:text-[#e9e7e2]",
        className,
      )}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (!interactive || reduce) return;
        const { x, y } = point(event);
        const now = timeRef.current;
        const current = trail.current;
        const last = current[current.length - 1];
        if (last && Math.hypot(x - last.x, y - last.y) < 18) return;
        trail.current = [...current.slice(-13), { x, y, at: now }];
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (!interactive || reduce) return;
        const { x, y } = point(event);
        waves.current = [
          ...waves.current.slice(-4),
          { x, y, at: timeRef.current + 70, strength: 0.6 },
          { x, y, at: timeRef.current, strength: 1 },
        ];
      }}
      {...props}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_38%,transparent_90%)]"
      />
      {children}
    </div>
  );
}

export default GlyphField;
