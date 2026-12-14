"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ═════════════════════════════════════════════════════════════════════
   Dot-Matrix Notifications
   A toast system printed by a 9-pin dot-matrix printer onto continuous
   tractor-feed paper.

   - Glyphs are rasterised to a real 6×9 pin grid from any font, so any
     text prints, dot by dot.
   - Bidirectional, logic-seeking head: odd lines print right-to-left
     and the carriage skips trailing blanks, like the real machines.
   - Two-colour ribbon: errors print in red.
   - Greenbar or plain stock, sprocket holes, perforations.
   - Drag a sheet to tear it off. Sheets auto-tear; hover pauses.
   - Synthesized head buzz, line-feed thunk and tear rip (opt-in).

   Usage:
     <DotMatrixToaster />            // mount once
     printer.print({ title: "Deploy complete", body: "main → prod", tone: "success" })
   ═════════════════════════════════════════════════════════════════════ */

/* ─────────────────────────── Store ─────────────────────────── */

export type PrintTone = "default" | "success" | "warning" | "error";
export type PrintJob = {
  title: string;
  body?: string;
  tone?: PrintTone;
  /** ms after printing before the sheet tears itself off. 0 = never. */
  duration?: number;
  action?: { label: string; onClick: () => void };
};
type Item = {
  id: string; n: number; at: Date; title: string; body?: string; tone: PrintTone;
  duration: number; action?: PrintJob["action"]; torn: boolean;
};

let items = [] as Item[];
let seq = 41;
const subs = new Set([] as ((x: Item[]) => void)[]);
const emit = () => subs.forEach((f) => f(items));

export const printer = {
  /** Queue a job. Returns its id. */
  print(job: PrintJob | string) {
    const j = typeof job === "string" ? { title: job } : job;
    seq++;
    const it: Item = {
      id: `job-${seq}-${Math.random().toString(36).slice(2, 7)}`,
      n: seq, at: new Date(), title: j.title, body: j.body,
      tone: j.tone ?? "default", duration: j.duration ?? 6000, action: j.action, torn: false,
    };
    items = [it, ...items];
    emit();
    return it.id;
  },
  /** Tear a sheet off (animated). */
  tear(id: string) {
    items = items.map((i) => (i.id === id ? { ...i, torn: true } : i));
    emit();
  },
  /** Tear everything. */
  clear() {
    items = items.map((i) => ({ ...i, torn: true }));
    emit();
  },
};
const remove = (id: string) => { items = items.filter((i) => i.id !== id); emit(); };

/* ─────────────────────────── Pin glyphs ─────────────────────────── */
// Each glyph is a 6-column × 9-row pin matrix (5 + 1 spacing), rows 0–6 cap
// height, 7–8 descenders: the classic 9-pin layout.

export type PrintQuality = "draft" | "nlq";
// draft: true 9-pin, 5×9 per glyph. nlq: two offset passes, 10×18.
const Q = {
  draft: { gw: 5, gh: 9, cell: 6, pitch: 1.55, r: 0.82, S: 12, th: 0.34 },
  nlq: { gw: 10, gh: 18, cell: 12, pitch: 0.775, r: 0.6, S: 6, th: 0.42 },
};
const glyphCache = new Map([] as [string, number[][]][]);

function glyph(ch: string, q: PrintQuality): number[][] {
  const key = q + ch;
  const hit = glyphCache.get(key);
  if (hit) return hit;
  const { gw, gh, cell, S, th } = Q[q];
  const cols: number[][] = Array.from({ length: cell }, () => []);
  if (typeof document === "undefined" || ch === " ") { glyphCache.set(key, cols); return cols; }
  const cv = document.createElement("canvas");
  cv.width = gw * S;
  cv.height = gh * S;
  const g = cv.getContext("2d", { willReadFrequently: true });
  if (!g) return cols;
  const fam = '"Courier New", ui-monospace, SFMono-Regular, Menlo, monospace';
  g.font = `700 100px ${fam}`;
  const adv = g.measureText("M").width;
  const cap = g.measureText("H").actualBoundingBoxAscent || 70;
  const size = (100 * (gw * S)) / adv;
  g.font = `700 ${size}px ${fam}`;
  const capPx = (cap * size) / 100;
  const capRows = (gh * 7) / 9;
  const sy = (capRows * S) / capPx;
  g.fillStyle = "#000";
  g.textBaseline = "alphabetic";
  g.textAlign = "center";
  g.setTransform(1, 0, 0, sy, (gw / 2) * S, capRows * S);
  g.fillText(ch, 0, 0);
  const data = g.getImageData(0, 0, cv.width, cv.height).data;
  const pad = Math.max(1, Math.round(S / 6));
  for (let c = 0; c < gw; c++) {
    for (let r = 0; r < gh; r++) {
      let sum = 0;
      for (let y = r * S + pad; y < r * S + S - pad; y++) for (let x = c * S + pad; x < c * S + S - pad; x++) sum += data[(y * cv.width + x) * 4 + 3];
      if (sum / ((S - 2 * pad) * (S - 2 * pad) * 255) > th) cols[c].push(r);
    }
  }
  glyphCache.set(key, cols);
  return cols;
}

