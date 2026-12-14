"use client";

import { useEffect, useRef } from "react";

/*
 * Dice Wall: a wall of dice whose faces spell a word, a dice mosaic in two tones. Dice inside the letters are
 * light dice on high faces, the rest dark dice on ones, so the word reads from across the room and up close in
 * pips. Dice tumble where the pointer passes and land back in place, a click rolls a wave across the wall to the
 * next word (dice change colour mid-roll), and now and then a few roll on their own. Colours come from the text
 * colour and the background behind the wall unless set, so it follows light and dark themes. Each face is a
 * sprite drawn once; a tumble is a few quick flips with a lift and a shadow, then a small settle.
 */

type Props = {
  /** The words the wall spells, one at a time; a click rolls to the next. */
  words?: string[];
  /** A die's size in pixels, roughly: the wall fits as many as it can. */
  size?: number;
  /** Colour of the dice around the letters. Any CSS colour, CSS variables included. Defaults to a shade of the background. */
  die?: string;
  /** Colour of their pips. Defaults to a soft tone that stands out on the die. */
  pip?: string;
  /** Colour of the dice that form the letters. Defaults to the text colour. */
  letterDie?: string;
  /** Colour of the letter dice's pips. Defaults to the background or text colour, whichever stands out on the die. */
  letterPip?: string;
  /** Font weight for the letters (the parent's font family is used). */
  weight?: number;
  className?: string;
};

type RGB = [number, number, number];
type Die = { x: number; y: number; face: number; goal: number; lit: boolean; goalLit: boolean; start: number; len: number; spin: number; show: number; flips: number; rest: number };

