"use client";

import { useEffect, useRef } from "react";

type RGB = [number, number, number];

export type AsciiInkProps = {
  /** A photo under the card, framed like `object-cover`: it breaks into characters under the cursor. */
  image?: string;
  /** Characters from faintest to densest. The first is drawn as empty space. */
  characters?: string;
  /** Character colours, faintest to densest: three hex colours blended along the ramp. */
  colors?: [string, string, string];
  /** What shows behind the characters where the photo breaks up. */
  ground?: string;
  /** Width of one character cell, in pixels; cells are 1.6 times as tall. */
  cell?: number;
  /** How far one stroke of the cursor reaches, in cells. */
  reach?: number;
  /** How long the ink lingers, 0 (gone at once) to 1 (a long trail). */
  trail?: number;
  /** Seconds after the card scrolls into view before a band of characters crosses it once. */
  sweep?: number;
  /** The font the characters are drawn in. */
  font?: string;
  className?: string;
};

const hexToRgb = (hex: string): RGB => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const hash = (x: number, y: number) => {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
};

/**
 * A small fluid on a coarse grid, solved on the CPU: the cursor pushes velocity and ink into it, the
 * ink rides the flow, keeps swirling instead of bunching up, and fades by itself.
 */
function createFluid(fw: number, fh: number, radius: number) {
  const n = fw * fh;
  const vx = new Float32Array(n);
  const vy = new Float32Array(n);
  const vx0 = new Float32Array(n);
  const vy0 = new Float32Array(n);
  const dye = new Float32Array(n);
  const dye0 = new Float32Array(n);
  const p = new Float32Array(n);
  const div = new Float32Array(n);
  const at = (x: number, y: number) =>
    Math.max(0, Math.min(fh - 1, y)) * fw + Math.max(0, Math.min(fw - 1, x));

  const edges = (b: number, a: Float32Array) => {
    for (let x = 1; x < fw - 1; x++) {
      a[at(x, 0)] = b === 2 ? -a[at(x, 1)] : a[at(x, 1)];
      a[at(x, fh - 1)] = b === 2 ? -a[at(x, fh - 2)] : a[at(x, fh - 2)];
    }
    for (let y = 1; y < fh - 1; y++) {
      a[at(0, y)] = b === 1 ? -a[at(1, y)] : a[at(1, y)];
      a[at(fw - 1, y)] = b === 1 ? -a[at(fw - 2, y)] : a[at(fw - 2, y)];
    }
  };
  const advect = (
    b: number,
    d: Float32Array,
    d0: Float32Array,
    ux: Float32Array,
    uy: Float32Array,
  ) => {
    for (let y = 1; y < fh - 1; y++)
      for (let x = 1; x < fw - 1; x++) {
        const px = Math.max(0.5, Math.min(fw - 1.5, x - 0.016 * fw * 1.4 * ux[at(x, y)]));
        const py = Math.max(0.5, Math.min(fh - 1.5, y - 0.016 * fh * 1.4 * uy[at(x, y)]));
        const x0 = Math.floor(px);
        const y0 = Math.floor(py);
        const s = px - x0;
        const t = py - y0;
        d[at(x, y)] =
          (1 - s) * ((1 - t) * d0[at(x0, y0)] + t * d0[at(x0, y0 + 1)]) +
          s * ((1 - t) * d0[at(x0 + 1, y0)] + t * d0[at(x0 + 1, y0 + 1)]);
      }
    edges(b, d);
  };
  // Keeps the flow swirling: removes any part of it that would bunch up or spread out.
  const project = (ux: Float32Array, uy: Float32Array) => {
    for (let y = 1; y < fh - 1; y++)
      for (let x = 1; x < fw - 1; x++) {
        div[at(x, y)] =
          -0.5 *
          ((ux[at(x + 1, y)] - ux[at(x - 1, y)]) / fw + (uy[at(x, y + 1)] - uy[at(x, y - 1)]) / fh);
        p[at(x, y)] = 0;
      }
    edges(0, div);
    edges(0, p);
    for (let k = 0; k < 4; k++) {
      for (let y = 1; y < fh - 1; y++)
        for (let x = 1; x < fw - 1; x++)
          p[at(x, y)] =
            (div[at(x, y)] +
              p[at(x - 1, y)] +
              p[at(x + 1, y)] +
              p[at(x, y - 1)] +
              p[at(x, y + 1)]) /
            4;
      edges(0, p);
    }
    for (let y = 1; y < fh - 1; y++)
      for (let x = 1; x < fw - 1; x++) {
        ux[at(x, y)] -= 0.5 * (p[at(x + 1, y)] - p[at(x - 1, y)]) * fw;
        uy[at(x, y)] -= 0.5 * (p[at(x, y + 1)] - p[at(x, y - 1)]) * fh;
      }
    edges(1, ux);
    edges(2, uy);
  };

  return {
    dye,
    /** Pushes velocity (cells per frame) and ink into the fluid around a point (0 to 1 across). */
    push(u: number, v: number, dx: number, dy: number, strength: number, ink: number) {
      const cx = Math.floor(u * fw);
      const cy = Math.floor(v * fh);
      const r = Math.ceil(radius);
      for (let y = -r; y <= r; y++)
        for (let x = -r; x <= r; x++) {
          const d = Math.hypot(x, y);
          if (d > radius) continue;
          const f = (1 - d / radius) ** 1.5;
          const k = at(cx + x, cy + y);
          vx[k] += dx * f * strength * 0.15;
          vy[k] += dy * f * strength * 0.15;
          dye[k] = Math.min(1.2, dye[k] + f * ink);
        }
    },
    /** Moves the fluid on one step; `fade` is how much ink is left after it. */
    step(fade: number) {
      vx0.set(vx);
      vy0.set(vy);
      project(vx0, vy0);
      advect(1, vx, vx0, vx0, vy0);
      advect(2, vy, vy0, vx0, vy0);
      project(vx, vy);
      dye0.set(dye);
      advect(0, dye, dye0, vx, vy);
      for (let i = 0; i < n; i++) {
        vx[i] *= 0.94;
        vy[i] *= 0.94;
        dye[i] *= fade;
      }
    },
  };
}