/* ─────────────────────────── Layout constants ─────────────────────────── */

const LINE_H = 21;
const MARGIN = 24; // tractor margin each side
const TOP = 12;
const BOTTOM = 14;
const CPS = 160; // characters per second
const FEED_MS = 70;

const INK = { default: "#1f2433", success: "#1f2433", warning: "#1f2433", error: "#b3202a" };
const TAG = { default: "NOTICE", success: "OK", warning: "WARN", error: "** ERROR **" };

/* ─────────────────────────── Audio ─────────────────────────── */

type Sfx = { head: () => void; feed: () => void; rip: () => void; stop: () => void };
function makeSfx(get: () => AudioContext | null): Sfx {
  let src: AudioBufferSourceNode | null = null;
  let gain: GainNode | null = null;
  return {
    head() {
      const c = get();
      if (!c || src) return;
      // 9-pin buzz: square carrier gated by a fast LFO
      const len = Math.floor(c.sampleRate * 0.5);
      const b = c.createBuffer(1, len, c.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const t = i / c.sampleRate;
        const gate = Math.sin(2 * Math.PI * 190 * t) > 0.2 ? 1 : 0.15;
        d[i] = (Math.sign(Math.sin(2 * Math.PI * 1250 * t)) * 0.6 + (Math.random() * 2 - 1) * 0.4) * gate;
      }
      src = c.createBufferSource();
      src.buffer = b;
      src.loop = true;
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1800;
      bp.Q.value = 0.8;
      gain = c.createGain();
      gain.gain.value = 0.0001;
      gain.gain.exponentialRampToValueAtTime(0.06, c.currentTime + 0.02);
      src.connect(bp).connect(gain).connect(c.destination);
      src.start();
    },
    stop() {
      const c = get();
      if (!c || !src || !gain) { src = null; return; }
      const s = src;
      gain.gain.cancelScheduledValues(c.currentTime);
      gain.gain.setValueAtTime(gain.gain.value, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.03);
      s.stop(c.currentTime + 0.05);
      src = null;
      gain = null;
    },
    feed() {
      const c = get();
      if (!c) return;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(160, c.currentTime);
      o.frequency.exponentialRampToValueAtTime(70, c.currentTime + 0.05);
      g.gain.setValueAtTime(0.09, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.06);
      o.connect(g).connect(c.destination);
      o.start();
      o.stop(c.currentTime + 0.07);
    },
    rip() {
      const c = get();
      if (!c) return;
      const len = Math.floor(c.sampleRate * 0.22);
      const b = c.createBuffer(1, len, c.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.3 ? 1 : 0.25) * (1 - i / len);
      const s = c.createBufferSource();
      s.buffer = b;
      const hp = c.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(900, c.currentTime);
      hp.frequency.exponentialRampToValueAtTime(3500, c.currentTime + 0.2);
      const g = c.createGain();
      g.gain.value = 0.22;
      s.connect(hp).connect(g).connect(c.destination);
      s.start();
    },
  };
}

/* ─────────────────────────── Text layout ─────────────────────────── */

function wrap(text: string, cols: number) {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      if (!line) line = word;
      else if (line.length + 1 + word.length <= cols) line += " " + word;
      else { out.push(line); line = word; }
      while (line.length > cols) { out.push(line.slice(0, cols)); line = line.slice(cols); }
    }
    out.push(line);
  }
  return out;
}

type Line = { text: string; ink: string; bold: boolean };

