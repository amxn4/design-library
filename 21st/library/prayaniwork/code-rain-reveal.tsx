"use client";

import * as React from "react";

/**
 * CodeRainReveal
 * Columns of falling characters rain down the frame. As each column's
 * head passes a letter of your text, the letter locks in with a green flash.
 * The text holds, fades, and the rain starts again (or plays once).
 */

const CHARSETS = {
  letters: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  binary: "01",
  katakana: "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ0123456789",
  symbols: "#%&*+=<>/\\|{}[]$@?!",
} as const;

export type CodeRainCharset = keyof typeof CHARSETS;

export interface CodeRainRevealProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Text the rain reveals. Use \n for a line break. */
  text?: string;
  /** Fall speed in px per second. Leave empty to scale with the frame height,
   *  so the reveal takes the same time at any size. */
  speed?: number;
  /** Number of rain columns. Leave empty for one column about every 23px. */
  columns?: number;
  /** Characters in each falling trail. */
  trail?: number;
  /** Seconds the finished text stays before the next loop. */
  hold?: number;
  /** Loop forever, or play once and leave the text on screen. */
  loop?: boolean;
  /** A preset, or any string of characters to rain with. */
  charset?: CodeRainCharset | (string & {});
  /** Background colour. */
  background?: string;
  /** Colour of the revealed text and of each trail's leading character. */
  ink?: string;
  /** Bright trail colour, also used for the flash when a letter locks in. */
  accent?: string;
  /** Colour of the fading end of each trail. */
  accentDim?: string;
  /** CSS font-family for the revealed text and the rain. */
  fontFamily?: string;
  /** Text size in px. Leave empty to fit the frame. */
  fontSize?: number;
  fontWeight?: number;
  /** Letter spacing, in em. */
  tracking?: number;
  /** Line height, as a multiple of the font size. */
  leading?: number;
  /** Glow on letters as they lock in. */
  glow?: boolean;
  /** Called each time every letter has been revealed. */
  onReveal?: () => void;
}

type Glyph = { ch: string; x: number; y: number };

/**
 * Full width and 16:9 by default. A width, height or aspect class you pass
 * replaces the matching default, so there is no class conflict to resolve.
 */
function frameClasses(className?: string) {
  const own = ` ${className ?? ""} `;
  const has = (re: RegExp) => re.test(own);
  const width = has(/[\s:](w-|size-)/) ? "" : "w-full";
  const height = has(/[\s:](h-|size-|aspect-)/) ? "" : "aspect-video";
  return ["relative overflow-hidden", width, height, className]
    .filter(Boolean)
    .join(" ");
}

const DEFAULT_FONT =
  '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const hash = (i: number, j: number) => {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function layoutText(
  ctx: CanvasRenderingContext2D,
  text: string,
  W: number,
  H: number,
  family: string,
  weight: number,
  sizeProp: number | undefined,
  tracking: number,
  leading: number,
): { glyphs: Glyph[]; size: number } {
  const paras = (text || " ").split("\n");

  // Fit the longest line to about half the frame when no size is given.
  let size = sizeProp ?? 0;
  if (!sizeProp) {
    ctx.font = `${weight} 100px ${family}`;
    const widest = Math.max(
      1,
      ...paras.map(
        (p) =>
          ctx.measureText(p).width +
          tracking * 100 * Math.max(0, Array.from(p).length - 1),
      ),
    );
    const byWidth = (W * 0.5) / (widest / 100);
    const byHeight = (H * 0.46) / (paras.length * leading);
    size = clamp(Math.min(byWidth, byHeight), 12, 220);
  }

  const adv = tracking * size;
  const maxW = W - size * 1.2;
  ctx.font = `${weight} ${size}px ${family}`;
  const measure = (s: string) =>
    ctx.measureText(s).width + adv * Math.max(0, Array.from(s).length - 1);

  // Wrap on spaces if a line is wider than the frame.
  const lines: string[] = [];
  for (const para of paras) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) > maxW) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }

  const lh = size * leading;
  const top = H / 2 - ((lines.length - 1) * lh) / 2;
  const glyphs: Glyph[] = [];
  lines.forEach((ln, li) => {
    const chars = Array.from(ln);
    const widths = chars.map((c) => ctx.measureText(c).width);
    const total =
      widths.reduce((a, b) => a + b, 0) + adv * Math.max(0, chars.length - 1);
    let x = (W - total) / 2;
    chars.forEach((ch, ci) => {
      glyphs.push({ ch, x: x + widths[ci] / 2, y: top + li * lh });
      x += widths[ci] + adv;
    });
  });
  return { glyphs, size };
}

