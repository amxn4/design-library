"use client";

import { useEffect, useRef } from "react";

// Ported from the original Starbase web component (Datastar/Rocket custom
// element `sb-gauge`, components/gauge/gauge.js) to a plain React component.
// Same raster math, spring-physics needle, colour-zone logic and public
// options (value/min/max/warn/danger/label/unit/decimals) as the source.
// https://github.com/zweiundeins/starbase (MIT) — credit: zweiundeins.

// Dial raster size; scaled up with crisp pixels.
const W = 80;
const H = 44;
const CX = 40;
const CY = 40;
const R_OUT = 37;
const R_IN = 30;

// css is a computed colour, so always one the canvas can parse. Returns
// [r, g, b, a]; the dial uses r, g and b.
let probe: CanvasRenderingContext2D | null = null;
const rgbCache = new Map<string, Uint8ClampedArray>();
const rgbOf = (css: string): Uint8ClampedArray => {
  if (!probe && typeof document !== "undefined") {
    probe = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true });
  }
  if (!probe) return new Uint8ClampedArray([0, 0, 0, 0]);
  if (!rgbCache.has(css)) {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = css;
    probe.fillRect(0, 0, 1, 1);
    rgbCache.set(css, probe.getImageData(0, 0, 1, 1).data);
  }
  return rgbCache.get(css)!;
};

export interface GaugeProps {
  /** Current value; the needle eases toward it. */
  value?: number;
  /** Minimum. */
  min?: number;
  /** Maximum. */
  max?: number;
  /** Warning threshold. Below danger means low values are bad (like fuel). */
  warn?: number;
  /** Danger threshold. */
  danger?: number;
  /** Caption below the value. */
  label?: string;
  /** Unit after the value, e.g. "%" or " km/s". */
  unit?: string;
  /** Decimals shown in the readout (clamped 0-4). */
  decimals?: number;
  className?: string;
  style?: React.CSSProperties;
}

