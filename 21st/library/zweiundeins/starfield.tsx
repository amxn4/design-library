"use client";

import * as React from "react";
import { useEffect, useRef } from "react";

// Each CSS pixel block is PX device-independent pixels: chunky on purpose.
const PX = 3;

const TINTS: Record<string, [string, string]> = {
  white: ["--sb-text-1", "#F3F4FA"],
  violet: ["--sb-brand-light", "#B09AFF"],
  cyan: ["--sb-accent", "#65BFFF"],
  green: ["--sb-datastar", "#6EF59A"],
};

export interface StarfieldProps {
  /** Flight speed (0 pauses the field). 0-100, default 20. */
  speed?: number;
  /** Number of stars. 20-1500, default 300. */
  density?: number;
  /** Star colour (from theme tokens). Default 'white'. */
  tint?: "white" | "violet" | "cyan" | "green";
  /** Draw streaks instead of dots. Default false. */
  warp?: boolean;
  /** Accessible label (empty for a decorative background). */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

interface Star {
  x: number;
  y: number;
  z: number;
  pz: number;
}

/**
 * Starfield — a warp-speed pixel starfield. Speed, density and colour are props.
 * Ported to React from the original `<sb-starfield>` web component (Starbase / Rocket)
 * by zweiundeins (https://starbase.zweiundeins.gmbh), MIT licensed.
 */
export default function Starfield({
  speed = 20,
  density = 300,
  tint = "white",
  warp = false,
  label = "Animated starfield",
  className,
  style,
}: StarfieldProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({ speed, density, tint, warp, label });
  const syncRef = useRef<() => void>(() => {});

  propsRef.current = { speed, density, tint, warp, label };

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    // willReadFrequently: paint() reads each new star colour back from this canvas.
    const ctx = canvas.getContext("2d", {
      willReadFrequently: true,
    }) as CanvasRenderingContext2D;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    let w = 0;
    let h = 0;
    let css: string | undefined;
    let rgb: Uint8ClampedArray | undefined;
    let img = ctx.createImageData(1, 1);
    let stars: Star[] = [];
    let raf = 0;
    let last = 0;
    let v = 0;
    let visible = true;

    const spawn = (s: Partial<Star> = {}): Star => {
      s.x = (Math.random() * 2 - 1) * 1.2;
      s.y = (Math.random() * 2 - 1) * 1.2;
      s.z = Math.random() * 0.95 + 0.05;
      s.pz = s.z;
      return s as Star;
    };
    // None before the field has a size: a still frame moves every star on
    // screen, and on a stand-in size that would bunch them in the middle.
    const populate = () => {
      const n = w ? Math.round(propsRef.current.density) : 0;
      while (stars.length < n) stars.push(spawn());
      stars.length = n;
    };
    // Without a size (not laid out yet, or hidden) it keeps the last one.
    const resize = () => {
      const x = Math.floor(host.clientWidth / PX);
      const y = Math.floor(host.clientHeight / PX);
      if (x && y) {
        canvas.width = w = x;
        canvas.height = h = y;
        img = ctx.createImageData(x, y);
        populate();
      }
    };
    const plot = (x: number, y: number, a: number) => {
      x |= 0;
      y |= 0;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = (y * w + x) * 4;
      if (img.data[i + 3] >= a) return;
      img.data.set(rgb!, i);
      img.data[i + 3] = a;
    };
    const line = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      a: number,
    ) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) {
        plot(
          x0 + ((x1 - x0) * i) / n,
          y0 + ((y1 - y0) * i) / n,
          Math.round(a * (0.35 + (0.65 * i) / n)),
        );
      }
    };
    // paint() without dt draws the stars where they are, as the last frame did.
    const paint = (dt?: number) => {
      // Resolve the colour (tokens, oklch, …) to RGB on one pixel, once per
      // colour: putImageData below overwrites it.
      const [token, fallback] = TINTS[propsRef.current.tint];
      const c =
        getComputedStyle(host).getPropertyValue(token).trim() || fallback;
      if (c !== css) {
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = "#000";
        ctx.fillStyle = css = c;
        ctx.fillRect(0, 0, 1, 1);
        rgb = ctx.getImageData(0, 0, 1, 1).data;
      }
      img.data.fill(0);
      const f = Math.min(w, h) * 0.9;
      if (dt !== undefined && dt >= 0)
        v = (propsRef.current.speed / 100) * 0.9 * dt;
      next: for (const s of stars) {
        if (dt !== undefined && dt >= 0) {
          s.pz = s.z;
          s.z -= v;
          if (s.z <= 0.02) {
            spawn(s);
            s.z = 1;
            s.pz = 1;
          }
        }
        let sx: number;
        let sy: number;
        // Off screen: a moving field shows the new star from the next frame
        // on; a still one draws until it has one on screen, so it shows them all.
        while (
          ((sx = w / 2 + (s.x / s.z) * f),
          (sy = h / 2 + (s.y / s.z) * f),
          sx < 0 || sy < 0 || sx >= w || sy >= h)
        ) {
          if ((spawn(s), v)) continue next;
        }
        // Nearer stars are brighter: four stepped levels.
        const a = [70, 130, 200, 255][Math.min(3, Math.floor((1 - s.z) * 4))];
        if (propsRef.current.warp && v > 0) {
          line(w / 2 + (s.x / s.pz) * f, h / 2 + (s.y / s.pz) * f, sx, sy, a);
        } else {
          plot(sx, sy, a);
          if (s.z < 0.25) {
            plot(sx + 1, sy, a);
            plot(sx, sy + 1, a);
            plot(sx + 1, sy + 1, a);
          }
        }
      }
      ctx.putImageData(img, 0, 0);
    };
    // The frame it stops on is a still one (dt = 0), e.g. when reduced motion is turned on.
    const tick = (t: number) => {
      const go = visible && !reduced.matches && propsRef.current.speed > 0;
      paint(go && last ? Math.min(0.05, (t - last) / 1000) : 0);
      last = go ? t : 0;
      raf = go ? requestAnimationFrame(tick) : 0;
    };
    // A still field paints once more (dt = 0 moves nothing).
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };
    const sync = () => {
      const { label: currentLabel } = propsRef.current;
      if (currentLabel) {
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", currentLabel);
      } else {
        canvas.setAttribute("role", "none");
        canvas.removeAttribute("aria-label");
      }
      populate();
      kick();
    };
    syncRef.current = sync;

    resize();
    sync();
    // Resizing clears the canvas after this frame's animation callbacks: draw
    // it again right away, or the frame shows it blank.
    const ro = new ResizeObserver(() => {
      resize();
      paint();
    });
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      kick();
    });
    io.observe(host);
    // Token colours change with the theme: repaint a still field too.
    reduced.addEventListener("change", kick);
    scheme.addEventListener("change", kick);
    addEventListener("sb-theme-change", kick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      reduced.removeEventListener("change", kick);
      scheme.removeEventListener("change", kick);
      removeEventListener("sb-theme-change", kick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mirrors the original `observeProps(sync)`: re-sync whenever a public prop changes.
  useEffect(() => {
    syncRef.current();
  }, [speed, density, tint, warp, label]);

  return (
    <div
      ref={hostRef}
      className={className}
      style={{
        display: "block",
        width: "100%",
        height: "var(--sb-starfield-height, 12rem)",
        borderRadius: "var(--sb-radius, 8px)",
        overflow: "hidden",
        background: "var(--sb-surface-inset, #0B1224)",
        contain: "strict",
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          imageRendering: "pixelated",
        }}
      />
    </div>
  );
}
