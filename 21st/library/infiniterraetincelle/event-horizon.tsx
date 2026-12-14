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

type Mote = {
  x: number;
  y: number;
  speed: number;
  size: number;
  alpha: number;
};

export type EventHorizonProps = React.ComponentProps<"div"> & {
  /** Number of concentric rings pulled into the core. @default 34 */
  rings?: number;
  /** Dust motes drifting toward the lens. @default 90 */
  particles?: number;
  /** Animation speed multiplier. @default 1 */
  speed?: number;
  /** Freeze the scene on a composed frame. @default false */
  paused?: boolean;
  /** RGB triplet (without rgba wrapper) used for lines and dust. @default "255,255,255" */
  strokeColor?: string;
};

/**
 * A black-hole style background: elliptical rings collapse toward a hot core
 * while dust drifts upward through the lens. Purely canvas based, so it stays
 * crisp at any size and pauses automatically when off screen.
 *
 * @requires react, motion/react
 */
export function EventHorizon({
  rings = 34,
  particles = 90,
  speed = 1,
  paused = false,
  strokeColor = "255,255,255",
  className,
  children,
  ...props
}: EventHorizonProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const inView = useInView(ref);
  const pageVisible = usePageVisible();
  const reduce = useHydratedReducedMotion();
  const playing = inView && pageVisible && !reduce && !paused;
  const timeRef = React.useRef(0);
  const motes = React.useRef<Mote[]>([]);
  const drawRef = React.useRef<(time: number) => void>(() => {});
  const rate = Math.max(0.1, speed);

  const spawn = React.useCallback(
    (width: number, height: number): Mote => ({
      x:
        width / 2 +
        (seeded(motes.current.length + Math.random() * 120, 1.3) - 0.5) *
          width *
          0.44,
      y: height * (0.16 + Math.random() * 0.86),
      speed: 0.28 + Math.random() * 1.1,
      size: 0.6 + seeded(Math.random() * 120, 2.7) * 2.2,
      alpha: 0.18 + Math.random() * 0.65,
    }),
    [],
  );

  const draw = React.useCallback(
    (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width < 2 || height < 2) return;
      const dpr = canvas.width / Math.max(1, width);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const background = ctx.createRadialGradient(
        width / 2,
        height * 0.43,
        0,
        width / 2,
        height * 0.43,
        Math.max(width, height) * 0.85,
      );
      background.addColorStop(0, "#171226");
      background.addColorStop(0.52, "#0a0913");
      background.addColorStop(1, "#040409");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);

      const glow = ctx.createLinearGradient(0, height * 0.08, 0, height);
      glow.addColorStop(0, "rgba(34,211,238,0)");
      glow.addColorStop(0.34, "rgba(34,211,238,0.20)");
      glow.addColorStop(0.62, "rgba(244,114,182,0.18)");
      glow.addColorStop(1, "rgba(245,158,11,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(width * 0.34, height * 0.06, width * 0.32, height * 0.94);

      const phase = (time * 0.000045 * rate) % 1;
      const count = Math.max(6, Math.round(rings));
      for (let index = 0; index < count; index++) {
        const local = (index / count + phase) % 1;
        const scale = 1 - local;
        const cx = width / 2;
        const cy = height * 0.43 + local * height * 0.56;
        const rx = width * 0.76 * scale;
        const ry = height * 0.68 * scale;
        if (rx <= 0.5 || ry <= 0.5) continue;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${strokeColor},${0.03 + scale * 0.3})`;
        ctx.lineWidth = 1 + scale * 0.75;
        ctx.stroke();
      }

      if (motes.current.length !== particles) {
        motes.current = Array.from({ length: Math.max(0, particles) }, () =>
          spawn(width, height),
        );
      }
      for (const mote of motes.current) {
        mote.y -= mote.speed * rate;
        if (mote.y < -6) {
          Object.assign(mote, spawn(width, height), { y: height + 6 });
        }
        const fade = Math.sin((mote.y / height) * Math.PI);
        ctx.globalAlpha = Math.max(0, mote.alpha * fade);
        ctx.fillStyle = `rgba(${strokeColor},1)`;
        ctx.fillRect(mote.x, mote.y, mote.size, mote.size);
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = "rgba(255,255,255,0.016)";
      for (let line = 0; line < height; line += 3) {
        ctx.fillRect(0, line, width, 1);
      }

      const core = ctx.createRadialGradient(
        width / 2,
        height * 0.43,
        0,
        width / 2,
        height * 0.43,
        Math.min(width, height) * 0.22,
      );
      core.addColorStop(0, "rgba(255,255,255,0.20)");
      core.addColorStop(0.32, "rgba(168,85,247,0.14)");
      core.addColorStop(1, "rgba(4,4,9,0)");
      ctx.fillStyle = core;
      ctx.fillRect(0, 0, width, height);
    },
    [particles, rate, rings, spawn, strokeColor],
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
      motes.current = [];
      drawRef.current(reduce ? 8000 : timeRef.current);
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
      drawRef.current(reduce ? 8000 : timeRef.current);
      return;
    }
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      timeRef.current += Math.min(64, now - last);
      last = now;
      drawRef.current(timeRef.current);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, reduce]);

  return (
    <div
      ref={ref}
      data-slot="event-horizon"
      className={cn("relative size-full overflow-hidden bg-[#040409]", className)}
      {...props}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_72%,rgba(168,85,247,0.22),transparent_60%)] mix-blend-overlay"
      />
      {children}
    </div>
  );
}

export default EventHorizon;
