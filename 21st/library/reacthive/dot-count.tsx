"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Dot Count: an intro screen that counts to 100 in dots. Each number is set on a dot matrix; on every step each
 * dot travels to the nearest place in the next number, the change sweeping across from left to right, and dots
 * that aren't needed merge into their neighbours as they fade. A ring of dots fills with the progress behind a
 * soft glowing head with a comet's tail. At 100 the dots regroup into your mark, then a circle opens from the
 * middle and carries the ring outward, revealing the page while the mark's dots shrink away. One 2D canvas,
 * which also draws the screen itself.
 */

type Props = {
  /** The word the dots form at 100 before the page opens. */
  mark?: string;
  /** How long the count takes when it isn't given progress, in seconds. */
  duration?: number;
  /** Real progress, 0 to 100, if you have it; otherwise the count runs over `duration`. */
  progress?: number;
  /** Dot colour. */
  color?: string;
  /** Screen colour. */
  ground?: string;
  /** Font weight for the numbers and the mark (the parent's font family is used). */
  weight?: number;
  /** Called as the screen starts to open, so the page's own entrance can play underneath. */
  onReveal?: () => void;
  /** Called once the page is fully revealed. */
  onDone?: () => void;
};

type Dot = {
  x: number;
  y: number;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  a: number;
  sa: number;
  ta: number;
  t0: number;
};

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** A transition's length, in seconds, and how far its left-to-right sweep spreads the dots' starts. */
const MOVE = 0.4,
  SWEEP = 0.13;
/** How long the opening takes, in milliseconds. */
const REVEAL = 1250;

/** The count's stops on the way to 100: a few, uneven like a real load, so each number has time to read. */
function stops() {
  const n = 4 + Math.floor(Math.random() * 2);
  const out = [0];
  for (let i = 1; i < n; i++)
    out.push(Math.round((i / n) * 100 + (Math.random() - 0.5) * (40 / n)));
  out.push(100);
  return out;
}