/** Every character drawn once per colour set and pixel density, into one strip to copy from. */
function drawStrip(
  characters: string,
  colors: [string, string, string],
  font: string,
  cw: number,
  ch: number,
) {
  const strip = document.createElement("canvas");
  strip.width = cw * characters.length;
  strip.height = ch;
  const ctx = strip.getContext("2d")!;
  ctx.font = `500 ${ch * 0.62}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const [a, b, c] = colors.map(hexToRgb);
  [...characters].forEach((g, i) => {
    const level = (i + 0.5) / characters.length;
    const rgb = mix(mix(a, b, smooth(0.2, 0.6, level)), c, smooth(0.65, 0.95, level));
    ctx.fillStyle = `rgb(${rgb.map(Math.round).join(" ")})`;
    ctx.fillText(g, i * cw + cw / 2, ch / 2);
  });
  return strip;
}

/** All the cards on a page share one animation loop, which only runs while one of them is moving. */
type Frame = (now: number) => boolean;
const running = new Set<Frame>();
let raf = 0;
function loop(now: number) {
  raf = 0;
  for (const f of running) if (!f(now)) running.delete(f);
  if (running.size) raf = requestAnimationFrame(loop);
}
function wake(f: Frame) {
  running.add(f);
  if (!raf) raf = requestAnimationFrame(loop);
}

/**
 * Characters poured in by the cursor. Place it first inside a card with `position: relative`, the
 * card's content after it (positioned too, so it sits on top). Moving the mouse over the card pours
 * ink into a small fluid, and wherever the ink is, characters show through, swirl and fade. With
 * `image` (the same photo the card shows, framed with `object-cover`), the photo itself breaks into
 * characters under the cursor, bright parts dense and dark parts faint, then settles back. A tap does
 * the same on touch screens. Nothing runs until the card is first touched, and nothing shows for
 * visitors who prefer reduced motion.
 */
export function AsciiInk({
  image,
  characters = " .:-+x*#%@",
  colors = ["#5c5c68", "#b9b9c6", "#ffffff"],
  ground = "#0c0c10",
  cell = 10,
  reach = 7,
  trail = 0.75,
  sweep,
  font = "ui-monospace, SFMono-Regular, Menlo, monospace",
  className = "",
}: AsciiInkProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [c0, c1, c2] = colors;

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette: [string, string, string] = [c0, c1, c2];
    const fade = 0.9 + 0.09 * Math.min(1, Math.max(0, trail));
    let cols = 0;
    let rows = 0;
    let cw = 0;
    let ch = 0;
    let fluid = createFluid(2, 2, reach);
    let strip: HTMLCanvasElement | null = null;
    // For a photo: how bright the picture is in each cell, 0 to 1.
    let lum: Float32Array | null = null;
    let picture: HTMLImageElement | null = null;

    const sample = () => {
      if (!picture?.complete || !picture.naturalWidth || !cols) return;
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      // Frame the photo the way object-cover does.
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const scale = Math.max(w / picture.naturalWidth, h / picture.naturalHeight);
      const sw = w / scale;
      const sh = h / scale;
      o.drawImage(
        picture,
        (picture.naturalWidth - sw) / 2,
        (picture.naturalHeight - sh) / 2,
        sw,
        sh,
        0,
        0,
        cols,
        rows,
      );
      const px = o.getImageData(0, 0, cols, rows).data;
      const out = new Float32Array(cols * rows);
      let lo = 1;
      let hi = 0;
      for (let i = 0; i < out.length; i++) {
        const v = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
        out[i] = v;
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
      // Stretched to the full range, so a dim photo still uses every character.
      for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / Math.max(0.05, hi - lo);
      lum = out;
    };

    // Nothing is allocated until the card is first touched or swept, so a page can have many.
    let armed = false;
    const arm = () => {
      if (armed) return;
      armed = true;
      resize();
    };
    const resize = () => {
      if (!armed) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / (cell * 1.6));
      cw = Math.round(cell * dpr);
      ch = Math.round(cell * 1.6 * dpr);
      fluid = createFluid(cols, rows, reach);
      strip = drawStrip(characters, palette, font, cw, ch);
      sample();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    // Redraw the characters once a web font has loaded.
    document.fonts?.ready.then(
      () => armed && cw && (strip = drawStrip(characters, palette, font, cw, ch)),
    );

    if (image) {
      picture = new Image();
      picture.crossOrigin = "anonymous";
      picture.decoding = "async";
      picture.onload = sample;
      picture.src = image;
    }

    const pointer = { x: 0, y: 0, px: 0, py: 0, fresh: false, has: false };
    const toLocal = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] as const;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      arm();
      const [x, y] = toLocal(e);
      if (!pointer.has) [pointer.px, pointer.py, pointer.has] = [x, y, true];
      [pointer.x, pointer.y, pointer.fresh] = [x, y, true];
      wake(frame);
    };
    const leave = () => (pointer.has = false);
    // On touch, a tap drops a splash of ink where the finger lands.
    const tap = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      arm();
      const [x, y] = toLocal(e);
      for (let a = 0; a < 6; a++) fluid.push(x, y, Math.cos(a) * 2, Math.sin(a) * 2, 0.6, 0.25);
      wake(frame);
    };
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", tap, { passive: true });

    // The entrance: once the card is well in view, an invisible cursor crosses it after `sweep` seconds.
    const pass = { from: -1, x: -0.05, y: 0.5 };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || sweep === undefined) return;
        io.disconnect();
        arm();
        pass.from = performance.now() + sweep * 1000;
        wake(frame);
      },
      { threshold: 0.35 },
    );
    if (sweep !== undefined) io.observe(canvas);

    // Pours ink along the cursor's path and stirs the fluid with it.
    const stroke = (x0: number, y0: number, x1: number, y1: number) => {
      const dx = (x1 - x0) * cols;
      const dy = (y1 - y0) * rows;
      const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 2.5));
      const speed = Math.min(1, Math.hypot(dx, dy) / 6);
      for (let i = 1; i <= steps; i++)
        fluid.push(
          x0 + ((x1 - x0) * i) / steps,
          y0 + ((y1 - y0) * i) / steps,
          dx / steps,
          dy / steps,
          0.1 + speed,
          0.3,
        );
    };

    let last = performance.now();
    let acc = 0;
    const frame: Frame = (now) => {
      if (!strip) return false;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (pointer.fresh) {
        stroke(pointer.px, pointer.py, pointer.x, pointer.y);
        [pointer.px, pointer.py, pointer.fresh] = [pointer.x, pointer.y, false];
      }
      let sweeping = false;
      if (pass.from >= 0 && now >= pass.from) {
        const k = Math.min(1, (now - pass.from) / 1100);
        const e = 1 - (1 - k) ** 2;
        const x = -0.05 + 1.1 * e;
        const y = 0.5 + 0.18 * Math.sin(k * Math.PI * 1.5);
        stroke(pass.x, pass.y, x, y);
        [pass.x, pass.y] = [x, y];
        if (k >= 1) pass.from = -1;
        else sweeping = true;
      } else if (pass.from >= 0) sweeping = true;
      // A steady 60 steps a second, whatever the screen's refresh rate.
      acc += dt;
      if (acc < 1 / 60) return true;
      acc = Math.min(acc - 1 / 60, 1 / 60);
      fluid.step(fade);

      const t = now / 1000;
      const { dye } = fluid;
      const glyphs = characters.length;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = ground;
      let ink = 0;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const k = y * cols + x;
          const d = dye[k];
          if (d > ink) ink = d;
          if (d < 0.03) continue;
          const reveal = Math.min(1, d);
          // Each cell re-rolls its character now and then, so the field shimmers; some stay empty.
          const tick = Math.floor(t * 1.5 + hash(x, y) * 7);
          const jitter = hash(x + tick * 17.31, y) - 0.5;
          const blank = hash(x * 1.7 + tick * 3.13, y * 1.7) < 0.22;
          let level: number;
          let alpha: number;
          if (lum) {
            // Each cell flips whole from photo to character, the edge scattered cell by cell; the
            // photo's brightness picks the character.
            if (reveal < 0.12 + 0.4 * hash(x * 3.1, y * 2.3)) continue;
            ctx.globalAlpha = 1;
            ctx.fillRect(x * cw, y * ch, cw, ch);
            if (blank) continue;
            // A floor, so the darkest parts of the photo still show faint characters, not holes.
            level = 0.16 + lum[k] * 0.8 + jitter * 0.16;
            alpha = Math.min(1, 0.35 + reveal);
          } else {
            if (blank) continue;
            // A slow drifting light under the ink.
            const light = 0.5 + 0.5 * Math.sin(x * 0.31 + t * 0.7) * Math.cos(y * 0.47 - t * 0.5);
            level = light * 0.6 + reveal * 0.35 + jitter * 0.3;
            alpha = reveal * (0.3 + 0.6 * light);
          }
          const g = Math.floor(Math.min(0.999, Math.max(0, level)) * glyphs);
          if (g === 0) continue;
          ctx.globalAlpha = alpha;
          ctx.drawImage(strip, g * cw, 0, cw, ch, x * cw, y * ch, cw, ch);
        }
      ctx.globalAlpha = 1;
      // Keep going while ink is still fading out; the next mouse move wakes it again.
      return ink >= 0.03 || sweeping;
    };

    return () => {
      running.delete(frame);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", tap);
      if (picture) picture.onload = null;
    };
  }, [image, characters, c0, c1, c2, ground, cell, reach, trail, sweep, font]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
