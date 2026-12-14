"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ═════════════════════════════════════════════════════════════════════
   Pipeline Aquarium
   A pixel-art fish tank where every pipeline (or service) is a fish.

   passing  → swims calmly          running → darts, leaves bubbles
   flaky    → swims erratically     idle    → rests near the sand
   failing  → floats belly-up at the surface

   The water clouds over as more pipelines fail. Bump a pipeline's
   `deployedAt` and food sprinkles in; its fish swims up and eats it.
   Hover a fish for details, click it to select, click the water to
   scatter everyone.
   ═════════════════════════════════════════════════════════════════════ */

export type PipelineStatus = "passing" | "running" | "flaky" | "failing" | "idle";
export type Pipeline = {
  id: string;
  name: string;
  status: PipelineStatus;
  /** Timestamp of the last deploy. Changing it drops food into the tank. */
  deployedAt?: number;
  /** Optional detail line for the tooltip, e.g. "main · 2m ago". */
  meta?: string;
};

/* ─────────────────────────── Scene constants ─────────────────────────── */

const W = 160;
const H = 100;
const SURFACE = 9;
const SAND = 88;

const FISH: string[][] = [
  // frame A
  ["....ooooo...", "..oobbbbboo.", "oo.obbbbbeeo", "otobbbbbbbbo", "oo.obllllloo", "..oolllllo..", "....ooooo..."],
  // frame B (tail flick)
  ["....ooooo...", ".ooobbbbboo.", ".otobbbbbeeo", ".oobbbbbbbbo", ".otobllllloo", ".ooolllllo..", "....ooooo..."],
];
const FW = 12;
const FH = 7;

const COLORS = [
  { b: "#ff8a3d", l: "#ffd2a8" }, { b: "#4fc3f7", l: "#c9f0ff" }, { b: "#ffd54a", l: "#fff3c4" },
  { b: "#ff6fa8", l: "#ffd0e3" }, { b: "#b388ff", l: "#e6dbff" }, { b: "#2ee6c5", l: "#c6fff4" },
  { b: "#a3e635", l: "#e7ffc2" }, { b: "#f97316", l: "#fed7aa" },
];

const STATUS_COPY: { [k: string]: { label: string; tone: string; dot: string } } = {
  passing: { label: "Passing", tone: "text-emerald-500", dot: "bg-emerald-500" },
  running: { label: "Running", tone: "text-sky-500", dot: "bg-sky-500" },
  flaky: { label: "Flaky", tone: "text-amber-500", dot: "bg-amber-500" },
  failing: { label: "Failing", tone: "text-red-500", dot: "bg-red-500" },
  idle: { label: "Idle", tone: "text-muted-foreground", dot: "bg-muted-foreground/60" },
};

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}
const rand = (a: number, b: number) => a + Math.random() * (b - a);

type Fish = {
  id: string; x: number; y: number; vx: number; vy: number; tx: number; ty: number;
  dir: number; phase: number; color: { b: string; l: string }; spin: number; happy: number; retarget: number;
};
type Bubble = { x: number; y: number; r: number; v: number; wob: number };
type Pellet = { x: number; y: number; owner: string; t: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: string };

/* ─────────────────────────── Component ─────────────────────────── */

export interface PipelineAquariumProps {
  pipelines: Pipeline[];
  onSelect?: (id: string) => void;
  /** Show a small name tag under every fish. */
  showNames?: boolean;
  sound?: boolean;
  className?: string;
}