function layout(it: Item, cols: number): Line[] {
  const ink = INK[it.tone];
  const hh = it.at.toTimeString().slice(0, 8);
  const tag = TAG[it.tone];
  const job = `#${String(it.n).padStart(4, "0")}`;
  const head = `${hh}  ${tag}`;
  const lines: Line[] = [
    { text: head + " ".repeat(Math.max(1, cols - head.length - job.length)) + job, ink: it.tone === "error" ? INK.error : "#5b6070", bold: false },
    ...wrap(it.title.toUpperCase(), cols).map((t) => ({ text: t, ink, bold: true })),
  ];
  if (it.body) lines.push(...wrap(it.body, cols).map((t) => ({ text: t, ink: "#1f2433", bold: false })));
  if (it.action) lines.push({ text: "", ink, bold: false });
  return lines;
}

/* ─────────────────────────── Sheet ─────────────────────────── */

type SheetProps = {
  item: Item;
  width: number;
  paper: "greenbar" | "plain";
  quality: PrintQuality;
  canPrint: boolean;
  headEl: { current: HTMLDivElement | null };
  sfx: Sfx;
  reduced: boolean;
  onPrinted: (id: string) => void;
  onGone: (id: string) => void;
};

const Sheet = React.memo(function Sheet({ item, width, paper, quality, canPrint, headEl, sfx, reduced, onPrinted, onGone }: SheetProps) {
  const QQ = Q[quality];
  const CPC = QQ.cell;
  const PITCH = QQ.pitch;
  const cols = Math.floor((width - MARGIN * 2 - 18) / (CPC * PITCH));
  const lines = React.useMemo(() => layout(item, cols), [item, cols]);
  const height = TOP + lines.length * LINE_H + BOTTOM;
  const canvasRef = React.useRef(null as HTMLCanvasElement | null);
  const [shown, setShown] = React.useState(reduced ? lines.length : 0);
  const [done, setDone] = React.useState(reduced);
  const [drag, setDrag] = React.useState(null as { x: number; y: number } | null);
  const [tearDir, setTearDir] = React.useState(0);
  const start = React.useRef(null as { x: number; y: number } | null);
  const gone = React.useRef(false);

  // ink jitter is stable per sheet
  const rnd = React.useMemo(() => {
    let s = item.n * 9301 + 49297;
    return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  }, [item.n]);

  /* draw columns [from, to) of a line onto the canvas */
  const drawSpan = React.useCallback((g: CanvasRenderingContext2D, li: number, from: number, to: number) => {
    const L = lines[li];
    const x0 = MARGIN + 9;
    const y0 = TOP + li * LINE_H + 3;
    g.fillStyle = L.ink;
    for (let col = from; col < to; col++) {
      const ci = Math.floor(col / CPC);
      const ch = L.text[ci];
      if (!ch || ch === " ") continue;
      const pins = glyph(ch, quality)[col % CPC];
      for (const r of pins) {
        const strikes = L.bold ? 2 : 1;
        for (let k = 0; k < strikes; k++) {
          g.globalAlpha = 0.72 + rnd() * 0.28;
          g.beginPath();
          g.arc(x0 + col * PITCH + k * 0.5 + (rnd() - 0.5) * 0.22, y0 + r * PITCH + (rnd() - 0.5) * 0.22, QQ.r, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
    g.globalAlpha = 1;
  }, [lines, rnd, quality]);

  /* print */
  React.useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(width * dpr);
    cv.height = Math.round(height * dpr);
    const g = cv.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, height);

    if (reduced || done) {
      lines.forEach((l, i) => drawSpan(g, i, 0, l.text.trimEnd().length * CPC));
      return;
    }
    if (!canPrint) return;

    // timeline: each line costs its (trimmed) columns at CPS, plus a line feed
    const colMs = 1000 / (CPS * CPC);
    const spans = lines.map((l) => l.text.trimEnd().length * CPC);
    const starts: number[] = [];
    let t = 0;
    for (const s of spans) { starts.push(t); t += s * colMs + FEED_MS; }
    const total = t;
    const drawn = spans.map(() => 0);
    let lineSeen = -1;
    let raf = 0;
    const t0 = performance.now();
    const printable = width - MARGIN * 2 - 18;

    const frame = (now: number) => {
      const el = now - t0;
      let headX = null as number | null;
      for (let i = 0; i < lines.length; i++) {
        if (el < starts[i]) break;
        if (i > lineSeen) { lineSeen = i; setShown(i + 1); if (i > 0) sfx.feed(); }
        const want = Math.min(spans[i], Math.floor((el - starts[i]) / colMs));
        if (want > drawn[i]) {
          const ltr = i % 2 === 0;
          if (ltr) drawSpan(g, i, drawn[i], want);
          else drawSpan(g, i, spans[i] - want, spans[i] - drawn[i]);
          drawn[i] = want;
        }
        if (want < spans[i]) {
          const ltr = i % 2 === 0;
          const pos = ltr ? want : spans[i] - want;
          headX = (pos * PITCH) / printable;
        }
      }
      const h = headEl.current;
      if (h) {
        if (headX !== null) {
          h.style.transform = `translateX(${Math.max(0, Math.min(1, headX)) * printable}px)`;
          sfx.head();
        } else sfx.stop();
      }
      if (el >= total) {
        sfx.stop();
        setDone(true);
        onPrinted(item.id);
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); sfx.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canPrint, width, height]);

  /* tear */
  const tearing = item.torn || tearDir !== 0;
  React.useEffect(() => {
    if (!tearing || gone.current) return;
    gone.current = true;
    sfx.rip();
    if (typeof navigator !== "undefined" && "vibrate" in navigator) { try { navigator.vibrate(12); } catch { /* noop */ } }
    const t = window.setTimeout(() => onGone(item.id), reduced ? 0 : 520);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tearing]);

  const dir = tearDir || (item.n % 2 ? 1 : -1);
  const visibleH = TOP + Math.max(1, shown) * LINE_H + (done ? BOTTOM : 4);

  const greenbar = paper === "greenbar"
    ? `repeating-linear-gradient(to bottom, rgba(124,176,124,.20) 0 ${LINE_H}px, transparent ${LINE_H}px ${LINE_H * 2}px)`
    : "none";

  return (
    <div
      className="relative"
      style={{
        height: tearing ? 0 : visibleH,
        transition: reduced ? undefined : tearing ? "height 380ms cubic-bezier(.4,0,.2,1) 120ms" : "height 90ms linear",
        zIndex: tearing ? 0 : 1,
      }}
    >
      <div
        role="status"
        aria-live={item.tone === "error" ? "assertive" : "polite"}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          start.current = { x: e.clientX, y: e.clientY };
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!start.current) return;
          setDrag({ x: e.clientX - start.current.x, y: Math.max(0, e.clientY - start.current.y) });
        }}
        onPointerUp={() => {
          const d = drag;
          start.current = null;
          setDrag(null);
          if (d && (Math.abs(d.x) > 90 || d.y > 70)) setTearDir(d.x >= 0 ? 1 : -1);
        }}
        onPointerCancel={() => { start.current = null; setDrag(null); }}
        className={cn("absolute inset-x-0 top-0 touch-none select-none", done ? "cursor-grab active:cursor-grabbing" : "")}
        style={{
          height,
          clipPath: tearing
            ? `polygon(${zigzag(width, 0, 5, false)}, ${zigzag(width, height, 5, true)})`
            : `inset(0 0 ${height - visibleH}px 0)`,
          transform: tearing
            ? `translate(${dir * 70}px, 90px) rotate(${dir * 9}deg)`
            : drag ? `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 28}deg)` : "none",
          opacity: tearing ? 0 : 1,
          transition: reduced ? undefined : tearing
            ? "transform 480ms cubic-bezier(.5,0,.75,0), opacity 440ms ease-in 80ms"
            : drag ? "none" : "transform 300ms cubic-bezier(.34,1.56,.64,1)",
          transformOrigin: "50% 0%",
        }}
      >
        {/* paper */}
        <div
          className="absolute inset-0"
          style={{
            background: `${greenbar === "none" ? "" : greenbar + ","} #fbfaf3`,
            backgroundPosition: `0 ${TOP}px`,
            boxShadow: "0 0 0 1px rgba(60,50,30,.10), 0 1px 0 rgba(0,0,0,.06), 0 14px 28px -14px rgba(0,0,0,.5)",
          }}
        />
        {/* tractor margins: holes + perforation */}
        {[0, 1].map((side) => (
          <div
            key={side}
            aria-hidden
            className="absolute top-0 h-full"
            style={{
              [side ? "right" : "left"]: 0,
              width: MARGIN,
              background: "#fbfaf3",
              borderRight: side ? undefined : "1px dashed rgba(0,0,0,.13)",
              borderLeft: side ? "1px dashed rgba(0,0,0,.13)" : undefined,
            }}
          >
            <div
              className="absolute inset-0 bg-background"
              style={{
                WebkitMaskImage: "radial-gradient(circle at 50% 50%, #000 3.6px, transparent 4.2px)",
                maskImage: "radial-gradient(circle at 50% 50%, #000 3.6px, transparent 4.2px)",
                WebkitMaskSize: `${MARGIN}px 21px`,
                maskSize: `${MARGIN}px 21px`,
                WebkitMaskPosition: "0 0",
                maskPosition: "0 0",
              }}
            />
            {/* punched rim */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: "radial-gradient(circle at 50% 50%, transparent 3.5px, rgba(60,50,30,.32) 3.8px, rgba(60,50,30,.1) 4.5px, transparent 5px)",
                backgroundSize: `${MARGIN}px 21px`,
              }}
            />
          </div>
        ))}
        {/* bottom perforation */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-px" style={{ backgroundImage: "repeating-linear-gradient(to right, rgba(0,0,0,.22) 0 3px, transparent 3px 6px)" }} />
        {/* ink */}
        <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute left-0 top-0" style={{ width, height }} />
        {/* action, printed as a box */}
        {item.action && done && (
          <button
            type="button"
            onClick={() => { item.action?.onClick(); printer.tear(item.id); }}
            className="absolute rounded-[3px] border-[1.5px] border-dashed px-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/40"
            style={{ left: MARGIN + 9, top: TOP + (lines.length - 1) * LINE_H - 1, height: LINE_H - 3, color: INK[item.tone], borderColor: INK[item.tone] }}
          >
            [ {item.action.label} ]
          </button>
        )}
        <span className="sr-only">
          {TAG[item.tone]}: {item.title}. {item.body}
        </span>
      </div>
    </div>
  );
});