export default function Gauge({
  value = 0,
  min = 0,
  max = 100,
  warn = 70,
  danger = 90,
  label = "",
  unit = "",
  decimals = 0,
  className,
  style,
}: GaugeProps) {
  const clampedDecimals = Math.min(4, Math.max(0, decimals));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colourRef = useRef<HTMLElement>(null);
  // Per-render props snapshot so the long-lived rAF loop below always reads
  // the latest value/min/max/warn/danger without restarting itself.
  const propsRef = useRef({ value, min, max, warn, danger });
  const kickRef = useRef<() => void>(() => {});

  useEffect(() => {
    propsRef.current = { value, min, max, warn, danger };
    kickRef.current();
  }, [value, min, max, warn, danger]);

  // Mount-once: canvas painting + spring animation + visibility gating,
  // mirroring the source's onFirstRender.
  useEffect(() => {
    const canvas = canvasRef.current;
    const colours = colourRef.current;
    if (!canvas || !colours) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = ctx.createImageData(W, H);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const frac = (v: number) => {
      const p = propsRef.current;
      return Math.max(0, Math.min(1, (v - p.min) / (p.max - p.min || 1)));
    };
    let pos = frac(propsRef.current.value);
    let vel = 0;
    let raf = 0;
    let last = 0;
    let seen = false;

    const tone = (v: number) => {
      const { warn, danger } = propsRef.current;
      const bad =
        danger >= warn ? [v >= danger, v >= warn] : [v <= danger, v <= warn];
      return bad[0] ? "danger" : bad[1] ? "warn" : "ok";
    };
    const paint = () => {
      const cs = getComputedStyle(colours);
      const C: Record<string, Uint8ClampedArray> = {
        ok: rgbOf(cs.color),
        warn: rgbOf(cs.borderTopColor),
        danger: rgbOf(cs.borderRightColor),
        track: rgbOf(cs.borderBottomColor),
        needle: rgbOf(cs.borderLeftColor),
        hub: rgbOf(cs.outlineColor),
      };
      const d = img.data;
      d.fill(0);
      const set = (x: number, y: number, c: Uint8ClampedArray, a = 255) => {
        if (x < 0 || y < 0 || x >= W || y >= H) return;
        const i = (y * W + x) * 4;
        d[i] = c[0];
        d[i + 1] = c[1];
        d[i + 2] = c[2];
        d[i + 3] = a;
      };
      const p = propsRef.current;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const dx = x + 0.5 - CX;
          const dy = CY - (y + 0.5);
          const r = Math.hypot(dx, dy);
          if (dy < -0.5 || r < R_IN || r > R_OUT) continue;
          // 0 at left, 1 at right; the row just below the centre mirrors the
          // one above it, so the arc's ends light up like the rest.
          const f = 1 - Math.atan2(Math.abs(dy), dx) / Math.PI;
          const v = p.min + f * (p.max - p.min);
          // Zone colours are dim ahead of the needle and bright behind it.
          const lit = f <= pos;
          const tick =
            Math.abs(f * 10 - Math.round(f * 10)) < 0.045 && r > R_OUT - 3;
          if (tick) set(x, y, C.needle, 200);
          else set(x, y, lit ? C[tone(v)] : C.track, lit ? 255 : 150);
        }
      }
      // Needle: a stepped line from the hub.
      const a = Math.PI * (1 - pos);
      for (let i = 4; i <= R_IN - 2; i++)
        set(
          Math.round(CX + Math.cos(a) * i - 0.5),
          Math.round(CY - Math.sin(a) * i - 0.5),
          C.needle,
        );
      for (let y = -2; y <= 1; y++)
        for (let x = -2; x <= 1; x++) set(CX + x, CY + y - 1, C.hub);
      ctx.putImageData(img, 0, 0);
    };
    // Slightly under-damped spring: the needle overshoots a hair, like hardware.
    const tick = (t: number) => {
      raf = 0;
      const target = frac(propsRef.current.value);
      if (reduced.matches) {
        pos = target;
        vel = 0;
      } else {
        const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60;
        const k = 90;
        const c = 2 * Math.sqrt(k) * 0.72;
        vel += (-(pos - target) * k - vel * c) * dt;
        pos += vel * dt;
      }
      paint();
      if (Math.abs(pos - target) > 0.0005 || Math.abs(vel) > 0.0005) kick();
      last = raf ? t : 0; // stopped (settled or offscreen): the next run starts afresh
    };
    // Frames run only while the gauge is on screen; scrolling in catches up.
    const kick = () => {
      if (seen && !raf) raf = requestAnimationFrame(tick);
    };
    kickRef.current = kick;
    // The last entry is the current state: one callback can hold an enter and a leave.
    const io = new IntersectionObserver((es) => {
      seen = es[es.length - 1].isIntersecting;
      kick();
    });
    io.observe(canvas);
    paint();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
    // Mount-once: propsRef always holds the latest values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // aria-valuenow stays in range, like a <meter>; the text is the reading.
  const now = Math.min(max, Math.max(min, value));
  const shown = Number(value).toFixed(clampedDecimals) + unit;

  return (
    <div
      className={className}
      style={
        {
          display: "inline-grid",
          justifyItems: "center",
          gap: "0.25rem",
          width: "var(--sb-gauge-size, 12rem)",
          maxWidth: "100%",
          verticalAlign: "middle",
          // The readout scales with the gauge: cqi is 1% of its width.
          containerType: "inline-size",
          ...style,
        } as React.CSSProperties
      }
    >
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        aria-hidden="true"
        style={
          {
            width: "100%",
            aspectRatio: `${W} / ${H}`,
            imageRendering: "pixelated",
          } as React.CSSProperties
        }
      />
      {/* Holds the dial's colours, which paint() reads: CSS resolves the
			    tokens (fallbacks, light-dark()), and a change to any of them repaints
			    the dial. Not rendered; zero size, no border width/style set. */}
      <i
        ref={colourRef}
        onTransitionEnd={() => kickRef.current()}
        style={
          {
            position: "absolute",
            forcedColorAdjust: "none",
            color: "var(--sb-ok, #6EF59A)",
            borderColor:
              "var(--sb-warn, #F5C451) var(--sb-danger, #F2777A) var(--sb-border, #283552) var(--sb-text-1, #F3F4FA)",
            outlineColor: "var(--sb-brand, #8C6BFF)",
            transition: "1ms",
          } as React.CSSProperties
        }
      />
      <div
        role="meter"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={now}
        aria-valuetext={shown}
        aria-label={label || "Gauge"}
        style={{ display: "grid", justifyItems: "center", lineHeight: 1.2 }}
      >
        <span
          style={{
            color: "var(--sb-text-1, #F3F4FA)",
            fontFamily: "var(--sb-font-display, inherit)",
            fontSize: "max(0.875rem, 12.5cqi)",
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {shown}
        </span>
        {label ? (
          <span
            style={{
              color: "var(--sb-text-2, #AEBBDD)",
              fontSize: "max(0.625rem, 6.25cqi)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {label}
          </span>
        ) : null}
      </div>
    </div>
  );
}
