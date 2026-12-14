"use client";

/**
 * AI Thinking Orb & Reasoning Shell — 60fps Smoked-Pearl Canvas Orb + Streaming Trace
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  Clock,
  Cpu,
  FileCode2,
  Mic,
  Paperclip,
  Plus,
  Send,
  Sparkles,
} from "lucide-react";

const TRACE_STEPS = [
  "01  parse: implement subscription billing and persist records",
  "02  plan: review relevant files (billing.ts, schema.sql)",
  "03  read: billing.ts, schema.sql",
  "04  reason: confirm schema, align types, and wire up Stripe checkout",
  "05  answer: propose changes, show key code, and reference sources",
];

export function AiThinkingOrb(): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<"reasoning" | "voice">("reasoning");
  const [traceOpen, setTraceOpen] = useState(true);
  const [visibleSteps, setVisibleSteps] = useState(TRACE_STEPS.length);
  const [thinking, setThinking] = useState(false);
  const [draft, setDraft] = useState("");
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 128;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    const start = performance.now();

    const render = (now: number) => {
      const t = (now - start) * (thinking ? 0.003 : 0.0014);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const r = 40 + (mode === "voice" ? Math.sin(t * 4) * 2.8 : Math.sin(t * 1.6) * 1.4);

      // Voice mode concentric audio ripples
      if (mode === "voice" || thinking) {
        for (let k = 0; k < 3; k++) {
          const phase = ((t * 0.7 + k * 0.33) % 1);
          const rr = r + phase * 22;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(212, 212, 232, ${(1 - phase) * 0.32})`;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }
      }

      // Soft ambient outer glow
      const ambient = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 1.45);
      ambient.addColorStop(0, "rgba(196, 181, 253, 0.22)");
      ambient.addColorStop(0.55, "rgba(148, 163, 184, 0.08)");
      ambient.addColorStop(1, "rgba(17, 17, 20, 0)");
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, size, size);

      // Clip sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Base pearl obsidian core
      const base = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.08, cx, cy, r);
      base.addColorStop(0, "#f4f4f8");
      base.addColorStop(0.35, "#9ca3af");
      base.addColorStop(0.72, "#27272f");
      base.addColorStop(1, "#111116");
      ctx.fillStyle = base;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // Moving smoked-iridescent lobes
      const l1x = cx + Math.cos(t * 1.1) * (r * 0.38);
      const l1y = cy + Math.sin(t * 1.4) * (r * 0.35);
      const g1 = ctx.createRadialGradient(l1x, l1y, 2, l1x, l1y, r * 0.9);
      g1.addColorStop(0, "rgba(199, 210, 254, 0.55)");
      g1.addColorStop(0.55, "rgba(167, 139, 250, 0.2)");
      g1.addColorStop(1, "rgba(17, 17, 22, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      const l2x = cx + Math.cos(-t * 0.9 + 2) * (r * 0.42);
      const l2y = cy + Math.sin(-t * 1.2 + 1) * (r * 0.36);
      const g2 = ctx.createRadialGradient(l2x, l2y, 2, l2x, l2y, r * 0.85);
      g2.addColorStop(0, "rgba(186, 230, 253, 0.48)");
      g2.addColorStop(1, "rgba(17, 17, 22, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // Top glass specular crescent
      const spec = ctx.createLinearGradient(cx - r, cy - r, cx, cy);
      spec.addColorStop(0, "rgba(255, 255, 255, 0.7)");
      spec.addColorStop(0.5, "rgba(255, 255, 255, 0.08)");
      spec.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = spec;
      ctx.beginPath();
      ctx.ellipse(cx - r * 0.22, cy - r * 0.38, r * 0.55, r * 0.24, -0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Hairline rim highlight
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
      ctx.lineWidth = 1;
      ctx.stroke();

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [mode, thinking]);

  useEffect(() => () => timersRef.current.forEach((id) => window.clearTimeout(id)), []);

  const triggerCycle = (e: React.FormEvent) => {
    e.preventDefault();
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setDraft("");
    setTraceOpen(true);
    setThinking(true);
    setVisibleSteps(1);
    TRACE_STEPS.forEach((_, idx) => {
      if (idx === 0) return;
      const t = window.setTimeout(() => {
        setVisibleSteps(idx + 1);
        if (idx === TRACE_STEPS.length - 1) setThinking(false);
      }, idx * 320);
      timersRef.current.push(t);
    });
  };

  return (
    <div className="w-full max-w-[720px] rounded-2xl border border-white/[0.08] bg-[#111114] text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_28px_80px_-16px_rgba(0,0,0,0.85)] overflow-hidden">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
        <div className="inline-flex items-center rounded-full border border-white/[0.08] bg-black/50 p-0.5">
          {(["reasoning", "voice"] as const).map((tab) => {
            const active = mode === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                className="relative rounded-full px-3.5 py-1 text-xs font-medium transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId="orb-mode-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white/[0.12] border border-white/15"
                  />
                )}
                <span className={`relative z-10 flex items-center gap-1.5 ${active ? "text-white" : "text-zinc-400"}`}>
                  {tab === "reasoning" ? <Cpu className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                  {tab === "reasoning" ? "Reasoning" : "Voice"}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTraceOpen((v) => !v)}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-zinc-400 hover:text-white"
            title="New thread"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-zinc-400 hover:text-white"
            title="History"
          >
            <Clock className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Living Iridescent Orb */}
      <div className="flex flex-col items-center pt-5 pb-2">
        <div className="relative flex h-32 w-32 items-center justify-center">
          <canvas ref={canvasRef} className="h-32 w-32" />
        </div>
        <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
          {thinking ? "Synthesizing plan..." : mode === "voice" ? "Listening · 48kHz PCM" : "Ready · Context Loaded"}
        </span>
      </div>

      {/* Collapsible Reasoning Trace */}
      <div className="px-5 pt-2">
        <div className="rounded-xl border border-white/[0.08] bg-[#0B0C0F] overflow-hidden">
          <button
            type="button"
            onClick={() => setTraceOpen((v) => !v)}
            className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs text-zinc-300 hover:bg-white/[0.02]"
          >
            <span className="flex items-center gap-2 font-medium">
              <ChevronDown className={`h-3.5 w-3.5 text-zinc-500 transition-transform ${traceOpen ? "" : "-rotate-90"}`} />
              Thought for {thinking ? "1.1s..." : "1.8s"}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">Reasoning trace</span>
          </button>

          <AnimatePresence initial={false}>
            {traceOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.24 }}
                className="border-t border-white/[0.06] px-3.5 py-2.5 font-mono text-[11px] leading-[1.7] text-zinc-400 space-y-0.5"
              >
                {TRACE_STEPS.slice(0, visibleSteps).map((line) => (
                  <motion.div
                    key={line}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="truncate"
                  >
                    {line}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Editorial Answer & Sources */}
      <div className="px-5 py-4 space-y-3 text-xs leading-relaxed text-zinc-300">
        <h3 className="text-[15px] font-semibold tracking-tight text-white">
          Subscription billing is implemented via Stripe with a{" "}
          <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-xs text-zinc-100">
            subscriptions
          </code>{" "}
          table for persistent records.
        </h3>
        <ul className="space-y-1.5 text-zinc-400">
          <li>
            • <strong className="text-zinc-200">Create checkout session:</strong>{" "}
            <code className="text-zinc-300">billing.ts</code> calls{" "}
            <code className="text-zinc-300">stripe.checkout.sessions.create(...)</code>
          </li>
          <li>
            • <strong className="text-zinc-200">Persist subscription:</strong>{" "}
            <code className="text-zinc-300">schema.sql</code> stores tenant status & renewal timestamps
          </li>
        </ul>

        {/* Source Chips */}
        <div className="pt-1 flex flex-wrap items-center gap-2">
          {[
            { name: "billing.ts", path: "src/billing.ts · 3.4 KB" },
            { name: "schema.sql", path: "db/schema.sql · 1.2 KB" },
          ].map((s) => (
            <button
              key={s.name}
              type="button"
              onClick={() => setSelectedSource(selectedSource === s.name ? null : s.name)}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                selectedSource === s.name
                  ? "border-white/25 bg-white/[0.08]"
                  : "border-white/[0.08] bg-white/[0.03] hover:border-white/15"
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5 text-zinc-400" />
              <div>
                <div className="font-mono text-[11px] font-medium text-zinc-200">{s.name}</div>
                <div className="font-mono text-[10px] text-zinc-500">{s.path}</div>
              </div>
              <ArrowUpRight className="h-3 w-3 text-zinc-500 ml-1" />
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Prompt Bar */}
      <form onSubmit={triggerCycle} className="m-5 mt-1 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#16161A] px-3 py-2.5">
        <button type="button" className="text-zinc-500 hover:text-zinc-200">
          <Paperclip className="h-4 w-4" />
        </button>
        <Sparkles className="h-3.5 w-3.5 text-zinc-500" />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask Tactile AI anything..."
          className="flex-1 bg-transparent text-xs text-white placeholder:text-zinc-500 outline-none"
        />
        <button
          type="submit"
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-zinc-950 transition-transform hover:bg-zinc-200 active:scale-95"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}

export default AiThinkingOrb;