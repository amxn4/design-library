"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ═════════════════════════════════════════════════════════════════════
   Quota Candle
   A usage meter for credits, rate limits and budgets, drawn as a candle.

   - Wax height is what's left. Graduated marks make it readable as a gauge.
   - Flame size follows burn rate against the pace you can sustain until
     reset. Burning too fast? The flame roars. Running low? It gutters.
   - Usage leaves drips that run down the side.
   - At zero the flame goes out and smoke curls up. When the quota resets
     (used drops), it relights.
   - The flame leans away from your pointer, like a real draught.
   ═════════════════════════════════════════════════════════════════════ */

export interface QuotaCandleProps {
  /** Amount consumed this period. */
  used: number;
  /** Total allowance this period. */
  limit: number;
  /** Current consumption per hour. Drives flame size and the time-left estimate. */
  ratePerHour?: number;
  /** When the allowance resets. */
  resetsAt?: Date | number;
  label?: string;
  unit?: string;
  format?: (n: number) => string;
  size?: "md" | "sm";
  sound?: boolean;
  className?: string;
}

/* ─────────────────────────── helpers ─────────────────────────── */

const nf = new Intl.NumberFormat("en-US");
function duration(ms: number) {
  if (!isFinite(ms) || ms <= 0) return "—";
  const m = Math.round(ms / 60000);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h}h ${m % 60}m`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}
function compact(n: number) {
  return n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : `${Math.round(n)}`;
}
// smooth 1D noise from summed sines
const nz = (t: number, s: number) => Math.sin(t * 1.7 + s) * 0.5 + Math.sin(t * 3.1 + s * 2.3) * 0.3 + Math.sin(t * 7.3 + s * 0.7) * 0.2;

type Drip = { x: number; len: number; max: number; born: number; w: number };
type Puff = { x: number; y: number; r: number; vx: number; vy: number; life: number; max: number };

/* scene units (scaled to canvas) */
const SW = 240;
const SH = 340;
const BASE_Y = 290;
const MAX_H = 196;
const MIN_H = 12;
const CX = 120;
const RX = 32;

export function QuotaCandle({
  used,
  limit,
  ratePerHour,
  resetsAt,
  label = "API credits",
  unit = "credits",
  format = (n) => nf.format(Math.round(n)),
  size = "md",
  sound = false,
  className,
}: QuotaCandleProps) {
  const remaining = Math.max(0, limit - used);
  const frac = limit > 0 ? remaining / limit : 0;
  const out = remaining <= 0;
  const resetMs = resetsAt ? +new Date(resetsAt) - Date.now() : Infinity;
  const sustainable = isFinite(resetMs) && resetMs > 0 ? remaining / (resetMs / 3.6e6) : undefined;
  const intensity = out ? 0 : ratePerHour && sustainable ? Math.max(0.35, Math.min(2.2, ratePerHour / Math.max(1e-6, sustainable))) : 1;
  const timeLeft = ratePerHour && ratePerHour > 0 ? (remaining / ratePerHour) * 3.6e6 : Infinity;
  const willRunOut = isFinite(timeLeft) && isFinite(resetMs) && timeLeft < resetMs;

  const canvasRef = React.useRef(null as HTMLCanvasElement | null);
  const live = React.useRef({ frac, out, intensity });
  live.current = { frac, out, intensity };
  const drips = React.useRef([] as Drip[]);
  const puffs = React.useRef([] as Puff[]);
  const lastUsed = React.useRef(used);
  const flame = React.useRef({ s: out ? 0 : 1, lit: !out, outAt: 0 });
  const pointer = React.useRef(null as { x: number; y: number } | null);
  const lean = React.useRef(0);
  const shown = React.useRef(frac);
  const soundRef = React.useRef(sound);
  soundRef.current = sound;
  const actx = React.useRef(null as AudioContext | null);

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
  const whoosh = (lp: number, gain: number, dur: number) => {
    const c = ac();
    if (!c) return;
    const b = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / d.length);
    const s = c.createBufferSource();
    s.buffer = b;
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = lp;
    const g = c.createGain();
    g.gain.value = gain;
    s.connect(f).connect(g).connect(c.destination);
    s.start();
  };

  /* usage → drips; out / relight transitions */
  React.useEffect(() => {
    const prev = lastUsed.current;
    lastUsed.current = used;
    const F = flame.current;
    if (used > prev && limit > 0) {
      const steps = Math.min(4, Math.max(1, Math.round(((used - prev) / limit) * 50)));
      for (let i = 0; i < steps; i++) {
        drips.current.push({ x: (Math.random() * 2 - 1) * (RX - 5), len: 0, max: 18 + Math.random() * 60, born: performance.now() + i * 160, w: 3 + Math.random() * 3 });
      }
      if (drips.current.length > 14) drips.current.splice(0, drips.current.length - 14);
    }
    if (out && F.lit) {
      F.lit = false;
      F.outAt = performance.now();
      whoosh(500, 0.25, 0.25);
    } else if (!out && !F.lit) {
      F.lit = true;
      F.s = 0.05;
      puffs.current = [];
      whoosh(1400, 0.35, 0.4);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [used, limit, out]);

  /* render */
  React.useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const g = cv.getContext("2d");
    if (!g) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const L = live.current;
      const F = flame.current;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      const k = (w / SW) * dpr;
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, SW, SH);

      // ease the wax height
      shown.current += (L.frac - shown.current) * Math.min(1, dt * (reduced ? 60 : 3));
      const H = MIN_H + (MAX_H - MIN_H) * shown.current;
      const topY = BASE_Y - H;

      // flame size
      const target = F.lit ? (0.55 + 0.55 * L.intensity) * (L.frac < 0.1 ? 0.55 + L.frac * 4 : 1) : 0;
      F.s += (target - F.s) * Math.min(1, dt * (F.lit ? 2.5 : 9));
      const gutter = F.lit && L.frac < 0.1 && !reduced ? Math.max(0, nz(t * 2.2, 3)) * 0.35 : 0;
      const fs = Math.max(0, F.s * (1 - gutter));
      const flick = reduced ? 1 : 1 + nz(t * 3, 1) * 0.07 * (0.6 + L.intensity * 0.5);

      // draught: lean away from pointer
      let want = reduced ? 0 : nz(t * 0.8, 9) * 0.06;
      const p = pointer.current;
      if (p && !reduced) {
        const dx = p.x - CX;
        const dy = p.y - (topY - 30);
        const d = Math.hypot(dx, dy);
        if (d < 150) want += -Math.sign(dx) * (1 - d / 150) * 0.5;
      }
      lean.current += (want - lean.current) * Math.min(1, dt * 4);
      const ln = lean.current;

      /* ── glow ── */
      if (fs > 0.02) {
        const gy = topY - 26 * fs;
        const gr = Math.min(Math.min(CX, gy) - 2, 150 * (0.55 + fs * 0.6) * flick);
        const glow = g.createRadialGradient(CX + ln * 10, gy, 0, CX + ln * 10, gy, gr);
        glow.addColorStop(0, `rgba(255,190,90,${0.42 * Math.min(1, fs)})`);
        glow.addColorStop(0.35, `rgba(255,150,60,${0.15 * Math.min(1, fs)})`);
        glow.addColorStop(0.7, `rgba(255,140,60,${0.04 * Math.min(1, fs)})`);
        glow.addColorStop(1, "rgba(255,140,60,0)");
        g.fillStyle = glow;
        g.fillRect(0, 0, SW, SH);
      }

      /* ── holder dish ── */
      const dish = g.createLinearGradient(40, 0, 200, 0);
      dish.addColorStop(0, "#7a5a26"); dish.addColorStop(0.35, "#e7c47a"); dish.addColorStop(0.6, "#b48a3e"); dish.addColorStop(1, "#5e431a");
      g.fillStyle = "rgba(0,0,0,.35)";
      g.beginPath(); g.ellipse(CX, BASE_Y + 22, 92, 12, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = dish;
      g.beginPath(); g.ellipse(CX, BASE_Y + 10, 84, 15, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#6b4d1f";
      g.beginPath(); g.ellipse(CX, BASE_Y + 6, 74, 11, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = dish;
      g.beginPath(); g.ellipse(CX, BASE_Y + 4, 70, 9, 0, 0, Math.PI * 2); g.fill();
      // handle ring
      g.strokeStyle = "#a07a34"; g.lineWidth = 5;
      g.beginPath(); g.ellipse(CX + 92, BASE_Y + 6, 13, 9, 0, 0, Math.PI * 2); g.stroke();
      // rim light from flame
      if (fs > 0.05) {
        g.fillStyle = `rgba(255,220,150,${0.25 * Math.min(1, fs)})`;
        g.beginPath(); g.ellipse(CX, BASE_Y + 1, 60, 4, 0, Math.PI, Math.PI * 2); g.fill();
      }

      /* ── wax body ── */
      const wax = g.createLinearGradient(CX - RX, 0, CX + RX, 0);
      wax.addColorStop(0, "#cdb48a"); wax.addColorStop(0.28, "#f3e7cf"); wax.addColorStop(0.55, "#fbf3e2"); wax.addColorStop(1, "#bfa478");
      g.fillStyle = wax;
      g.beginPath();
      g.moveTo(CX - RX, topY);
      g.lineTo(CX - RX, BASE_Y);
      g.ellipse(CX, BASE_Y, RX, 7, 0, Math.PI, 0, true);
      g.lineTo(CX + RX, topY);
      g.closePath();
      g.fill();
      // subsurface glow near the top
      if (fs > 0.02) {
        const ss = g.createLinearGradient(0, topY, 0, topY + 70);
        ss.addColorStop(0, `rgba(255,170,80,${0.45 * Math.min(1, fs)})`);
        ss.addColorStop(1, "rgba(255,170,80,0)");
        g.fillStyle = ss;
        g.fillRect(CX - RX, topY, RX * 2, Math.min(70, H));
      }
      // graduated marks (hour-candle style)
      g.font = "600 8px ui-monospace, SFMono-Regular, Menlo, monospace";
      g.textAlign = "left";
      [0.25, 0.5, 0.75].forEach((q) => {
        const y = BASE_Y - (MIN_H + (MAX_H - MIN_H) * q);
        if (y <= topY + 4) return;
        g.strokeStyle = "rgba(140,40,30,.55)";
        g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(CX - RX + 4, y); g.quadraticCurveTo(CX, y + 3, CX + RX - 4, y); g.stroke();
        g.fillStyle = "rgba(140,40,30,.7)";
        g.fillText(`${q * 100}%`, CX + 6, y - 3);
      });

      /* ── drips ── */
      for (const dr of drips.current) {
        if (now < dr.born) continue;
        const age = (now - dr.born) / 1000;
        dr.len = Math.min(dr.max, Math.min(H - 6, age * 38 * (1 - Math.min(0.85, age / 3))) + 0);
        const x = CX + dr.x;
        const shade = 1 - Math.abs(dr.x) / RX;
        g.fillStyle = `rgba(${Math.round(232 + shade * 20)},${Math.round(220 + shade * 18)},${Math.round(196 + shade * 20)},1)`;
        g.beginPath();
        g.moveTo(x - dr.w / 2, topY + 2);
        g.lineTo(x - dr.w / 2 + 0.6, topY + dr.len);
        g.arc(x + 0.3, topY + dr.len, dr.w / 2 + 0.4, Math.PI, 0, true);
        g.lineTo(x + dr.w / 2, topY + 2);
        g.fill();
        g.fillStyle = "rgba(0,0,0,.08)";
        g.fillRect(x + dr.w / 2 - 0.8, topY + 4, 0.8, Math.max(0, dr.len - 4));
      }

      /* ── top: melt pool ── */
      g.fillStyle = "#e9dcc1";
      g.beginPath(); g.ellipse(CX, topY, RX, 7, 0, 0, Math.PI * 2); g.fill();
      const pool = g.createRadialGradient(CX, topY, 0, CX, topY, RX * 0.8);
      pool.addColorStop(0, F.lit ? "rgba(255,226,170,.95)" : "rgba(214,200,172,.9)");
      pool.addColorStop(1, F.lit ? "rgba(246,215,160,.4)" : "rgba(210,196,168,.4)");
      g.fillStyle = pool;
      g.beginPath(); g.ellipse(CX, topY + 0.5, RX * 0.8, 5, 0, 0, Math.PI * 2); g.fill();

      /* ── wick ── */
      g.strokeStyle = "#2b2219";
      g.lineWidth = 2.2;
      g.lineCap = "round";
      g.beginPath(); g.moveTo(CX, topY + 1); g.quadraticCurveTo(CX + 1 + ln * 3, topY - 6, CX + 2 + ln * 5, topY - 11); g.stroke();
      const ember = F.lit ? 1 : Math.max(0, 1 - (now - F.outAt) / 2600);
      if (ember > 0) {
        g.fillStyle = `rgba(255,${120 + 60 * ember},40,${0.9 * ember})`;
        g.beginPath(); g.arc(CX + 2 + ln * 5, topY - 11, 1.8, 0, Math.PI * 2); g.fill();
      }

      /* ── flame ── */
      if (fs > 0.02) {
        const fx = CX + 2 + ln * 5;
        const fy = topY - 9;
        const hgt = 46 * fs * flick;
        const wid = 11 * (0.7 + fs * 0.35);
        const tipX = fx + ln * 26 * fs + nz(t * 5, 4) * 2.2 * fs;
        const tipY = fy - hgt;
        const layer = (sc: number, c0: string, c1: string, alpha: number) => {
          const gr = g.createRadialGradient(fx, fy - hgt * 0.25 * sc, 0, fx, fy - hgt * 0.3 * sc, hgt * 0.75 * sc);
          gr.addColorStop(0, c0);
          gr.addColorStop(1, c1);
          g.globalAlpha = alpha;
          g.fillStyle = gr;
          g.beginPath();
          g.moveTo(fx, fy + 3 * sc);
          g.bezierCurveTo(fx - wid * sc, fy, fx - wid * 0.75 * sc + (tipX - fx) * 0.3, fy - hgt * 0.55 * sc, fx + (tipX - fx) * sc, fy - hgt * sc);
          g.bezierCurveTo(fx + wid * 0.75 * sc + (tipX - fx) * 0.3, fy - hgt * 0.55 * sc, fx + wid * sc, fy, fx, fy + 3 * sc);
          g.fill();
          g.globalAlpha = 1;
        };
        g.globalCompositeOperation = "lighter";
        layer(1.25, "rgba(255,120,30,.55)", "rgba(255,80,20,0)", 0.85);
        layer(1, "rgba(255,190,70,1)", "rgba(255,120,40,0)", 1);
        layer(0.68, "rgba(255,240,190,1)", "rgba(255,200,90,.2)", 1);
        g.globalCompositeOperation = "source-over";
        // blue base
        const bb = g.createRadialGradient(fx, fy + 1, 0, fx, fy + 1, 7 * fs + 2);
        bb.addColorStop(0, "rgba(90,130,255,.65)");
        bb.addColorStop(1, "rgba(90,130,255,0)");
        g.fillStyle = bb;
        g.beginPath(); g.ellipse(fx, fy + 1, 6 * fs + 2, 4 * fs + 1, 0, 0, Math.PI * 2); g.fill();
        // soot when roaring
        if (!reduced && L.intensity > 1.5 && Math.random() < dt * 5) puffs.current.push({ x: tipX, y: tipY, r: 2, vx: ln * 8, vy: -30, life: 0, max: 1.4 });
      }

      /* ── smoke after going out ── */
      if (!F.lit && !reduced && now - F.outAt < 9000 && Math.random() < dt * 14) {
        puffs.current.push({ x: CX + 2, y: topY - 12, r: 2, vx: (Math.random() - 0.5) * 6, vy: -22 - Math.random() * 10, life: 0, max: 2.6 + Math.random() });
      }
      puffs.current = puffs.current.filter((s) => {
        s.life += dt;
        s.x += (s.vx + Math.sin(t * 2 + s.y * 0.05) * 9) * dt;
        s.y += s.vy * dt;
        s.r += dt * 6;
        const a = Math.max(0, 1 - s.life / s.max);
        g.fillStyle = `rgba(150,150,155,${0.22 * a})`;
        g.beginPath(); g.arc(s.x, s.y, s.r, 0, Math.PI * 2); g.fill();
        return s.life < s.max;
      });
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const pct = limit > 0 ? Math.round((used / limit) * 100) : 0;
  const state = out ? "out" : frac < 0.1 ? "critical" : frac < 0.25 || willRunOut ? "warn" : "ok";
  const tone = state === "out" ? "text-red-500" : state === "critical" ? "text-red-500" : state === "warn" ? "text-amber-500" : "text-emerald-500";
  const sm = size === "sm";

  return (
    <div
      className={cn(
        "flex w-full items-center gap-5 rounded-2xl border bg-background p-4 shadow-sm",
        sm ? "max-w-[300px] gap-3 p-3" : "max-w-[460px] flex-col sm:flex-row",
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`${label}: ${format(remaining)} of ${format(limit)} ${unit} left${out ? ", burned out" : ""}.`}
        className={cn("shrink-0 cursor-crosshair", sm ? "h-[150px] w-[106px]" : "h-[300px] w-[212px]")}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pointer.current = { x: ((e.clientX - r.left) / r.width) * SW, y: ((e.clientY - r.top) / r.height) * SH };
        }}
        onPointerLeave={() => (pointer.current = null)}
      />
      <div className={cn("min-w-0 flex-1", !sm && "w-full sm:w-auto")}>
        <div className="flex items-center justify-between gap-2">
          <span className={cn("truncate font-medium text-foreground", sm ? "text-[12.5px]" : "text-sm")}>{label}</span>
          <span className={cn("inline-flex shrink-0 items-center gap-1 font-mono uppercase tracking-[0.12em]", tone, sm ? "text-[9px]" : "text-[10px]")}>
            <span className={cn("size-1.5 rounded-full bg-current", state !== "ok" && !out && "animate-pulse")} />
            {out ? "Burned out" : state === "critical" ? "Guttering" : state === "warn" ? "Burning fast" : "Steady"}
          </span>
        </div>
        <div className={cn("mt-2 font-semibold tabular-nums tracking-tight text-foreground", sm ? "text-2xl" : "text-[40px] leading-none")}>
          {format(remaining)}
        </div>
        <div className={cn("mt-1 text-muted-foreground", sm ? "text-[11.5px]" : "text-[13px]")}>
          {unit} left of {format(limit)} <span className="text-muted-foreground/60">· {pct}% burned</span>
        </div>

        {!sm && (
          <dl className="mt-5 space-y-2.5 border-t pt-4 text-[12.5px]">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Burn rate</dt>
              <dd className="font-mono tabular-nums text-foreground">{ratePerHour !== undefined ? `${compact(ratePerHour)}/hr` : "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">At this rate</dt>
              <dd className={cn("font-mono tabular-nums", willRunOut ? "text-amber-500" : "text-foreground")}>
                {out ? "Out" : isFinite(timeLeft) ? `≈ ${duration(timeLeft)} left` : "Lasts forever"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Relights in</dt>
              <dd className="font-mono tabular-nums text-foreground">{isFinite(resetMs) ? duration(resetMs) : "—"}</dd>
            </div>
            {willRunOut && !out && (
              <p className="rounded-md bg-amber-500/10 px-2 py-1.5 text-[12px] text-amber-600 dark:text-amber-400">
                Burns out {duration(resetMs - timeLeft)} before reset.
              </p>
            )}
          </dl>
        )}
        {sm && (
          <div className="mt-2 font-mono text-[10.5px] tabular-nums text-muted-foreground">
            {out ? `relights in ${duration(resetMs)}` : isFinite(timeLeft) ? `≈ ${duration(timeLeft)} left` : `${compact(ratePerHour ?? 0)}/hr`}
          </div>
        )}
      </div>
    </div>
  );
}

export default QuotaCandle;
