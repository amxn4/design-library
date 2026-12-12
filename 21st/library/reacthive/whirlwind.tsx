"use client";

import { useEffect, useMemo, useRef } from "react";

type Props = {
  /** The text. Blank lines start new paragraphs. */
  text: string;
  /** Seconds the twister takes to set the whole text down. */
  duration?: number;
  /** How wide the twister is at the top, as a share of the text's width. */
  width?: number;
  className?: string;
};

type Glyph = {
  el: HTMLSpanElement;
  hx: number;
  hy: number;
  angle: number;
  spin: number;
  height: number;
  land: number;
  sentence: number;
  state: 0 | 1 | 2;
  from: { x: number; y: number; r: number; s: number };
  t: number;
  x: number;
  y: number;
  tumble: number;
  lift: number;
};

const easeOut = (t: number) => 1 - (1 - t) ** 3;
// How far ahead of its turn a letter joins the twister, as a share of the whole reveal.
const WINDOW = 0.6;

/**
 * A paragraph that arrives on the wind. A twister of its own letters travels along the lines, and as it touches
 * down each letter drops out of the funnel into its place, in reading order, so the text writes itself in a
 * storm. Afterwards, point at a sentence and its letters lift into a small whirl that follows the pointer, then
 * drop back into place when you move on.
 */
