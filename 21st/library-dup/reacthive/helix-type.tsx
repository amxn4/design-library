"use client";

import { useEffect, useRef } from "react";

/*
 * Helix Type: two lines of text printed on ribbons wound round a turning double helix. Each letter sits on its own
 * tile of ribbon, turned along the strand and squashed by the turn, so the letters facing you read and the ones
 * round the back show through mirrored and dim. Faint rungs join the strands. Scrolling spins it, and it turns
 * slowly on its own. One 2D canvas, letters sorted back to front each frame.
 */

type Props = {
  /** The first strand's text; it repeats to fill the helix. */
  text: string;
  /** The second strand's text (the first again if left out). */
  textB?: string;
  /** Full turns from top to bottom. */
  turns?: number;
  /** How fast it turns on its own, in degrees a second; 0 turns it only when you scroll. */
  speed?: number;
  /** The two ribbons' colours. */
  colorA?: string;
  colorB?: string;
  /** Letter colour on the ribbons. */
  ink?: string;
  /** Font weight (the parent's font family is used). */
  weight?: number;
  className?: string;
};

type Glyph = { ch: string; y: number; w: number; strand: number };

/** A colour darkened toward black by t (0 black, 1 as given), as an rgb() string. */
const dim = (c: string, t: number) => {
  const hx = c.replace("#", "");
  const n = parseInt(hx.length === 3 ? hx.replace(/./g, "$&$&") : hx, 16);
  return `rgb(${Math.round(((n >> 16) & 255) * t)},${Math.round(((n >> 8) & 255) * t)},${Math.round((n & 255) * t)})`;
};

export function HelixType({ text, textB, turns = 2.4, speed = 14, colorA = "#ff5a36", colorB = "#7b6cff", ink = "#0b0b0c", weight = 600, className = "" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ speed });
  useEffect(() => {
    settings.current = { speed };
  }, [speed]);

  useEffect(() => {
    const el = box.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0,
      h = 0,
      dpr = 1,
      R = 0,
      fs = 16,
      top = 0,
      span = 0;
    let glyphs: Glyph[] = [];
    let rot = 0,
      spin = 0,
      lastScroll = window.scrollY;
    let visible = false,
      raf = 0,
      last = 0,
      drawn = 0,
      family = "sans-serif";

    const layout = () => {
      const r = el.getBoundingClientRect();
      w = r.width;
      h = r.height;
      if (!w || !h) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      R = Math.min(w * 0.2, h * 0.2, 260);
      fs = Math.max(11, Math.min(22, R * 0.15));
      top = h * 0.05;
      span = h * 0.9;
      family = getComputedStyle(el).fontFamily || "sans-serif";
      ctx.font = `${weight} ${fs}px ${family}`;
      // Lay each strand's letters along its path by their true widths, repeating the text to fill it.
      const dTheta = (turns * Math.PI * 2) / span;
      const ds = Math.sqrt(1 + R * R * dTheta * dTheta);
      glyphs = [];
      [text, textB ?? text].forEach((t, strand) => {
        const src = (t.trim() + "  ·  ").replace(/\s+/g, " ");
        let y = 0,
          i = 0;
        while (y < span && i < 4000) {
          const ch = src[i % src.length];
          const cw = Math.max(fs * 0.3, ctx.measureText(ch).width) * 1.06;
          glyphs.push({ ch, y: top + y, w: cw, strand });
          y += cw / ds;
          i++;
        }
      });
      draw();
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.font = `${weight} ${fs}px ${family}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const cx = w / 2;
      const dTheta = (turns * Math.PI * 2) / span;
      const persp = R * 5;
      // Each letter's place on the helix, its depth, and how it lies on screen.
      const items = glyphs.map((g) => {
        const th = (g.y - top) * dTheta + rot + (g.strand ? Math.PI : 0);
        const z = Math.cos(th) * R;
        const s = persp / (persp - z);
        const x = cx + Math.sin(th) * R * s;
        const y = h / 2 + (g.y - h / 2) * s;
        // Along the strand on screen: across by the helix's turn, down by the pitch.
        const dx = Math.cos(th) * R * dTheta,
          dy = 1;
        const proj = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const squash = proj / Math.sqrt(1 + R * R * dTheta * dTheta);
        return { g, x, y, z, s, ang, squash, front: Math.cos(th) > 0 };
      });
      items.sort((a, b) => a.z - b.z);
      // The rungs, faint, between the strands at regular steps down the helix.
      ctx.strokeStyle = colorA;
      ctx.lineWidth = 1;
      for (let y = top; y < top + span; y += span / (turns * 10)) {
        const th = (y - top) * dTheta + rot;
        const ax = cx + Math.sin(th) * R,
          bx = cx - Math.sin(th) * R;
        ctx.globalAlpha = 0.12 + 0.12 * Math.abs(Math.sin(th));
        ctx.beginPath();
        ctx.moveTo(ax, y);
        ctx.lineTo(bx, y);
        ctx.stroke();
      }
      const bandH = fs * 1.32;
      // Back half, then front half; within each, every tile first and the letters over them, so a neighbour's
      // tile never clips a letter while the front still covers the back.
      const place = (it: (typeof items)[number]) => {
        ctx.translate(it.x, it.y);
        ctx.rotate(it.ang);
        // Round the back the ribbon shows its reverse: the letter mirrored.
        ctx.scale((it.front ? 1 : -1) * Math.max(0.02, it.squash) * it.s, it.s);
      };
      const depthOf = (it: (typeof items)[number]) => (it.z / R + 1) / 2;
      for (const half of [items.filter((it) => !it.front), items.filter((it) => it.front)]) {
        for (const it of half) {
          ctx.save();
          place(it);
          // Solid tiles, darkened with depth, so overlapping neighbours don't leave seams.
          ctx.globalAlpha = 1;
          ctx.fillStyle = dim(it.g.strand ? colorB : colorA, 0.3 + 0.7 * depthOf(it));
          ctx.fillRect(-it.g.w / 2 - 1.4, -bandH / 2, it.g.w + 2.8, bandH);
          ctx.restore();
        }
        ctx.fillStyle = ink;
        for (const it of half) {
          ctx.save();
          place(it);
          ctx.globalAlpha = 0.3 + 0.7 * depthOf(it);
          ctx.fillText(it.g.ch, 0, fs * 0.04);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // A scroll kicks the spin, which eases back to the steady turn.
      const sy = window.scrollY;
      spin += (sy - lastScroll) * 0.006;
      lastScroll = sy;
      spin *= Math.exp(-dt * 3);
      rot += ((settings.current.speed * Math.PI) / 180) * dt + spin * dt * 6;
      // A slow drift reads the same at half the frames: full rate only while a scroll is spinning it.
      if (Math.abs(spin) > 0.01 || now - drawn > 30) {
        drawn = now;
        draw();
      }
      if (visible && (settings.current.speed > 0 || Math.abs(spin) > 0.002)) raf = requestAnimationFrame(frame);
      else raf = 0;
    };
    const wake = () => {
      if (raf || !visible || reduced) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    const ro = new ResizeObserver(layout);
    io.observe(el);
    ro.observe(el);
    document.fonts?.ready.then(() => layout());
    const onScroll = () => wake();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [text, textB, turns, colorA, colorB, ink, weight]);

  return (
    <div ref={box} className={`relative size-full ${className}`}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <p className="sr-only">
        {text}
        {textB ? ` ${textB}` : ""}
      </p>
    </div>
  );
}

export default HelixType;
