"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

export type ConstellationProps = {
  /** Point and line color as a hex value. */
  color?: string;
  /** Number of points in a 1100 by 600 area. Other sizes keep the same density. */
  count?: number;
  /** How close two points must be to connect, in pixels. */
  distance?: number;
  /** Drift speed multiplier. */
  speed?: number;
  /** Radius of the area the pointer pushes away, in pixels. 0 turns it off. */
  pushRadius?: number;
  className?: string;
};

type Point = { x: number; y: number; vx: number; vy: number; driftX: number; driftY: number; size: number; phase: number };

const MAX_POINTS = 500;
const LINE_LEVELS = 6; // lines are batched by brightness, so a frame makes only a few draw calls
const PUSH_FORCE = 520; // px per second squared at the center of the pushed area
const WHITE = [255, 255, 255];

function hexToRgb(hex: string) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const n = parseInt(h, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Points that connect with lines when they come close, and move gently out of the pointer's way. */
export function Constellation({
  color = "#ff784f",
  count = 120,
  distance = 140,
  speed = 1,
  pushRadius = 140,
  className = "",
}: ConstellationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Kept across prop changes, so dragging a slider does not reshuffle the sky.
  const pointsRef = useRef<Point[]>([]);
  const fadeRef = useRef(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const rgb = hexToRgb(color);
    const hot = rgb.map((c, i) => Math.round(c + (WHITE[i] - c) * 0.55));
    const reach = Math.max(10, distance);
    const margin = reach;
    const points = pointsRef.current;
    const pointer = { x: 0, y: 0, on: false, glow: 0 };
    const buckets: number[][] = Array.from({ length: LINE_LEVELS }, () => []);
    const lineColors = buckets.map((_, i) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${((i + 1) / LINE_LEVELS) ** 1.25 * 0.9})`);

    // One soft dot, drawn once and stamped for every point.
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 48;
    const spriteCtx = sprite.getContext("2d");
    if (spriteCtx) {
      const g = spriteCtx.createRadialGradient(24, 24, 0, 24, 24, 24);
      g.addColorStop(0, `rgb(${hot.join(",")})`);
      g.addColorStop(0.16, `rgb(${hot.join(",")})`);
      g.addColorStop(0.24, `rgba(${rgb.join(",")},0.42)`);
      g.addColorStop(1, `rgba(${rgb.join(",")},0)`);
      spriteCtx.fillStyle = g;
      spriteCtx.fillRect(0, 0, 48, 48);
    }

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let last = 0;
    let time = 0;

    const makePoint = (x: number, y: number): Point => {
      const angle = Math.random() * Math.PI * 2;
      const drift = 6 + Math.random() * 12;
      return {
        x,
        y,
        vx: 0,
        vy: 0,
        driftX: Math.cos(angle) * drift,
        driftY: Math.sin(angle) * drift,
        // Mostly small points with a few bright ones, like a real night sky.
        size: 0.9 + Math.random() ** 3 * 1.9,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const fit = () => {
      // Same density at any size, so a phone is not a solid web of lines and a wide hero is not empty.
      const fullW = width + margin * 2;
      const fullH = height + margin * 2;
      const wanted = Math.min(MAX_POINTS, Math.round(Math.max(0, count) * ((fullW * fullH) / (1100 * 600))));
      if (points.length < wanted) {
        // Fill a jittered grid in shuffled order: an even sky without visible rows or big empty holes.
        const missing = wanted - points.length;
        const cols = Math.max(1, Math.ceil(Math.sqrt((missing * fullW) / fullH)));
        const rows = Math.max(1, Math.ceil(missing / cols));
        const slots = Array.from({ length: cols * rows }, (_, i) => i);
        for (let i = slots.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [slots[i], slots[j]] = [slots[j], slots[i]];
        }
        for (let i = 0; i < missing; i++) {
          const col = slots[i] % cols;
          const row = Math.floor(slots[i] / cols);
          points.push(makePoint(-margin + ((col + Math.random()) / cols) * fullW, -margin + ((row + Math.random()) / rows) * fullH));
        }
      }
      points.length = wanted;
    };

    const step = (dt: number) => {
      const lap = Math.min(1, dt * 1.4);
      const fullW = width + margin * 2;
      const fullH = height + margin * 2;
      for (const p of points) {
        p.vx += (p.driftX * speed - p.vx) * lap;
        p.vy += (p.driftY * speed - p.vy) * lap;
        if (pointer.on && pushRadius > 0) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < pushRadius && d > 0.01) {
            const force = (1 - d / pushRadius) ** 2 * PUSH_FORCE * dt;
            p.vx += (dx / d) * force;
            p.vy += (dy / d) * force;
          }
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        // Points wrap around well outside the canvas, where their lines have already faded out.
        if (p.x < -margin) p.x += fullW;
        else if (p.x > width + margin) p.x -= fullW;
        if (p.y < -margin) p.y += fullH;
        else if (p.y > height + margin) p.y -= fullH;
      }
    };

    const paint = () => {
      ctx.clearRect(0, 0, width, height);

      if (pointer.glow > 0.01 && pushRadius > 0) {
        const halo = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, pushRadius * 1.3);
        halo.addColorStop(0, `rgba(${rgb.join(",")},${0.09 * pointer.glow})`);
        halo.addColorStop(1, `rgba(${rgb.join(",")},0)`);
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);
      }

      for (const bucket of buckets) bucket.length = 0;
      const limit = reach * reach;
      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j];
          const dx = a.x - b.x;
          if (dx > reach || dx < -reach) continue;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > limit) continue;
          let k = 1 - Math.sqrt(d2) / reach;
          // Lines near the pointer read a little brighter.
          if (pointer.glow > 0.01 && pushRadius > 0) {
            const near = 1 - Math.hypot((a.x + b.x) / 2 - pointer.x, (a.y + b.y) / 2 - pointer.y) / (pushRadius * 1.5);
            if (near > 0) k += near * 0.5 * pointer.glow;
          }
          buckets[Math.min(LINE_LEVELS - 1, Math.floor(k * LINE_LEVELS))].push(a.x, a.y, b.x, b.y);
        }
      }
      ctx.globalAlpha = fadeRef.current;
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      buckets.forEach((bucket, level) => {
        if (!bucket.length) return;
        ctx.strokeStyle = lineColors[level];
        ctx.beginPath();
        for (let i = 0; i < bucket.length; i += 4) {
          ctx.moveTo(bucket[i], bucket[i + 1]);
          ctx.lineTo(bucket[i + 2], bucket[i + 3]);
        }
        ctx.stroke();
      });

      for (const p of points) {
        const twinkle = 0.62 + 0.38 * Math.sin(time * 1.3 + p.phase);
        const r = p.size * 5.5;
        ctx.globalAlpha = fadeRef.current * twinkle;
        ctx.drawImage(sprite, p.x - r, p.y - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
    };

    const draw = (t: number) => {
      const dt = last ? Math.min(50, t - last) / 1000 : 0.016;
      last = t;
      time += dt;
      fadeRef.current = Math.min(1, fadeRef.current + dt * 1.4);
      pointer.glow += ((pointer.on ? 1 : 0) - pointer.glow) * Math.min(1, dt * 5);
      step(dt);
      paint();
      if (visible) frame = requestAnimationFrame(draw);
      else frame = 0;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const oldW = width;
      const oldH = height;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (oldW && oldH) {
        for (const p of points) {
          p.x = ((p.x + margin) / (oldW + margin * 2)) * (width + margin * 2) - margin;
          p.y = ((p.y + margin) / (oldH + margin * 2)) * (height + margin * 2) - margin;
        }
      }
      fit();
      if (reduce) {
        fadeRef.current = 1;
        paint();
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointer.on = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      if (pointer.on) {
        pointer.x = x;
        pointer.y = y;
      }
    };
    const onLeave = (e: PointerEvent) => {
      if (!e.relatedTarget || e.pointerType === "touch") pointer.on = false;
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !reduce && !frame) {
        last = 0;
        frame = requestAnimationFrame(draw);
      }
    });
    io.observe(canvas);
    if (!reduce) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerout", onLeave);
      frame = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeave);
    };
  }, [color, count, distance, speed, pushRadius, reduce]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 block size-full ${className}`}
      aria-hidden="true"
    />
  );
}