function zigzag(w: number, y: number, amp: number, reverse: boolean) {
  const pts: string[] = [];
  const step = 9;
  for (let x = 0; x <= w; x += step) pts.push(`${x}px ${y + ((x / step) % 2 ? amp : 0) * (reverse ? -1 : 1)}px`);
  return (reverse ? pts.reverse() : pts).join(", ");
}

/* ─────────────────────────── Toaster ─────────────────────────── */

export interface DotMatrixToasterProps {
  /** Pin to a viewport corner, or render inline where you place it. */
  position?: "top-right" | "top-left" | "inline";
  width?: number;
  paper?: "greenbar" | "plain";
  /** "nlq" (near letter quality, default) or "draft" (raw 9-pin). */
  quality?: PrintQuality;
  /** Max sheets on the strip before the oldest tears off. */
  max?: number;
  sound?: boolean;
  label?: string;
  className?: string;
}

export function DotMatrixToaster({
  position = "top-right",
  width = 368,
  paper = "greenbar",
  quality = "nlq",
  max = 4,
  sound = false,
  label = "LQ-9 · TRACTOR FEED",
  className,
}: DotMatrixToasterProps) {
  const [list, setList] = React.useState(items);
  const [printed, setPrinted] = React.useState(new Set([] as string[]));
  const [hover, setHover] = React.useState(false);
  const headEl = React.useRef(null as HTMLDivElement | null);
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    const f = (x: Item[]) => setList(x);
    subs.add(f);
    setList(items);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    return () => { subs.delete(f); };
  }, []);

  /* audio */
  const soundRef = React.useRef(sound);
  soundRef.current = sound;
  const ac = React.useRef(null as AudioContext | null);
  const sfx = React.useMemo(() => makeSfx(() => {
    if (!soundRef.current || typeof window === "undefined") return null;
    if (!ac.current) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ac.current = new AC();
    }
    if (ac.current.state === "suspended") void ac.current.resume();
    return ac.current;
  }), []);

  /* one job prints at a time, oldest first */
  const printingId = React.useMemo(() => {
    for (let i = list.length - 1; i >= 0; i--) if (!printed.has(list[i].id) && !list[i].torn) return list[i].id;
    return null;
  }, [list, printed]);
  const visible = list.filter((i) => printed.has(i.id) || i.id === printingId || i.torn);

  const onPrinted = React.useCallback((id: string) => setPrinted((s) => new Set(s).add(id)), []);
  const onGone = React.useCallback((id: string) => {
    remove(id);
    setPrinted((s) => { const n = new Set(s); n.delete(id); return n; });
  }, []);

  /* overflow: tear the oldest */
  React.useEffect(() => {
    const live = visible.filter((i) => !i.torn);
    if (live.length > max) printer.tear(live[live.length - 1].id);
  }, [visible, max]);

  /* auto-tear (paused while hovered) */
  React.useEffect(() => {
    if (hover) return;
    const timers = visible
      .filter((i) => printed.has(i.id) && !i.torn && i.duration > 0)
      .map((i, k) => window.setTimeout(() => printer.tear(i.id), i.duration + k * 400));
    return () => timers.forEach(clearTimeout);
  }, [visible, printed, hover]);

  const busy = printingId !== null;
  const fixed = position !== "inline";

  return (
    <section
      aria-label="Notifications"
      className={cn(
        fixed && "fixed z-[100]",
        position === "top-right" && "right-4 top-4",
        position === "top-left" && "left-4 top-4",
        className,
      )}
      style={{ width }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* ── printer housing ── */}
      <div
        className="relative z-10 rounded-t-[14px] rounded-b-[6px] px-4 pb-3 pt-2.5"
        style={{
          background: "linear-gradient(180deg,#ece6d6 0%,#d9d1bd 100%)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,.7), inset 0 -2px 3px rgba(0,0,0,.12), 0 0 0 1px rgba(0,0,0,.18), 0 14px 28px -12px rgba(0,0,0,.5)",
        }}
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9.5px] font-bold uppercase tracking-[0.28em] text-[#6f6656]" style={{ textShadow: "0 1px 0 rgba(255,255,255,.6)" }}>
            {label}
          </span>
          <span className="flex items-center gap-3 font-mono text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#7d7462]">
            <span className="flex items-center gap-1.5">
              <span className="size-[6px] rounded-full" style={{ background: "#3ddc6f", boxShadow: "0 0 6px #3ddc6f" }} />
              Online
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className={cn("size-[6px] rounded-full", busy && !reduced && "animate-pulse")}
                style={{ background: busy ? "#ffb020" : "#8a826f", boxShadow: busy ? "0 0 6px #ffb020" : "none" }}
              />
              Busy
            </span>
          </span>
        </div>
        {/* platen slot with the print head */}
        <div className="relative mt-2.5 h-[18px] rounded-[4px]" style={{ background: "linear-gradient(180deg,#1b1a17,#2b2925)", boxShadow: "inset 0 2px 4px rgba(0,0,0,.6), 0 1px 0 rgba(255,255,255,.55)" }}>
          <div className="absolute inset-x-2 top-1/2 h-[3px] -translate-y-1/2 rounded-full" style={{ background: "linear-gradient(180deg,#5b5a57,#3a3936)" }} />
          <div
            ref={headEl}
            aria-hidden
            className="absolute top-[2px] h-[14px] w-[18px] rounded-[3px]"
            style={{
              left: MARGIN - 16 + 9,
              background: "linear-gradient(180deg,#d8d4c8,#9b968a)",
              boxShadow: "0 1px 2px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.6)",
              transition: busy ? "none" : "transform 500ms cubic-bezier(.22,1,.36,1)",
            }}
          >
            <span className="absolute inset-x-[5px] bottom-[2px] h-[3px] rounded-[1px] bg-[#2a2a2a]" />
          </div>
        </div>
      </div>

      {/* ── continuous paper ── */}
      <div className="relative -mt-[6px] mx-[3px]" style={{ width: width - 6 }}>
        {visible.map((it) => (
          <Sheet
            key={it.id}
            item={it}
            width={width - 6}
            paper={paper}
            quality={quality}
            canPrint={it.id === printingId}
            headEl={headEl}
            sfx={sfx}
            reduced={reduced}
            onPrinted={onPrinted}
            onGone={onGone}
          />
        ))}
      </div>
    </section>
  );
}

export default DotMatrixToaster;