export function DotCount({
  mark = "Ready",
  duration = 2.6,
  progress,
  color = "#f3efe6",
  ground = "#0d0d0e",
  weight = 700,
  onReveal,
  onDone,
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [gone, setGone] = useState(false);
  const [value, setValue] = useState(0);
  const target = useRef(progress);
  const done = useRef(onDone);
  const opening = useRef(onReveal);
  useEffect(() => {
    target.current = progress;
    done.current = onDone;
    opening.current = onReveal;
  }, [progress, onDone, onReveal]);

  useEffect(() => {
    const el = box.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";

    let w = 0,
      h = 0,
      dpr = 1,
      pitch = 8,
      cx = 0,
      cy = 0,
      ringR = 0;
    let dots: Dot[] = [];
    const RING = 96;
    let shown = -1,
      pct = 0;
    let phase: "count" | "mark" | "reveal" = "count";
    let phaseAt = 0,
      moveAt = -1e6,
      raf = 0,
      timer = 0,
      last = 0;
    const plan = stops();
    let planAt = 0;
    const cache = new Map<string, { x: number; y: number }[]>();
    // The head's glow: one soft radial sprite in the dot colour, drawn once.
    ctx.fillStyle = color;
    const rgb = ctx.fillStyle.startsWith("#")
      ? [1, 3, 5].map((i) => parseInt((ctx.fillStyle as string).slice(i, i + 2), 16)).join(",")
      : (ctx.fillStyle.match(/[\d.]+/g) ?? ["255", "255", "255"]).slice(0, 3).join(",");
    const glow = document.createElement("canvas");
    glow.width = glow.height = 128;
    const gg = glow.getContext("2d")!;
    const grad = gg.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, `rgba(${rgb},0.55)`);
    grad.addColorStop(0.35, `rgba(${rgb},0.18)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    gg.fillStyle = grad;
    gg.fillRect(0, 0, 128, 128);

    const size = () => {
      const r = el.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      const m = Math.min(w, h);
      pitch = Math.max(5, m * 0.0118);
      cx = w / 2;
      cy = h / 2;
      ringR = m * 0.33;
      cache.clear();
    };

    /** A number or word on the dot matrix: the lattice points inside its letters, centred on screen. */
    const points = (text: string, wide: boolean) => {
      const key = text + wide;
      const hit = cache.get(key);
      if (hit) return hit;
      const c = document.createElement("canvas");
      c.width = Math.ceil(w);
      c.height = Math.ceil(h);
      const g = c.getContext("2d", { willReadFrequently: true })!;
      const family = getComputedStyle(el).fontFamily || "sans-serif";
      g.font = `${weight} 100px ${family}`;
      const mt = g.measureText(text);
      const cap = (mt.actualBoundingBoxAscent || 72) + (mt.actualBoundingBoxDescent || 0);
      const maxW = wide ? Math.min(w * 0.8, ringR * 2.6) : ringR * 1.2;
      const fs = Math.min(maxW / Math.max(1, mt.width), (ringR * (wide ? 0.5 : 0.74)) / cap) * 100;
      g.font = `${weight} ${fs}px ${family}`;
      g.textAlign = "center";
      const fm = g.measureText(text);
      g.fillText(text, cx, cy + (fm.actualBoundingBoxAscent - fm.actualBoundingBoxDescent) / 2);
      const data = g.getImageData(0, 0, c.width, c.height).data;
      // The lattice is centred on the screen, so every number sits on the same grid and dots never shimmy.
      const ox = cx % pitch,
        oy = cy % pitch;
      const out: { x: number; y: number }[] = [];
      for (let y = oy; y < h; y += pitch)
        for (let x = ox; x < w; x += pitch)
          if (data[(Math.floor(y) * c.width + Math.floor(x)) * 4 + 3] > 128) out.push({ x, y });
      cache.set(key, out);
      return out;
    };

    /**
     * Send the dots to a new shape. Each target takes the nearest dot still free, so every dot travels a short
     * way; targets left over grow out of their nearest dot, and dots left over slide into the nearest target
     * as they fade, so they merge into the new number instead of hanging about.
     */
    const morph = (pts: { x: number; y: number }[], now: number) => {
      const live = dots.filter((d) => d.ta > 0);
      const free = new Set(live);
      const goal = [...pts].sort((a, b) => a.x - b.x || a.y - b.y);
      const next: Dot[] = [];
      for (const p of goal) {
        let best: Dot | null = null,
          bd = Infinity;
        for (const d of free) {
          const dd = (d.tx - p.x) ** 2 + (d.ty - p.y) ** 2;
          if (dd < bd) {
            bd = dd;
            best = d;
          }
        }
        if (best) {
          free.delete(best);
          best.sx = best.x;
          best.sy = best.y;
          best.sa = best.a;
          best.tx = p.x;
          best.ty = p.y;
          best.ta = 1;
          next.push(best);
        } else {
          // Grows out of the nearest dot already on its way.
          let src: Dot | null = null,
            sd = Infinity;
          for (const d of next) {
            const dd = (d.sx - p.x) ** 2 + (d.sy - p.y) ** 2;
            if (dd < sd) {
              sd = dd;
              src = d;
            }
          }
          next.push({
            x: src?.sx ?? p.x,
            y: src?.sy ?? p.y,
            sx: src?.sx ?? p.x,
            sy: src?.sy ?? p.y,
            tx: p.x,
            ty: p.y,
            a: 0,
            sa: 0,
            ta: 1,
            t0: now,
          });
        }
      }
      for (const d of free) {
        let to = { x: d.x, y: d.y },
          td = Infinity;
        for (const p of pts) {
          const dd = (d.x - p.x) ** 2 + (d.y - p.y) ** 2;
          if (dd < td) {
            td = dd;
            to = p;
          }
        }
        d.sx = d.x;
        d.sy = d.y;
        d.sa = d.a;
        d.tx = to.x;
        d.ty = to.y;
        d.ta = 0;
      }
      dots = [...next, ...free];
      // The change sweeps across from left to right: each dot starts a little later the further right it lands.
      for (const d of dots) d.t0 = now + (reduced ? 0 : (d.tx / w) * SWEEP * 1000);
      moveAt = now;
    };

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const rt = phase === "reveal" ? Math.min(1, (now - phaseAt) / REVEAL) : 0;
      // The opening grows from the middle on a sine curve, so it never lurches; once it reaches the ring it
      // carries the ring out with it.
      const open = ((1 - Math.cos(Math.PI * rt)) / 2) * Math.hypot(w, h) * 0.6;
      // The screen itself, with the reveal's circle cut out of it as it opens.
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, w, h);
      if (rt > 0) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(cx, cy, open, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
      }
      const dr = pitch * 0.36;
      ctx.fillStyle = color;
      // The ring: dim all round and lit up to the progress, the last dot filling in smoothly. Behind the lit end
      // runs a comet's tail of slightly larger dots under one soft glow. On the reveal it runs outward as the
      // edge of the opening.
      const ringFade = phase === "mark" ? Math.max(0.45, 1 - (now - phaseAt) / 900) : 1;
      const out = 1 - Math.max(0, rt - 0.5) * 2;
      const rr = Math.max(ringR, open);
      const lit = (pct / 100) * RING;
      // The head shows while the count runs and fades as the mark forms.
      const comet =
        phase === "count"
          ? Math.min(1, lit / 3)
          : phase === "mark"
            ? Math.max(0, 1 - (now - phaseAt) / 500)
            : 0;
      for (let i = 0; i < RING; i++) {
        const a = -Math.PI / 2 + (i / RING) * Math.PI * 2;
        const on = Math.max(0, Math.min(1, lit - i));
        const behind = lit - i - 0.5;
        const tail = behind >= 0 ? Math.exp(-behind / 5) * comet : 0;
        const alpha = (0.14 + 0.86 * on) * ringFade * out;
        if (alpha < 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(
          cx + Math.cos(a) * rr,
          cy + Math.sin(a) * rr,
          dr * (0.85 + tail * 0.6),
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      if (comet > 0.01 && lit > 0.2) {
        const a = -Math.PI / 2 + (lit / RING) * Math.PI * 2;
        const g = pitch * 7;
        ctx.globalAlpha = comet * out;
        ctx.drawImage(glow, cx + Math.cos(a) * rr - g / 2, cy + Math.sin(a) * rr - g / 2, g, g);
      }
      for (const d of dots) {
        if (d.a < 0.01) continue;
        // On the reveal the mark's dots shrink away, from the middle out.
        const shrink =
          rt > 0
            ? 1 -
              easeOut(
                Math.max(0, Math.min(1, rt * 2.2 - Math.hypot(d.x - cx, d.y - cy) / (ringR * 3))),
              )
            : 1;
        if (shrink <= 0.01) continue;
        ctx.globalAlpha = d.a;
        ctx.beginPath();
        ctx.arc(d.x, d.y, dr * Math.min(1, d.a) * shrink, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    /** Every dot on its own eased tween, from where it started to where it's going. */
    const step = (now: number) => {
      for (const d of dots) {
        const t = Math.max(0, Math.min(1, (now - d.t0) / 1000 / MOVE));
        const e = easeInOut(t);
        d.x = d.sx + (d.tx - d.sx) * e;
        d.y = d.sy + (d.ty - d.sy) * e;
        d.a = d.sa + (d.ta - d.sa) * easeOut(t);
      }
      dots = dots.filter((d) => d.ta > 0 || d.a > 0.01);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const settled = now - moveAt > (MOVE + SWEEP) * 1000;
      if (phase === "count") {
        const real = target.current;
        // The planned stops are taken one at a time, spread over the duration but never skipped, so a slow
        // first paint doesn't jump the count straight to 100.
        const gap = Math.max((MOVE + SWEEP) * 1000 + 90, (duration * 1000) / (plan.length - 1));
        if (
          real == null &&
          shown === plan[planAt] &&
          planAt < plan.length - 1 &&
          now - moveAt > gap
        )
          planAt++;
        const want = real != null ? Math.max(0, Math.min(100, Math.round(real))) : plan[planAt];
        pct += (want - pct) * (1 - Math.exp(-dt * 6));
        // A new number only once the last has landed and read for a beat.
        if (want !== shown && now - moveAt > (MOVE + SWEEP) * 1000 + 90) {
          shown = want;
          morph(points(String(want), false), now);
          setValue(want);
        }
        if (shown === 100 && pct > 99.5 && settled && now - moveAt > (MOVE + SWEEP) * 1000 + 260) {
          phase = "mark";
          phaseAt = now;
          pct = 100;
          morph(points(mark, true), now);
        }
      } else if (phase === "mark" && now - phaseAt > (MOVE + SWEEP) * 1000 + 600) {
        phase = "reveal";
        phaseAt = now;
        // From here the canvas draws the screen, with the opening cut out of it.
        el.style.background = "transparent";
        opening.current?.();
        if (reduced) {
          el.style.transition = "opacity 0.4s ease";
          el.style.opacity = "0";
        }
      } else if (phase === "reveal" && now - phaseAt > (reduced ? 450 : REVEAL + 50)) {
        html.style.overflow = overflow;
        setGone(true);
        done.current?.();
        return;
      }
      step(now);
      if (!(reduced && phase === "reveal")) draw(now);
      // With reduced motion nothing travels, so a few looks a second are enough.
      if (reduced) timer = window.setTimeout(() => frame(performance.now()), 120);
      else raf = requestAnimationFrame(frame);
    };

    size();
    const go = () => {
      last = performance.now();
      if (reduced) frame(last);
      else raf = requestAnimationFrame(frame);
    };
    if (document.fonts?.status === "loaded") go();
    else document.fonts?.ready.then(go);
    const ro = new ResizeObserver(() => {
      size();
      if (shown >= 0)
        morph(
          points(phase === "count" ? String(shown) : mark, phase !== "count"),
          performance.now(),
        );
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      ro.disconnect();
      html.style.overflow = overflow;
    };
  }, [mark, duration, color, ground, weight]);

  if (gone) return null;
  return (
    <div
      ref={box}
      role="progressbar"
      aria-label="Loading"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="fixed inset-0 z-[100]"
      style={{ background: ground }}
    >
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
    </div>
  );
}