export function CodeRainReveal({
  text = "ACCESS\nGRANTED",
  speed,
  columns,
  trail = 14,
  hold = 2,
  loop = true,
  charset = "letters",
  background = "#04090A",
  ink = "#E9FFF1",
  accent = "#2BE38B",
  accentDim = "#0F5B37",
  fontFamily = DEFAULT_FONT,
  fontSize,
  fontWeight = 700,
  tracking = 0.05,
  leading = 1.4,
  glow = true,
  onReveal,
  className,
  style,
  ...rest
}: CodeRainRevealProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const opts = {
    text, speed, columns, trail, hold, loop, charset, background, ink,
    accent, accentDim, fontFamily, fontSize, fontWeight, tracking, leading, glow,
  };
  const optsRef = React.useRef(opts);
  const onRevealRef = React.useRef(onReveal);
  const kickRef = React.useRef<() => void>(() => {});
  const restartRef = React.useRef<() => void>(() => {});

  // Hand the latest props to the animation loop and redraw if it is idle.
  React.useEffect(() => {
    optsRef.current = opts;
    onRevealRef.current = onReveal;
    kickRef.current();
  });

  // New text or a switch between loop and play-once starts from the top.
  React.useEffect(() => {
    restartRef.current();
  }, [text, loop]);

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let t = 0;
    let visible = true;
    let firedCycle = -1;
    let fontsVersion = 0;
    let cache: { key: string; glyphs: Glyph[]; size: number } | null = null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const glyphsFor = (o: typeof opts) => {
      const key = [
        W, H, o.text, o.fontFamily, o.fontSize, o.fontWeight, o.tracking,
        o.leading, fontsVersion,
      ].join("|");
      if (!cache || cache.key !== key) {
        cache = {
          key,
          ...layoutText(
            ctx, o.text, W, H, o.fontFamily, o.fontWeight, o.fontSize,
            o.tracking, o.leading,
          ),
        };
      }
      return cache;
    };

    /** Draws one frame. Returns true once there is nothing left to animate. */
    const draw = () => {
      const o = optsRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      ctx.fillStyle = o.background;
      ctx.fillRect(0, 0, W, H);
      if (W < 2 || H < 2) return true;

      const set =
        (CHARSETS as Record<string, string>)[o.charset] ||
        o.charset ||
        CHARSETS.letters;
      const spd = Math.max(1, o.speed ?? Math.max(320, H * 0.45));
      const trailLen = Math.max(1, Math.round(o.trail));
      const cols = Math.max(
        1,
        Math.round(o.columns ?? Math.max(8, Math.round(W / 23))),
      );
      const cw = W / cols;
      const rfs = Math.min(cw * 1.1, 22);
      const fall = (H + 200) / spd;
      const cycle = fall + o.hold + 0.8;
      const endOnce =
        fall * 0.5 + (H + 40 + rfs + trailLen * rfs * 1.1) / spd + 0.5;
      const still = reduce.matches;

      let tl: number;
      let out = 0;
      if (still) tl = endOnce;
      else if (o.loop) {
        tl = t % cycle;
        out = smooth(fall + o.hold, cycle, tl);
      } else tl = Math.min(t, endOnce);

      const headOf = (k: number) =>
        (tl - hash(k, 1.7) * fall * 0.5) * spd - 40;

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // The rain: a bright head, a few accent characters, then a dim tail.
      if (!still) {
        ctx.font = `500 ${rfs}px ${o.fontFamily}`;
        for (let k = 0; k < cols; k++) {
          const x = (k + 0.5) * cw;
          const head = headOf(k);
          for (let j = 0; j < trailLen; j++) {
            const y = head - j * rfs * 1.1;
            if (y < -rfs || y > H + rfs) continue;
            ctx.globalAlpha =
              (1 - j / trailLen) * (1 - out) * (j === 0 ? 1 : 0.7);
            ctx.fillStyle = j === 0 ? o.ink : j < 3 ? o.accent : o.accentDim;
            const ch =
              set[Math.floor(hash(k * 13 + j, Math.floor(t * 12 + j)) * set.length)];
            ctx.fillText(ch, x, y);
          }
        }
      }

      // The words: each letter appears once its column's head has passed it.
      const { glyphs, size } = glyphsFor(o);
      ctx.font = `${o.fontWeight} ${size}px ${o.fontFamily}`;
      ctx.shadowColor = o.accent;
      let all = true;
      let shown = 0;
      for (const g of glyphs) {
        if (g.ch === " ") continue;
        const k = clamp(Math.floor(g.x / cw), 0, cols - 1);
        const head = headOf(k);
        if (head < g.y) {
          all = false;
          continue;
        }
        shown++;
        const since = (head - g.y) / spd;
        ctx.globalAlpha = 1 - out;
        ctx.fillStyle = since < 0.15 ? o.accent : o.ink;
        ctx.shadowBlur =
          o.glow && since < 0.4 ? 14 * dpr * (1 - since / 0.4) : 0;
        ctx.fillText(g.ch, g.x, g.y);
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      if (all && shown > 0) {
        const c = o.loop && !still ? Math.floor(t / cycle) : 0;
        if (c !== firedCycle) {
          firedCycle = c;
          onRevealRef.current?.();
        }
      }
      return still || (!o.loop && t >= endOnce);
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      t += dt;
      const finished = draw();
      if (!finished && visible && !document.hidden) {
        raf = requestAnimationFrame(frame);
      } else last = 0;
    };

    const start = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      cache = null;
      draw();
      start();
    };

    const onFonts = () => {
      fontsVersion++;
      start();
    };
    const onVisibility = () => {
      if (!document.hidden) start();
    };

    kickRef.current = start;
    restartRef.current = () => {
      t = 0;
      firedCycle = -1;
      start();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(wrap);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", start);
    document.fonts?.addEventListener("loadingdone", onFonts);
    document.fonts
      ?.load(`${optsRef.current.fontWeight} 40px ${optsRef.current.fontFamily}`)
      .then(onFonts)
      .catch(() => {});
    resize();

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      kickRef.current = () => {};
      restartRef.current = () => {};
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", start);
      document.fonts?.removeEventListener("loadingdone", onFonts);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label={text.replace(/\s*\n\s*/g, " ")}
      className={frameClasses(className)}
      style={{ backgroundColor: background, ...style }}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
      />
    </div>
  );
}

export default CodeRainReveal;
