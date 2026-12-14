"use client";

/**
 * AI Agent Workflow Node Graph Canvas — Sequential Light-Pulse Execution & Zoom Dock
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Cpu,
  Database,
  Hand,
  Maximize2,
  MessageSquare,
  Minus,
  Play,
  Plus,
  Webhook,
} from "lucide-react";

interface NodeSpec {
  id: string;
  title: string;
  sub: string;
  pillLeft: string;
  pillRight: string;
  accent: string;
  ring: string;
  icon: React.ComponentType<{ className?: string }>;
  latency: string;
  tokens: string;
  payload: string;
}

const NODES: NodeSpec[] = [
  {
    id: "webhook",
    title: "Webhook Trigger",
    sub: "Receives incoming requests",
    pillLeft: "POST /webhook/support",
    pillRight: "Live",
    accent: "text-indigo-300",
    ring: "border-indigo-400/50 shadow-[0_0_24px_rgba(129,140,248,0.22)]",
    icon: Webhook,
    latency: "42 ms",
    tokens: "0 tokens",
    payload: '{ "event": "ticket.created", "priority": "high", "tenant": "acme" }',
  },
  {
    id: "router",
    title: "Model Router",
    sub: "Chooses the best model",
    pillLeft: "gpt-5",
    pillRight: "claude-4.5-sonnet",
    accent: "text-amber-300",
    ring: "border-amber-400/50 shadow-[0_0_24px_rgba(251,191,36,0.22)]",
    icon: Cpu,
    latency: "118 ms",
    tokens: "1,004 tokens",
    payload: '{ "selected": "claude-4.5-sonnet", "confidence": 0.97, "route": "billing_rag" }',
  },
  {
    id: "vector",
    title: "Vector Search",
    sub: "Retrieves relevant context",
    pillLeft: "kb://support",
    pillRight: "top_k = 5",
    accent: "text-sky-300",
    ring: "border-sky-400/50 shadow-[0_0_24px_rgba(56,189,248,0.22)]",
    icon: Database,
    latency: "73 ms",
    tokens: "258 tokens",
    payload: '{ "matches": 5, "top_score": 0.942, "index": "pgvector_1536" }',
  },
  {
    id: "slack",
    title: "Slack Alert",
    sub: "Sends a notification to Slack",
    pillLeft: "#support-alerts",
    pillRight: "Enabled",
    accent: "text-emerald-300",
    ring: "border-emerald-400/50 shadow-[0_0_24px_rgba(52,211,153,0.22)]",
    icon: MessageSquare,
    latency: "29 ms",
    tokens: "140 tokens",
    payload: '{ "channel": "#support-alerts", "ts": "1796645210.42", "ok": true }',
  },
];

const EDGES = [
  { id: "e1", latency: "42 ms", tokens: "0 tokens" },
  { id: "e2", latency: "118 ms", tokens: "1,004 tokens" },
  { id: "e3", latency: "73 ms", tokens: "258 tokens" },
];

export function AiWorkflowCanvas(): React.ReactElement {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [selectedNode, setSelectedNode] = useState<string>("router");
  const [zoom, setZoom] = useState(100);
  const [runs, setRuns] = useState(1);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const executePipeline = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setRuns((r) => r + 1);
    setActiveIdx(0);
    NODES.forEach((_, idx) => {
      if (idx === 0) return;
      timers.current.push(window.setTimeout(() => setActiveIdx(idx), idx * 520));
    });
    timers.current.push(window.setTimeout(() => setActiveIdx(null), NODES.length * 520 + 250));
  };

  const activeSpec = NODES.find((n) => n.id === selectedNode) ?? NODES[1];

  return (
    <section
      className="relative flex min-h-[540px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0A0A0D] text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
      style={{
        backgroundImage: "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)",
        backgroundSize: "22px 22px",
      }}
    >
      {/* Top Canvas Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0A0A0D]/80 px-5 py-3.5 backdrop-blur-md">
        <div className="flex items-center gap-2.5 text-xs">
          <div className="flex h-6 w-6 items-center justify-center rounded-md border border-white/15 bg-white/[0.05] font-mono text-[11px] font-semibold">
            M
          </div>
          <span className="font-semibold text-zinc-200">Support Routing Pipeline</span>
          <span className="rounded border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[10px] text-zinc-500">
            run #{runs}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
            Deployed
          </span>
          <button
            type="button"
            onClick={executePipeline}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.06] px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-white/[0.12]"
          >
            <Play className="h-3 w-3 fill-current" />
            Run
          </button>
          <button
            type="button"
            className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
          >
            Publish
          </button>
        </div>
      </header>

      {/* Center Node Graph */}
      <div className="relative flex flex-1 items-center justify-center overflow-x-auto px-6 py-10">
        <motion.div
          animate={{ scale: zoom / 100 }}
          transition={{ type: "spring", stiffness: 280, damping: 28 }}
          className="flex items-center gap-3 origin-center min-w-max"
        >
          {NODES.map((node, idx) => {
            const Icon = node.icon;
            const isRunning = activeIdx === idx;
            const isSelected = selectedNode === node.id;
            const edge = EDGES[idx];

            return (
              <React.Fragment key={node.id}>
                <motion.button
                  type="button"
                  onClick={() => setSelectedNode(node.id)}
                  whileHover={{ y: -2 }}
                  animate={isRunning ? { scale: 1.03 } : { scale: 1 }}
                  className={`relative w-[205px] rounded-xl border bg-[#121216]/95 p-3.5 text-left backdrop-blur-xl transition-all ${
                    isRunning
                      ? node.ring
                      : isSelected
                        ? "border-white/25 shadow-[0_16px_40px_rgba(0,0,0,0.65)]"
                        : "border-white/[0.09] hover:border-white/20"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.04]">
                      <Icon className={`h-3.5 w-3.5 ${node.accent}`} />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-zinc-100">{node.title}</div>
                      <div className="truncate text-[10.5px] text-zinc-500">{node.sub}</div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-1.5 font-mono text-[10px]">
                    <span className="truncate rounded border border-white/[0.07] bg-black/40 px-1.5 py-0.5 text-zinc-300">
                      {node.pillLeft}
                    </span>
                    <span className="shrink-0 text-emerald-400/90">{node.pillRight}</span>
                  </div>
                </motion.button>

                {/* Animated Bezier Connector + Telemetry Badge */}
                {edge && (
                  <div className="relative flex w-24 shrink-0 flex-col items-center">
                    <div className="mb-1.5 flex flex-col items-center rounded-md border border-white/[0.08] bg-[#141418]/90 px-2 py-0.5 font-mono text-[9.5px] text-zinc-400 shadow-sm">
                      <span className="text-zinc-200">{edge.latency}</span>
                      <span className="text-[9px] text-zinc-500">{edge.tokens}</span>
                    </div>

                    <svg width="96" height="18" viewBox="0 0 96 18" className="overflow-visible">
                      <path
                        d="M 2 9 C 32 9, 64 9, 94 9"
                        fill="none"
                        stroke="rgba(255,255,255,0.14)"
                        strokeWidth="1.5"
                      />
                      <motion.path
                        d="M 2 9 C 32 9, 64 9, 94 9"
                        fill="none"
                        stroke={activeIdx === idx ? "rgba(255,255,255,0.9)" : "rgba(161,161,170,0.45)"}
                        strokeWidth="1.75"
                        strokeDasharray="10 22"
                        animate={{ strokeDashoffset: [32, 0] }}
                        transition={{ repeat: Infinity, duration: activeIdx === idx ? 0.55 : 1.4, ease: "linear" }}
                      />
                      <circle cx="94" cy="9" r="2.5" fill="#d4d4d8" />
                    </svg>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </motion.div>
      </div>

      {/* Bottom Inspector Strip + Floating Zoom Dock */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] bg-[#0A0A0D]/85 px-5 py-3 backdrop-blur-md">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSpec.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex min-w-0 items-center gap-3 font-mono text-[11px]"
          >
            <span className="rounded border border-white/10 bg-white/[0.05] px-2 py-0.5 text-zinc-200">
              {activeSpec.title}
            </span>
            <span className="truncate text-zinc-500">{activeSpec.payload}</span>
          </motion.div>
        </AnimatePresence>

        {/* Floating Zoom Dock */}
        <div className="inline-flex items-center gap-1 rounded-xl border border-white/[0.1] bg-[#141418] p-1 shadow-lg">
          <button
            type="button"
            aria-label="Pan tool"
            className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.07] hover:text-white"
          >
            <Hand className="h-3 w-3" />
          </button>
          <span className="h-3.5 w-px bg-white/10 mx-0.5" />
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(75, z - 10))}
            className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.07] hover:text-white"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="w-10 text-center font-mono text-[11px] text-zinc-200 tabular-nums">{zoom}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(120, z + 10))}
            className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.07] hover:text-white"
          >
            <Plus className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(100)}
            className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.07] hover:text-white"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default AiWorkflowCanvas;