/** Where the pips sit on a face, on a unit square. */
const PIPS: number[][][] = [
  [],
  [[0.5, 0.5]],
  [[0.27, 0.27], [0.73, 0.73]],
  [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  [[0.27, 0.25], [0.73, 0.25], [0.27, 0.5], [0.73, 0.5], [0.27, 0.75], [0.73, 0.75]],
];

const tone = ([r, g, b]: RGB, t: number) => `rgb(${[r, g, b].map((v) => Math.round(t >= 0 ? v + (255 - v) * t : v * (1 + t))).join(",")})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)) as RGB;
const light = ([r, g, b]: RGB) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

/** Any computed CSS colour as [r, g, b, a], read back from a one-pixel canvas so oklch, hsl and the rest all work. */
function read(g: CanvasRenderingContext2D, c: string): [number, number, number, number] | null {
  g.fillStyle = "#010203";
  g.fillStyle = c;
  if (g.fillStyle === "#010203") return null;
  g.clearRect(0, 0, 1, 1);
  g.fillRect(0, 0, 1, 1);
  const d = g.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3] / 255];
}

/** The six faces of one kind of die, lit from the top left with a soft bevel and slightly sunk pips. */
function faces(s: number, die: RGB, pip: RGB) {
  const sunk = tone(pip, light(pip) > light(die) ? -0.25 : 0.25);
  return [1, 2, 3, 4, 5, 6].map((f) => {
    const c = document.createElement("canvas");
    c.width = c.height = Math.ceil(s);
    const g = c.getContext("2d")!;
    const r = s * 0.2;
    const round = (inset: number) => {
      g.beginPath();
      g.roundRect(inset, inset, s - inset * 2, s - inset * 2, r - inset * 0.5);
    };
    let grad = g.createLinearGradient(0, 0, s, s);
    grad.addColorStop(0, tone(die, 0.16));
    grad.addColorStop(1, tone(die, -0.28));
    g.fillStyle = grad;
    round(0);
    g.fill();
    // The flat top of the die, a touch inside the bevel.
    grad = g.createLinearGradient(0, 0, s, s);
    grad.addColorStop(0, tone(die, 0.06));
    grad.addColorStop(1, tone(die, -0.1));
    g.fillStyle = grad;
    round(s * 0.06);
    g.fill();
    for (const [px, py] of PIPS[f]) {
      const x = px * s,
        y = py * s,
        pr = s * 0.085;
      g.fillStyle = sunk;
      g.beginPath();
      g.arc(x, y + pr * 0.18, pr, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = tone(pip, 0);
      g.beginPath();
      g.arc(x, y, pr * 0.92, 0, Math.PI * 2);
      g.fill();
    }
    return c;
  });
}

export function DiceWall({ words = ["ROLL"], size = 30, die, pip, letterDie, letterPip, weight = 800, className = "" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = box.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const list = words.length ? words : ["ROLL"];
    const px = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;

    let w = 0,
      h = 0,
      dpr = 1,
      cell = 0,
      cols = 0,
      rows = 0,
      ox = 0,
      oy = 0;
    let dice: Die[] = [];
    // Sprites for the dice around the letters and for the letter dice.
    let ground: HTMLCanvasElement[] = [];
    let letters: HTMLCanvasElement[] = [];
    let word = 0;
    let visible = false,
      running = false,
      raf = 0;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
    const pointer = { x: -1e4, y: -1e4 };

    /** A colour prop resolved through CSS (so var(--x) works), or null when unset or unreadable. */
    const resolve = (c?: string): RGB | null => {
      if (!c) return null;
      const probe = document.createElement("span");
      probe.style.color = c;
      if (!probe.style.color) return null;
      el.appendChild(probe);
      const v = read(px, getComputedStyle(probe).color);
      probe.remove();
      return v ? [v[0], v[1], v[2]] : null;
    };

    /** The theme's colours: the text colour, and the first solid background behind the wall. */
    const paint = () => {
      const f = read(px, getComputedStyle(el).color);
      const fg: RGB = f ? [f[0], f[1], f[2]] : [240, 238, 232];
      let bg: RGB | null = null;
      for (let n: Element | null = el; n && !bg; n = n.parentElement) {
        const b = read(px, getComputedStyle(n).backgroundColor);
        if (b && b[3] > 0.5) bg = [b[0], b[1], b[2]];
      }
      bg ??= light(fg) > 0.5 ? [15, 15, 16] : [250, 250, 248];
      const s = cell * 0.84 * dpr;
      const dieC = resolve(die) ?? mix(bg, fg, 0.1);
      const letterC = resolve(letterDie) ?? fg;
      // Pips lean toward whichever of the two theme colours stands out more on their die.
      const away = (c: RGB) => (Math.abs(light(fg) - light(c)) > Math.abs(light(bg) - light(c)) ? fg : bg);
      ground = faces(s, dieC, resolve(pip) ?? mix(dieC, away(dieC), 0.45));
      letters = faces(s, letterC, resolve(letterPip) ?? mix(letterC, away(letterC), 0.9));
    };

    /** Which face each die should land on for a word, and whether it is a letter die. */
    const goals = (text: string) => {
      const m = document.createElement("canvas");
      m.width = cols;
      m.height = rows;
      const g = m.getContext("2d", { willReadFrequently: true })!;
      const family = getComputedStyle(el).fontFamily || "sans-serif";
      // Draw at 8x the grid and scale down, so each die reads the share of its cell the letters cover.
      const big = document.createElement("canvas");
      big.width = cols * 8;
      big.height = rows * 8;
      const b = big.getContext("2d")!;
      // In a squarish or tall frame a word of four or more letters splits over two lines, so its letters can be bigger.
      const lines = rows > cols * 0.7 && text.length >= 4 ? [text.slice(0, Math.ceil(text.length / 2)), text.slice(Math.ceil(text.length / 2))] : [text];
      b.font = `${weight} 100px ${family}`;
      const widest = Math.max(...lines.map((l) => b.measureText(l).width));
      const mt = b.measureText(text);
      const cap = (mt.actualBoundingBoxAscent || 72) + (mt.actualBoundingBoxDescent || 0);
      const gapY = cap * 0.22;
      const fs = Math.min((big.width * 0.84) / Math.max(1, widest), (big.height * 0.76) / (cap * lines.length + gapY * (lines.length - 1))) * 100;
      b.font = `${weight} ${fs}px ${family}`;
      b.textAlign = "center";
      const fm = b.measureText(text);
      const lineH = ((cap + gapY) * fs) / 100;
      const top = big.height / 2 - (lineH * lines.length - (gapY * fs) / 100) / 2;
      b.fillStyle = b.strokeStyle = "#000";
      // A stroke round each letter, about half a die, so even thin stems are a few dice wide.
      b.lineWidth = 4;
      b.lineJoin = "round";
      lines.forEach((l, k) => {
        const y = top + k * lineH + fm.actualBoundingBoxAscent;
        b.fillText(l, big.width / 2, y);
        b.strokeText(l, big.width / 2, y);
      });
      g.drawImage(big, 0, 0, cols, rows);
      const data = g.getImageData(0, 0, cols, rows).data;
      return dice.map((_, i) => {
        const a = data[i * 4 + 3] / 255;
        // Letters in sixes and fives on light dice, the ground in ones with a few twos.
        return a > 0.45 ? { face: Math.random() < 0.7 ? 6 : 5, lit: true } : { face: Math.random() < 0.88 ? 1 : 2, lit: false };
      });
    };

    const layout = () => {
      const r = el.getBoundingClientRect();
      w = r.width;
      h = r.height;
      if (!w || !h) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      // Smaller dice on narrow screens, so a word still gets enough of them.
      cols = Math.max(8, Math.round(w / (w < 640 ? size * 0.72 : size)));
      cell = w / cols;
      rows = Math.max(4, Math.floor(h / cell));
      ox = 0;
      oy = (h - rows * cell) / 2;
      dice = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) dice.push({ x: ox + (i + 0.5) * cell, y: oy + (j + 0.5) * cell, face: 1, goal: 1, lit: false, goalLit: false, start: -1, len: 0.6, spin: 0, show: 1, flips: 3, rest: 0 });
      const g = goals(list[word % list.length]);
      dice.forEach((d, i) => {
        d.face = d.goal = g[i].face;
        d.lit = d.goalLit = g[i].lit;
      });
      paint();
      if (label.current) label.current.textContent = list[word % list.length];
      draw(performance.now());
    };

    const draw = (now: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = cell * 0.84;
      for (const d of dice) {
        if (d.start < 0 || now < d.start) {
          ctx.drawImage((d.lit ? letters : ground)[d.face - 1], d.x - s / 2, d.y - s / 2, s, s);
          continue;
        }
        // A tumble: a few quick flips while lifted, then a landing with a little settle.
        const p = Math.min(1, (now - d.start) / 1000 / d.len);
        const flipEnd = 0.72;
        let sx = 1,
          lift = 0,
          rot = 0,
          face = d.face,
          lit = d.goalLit;
        if (p < flipEnd) {
          const q = p / flipEnd;
          const a = q * Math.PI * d.flips;
          sx = Math.max(0.06, Math.abs(Math.cos(a)));
          lift = Math.sin(q * Math.PI);
          rot = d.spin * (1 - q) * 0.6;
          face = Math.floor(a / Math.PI) % 2 === 0 ? d.show : 1 + ((d.show + Math.floor(a / Math.PI) * 2) % 6);
          // The die changes colour on the flip nearest the middle of its roll.
          lit = Math.floor(a / Math.PI) < Math.floor(d.flips / 2) ? d.lit : d.goalLit;
        } else {
          const q = (p - flipEnd) / (1 - flipEnd);
          face = d.goal;
          rot = d.rest * Math.exp(-q * 5) * Math.cos(q * 9);
          lift = 0;
        }
        const sc = 1 + lift * 0.22;
        // The shadow stays on the ground and spreads as the die lifts.
        ctx.fillStyle = `rgba(0,0,0,${0.32 * lift})`;
        ctx.beginPath();
        ctx.ellipse(d.x + lift * s * 0.12, d.y + lift * s * 0.2, s * 0.5 * sc, s * 0.42 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(d.x, d.y - lift * s * 0.12);
        ctx.rotate(rot);
        ctx.scale(sx * sc, sc);
        ctx.drawImage((lit ? letters : ground)[face - 1], -s / 2, -s / 2, s, s);
        ctx.restore();
        if (p >= 1) {
          d.face = d.goal;
          d.lit = d.goalLit;
          d.start = -1;
        }
      }
    };

    const busy = () => dice.some((d) => d.start >= 0);
    const frame = (now: number) => {
      draw(now);
      if (visible && busy()) raf = requestAnimationFrame(frame);
      else running = false;
    };
    const wake = () => {
      if (running || !visible || !dice.length) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };

    /** Set a die tumbling toward its goal after a delay. */
    const roll = (d: Die, delay: number, len = 0.55 + Math.random() * 0.25) => {
      if (d.start >= 0 && performance.now() < d.start + d.len * 1000) return;
      d.start = performance.now() + delay;
      d.len = len;
      d.flips = 2 + Math.floor(Math.random() * 3);
      d.spin = (Math.random() - 0.5) * 2.4;
      d.rest = (Math.random() - 0.5) * 0.5;
      d.show = 1 + Math.floor(Math.random() * 6);
    };

    // Where the pointer passes, nearby dice tumble and land back in place.
    let lastPass = 0;
    const onMove = (e: PointerEvent) => {
      if (reduced) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left,
        y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > w || y > h) return;
      const moved = Math.hypot(x - pointer.x, y - pointer.y);
      pointer.x = x;
      pointer.y = y;
      const now = performance.now();
      if (now - lastPass < 30 || moved < 2) return;
      lastPass = now;
      const reach = cell * 1.6;
      const i0 = Math.floor((x - ox) / cell),
        j0 = Math.floor((y - oy) / cell);
      for (let j = j0 - 2; j <= j0 + 2; j++)
        for (let i = i0 - 2; i <= i0 + 2; i++) {
          if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
          const d = dice[j * cols + i];
          const dist = Math.hypot(d.x - x, d.y - y);
          if (dist < reach && d.start < 0) roll(d, dist * 1.2);
        }
      wake();
    };

    // A click rolls the next word in, a wave running out from where you pressed.
    const next = (x: number, y: number) => {
      word++;
      const g = goals(list[word % list.length]);
      if (label.current) label.current.textContent = list[word % list.length];
      dice.forEach((d, i) => {
        d.goal = g[i].face;
        d.goalLit = g[i].lit;
        if (reduced) {
          d.face = d.goal;
          d.lit = d.goalLit;
        } else roll(d, Math.hypot(d.x - x, d.y - y) * 0.9 + Math.random() * 60, 0.6 + Math.random() * 0.3);
      });
      if (reduced) draw(performance.now());
      else wake();
    };
    const onClick = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      next(e.clientX - r.left, e.clientY - r.top);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        next(w / 2, h / 2);
      }
    };

    // A few dice roll on their own now and then, so the wall never looks frozen.
    const idle = () => {
      if (visible && !reduced && dice.length) {
        const n = 2 + Math.floor(Math.random() * 4);
        for (let k = 0; k < n; k++) roll(dice[Math.floor(Math.random() * dice.length)], k * 90);
        wake();
      }
      later(idle, 1400 + Math.random() * 1600);
    };

    // Repaint the dice when the page switches between light and dark.
    const retheme = () => {
      if (!dice.length) return;
      paint();
      draw(performance.now());
    };
    const mo = new MutationObserver(retheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", retheme);

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(raf);
        running = false;
      }
    });
    const ro = new ResizeObserver(layout);
    io.observe(el);
    ro.observe(el);
    document.fonts?.ready.then(() => layout());
    window.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("click", onClick);
    el.addEventListener("keydown", onKey);
    later(idle, 1600);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((t) => clearTimeout(t));
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      scheme.removeEventListener("change", retheme);
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("click", onClick);
      el.removeEventListener("keydown", onKey);
    };
  }, [words, size, die, pip, letterDie, letterPip, weight]);

  return (
    <div ref={box} role="button" tabIndex={0} aria-label="Roll the dice to the next word" className={`relative size-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-current/40 ${className}`}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <span ref={label} aria-live="polite" className="sr-only" />
    </div>
  );
}

export default DiceWall;