export function Whirlwind({ text, duration = 3.2, width = 0.22, className = "" }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const settings = useRef({ duration, width });
  useEffect(() => {
    settings.current = { duration, width };
  });

  // The text split into paragraphs, sentences, words and letters, keeping words whole on a line.
  const tree = useMemo(() => {
    let sentence = 0;
    return text.split(/\n\s*\n/).map((para) =>
      para
        .trim()
        .split(/(?<=[.!?])\s+/)
        .map((s) => ({ id: sentence++, words: s.split(/\s+/) })),
    );
  }, [text]);

  useEffect(() => {
    const el = host.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let glyphs: Glyph[] = [];
    let raf = 0;
    let then = performance.now();
    let started = -1;
    let clock = 0;
    let settled = false;
    // The page top of the text, measured with the letters, so the frame never reads layout.
    let pageTop = 0;
    const funnel = { bx: 0, by: 0, tx: 0 };
    const gust = { on: -1, x: 0, y: 0 };

    const measure = () => {
      const box = el.getBoundingClientRect();
      const spans = [...el.querySelectorAll<HTMLSpanElement>("[data-ch]")];
      // Measure with nothing moved.
      spans.forEach((s) => (s.style.transform = "none"));
      pageTop = box.top + window.scrollY;
      const fresh = glyphs.length !== spans.length;
      glyphs = spans.map((s, i) => {
        const b = s.getBoundingClientRect();
        const old = glyphs[i];
        return {
          el: s,
          hx: b.left - box.left + b.width / 2,
          hy: b.top - box.top + b.height / 2,
          angle: old?.angle ?? Math.random() * Math.PI * 2,
          spin: old?.spin ?? 2.6 + Math.random() * 1.6,
          height: old?.height ?? Math.random(),
          land: (i / Math.max(1, spans.length - 1)) * 0.985 + Math.random() * 0.015,
          sentence: Number(s.dataset.s),
          state: fresh ? (reduced ? 2 : 0) : (old?.state ?? 2),
          from: old?.from ?? { x: 0, y: 0, r: 0, s: 1 },
          t: old?.t ?? 0,
          x: old?.x ?? 0,
          y: old?.y ?? 0,
          tumble: old?.tumble ?? (Math.random() < 0.5 ? -1 : 1) * (25 + Math.random() * 35),
          lift: old?.lift ?? 0,
        };
      });
      glyphs.forEach((g) => {
        if (g.state === 2) g.el.style.transform = "none";
        g.el.style.opacity = g.state === 2 ? "1" : "0";
      });
      if (fresh && glyphs.length) {
        funnel.bx = funnel.tx = glyphs[0].hx;
        funnel.by = glyphs[0].hy;
      }
    };

    // The loop runs only while the text is on screen and something is moving: the storm, a gust, letters
    // drifting home. Pointer moves wake it; once everything is in place it stops asking for frames.
    let running = false;
    let onScreen = false;
    const wake = () => {
      if (running || !onScreen || started < 0 || reduced) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };

    // A point on the twister: its spine rises from the foot (bx, by) and bends toward the lagging top, swaying,
    // and widens like a trumpet; u is the height up it, 0 at the foot and 1 at the top.
    const spine = (u: number, bx: number, by: number, tx: number, tall: number, sway: number) => ({
      x: bx + (tx - bx) * u ** 1.5 + Math.sin(sway + u * 4.2) * tall * 0.07 * u,
      y: by - tall * u,
    });
    // How a letter in a funnel is drawn: round the spine at radius r, the ring seen a little from above, smaller
    // and fainter round the back.
    const place = (g: Glyph, cx: number, cy: number, r: number, fade: number) => {
      const depth = Math.sin(g.angle);
      g.x = cx + Math.cos(g.angle) * r - g.hx;
      g.y = cy + depth * r * 0.24 - g.hy;
      const s = 0.62 + (depth + 1) * 0.19;
      g.el.style.transform = `translate(${g.x.toFixed(1)}px, ${g.y.toFixed(1)}px) rotate(${((g.angle * g.tumble) % 360).toFixed(0)}deg) scale(${s.toFixed(3)})`;
      g.el.style.opacity = (fade * (0.3 + (depth + 1) * 0.35)).toFixed(2);
      return s;
    };

    const frame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      if (!onScreen || started < 0 || reduced) {
        running = false;
        return;
      }
      let moving = !settled;
      clock += dt;
      const { duration, width } = settings.current;
      const w = el.clientWidth;
      const progress = clock / duration;
      // The twister's foot follows the letter being set down; its top trails behind, so it leans as it moves.
      const next =
        glyphs.find((g) => g.state === 0 && g.land >= progress) ?? glyphs[glyphs.length - 1];
      if (next) {
        funnel.bx += (next.hx - funnel.bx) * (1 - Math.exp(-dt * 7));
        funnel.by += (next.hy - funnel.by) * (1 - Math.exp(-dt * 7));
      }
      funnel.tx += (funnel.bx - funnel.tx) * (1 - Math.exp(-dt * 2.6));
      if (!settled) {
        // Tall enough to read as a twister, short enough to stay on screen. It spins up from the foot at the start
        // and, as the last letters go, ropes out: what's left of it is all near the ground.
        const room = pageTop - window.scrollY + funnel.by - 40;
        const grow = easeOut(Math.min(1, clock / 0.7));
        const tall = Math.max(120, Math.min(window.innerHeight * 0.46, room)) * grow;
        // Never too narrow to read as a funnel, even in a phone-width column.
        const topR = Math.max(w * width * 0.5, Math.min(64, w * 0.19)) * grow;
        const footR = 8 + w * 0.008;
        const sway = clock * 1.6;
        // The top trails the foot, but only so far: it bends, it never lies down.
        const lean = funnel.bx + Math.max(-tall * 0.4, Math.min(tall * 0.4, funnel.tx - funnel.bx));
        for (const g of glyphs) {
          if (g.state === 0) {
            // Letters join the top of the funnel a while before their turn, ride it down as the turn comes, and
            // reach the foot just as it does; they whirl faster the lower they are, as in a real vortex.
            const wait = g.land - progress;
            if (wait > WINDOW) continue;
            // Letters linger in the wide top and speed up down the narrow throat, so the top ring is full and the
            // funnel's shape reads.
            const u = Math.min(1, Math.max(0, wait / WINDOW) ** 0.6 * 0.9 + g.height * 0.1);
            g.angle += dt * g.spin * (0.7 + (1 - u) * 2.1);
            const c = spine(u, funnel.bx, funnel.by, lean, tall, sway);
            const fade = Math.min(1, (WINDOW - wait) / (WINDOW * 0.08)) * Math.min(1, grow * 1.5);
            const s = place(g, c.x, c.y, footR + topR * u ** 1.35, fade);
            if (wait <= 0) {
              g.state = 1;
              g.t = 0;
              g.from = { x: g.x, y: g.y, r: (g.angle * g.tumble) % 360, s };
            }
          } else if (g.state === 1) {
            // Flung out of the foot along the way it was spinning, then curving down into its place.
            g.t = Math.min(1, g.t + dt / 0.38);
            const e = easeOut(g.t);
            const kx = g.from.x - Math.sin(g.angle) * 22;
            const ky = g.from.y - 16;
            const x = (1 - e) ** 2 * g.from.x + 2 * (1 - e) * e * kx;
            const y = (1 - e) ** 2 * g.from.y + 2 * (1 - e) * e * ky;
            g.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(g.from.r * (1 - e)).toFixed(1)}deg) scale(${(g.from.s + (1 - g.from.s) * e).toFixed(3)})`;
            g.el.style.opacity = Math.min(1, 0.55 + g.t * 1.5).toFixed(2);
            if (g.t >= 1) {
              g.state = 2;
              // Home: nothing left over for the gust to ease back from.
              g.x = g.y = 0;
              g.el.style.transform = "none";
              g.el.style.opacity = "1";
            }
          }
        }
        if (glyphs.every((g) => g.state === 2)) settled = true;
      } else {
        // A gust: the hovered sentence's letters lift into a small twister of their own at the pointer, and
        // ease home when it leaves.
        const sway = clock * 1.6;
        for (const g of glyphs) {
          if (g.sentence === gust.on) {
            moving = true;
            const u = g.height;
            g.angle += dt * g.spin * (0.7 + (1 - u) * 1.6);
            const c = spine(u, gust.x, gust.y + 10, gust.x - 30, 150, sway);
            const r = 5 + 62 * u ** 1.7;
            const depth = Math.sin(g.angle);
            const tx = c.x + Math.cos(g.angle) * r - g.hx;
            const ty = c.y + depth * r * 0.24 - g.hy;
            const k = 1 - Math.exp(-dt * (4 + u * 3));
            g.x += (tx - g.x) * k;
            g.y += (ty - g.y) * k;
            g.lift += (1 - g.lift) * k;
            const s = 1 - g.lift * (0.38 - (depth + 1) * 0.19);
            g.el.style.transform = `translate(${g.x.toFixed(1)}px, ${g.y.toFixed(1)}px) rotate(${((g.angle * g.tumble * g.lift) % 360).toFixed(0)}deg) scale(${s.toFixed(3)})`;
            g.el.style.opacity = (1 - g.lift * (0.7 - (depth + 1) * 0.35)).toFixed(2);
          } else if (Math.abs(g.x) + Math.abs(g.y) > 0.3 || g.lift > 0.01) {
            // Back home, quick but not instant.
            moving = true;
            const k = Math.exp(-dt * (6 + g.height * 4));
            g.x *= k;
            g.y *= k;
            g.lift *= k;
            g.el.style.transform = `translate(${g.x.toFixed(1)}px, ${g.y.toFixed(1)}px) scale(${(1 - g.lift * 0.2).toFixed(3)})`;
            g.el.style.opacity = (1 - g.lift * 0.3).toFixed(2);
          } else if (g.x || g.y || g.lift) {
            g.x = g.y = g.lift = 0;
            g.el.style.transform = "none";
            g.el.style.opacity = "1";
          }
        }
      }
      if (moving) raf = requestAnimationFrame(frame);
      else running = false;
    };

    const begin = () => {
      if (started >= 0) return;
      started = performance.now();
      clock = 0;
      wake();
    };
    let io: IntersectionObserver | null = null;
    let near: IntersectionObserver | null = null;
    let disposed = false;
    document.fonts.ready.then(() => {
      if (disposed) return;
      measure();
      io = new IntersectionObserver(([e]) => e.isIntersecting && begin(), { threshold: 0.35 });
      io.observe(el);
      near = new IntersectionObserver(
        ([e]) => {
          onScreen = e.isIntersecting;
          wake();
        },
        { rootMargin: "100px" },
      );
      near.observe(el);
    });
    let timer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        measure();
        wake();
      }, 120);
    });
    ro.observe(el);

    const onMove = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      gust.x = e.clientX - b.left;
      gust.y = e.clientY - b.top;
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-sentence]");
      gust.on = settled && !reduced && target ? Number(target.dataset.sentence) : -1;
      wake();
    };
    const onLeave = () => {
      gust.on = -1;
      wake();
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      near?.disconnect();
      clearTimeout(timer);
      ro.disconnect();
      io?.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [tree]);

  return (
    <div ref={host} className={`relative ${className}`}>
      {tree.map((para, p) => (
        <p key={p} className="[&+&]:mt-[1em]">
          {para.map((s) => (
            <span key={s.id} data-sentence={s.id}>
              {s.words.map((word, w) => (
                <span key={w}>
                  <span className="inline-block whitespace-nowrap" aria-hidden="true">
                    {[...word].map((ch, c) => (
                      <span
                        key={c}
                        data-ch
                        data-s={s.id}
                        className="inline-block opacity-0 will-change-transform"
                      >
                        {ch}
                      </span>
                    ))}
                  </span>
                  <span className="sr-only">{word}</span>{" "}
                </span>
              ))}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}
