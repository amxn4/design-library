"use client";

import { useEffect, useRef } from "react";

/*
 * Line Type: a word drawn in fine horizontal lines. Every line runs the full width as a hairline and swells to a
 * thick band wherever it crosses a letter, so the word appears in the stripes. The pointer parts the lines like a
 * lens pushing through them; each point along a line hangs on a spring, so they ripple back when it passes.
 */

type Props = {
  /** The word, drawn in the parent's own font. Short words in a heavy font read best. */
  text: string;
  /** How many lines from top to bottom. */
  lines?: number;
  /** Line colour. */
  color?: string;
  /** The font weight to draw the letters in (the parent's font family is used). */
  weight?: number;
  /** How far the pointer pushes the lines, 0 to 2. */
  force?: number;
  className?: string;
};

export function LineType({
  text,
  lines = 96,
  color = "#ff3b30",
  weight = 700,
  force = 1,
  className = "",
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ force });
  useEffect(() => {
    settings.current = { force };
  }, [force]);

  useEffect(() => {
    const el = box.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let n = lines,
      w = 0,
      h = 0,
      dpr = 1,
      pitch = 0,
      step = 0,
      cols = 0;
    // Per point along every line: thickness from the letters, offset and speed of its spring.
    let thick = new Float32Array(0),
      off = new Float32Array(0),
      vel = new Float32Array(0);
    const pointer = { x: -1e4, y: -1e4, sx: 0, sy: 0, speed: 0, last: 0, inside: false };
    let reveal = reduced ? 1 : 0;
    let started = reduced;
    let visible = false,
      running = false,
      raf = 0,
      last = 0;

    const layout = () => {
      const rect = el.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      if (!w || !h) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      step = Math.max(3, w / 420);
      cols = Math.ceil(w / step) + 1;

      // The word, fitted to the box in the parent's font, drawn once off screen to read its coverage.
      const m = document.createElement("canvas");
      m.width = Math.ceil(w);
      m.height = Math.ceil(h);
      const g = m.getContext("2d", { willReadFrequently: true })!;
      const family = getComputedStyle(el).fontFamily || "sans-serif";
      g.font = `${weight} 100px ${family}`;
      const metrics = g.measureText(text);
      const cap = (metrics.actualBoundingBoxAscent || 72) + (metrics.actualBoundingBoxDescent || 0);
      const size = Math.min((w * 0.9) / Math.max(1, metrics.width), (h * 0.78) / cap) * 100;
      g.font = `${weight} ${size}px ${family}`;
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      const fm = g.measureText(text);
      const asc = fm.actualBoundingBoxAscent,
        desc = fm.actualBoundingBoxDescent;
      g.fillStyle = "#000";
      g.fillText(text, w / 2, h / 2 + (asc - desc) / 2);
      // At least 11 stripes across the letters, so a word fitted to a narrow screen still reads.
      pitch = Math.min(h / lines, (asc + desc) / 11);
      n = Math.ceil(h / pitch);
      const data = g.getImageData(0, 0, m.width, m.height).data;

      // Each point's thickness is how much of its slice of the band the letters cover: a halftone in lines.
      thick = new Float32Array(n * cols);
      off = new Float32Array(n * cols);
      vel = new Float32Array(n * cols);
      const max = pitch * 0.64;
      for (let j = 0; j < n; j++) {
        const y0 = Math.floor(j * pitch),
          y1 = Math.min(m.height - 1, Math.floor((j + 1) * pitch));
        for (let i = 0; i < cols; i++) {
          const x0 = Math.max(0, Math.floor(i * step - step / 2)),
            x1 = Math.min(m.width - 1, Math.floor(i * step + step / 2));
          let sum = 0,
            n = 0;
          for (let y = y0; y <= y1; y += 1)
            for (let x = x0; x <= x1; x += 1) {
              sum += data[(y * m.width + x) * 4 + 3];
              n++;
            }
          thick[j * cols + i] = n ? (sum / n / 255) * max : 0;
        }
      }
      draw();
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      const hair = Math.max(0.6, 1 / dpr);
      for (let j = 0; j < n; j++) {
        const y = (j + 0.5) * pitch;
        // The reveal sweeps across from the left, each line a touch behind the one above.
        const end = Math.min(cols - 1, Math.floor(((reveal * 1.25 - (j / n) * 0.25) * w) / step));
        if (end < 1) continue;
        const row = j * cols;
        ctx.beginPath();
        for (let i = 0; i <= end; i++) {
          const t = (thick[row + i] * Math.min(1, (end - i) / 18) + hair) / 2;
          ctx.lineTo(i * step, y + off[row + i] - t);
        }
        for (let i = end; i >= 0; i--) {
          const t = (thick[row + i] * Math.min(1, (end - i) / 18) + hair) / 2;
          ctx.lineTo(i * step, y + off[row + i] + t);
        }
        ctx.fill();
      }
    };

    /** How far the pointer pushes a point at (x, y) up or down: lines part round it like a lens. */
    const push = (x: number, y: number) => {
      if (!pointer.inside) return 0;
      const sigma = Math.min(w, h) * 0.13 * (1 + Math.min(1.2, pointer.speed / 1800));
      const dx = x - pointer.sx,
        dy = y - pointer.sy;
      return (
        (dy / sigma) *
        Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma)) *
        sigma *
        0.9 *
        settings.current.force
      );
    };

    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (!started) return;
      if (reveal < 1) reveal = Math.min(1, reveal + dt / 1.4);
      const rect = el.getBoundingClientRect();
      pointer.sx = pointer.x - rect.left;
      pointer.sy = pointer.y - rect.top;
      pointer.speed *= Math.exp(-dt * 6);
      let moving = reveal < 1;
      // Each point springs toward where the pointer wants it, a little under-damped so it ripples back.
      const sub = 2,
        k = 170,
        c = 13;
      for (let s = 0; s < sub; s++) {
        const d = dt / sub;
        for (let j = 0; j < n; j++) {
          const y = (j + 0.5) * pitch,
            row = j * cols;
          for (let i = 0; i < cols; i++) {
            const p = row + i;
            const target = push(i * step, y);
            if (reduced) {
              off[p] = target;
              continue;
            }
            vel[p] += ((target - off[p]) * k - vel[p] * c) * d;
            off[p] += vel[p] * d;
            if (!moving && (Math.abs(vel[p]) > 0.05 || Math.abs(target - off[p]) > 0.05))
              moving = true;
          }
        }
      }
      draw();
      if (visible && (moving || now - pointer.last < 120)) raf = requestAnimationFrame(frame);
      else running = false;
    };

    const wake = () => {
      if (running || !visible || !w) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dist = Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y);
      const dt = Math.max(8, now - pointer.last);
      if (pointer.inside) pointer.speed = Math.max(pointer.speed * 0.8, (dist / dt) * 1000);
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.last = now;
      const rect = el.getBoundingClientRect();
      pointer.inside =
        e.clientX >= rect.left - 40 &&
        e.clientX <= rect.right + 40 &&
        e.clientY >= rect.top - 40 &&
        e.clientY <= rect.bottom + 40;
      wake();
    };
    // The mouse leaving the window, or a finger lifting, lets the lines settle back.
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) {
        pointer.inside = false;
        wake();
      }
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        pointer.inside = false;
        wake();
      }
    };

    const io = new IntersectionObserver(
      ([en]) => {
        visible = en.isIntersecting;
        if (visible) {
          started = true;
          wake();
        } else {
          cancelAnimationFrame(raf);
          running = false;
        }
      },
      { threshold: 0.2 },
    );
    const ro = new ResizeObserver(layout);
    io.observe(el);
    ro.observe(el);
    // Fonts load late: lay the word out again once they're in.
    document.fonts?.ready.then(() => layout());
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onOut);
    document.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("pointerup", onUp);
    };
  }, [text, lines, color, weight]);

  return (
    <div ref={box} className={`relative size-full ${className}`}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <span className="sr-only">{text}</span>
    </div>
  );
}