export function PipelineAquarium({ pipelines, onSelect, showNames = false, sound = false, className }: PipelineAquariumProps) {
  const canvasRef = React.useRef(null as HTMLCanvasElement | null);
  const wrapRef = React.useRef(null as HTMLDivElement | null);
  const fish = React.useRef(new Map([] as [string, Fish][]));
  const bubbles = React.useRef([] as Bubble[]);
  const pellets = React.useRef([] as Pellet[]);
  const sparks = React.useRef([] as Spark[]);
  const ripple = React.useRef(null as { x: number; t: number } | null);
  const live = React.useRef(pipelines);
  live.current = pipelines;
  const lastDeploy = React.useRef(new Map([] as [string, number][]));
  const [hover, setHover] = React.useState(null as { id: string; x: number; y: number } | null);
  const [selected, setSelected] = React.useState(null as string | null);
  const soundRef = React.useRef(sound);
  soundRef.current = sound;
  const actx = React.useRef(null as AudioContext | null);
  const tagRefs = React.useRef(new Map([] as [string, HTMLSpanElement][]));

  const ac = () => {
    if (!soundRef.current || typeof window === "undefined") return null;
    if (!actx.current) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      actx.current = new AC();
    }
    if (actx.current.state === "suspended") void actx.current.resume();
    return actx.current;
  };
  const blub = (f = 520, g = 0.05) => {
    const c = ac();
    if (!c) return;
    const o = c.createOscillator();
    const gn = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(f * 2.2, c.currentTime + 0.07);
    gn.gain.setValueAtTime(g, c.currentTime);
    gn.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.09);
    o.connect(gn).connect(c.destination);
    o.start();
    o.stop(c.currentTime + 0.1);
  };

  /* ── keep fish in sync with pipelines; deploys drop food ── */
  React.useEffect(() => {
    const map = fish.current;
    const ids = new Set(pipelines.map((p) => p.id));
    for (const id of Array.from(map.keys())) if (!ids.has(id)) map.delete(id);
    for (const p of pipelines) {
      if (!map.has(p.id)) {
        const h = hash(p.name);
        map.set(p.id, {
          id: p.id, x: rand(10, W - 22), y: rand(18, 70), vx: 0, vy: 0, tx: rand(10, W - 22), ty: rand(18, 70),
          dir: Math.random() < 0.5 ? -1 : 1, phase: Math.random() * 10, color: COLORS[h % COLORS.length], spin: 0, happy: 0, retarget: 0,
        });
      }
      const prev = lastDeploy.current.get(p.id);
      if (p.deployedAt && prev !== undefined && p.deployedAt !== prev && p.status !== "failing") {
        const f = map.get(p.id)!;
        const cx = Math.max(12, Math.min(W - 12, f.x + rand(-20, 20)));
        for (let i = 0; i < 5; i++) pellets.current.push({ x: cx + rand(-6, 6), y: SURFACE + rand(-2, 1), owner: p.id, t: performance.now() + i * 90 });
        blub(380, 0.06);
      }
      if (p.deployedAt) lastDeploy.current.set(p.id, p.deployedAt);
    }
  }, [pipelines]);

  /* ── render loop ── */
  React.useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const g = cv.getContext("2d");
    if (!g) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const S = 4;
    cv.width = W * S;
    cv.height = H * S;
    g.imageSmoothingEnabled = false;

    // static pixel layers
    const seaweed = [8, 21, 120, 133, 146].map((x, i) => ({ x, h: 16 + ((i * 7) % 18), ph: i * 1.7, c: i % 2 ? "#2f9e5a" : "#1f7a43" }));
    const rocks: [number, number, string][] = [];
    for (let i = 0; i < 26; i++) {
      const cx = i < 14 ? 34 + (i % 7) * 3 : 98 + (i % 6) * 3;
      const cy = SAND - 1 - Math.floor(i / 7) * 2 - (i % 3);
      rocks.push([cx, cy, ["#6b7280", "#4b5563", "#9ca3af"][i % 3]]);
    }

    let raf = 0;
    let last = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);

    const px = (x: number, y: number, c: string, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x) * S, Math.round(y) * S, w * S, h * S); };

    const drawFish = (f: Fish, p: Pipeline, t: number) => {
      const dead = p.status === "failing";
      const frame = Math.floor((t / (p.status === "running" ? 90 : p.status === "idle" ? 420 : 200)) + f.phase) % 2;
      const spr = FISH[dead ? 0 : frame];
      const body = dead ? "#8b9a8c" : f.color.b;
      const belly = dead ? "#cbd5cb" : f.color.l;
      const flipX = f.dir < 0;
      for (let r = 0; r < FH; r++) {
        const row = spr[dead ? FH - 1 - r : r];
        for (let c = 0; c < FW; c++) {
          const ch = row[flipX ? FW - 1 - c : c];
          if (ch === ".") continue;
          let col = ch === "o" ? "#0b1e33" : ch === "b" ? body : ch === "l" ? belly : ch === "t" ? body : "#fff";
          if (ch === "e") col = dead ? "#0b1e33" : (c === (flipX ? 1 : 10) ? "#0b1e33" : "#ffffff");
          px(f.x + c, f.y + r, col);
        }
      }
      if (dead) {
        // X eye
        const ex = flipX ? f.x + 1 : f.x + 9;
        px(ex, f.y + 3, "#0b1e33"); px(ex + 2, f.y + 3, "#0b1e33"); px(ex + 1, f.y + 4, "#0b1e33"); px(ex, f.y + 5, "#0b1e33"); px(ex + 2, f.y + 5, "#0b1e33");
      }
      if (f.id === selected) {
        g.strokeStyle = "rgba(255,255,255,.85)";
        g.lineWidth = 2;
        g.setLineDash([6, 4]);
        g.strokeRect((Math.round(f.x) - 2) * S, (Math.round(f.y) - 2) * S, (FW + 4) * S, (FH + 4) * S);
        g.setLineDash([]);
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now;
      const P = live.current;
      const failing = P.filter((p) => p.status === "failing").length;
      const murk = P.length ? failing / P.length : 0;

      /* water: banded gradient */
      const bands = ["#3aa6e0", "#2f93d0", "#2780bd", "#1f6ca6", "#195a90", "#134a7b", "#0f3e6b"];
      const bh = (SAND - 0) / bands.length;
      bands.forEach((c, i) => px(0, i * bh, c, W, Math.ceil(bh) + 1));
      // surface line + shimmer
      for (let x = 0; x < W; x++) {
        const y = SURFACE - 1 + Math.round(Math.sin(x * 0.35 + t / 380) * 0.6);
        px(x, y, "#9fe0ff");
        if ((x + Math.floor(t / 120)) % 9 === 0) px(x, y + 1, "#d7f3ff");
      }
      px(0, 0, "#0b2238", W, SURFACE - 2); // air gap above water
      // light rays
      g.globalAlpha = 0.07;
      for (let i = 0; i < 3; i++) {
        const ox = ((t / 60 + i * 55) % (W + 60)) - 30;
        g.fillStyle = "#e6f7ff";
        g.beginPath();
        g.moveTo(ox * S, SURFACE * S);
        g.lineTo((ox + 14) * S, SURFACE * S);
        g.lineTo((ox + 40) * S, SAND * S);
        g.lineTo((ox + 22) * S, SAND * S);
        g.fill();
      }
      g.globalAlpha = 1;

      /* sand */
      for (let y = SAND; y < H; y++) for (let x = 0; x < W; x++) px(x, y, (x * 7 + y * 3) % 5 === 0 ? "#c49a5b" : (x + y) % 2 ? "#d9b779" : "#cfac6c");
      for (let x = 0; x < W; x++) px(x, SAND, "#e8cc92");
      rocks.forEach(([x, y, c]) => px(x, y, c, 3, 2));
      // little chest with airstone
      px(70, SAND - 6, "#7c4a1e", 10, 6); px(70, SAND - 7, "#a3622a", 10, 2); px(74, SAND - 4, "#ffd54a", 2, 2);

      /* seaweed */
      seaweed.forEach((s) => {
        for (let k = 0; k < s.h; k++) {
          const sway = reduced ? 0 : Math.sin(t / 900 + s.ph + k * 0.25) * (k / s.h) * 2.4;
          px(s.x + sway, SAND - 1 - k, s.c, 2, 1);
          if (k % 5 === 2) px(s.x + sway + (k % 10 === 2 ? 2 : -1), SAND - 1 - k, s.c);
        }
      });

      /* bubbles from the chest + fish */
      if (!reduced && Math.random() < dt * 3) bubbles.current.push({ x: 75 + rand(-1, 1), y: SAND - 8, r: Math.random() < 0.3 ? 2 : 1, v: rand(9, 16), wob: Math.random() * 6 });
      bubbles.current = bubbles.current.filter((b) => {
        b.y -= b.v * dt;
        const x = b.x + Math.sin(t / 300 + b.wob) * 0.8;
        g.fillStyle = "rgba(220,245,255,.85)";
        if (b.r > 1) { px(x, b.y, "rgba(220,245,255,.9)", 2, 2); px(x, b.y, "#ffffff"); }
        else px(x, b.y, "rgba(220,245,255,.85)");
        if (b.y <= SURFACE) { if (Math.random() < 0.3) blub(rand(700, 1100), 0.012); return false; }
        return true;
      });

      /* pellets */
      pellets.current = pellets.current.filter((pl) => {
        if (now < pl.t) return true;
        pl.y += 7 * dt;
        const x = pl.x + Math.sin(now / 250 + pl.x) * 0.5;
        px(x, pl.y, "#c2410c");
        px(x + 1, pl.y, "#ea7a3a");
        if (pl.y > SAND - 1) return false;
        const f = fish.current.get(pl.owner);
        if (f && Math.abs(f.x + (f.dir > 0 ? FW - 1 : 0) - x) < 3 && Math.abs(f.y + 3 - pl.y) < 3) {
          f.happy = 1.2;
          for (let i = 0; i < 5; i++) sparks.current.push({ x, y: pl.y, vx: rand(-14, 14), vy: rand(-18, -4), life: 0.5, c: "#fff3a8" });
          blub(620, 0.04);
          return false;
        }
        return true;
      });

      /* fish */
      for (const p of P) {
        const f = fish.current.get(p.id);
        if (!f) continue;
        const st = p.status;
        const speed = st === "running" ? 30 : st === "flaky" ? 22 : st === "idle" ? 5 : 13;
        f.retarget -= dt;
        // food first
        const food = pellets.current.find((pl) => pl.owner === p.id && now >= pl.t);
        if (food && st !== "failing") { f.tx = food.x - (f.dir > 0 ? FW - 1 : 0); f.ty = food.y - 3; }
        else if (st === "failing") { f.tx = Math.max(6, Math.min(W - FW - 6, f.x + Math.sin(t / 2400 + f.phase) * 0.3)); f.ty = SURFACE - 1 + Math.sin(t / 700 + f.phase) * 0.8; }
        else if (f.retarget <= 0 || Math.hypot(f.tx - f.x, f.ty - f.y) < 3) {
          f.retarget = st === "flaky" ? rand(0.25, 0.8) : rand(2, 5);
          f.tx = rand(6, W - FW - 6);
          f.ty = st === "idle" ? rand(SAND - 18, SAND - FH - 2) : rand(SURFACE + 6, SAND - FH - 6);
        }
        const dx = f.tx - f.x;
        const dy = f.ty - f.y;
        const d = Math.hypot(dx, dy) || 1;
        const sp = (food ? speed * 1.8 : speed) * (st === "failing" ? 0.25 : 1);
        const ax = (dx / d) * sp - f.vx;
        const ay = (dy / d) * sp * 0.6 - f.vy;
        const k = st === "flaky" ? 5 : 2.2;
        f.vx += ax * k * dt;
        f.vy += ay * k * dt;
        if (st === "flaky") { f.vx += rand(-60, 60) * dt; f.vy += rand(-40, 40) * dt; }
        if (st === "failing") {
          // buoyancy: dead fish float up fast, then drift
          const want = Math.max(-14, Math.min(6, (f.ty - f.y) * 1.6));
          f.vy += (want - f.vy) * 3 * dt;
          f.vx *= 1 - 1.5 * dt;
        }
        // separation
        for (const o of fish.current.values()) {
          if (o === f) continue;
          const sx = f.x - o.x, sy = f.y - o.y;
          const sd = Math.hypot(sx, sy);
          if (sd < 10 && sd > 0) { f.vx += (sx / sd) * 18 * dt; f.vy += (sy / sd) * 12 * dt; }
        }
        if (!reduced) { f.x += f.vx * dt; f.y += f.vy * dt; }
        f.x = Math.max(2, Math.min(W - FW - 2, f.x));
        f.y = Math.max(st === "failing" ? SURFACE - 3 : SURFACE + 2, Math.min(SAND - FH - 1, f.y));
        if (Math.abs(f.vx) > 1.5 && st !== "failing") f.dir = f.vx > 0 ? 1 : -1;
        if (st === "running" && !reduced && Math.random() < dt * 4) bubbles.current.push({ x: f.x + (f.dir > 0 ? FW : 0), y: f.y + 2, r: 1, v: rand(8, 14), wob: Math.random() * 6 });
        f.happy = Math.max(0, f.happy - dt);
        const hop = f.happy > 0 ? Math.sin(f.happy * 20) * 1.2 : 0;
        drawFish({ ...f, y: f.y + hop }, p, t);
        // name tag position
        const tag = tagRefs.current.get(p.id);
        if (tag) tag.style.transform = `translate(${((f.x + FW / 2) / W) * 100}cqw, ${((f.y + FH + 2) / H) * 100}cqh) translateX(-50%)`;
      }

      /* sparks */
      sparks.current = sparks.current.filter((s) => {
        s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 30 * dt;
        if (s.life > 0) px(s.x, s.y, s.c);
        return s.life > 0;
      });

      /* ripple */
      const rp = ripple.current;
      if (rp) {
        const a = (now - rp.t) / 600;
        if (a > 1) ripple.current = null;
        else {
          const r = a * 24;
          for (let x = -r; x <= r; x++) if (Math.abs(Math.abs(x) - r) < 1.5) px(rp.x + x, SURFACE - 1, "#ffffff");
        }
      }

      /* murk */
      if (murk > 0) {
        g.fillStyle = `rgba(74,110,52,${(murk * 0.42).toFixed(3)})`;
        g.fillRect(0, (SURFACE - 1) * S, W * S, (SAND - SURFACE + 1) * S);
        // algae on the glass
        g.fillStyle = `rgba(90,140,60,${(murk * 0.5).toFixed(3)})`;
        for (let i = 0; i < Math.round(murk * 40); i++) {
          const x = (i * 37) % W, y = SURFACE + ((i * 53) % (SAND - SURFACE));
          g.fillRect(x * S, y * S, S * 2, S);
        }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  /* ── pointer ── */
  const toScene = (e: { clientX: number; clientY: number }) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H, r };
  };
  const hit = (x: number, y: number) => {
    for (const f of Array.from(fish.current.values()).reverse()) if (x >= f.x - 1 && x <= f.x + FW + 1 && y >= f.y - 1 && y <= f.y + FH + 1) return f;
    return null;
  };

  const health = pipelines.length ? Math.round((pipelines.filter((p) => p.status !== "failing").length / pipelines.length) * 100) : 100;
  const counts = (["passing", "running", "flaky", "failing", "idle"] as PipelineStatus[]).map((s) => ({ s, n: pipelines.filter((p) => p.status === s).length })).filter((c) => c.n > 0);
  const hp = hover ? pipelines.find((p) => p.id === hover.id) : undefined;

  return (
    <div className={cn("w-full max-w-2xl", className)}>
      {/* ═════════ Tank ═════════ */}
      <div
        className="relative rounded-[22px] p-[10px] pt-[16px]"
        style={{
          background: "linear-gradient(180deg,#2a2d33,#15171b)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,.14), 0 0 0 1px #0a0b0d, 0 30px 50px -24px rgba(0,0,0,.6)",
        }}
      >
        {/* lid lamp */}
        <div aria-hidden className="absolute inset-x-10 top-[5px] h-[5px] rounded-full" style={{ background: "linear-gradient(90deg,transparent,#e9f6ff,transparent)", boxShadow: "0 0 14px 2px rgba(190,230,255,.55)" }} />
        <div
          ref={wrapRef}
          className="relative overflow-hidden rounded-[10px] [container-type:size]"
          style={{ aspectRatio: `${W} / ${H}` }}
          onPointerMove={(e) => {
            const { x, y, r } = toScene(e);
            const f = hit(x, y);
            setHover(f ? { id: f.id, x: ((f.x + FW / 2) / W) * r.width, y: (f.y / H) * r.height } : null);
          }}
          onPointerLeave={() => setHover(null)}
          onClick={(e) => {
            const { x, y } = toScene(e);
            const f = hit(x, y);
            if (f) {
              f.happy = 1;
              setSelected((s) => (s === f.id ? null : f.id));
              onSelect?.(f.id);
              blub(480, 0.05);
            } else {
              ripple.current = { x, t: performance.now() };
              for (const o of fish.current.values()) {
                const dx = o.x - x, dy = o.y - y;
                const d = Math.hypot(dx, dy) || 1;
                o.vx += (dx / d) * 60; o.vy += (dy / d) * 30; o.retarget = 0.6;
              }
              blub(300, 0.06);
            }
          }}
        >
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={`Aquarium: ${pipelines.length} pipelines, ${pipelines.filter((p) => p.status === "failing").length} failing.`}
            className="absolute inset-0 block h-full w-full cursor-pointer [image-rendering:pixelated]"
          />
          {/* glass */}
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(115deg, rgba(255,255,255,.14) 0%, rgba(255,255,255,0) 26%, rgba(255,255,255,0) 70%, rgba(255,255,255,.06) 100%)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.12), inset 0 0 30px rgba(0,0,0,.35)" }} />
          {/* name tags */}
          {showNames && pipelines.map((p) => (
            <span
              key={p.id}
              ref={(el) => { if (el) tagRefs.current.set(p.id, el); else tagRefs.current.delete(p.id); }}
              className="pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-sm bg-black/45 px-1 font-mono text-[9px] leading-[13px] text-white/90"
            >
              {p.name}
            </span>
          ))}
          {/* health sticker */}
          <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/45 px-1.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/85 backdrop-blur-[2px]">
            <span className="relative h-3 w-1.5 overflow-hidden rounded-full bg-white/20">
              <span className="absolute inset-x-0 bottom-0 rounded-full transition-[height] duration-500" style={{ height: `${health}%`, background: health > 80 ? "#34d399" : health > 50 ? "#fbbf24" : "#f87171" }} />
            </span>
            {health}%
          </div>
          {/* tooltip */}
          {hover && hp && (
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+6px)] whitespace-nowrap rounded-md border bg-popover px-2 py-1 text-popover-foreground shadow-md"
              style={{ left: hover.x, top: hover.y }}
            >
              <div className="flex items-center gap-1.5 text-[12px] font-medium">
                <span className={cn("size-1.5 rounded-full", STATUS_COPY[hp.status].dot)} />
                {hp.name}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                <span className={STATUS_COPY[hp.status].tone}>{STATUS_COPY[hp.status].label}</span>
                {hp.meta ? ` · ${hp.meta}` : ""}
              </div>
            </div>
          )}
        </div>
        {/* stand */}
        <div aria-hidden className="mt-[8px] flex justify-between px-3">
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.3em] text-white/35">CI · Aquaria</span>
          <span className="flex items-center gap-1.5">
            <span className="size-[6px] rounded-full" style={{ background: "#3ddc6f", boxShadow: "0 0 6px #3ddc6f" }} />
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">Pump</span>
          </span>
        </div>
      </div>

      {/* ═════════ Legend ═════════ */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {counts.map(({ s, n }) => (
          <span key={s} className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted-foreground">
            <span className={cn("size-1.5 rounded-full", STATUS_COPY[s].dot)} />
            {n} {STATUS_COPY[s].label}
          </span>
        ))}
        <span className="ml-auto text-[11.5px] text-muted-foreground">Hover a fish · click the water</span>
      </div>
      <ul className="sr-only">
        {pipelines.map((p) => <li key={p.id}>{p.name}: {STATUS_COPY[p.status].label}{p.meta ? `, ${p.meta}` : ""}</li>)}
      </ul>
    </div>
  );
}

export default PipelineAquarium;
