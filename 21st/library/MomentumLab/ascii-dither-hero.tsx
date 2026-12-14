"use client";

/**
 * ASCII Dither Matrix Hero — Interactive 60fps Canvas Wave & CLI Copy Hero
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Box, Check, Copy, Cpu, Globe, Terminal, Zap } from "lucide-react";

const GLYPHS = [" ", ".", "·", ":", "+", "*", "#", "%"];

const HIGHLIGHTS = [
  { icon: Zap, title: "Instant interactions", sub: "Sub-100 ms, end to end" },
  { icon: Box, title: "Composable primitives", sub: "Small, focused, agent-ready" },
  { icon: Terminal, title: "Works everywhere", sub: "Web, desktop, and agents" },
  { icon: Cpu, title: "Production-grade", sub: "Typed, tested, and stable" },
];

export function AsciiDitherHero(): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0.5, y: 0.5, active: false });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const cellW = 11;
    const cellH = 14;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) * 0.0011;
      ctx.clearRect(0, 0, width, height);
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const cols = Math.ceil(width / cellW);
      const rows = Math.ceil(height / cellH);
      const px = pointerRef.current.x * width;
      const py = pointerRef.current.y * height;

      for (let r = 0; r < rows; r++) {
        const ny = r / Math.max(1, rows - 1);
        const yFade = Math.sin(ny * Math.PI) * (1 - ny * 0.45);
        for (let c = 0; c < cols; c++) {
          const x = c * cellW + cellW * 0.5;
          const y = r * cellH + cellH * 0.5;
          const nx = c / Math.max(1, cols - 1);

          // Multi-harmonic topographical surface
          const ridge1 = Math.sin(nx * 6.5 + t * 0.9) * Math.cos(ny * 4.2 - t * 0.55);
          const ridge2 = Math.sin(nx * 12.0 - ny * 7.0 + t * 1.25) * 0.45;
          const crest = Math.exp(-Math.pow((ny - (0.52 + ridge1 * 0.24)) * 3.8, 2));

          let energy = (crest * 0.82 + (ridge2 + 0.5) * 0.28) * yFade;

          if (pointerRef.current.active) {
            const dx = x - px;
            const dy = y - py;
            const dist = Math.hypot(dx, dy);
            if (dist < 140) {
              const ripple = Math.sin(dist * 0.09 - t * 5.0) * (1 - dist / 140) * 0.45;
              energy += Math.max(0, ripple + (1 - dist / 140) * 0.28);
            }
          }

          if (energy <= 0.14) continue;

          const clamped = Math.min(0.99, Math.max(0, energy));
          const glyphIdx = Math.min(GLYPHS.length - 1, Math.floor(clamped * GLYPHS.length));
          const ch = GLYPHS[glyphIdx];
          if (ch === " ") continue;

          // Subtle warm amber hardware beacon dots at wave peaks
          const beaconSeed = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
          const frac = beaconSeed - Math.floor(beaconSeed);
          if (clamped > 0.72 && frac > 0.986) {
            ctx.fillStyle = `rgba(245, 158, 11, ${0.75 + Math.sin(t * 3 + c) * 0.2})`;
            ctx.fillText("•", x, y);
          } else {
            const alpha = Math.min(0.88, clamped * 0.78);
            ctx.fillStyle = `rgba(228, 228, 234, ${alpha.toFixed(2)})`;
            ctx.fillText(ch, x, y);
          }
        }
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handleCopyCli = () => {
    navigator.clipboard?.writeText("npx momentum@latest init").catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - rect.left) / rect.width,
          y: (e.clientY - rect.top) / 260,
          active: e.clientY - rect.top < 280,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className="relative w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#09090B] text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
    >
      {/* Top Navbar */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-md border border-white/15 bg-white/[0.06] font-mono text-xs font-semibold text-white">
            M
          </div>
          <span className="text-sm font-semibold tracking-tight text-white">Momentum</span>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-zinc-400">
          {["Product", "Agents", "Primitives", "Docs", "Changelog"].map((item) => (
            <button key={item} type="button" className="transition-colors hover:text-zinc-100">
              {item}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button type="button" className="px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:text-white">
            Sign in
          </button>
          <button
            type="button"
            className="rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950 shadow-sm transition-transform hover:bg-zinc-200 active:scale-[0.98]"
          >
            Get started
          </button>
        </div>
      </header>

      {/* Interactive 60fps ASCII Dither Matrix Canvas */}
      <div className="relative h-[210px] w-full select-none overflow-hidden">
        <canvas ref={canvasRef} className="h-full w-full block" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#09090B]"
        />
      </div>

      {/* Main Hero Copy & CLI */}
      <div className="relative z-10 mx-auto -mt-6 flex max-w-3xl flex-col items-center px-6 pb-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-400"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.85)]" />
          Agent UI Primitives
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="mt-5 text-4xl font-semibold tracking-[-0.035em] text-white sm:text-5xl leading-[1.06]"
        >
          Zero-latency UI primitives
          <br />
          for modern agents
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.16 }}
          className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400"
        >
          A high-performance UI toolkit for building responsive, agent-native experiences —
          streaming, interactive, and ready for production.
        </motion.p>

        {/* Copyable CLI Bar */}
        <motion.button
          type="button"
          onClick={handleCopyCli}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.24 }}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="mt-7 inline-flex items-center gap-5 rounded-xl border border-white/[0.11] bg-[#111114] px-4 py-2.5 font-mono text-xs text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors hover:border-white/25"
        >
          <span>
            <span className="text-zinc-500">$ </span>npx momentum@latest init
          </span>
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] text-zinc-400">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          </span>
        </motion.button>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3 }}
          className="mt-5 flex flex-wrap items-center justify-center gap-3"
        >
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-950 shadow-sm transition-all hover:bg-zinc-200 active:scale-[0.98]"
          >
            Get started
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-white/[0.03] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08]"
          >
            <Globe className="h-3.5 w-3.5 text-zinc-400" />
            View docs
          </button>
        </motion.div>
      </div>

      {/* Bottom 4-Column Feature Strip */}
      <div className="grid grid-cols-2 gap-4 border-t border-white/[0.06] bg-white/[0.015] px-6 py-5 lg:grid-cols-4">
        {HIGHLIGHTS.map(({ icon: Icon, title, sub }) => (
          <div key={title} className="flex items-start gap-3">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-300">
              <Icon className="h-3.5 w-3.5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-zinc-200">{title}</div>
              <div className="mt-0.5 text-[11px] text-zinc-500">{sub}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default AsciiDitherHero;