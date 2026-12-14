"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";

export interface FerrofluidProps {
  /** Number of magnetic spikes around the blob. */
  spikes?: number;
  /** Blob radius as a fraction of the smaller canvas side. */
  size?: number;
  /** How hard the spikes reach for the cursor (0 – 2). */
  strength?: number;
  /**
   * Colors of the oil-slick sheen reflected on the fluid. Any CSS color works,
   * including theme variables such as `var(--color-primary)`. Defaults to the
   * theme's chart colors, falling back to the primary color.
   */
  sheen?: string[];
  /** Pulse the fluid outward on click, tap, Enter or Space. */
  pulseOnClick?: boolean;
  /** When the cursor is away, an invisible magnet orbits the fluid so it never sits still. */
  autoplay?: boolean;
  /** Accessible label for the canvas. */
  label?: string;
  className?: string;
}

type RGB = [number, number, number];

interface Palette {
  /** The darker of the theme's background / foreground: the fluid itself. */
  ink: RGB;
  /** The lighter of the two: highlights and rim light. */
  light: RGB;
  sheen: RGB[];
  dark: boolean;
}

const TAU = Math.PI * 2;
const DEFAULT_SHEEN = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

function angleDiff(a: number, b: number) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

const tint = ([r, g, b]: RGB, a = 1) => `rgb(${r} ${g} ${b} / ${a})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];
const luminance = ([r, g, b]: RGB) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Resolve CSS colors (theme variables, oklch, …) against the canvas's place in the DOM. */
function readPalette(canvas: HTMLCanvasElement, sheen: string[]): Palette {
  const host = canvas.parentElement ?? document.body;
  const probe = document.createElement("span");
  probe.style.display = "none";
  host.appendChild(probe);

  // A 1×1 canvas converts whatever color syntax the browser computed into RGB.
  const px = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const toRgb = (color: string): RGB => {
    if (!px) return [0, 0, 0];
    px.clearRect(0, 0, 1, 1);
    px.fillStyle = color;
    px.fillRect(0, 0, 1, 1);
    const [r, g, b] = px.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
  };

  const inherited = getComputedStyle(host).color;
  const resolve = (value: string): string | null => {
    probe.style.color = "";
    probe.style.color = value;
    const out = getComputedStyle(probe).color;
    // An undefined variable falls back to the inherited text color.
    return out && (out !== inherited || value === "currentColor") ? out : null;
  };

  const fg = toRgb(resolve("var(--color-foreground)") ?? inherited);
  const bgValue = resolve("var(--color-background)");
  const bg = bgValue ? toRgb(bgValue) : mix(fg, [255, 255, 255], 0.92);
  const dark = luminance(bg) < luminance(fg);
  const primary = resolve("var(--color-primary)") ?? inherited;

  const colors = sheen.map((c) => resolve(c)).filter((c): c is string => Boolean(c));
  const resolvedSheen = (colors.length ? colors : [primary, resolve("var(--color-accent)") ?? primary]).map(toRgb);
  // Close the loop so the conic gradient has no seam.
  resolvedSheen.push(resolvedSheen[0]);

  probe.remove();
  return {
    ink: dark ? bg : fg,
    light: dark ? fg : bg,
    sheen: resolvedSheen,
    dark,
  };
}

export function Ferrofluid({
  spikes = 28,
  size = 0.2,
  strength = 1,
  sheen = DEFAULT_SHEEN,
  pulseOnClick = true,
  autoplay = true,
  label = "Ferrofluid",
  className,
}: FerrofluidProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pulseRef = useRef<() => void>(() => {});
  // Compare by value so an inline array prop doesn't restart the simulation every render.
  const sheenKey = sheen.join("|");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sheenColors = sheenKey.split("|");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const schemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const reduceMotion = motionQuery.matches;

    let palette = readPalette(canvas, sheenColors);
    let w = 0;
    let h = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduceMotion) draw(0);
    };

    // Follow light/dark switches, whether class-based or system-driven.
    const onThemeChange = () => {
      palette = readPalette(canvas, sheenColors);
      if (reduceMotion) draw(0);
    };
    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });
    schemeQuery.addEventListener("change", onThemeChange);

    const heights = new Float32Array(spikes);
    const velocity = new Float32Array(spikes);
    const phase = Float32Array.from({ length: spikes }, () => Math.random() * TAU);
    const speed = Float32Array.from({ length: spikes }, () => 0.6 + Math.random() * 0.9);
    const kick = Float32Array.from({ length: spikes }, () => 0.6 + Math.random() * 0.8);

    const pointer = { x: 0, y: 0, inside: false };
    const smooth = { x: 0, y: 0, proximity: 0 };
    let pulse = 0;
    let lastBeat = 0;

    pulseRef.current = () => {
      if (pulseOnClick) pulse = 1;
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.inside =
        pointer.x >= 0 && pointer.y >= 0 && pointer.x <= rect.width && pointer.y <= rect.height;
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      if (pulseOnClick && pointer.inside) pulse = 1;
    };

    const SAMPLES = 540;
    const xs = new Float32Array(SAMPLES);
    const ys = new Float32Array(SAMPLES);

    function draw(t: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      const { ink, light, sheen: tints, dark } = palette;

      const R = Math.min(w, h) * size;
      const cx0 = w / 2;
      const cy0 = h / 2;

      // Smoothed magnet position and how close it is to the fluid.
      const auto = !pointer.inside && autoplay;
      const tx = pointer.inside ? pointer.x : auto ? cx0 + Math.cos(t * 0.55) * R * 2.1 : cx0;
      const ty = pointer.inside
        ? pointer.y
        : auto
          ? cy0 + Math.sin(t * 0.85) * R * 1.5
          : cy0 - R * 3;
      smooth.x += (tx - smooth.x) * 0.12;
      smooth.y += (ty - smooth.y) * 0.12;
      const dx = smooth.x - cx0;
      const dy = smooth.y - cy0;
      const dist = Math.hypot(dx, dy);
      const reach = Math.min(w, h) * 0.55;
      const near = Math.max(0, Math.min(1, 1 - (dist - R) / reach));
      const targetProx = pointer.inside ? near : auto ? near * 0.85 : 0;

      // Autoplay: an occasional heartbeat pulse.
      if (auto && pulseOnClick) {
        const beat = Math.floor(t / 4.5);
        if (beat > lastBeat) {
          lastBeat = beat;
          pulse = Math.max(pulse, 0.8);
        }
      }
      smooth.proximity += (targetProx - smooth.proximity) * 0.08;
      const prox = smooth.proximity;
      const toward = Math.atan2(dy, dx);

      // The whole puddle leans toward the magnet.
      const cx = cx0 + dx * 0.07 * prox;
      const cy = cy0 + dy * 0.07 * prox;

      const rot = t * 0.04;
      const width = (Math.PI / spikes) * 1.15;

      // Spring each spike toward its target height.
      for (let k = 0; k < spikes; k++) {
        const a = (k / spikes) * TAU + rot;
        const align = Math.max(0, Math.cos(angleDiff(a, toward)));
        const idle = R * 0.07 * (0.55 + 0.45 * Math.sin(t * speed[k] + phase[k]));
        const pull = R * 1.25 * strength * Math.pow(align, 5) * Math.pow(prox, 1.4);
        const burst = R * 0.75 * pulse * kick[k];
        const target = idle + pull + burst;
        velocity[k] += (target - heights[k]) * 0.09;
        velocity[k] *= 0.78;
        heights[k] += velocity[k];
      }
      pulse *= 0.93;

      // Build the outline.
      for (let i = 0; i < SAMPLES; i++) {
        const th = (i / SAMPLES) * TAU;
        let r =
          R *
          (1 +
            0.035 * Math.sin(3 * th + t * 0.9) +
            0.022 * Math.sin(5 * th - t * 1.3) +
            0.16 * prox * Math.pow(Math.max(0, Math.cos(angleDiff(th, toward))), 2));
        for (let k = 0; k < spikes; k++) {
          const d = Math.abs(angleDiff(th, (k / spikes) * TAU + rot));
          if (d < width) {
            const f = 1 - d / width;
            r += heights[k] * f * f * f;
          }
        }
        xs[i] = cx + Math.cos(th) * r;
        ys[i] = cy + Math.sin(th) * r;
      }

      const path = new Path2D();
      path.moveTo(xs[0], ys[0]);
      for (let i = 1; i < SAMPLES; i++) path.lineTo(xs[i], ys[i]);
      path.closePath();

      // Reflection pooled on the surface underneath.
      // Keep the glow inside the canvas so it never ends in a hard edge.
      const floorR = Math.max(R * 0.6, Math.min(R * 2.6, cx, w - cx, cy, h - cy - R * 0.2));
      const floor = ctx.createRadialGradient(cx, cy + R * 0.2, R * 0.4, cx, cy + R * 0.2, floorR);
      floor.addColorStop(0, tint(tints[1] ?? tints[0], dark ? 0.35 : 0.22));
      floor.addColorStop(1, tint(tints[1] ?? tints[0], 0));
      ctx.fillStyle = floor;
      ctx.fillRect(0, 0, w, h);

      // On light surfaces, a soft contact shadow grounds the fluid.
      if (!dark) {
        const shadow = ctx.createRadialGradient(cx, cy + R * 0.35, R * 0.6, cx, cy + R * 0.35, R * 1.6);
        shadow.addColorStop(0, tint(ink, 0.18));
        shadow.addColorStop(1, tint(ink, 0));
        ctx.fillStyle = shadow;
        ctx.fillRect(0, 0, w, h);
      }

      // Body.
      const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.05, cx, cy, R * 2.2);
      body.addColorStop(0, tint(mix(ink, light, 0.2)));
      body.addColorStop(0.35, tint(mix(ink, light, 0.03)));
      body.addColorStop(1, tint(ink));
      ctx.fillStyle = body;
      ctx.fill(path);

      ctx.save();
      ctx.clip(path);

      // Oil-slick sheen, strongest on the rim and spikes.
      if ("createConicGradient" in ctx) {
        const conic = ctx.createConicGradient(t * 0.35, cx, cy);
        tints.forEach((c, i) => conic.addColorStop(i / Math.max(1, tints.length - 1), tint(c)));
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = conic;
        ctx.fillRect(cx - R * 4, cy - R * 4, R * 8, R * 8);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
        const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
        core.addColorStop(0, tint(ink, 0.96));
        core.addColorStop(0.7, tint(ink, 0.82));
        core.addColorStop(1, tint(ink, 0));
        ctx.fillStyle = core;
        ctx.fillRect(cx - R * 4, cy - R * 4, R * 8, R * 8);
      }

      // Specular highlights.
      ctx.globalCompositeOperation = "screen";
      const spec = ctx.createRadialGradient(cx - R * 0.38, cy - R * 0.42, 0, cx - R * 0.38, cy - R * 0.42, R * 0.6);
      spec.addColorStop(0, tint(light, 0.55));
      spec.addColorStop(0.25, tint(light, 0.14));
      spec.addColorStop(1, tint(light, 0));
      ctx.fillStyle = spec;
      ctx.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);

      const glint = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.5, 0, cx - R * 0.45, cy - R * 0.5, R * 0.1);
      glint.addColorStop(0, tint(light, 0.95));
      glint.addColorStop(1, tint(light, 0));
      ctx.fillStyle = glint;
      ctx.fillRect(cx - R, cy - R, R, R);
      ctx.restore();

      // Rim light (dark surfaces) or a crisp edge (light surfaces).
      const edge = dark ? light : ink;
      const rim = ctx.createLinearGradient(cx, cy - R * 2, cx, cy + R * 2);
      rim.addColorStop(0, tint(edge, dark ? 0.35 : 0.2));
      rim.addColorStop(0.5, tint(edge, 0.05));
      rim.addColorStop(1, tint(edge, dark ? 0.12 : 0.25));
      ctx.lineWidth = 1;
      ctx.strokeStyle = rim;
      ctx.stroke(path);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    smooth.x = w / 2;
    smooth.y = h / 2 - Math.min(w, h) * size * 3;

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      draw((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    if (!reduceMotion) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      themeObserver.disconnect();
      schemeQuery.removeEventListener("change", onThemeChange);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
      pulseRef.current = () => {};
    };
  }, [spikes, size, strength, sheenKey, pulseOnClick, autoplay]);

  const onKeyDown = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pulseRef.current();
    }
  };

  return (
    <canvas
      ref={canvasRef}
      data-slot="ferrofluid"
      role={pulseOnClick ? "button" : "img"}
      aria-label={pulseOnClick ? `${label} – press to pulse` : label}
      tabIndex={pulseOnClick ? 0 : undefined}
      onKeyDown={pulseOnClick ? onKeyDown : undefined}
      className={[
        "block h-full w-full rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

export default Ferrofluid;
