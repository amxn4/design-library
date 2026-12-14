"use client";

/**
 * Radial Orbital MCP Integrations Hub — Concentric Orbit Animation + Live RPC Stream
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Cloud, CreditCard, Database, GitBranch, Layers, MessageSquare } from "lucide-react";

const CONNECTORS = [
  { id: "github", name: "GitHub", rpc: "github.list_repos()", ms: "14ms", angle: 270, icon: GitBranch },
  { id: "stripe", name: "Stripe", rpc: "stripe.retrieve()", ms: "15ms", angle: 330, icon: CreditCard },
  { id: "vercel", name: "Vercel", rpc: "vercel.deploy()", ms: "17ms", angle: 30, icon: Cloud },
  { id: "slack", name: "Slack", rpc: "slack.post_message()", ms: "14ms", angle: 90, icon: MessageSquare },
  { id: "linear", name: "Linear", rpc: "linear.create_issue()", ms: "16ms", angle: 150, icon: Layers },
  { id: "postgres", name: "Postgres", rpc: "postgres.query()", ms: "13ms", angle: 210, icon: Database },
];

const BULLETS = [
  "MCP connector hub",
  "14ms round-trip latency",
  "Bidirectional tool access",
  "Secure, token-scoped",
];

export function OrbitalMcpHub(): React.ReactElement {
  const [hovered, setHovered] = useState<string | null>(null);
  const [pulseTick, setPulseTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setPulseTick((t) => (t + 1) % CONNECTORS.length), 1800);
    return () => window.clearInterval(id);
  }, []);

  const activeId = hovered ?? CONNECTORS[pulseTick].id;

  return (
    <section className="grid w-full grid-cols-1 gap-6 rounded-2xl border border-white/[0.08] bg-[#09090B] p-6 text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] lg:grid-cols-12 lg:items-center">
      {/* Left Editorial Overview */}
      <div className="lg:col-span-4 space-y-5">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
          Integration Hub
        </span>
        <h2 className="text-3xl font-semibold tracking-[-0.03em] text-white leading-[1.12]">
          Radial Orbital
          <br />
          Integrations
        </h2>
        <p className="text-xs leading-relaxed text-zinc-400">
          Your developer tools, connected through Model Context Protocol. Real-time, low-latency,
          production ready.
        </p>

        <ul className="space-y-2.5 pt-1">
          {BULLETS.map((b) => (
            <li key={b} className="flex items-center gap-2.5 text-xs text-zinc-300">
              <span className="flex h-4 w-4 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-zinc-200">
                <Check className="h-2.5 w-2.5" />
              </span>
              {b}
            </li>
          ))}
        </ul>
      </div>

      {/* Center Interactive Orbital Rings */}
      <div className="relative flex h-[360px] items-center justify-center lg:col-span-5">
        {/* Outer Rings with Subtle Orbital Spin */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
          className="absolute h-[310px] w-[310px] rounded-full border border-dashed border-white/[0.08]"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
          className="absolute h-[220px] w-[220px] rounded-full border border-white/[0.08]"
        />
        <div className="absolute h-[132px] w-[132px] rounded-full border border-white/[0.1]" />

        {/* Dynamic SVG Light Beams */}
        <svg viewBox="-165 -165 330 330" className="pointer-events-none absolute h-[330px] w-[330px]">
          {CONNECTORS.map((c) => {
            const rad = (c.angle * Math.PI) / 180;
            const r = 136;
            const x = Math.cos(rad) * r;
            const y = Math.sin(rad) * r;
            const isActive = activeId === c.id;
            return (
              <g key={c.id}>
                <line
                  x1={0}
                  y1={0}
                  x2={x}
                  y2={y}
                  stroke={isActive ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.08)"}
                  strokeWidth={isActive ? 1.5 : 1}
                  strokeDasharray={isActive ? "none" : "3 4"}
                />
                {isActive && (
                  <motion.circle
                    r="3"
                    fill="#34D399"
                    initial={{ cx: x, cy: y, opacity: 0.9 }}
                    animate={{ cx: 0, cy: 0, opacity: [0.9, 1, 0.2] }}
                    transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Central Brushed-Titanium Hexagonal Hub */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-b from-zinc-700/70 via-zinc-900 to-black shadow-[0_16px_40px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.28)]">
            <span className="font-sans text-2xl font-bold tracking-tight text-white">M</span>
          </div>
          <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#111114] px-2.5 py-0.5 font-mono text-[10px] text-zinc-300 shadow">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Connected · 14ms
          </div>
        </div>

        {/* 6 Interactive Tool Nodes positioned around outer orbital ring */}
        {CONNECTORS.map((c) => {
          const Icon = c.icon;
          const rad = (c.angle * Math.PI) / 180;
          const r = 136;
          const x = Math.cos(rad) * r;
          const y = Math.sin(rad) * r;
          const isActive = activeId === c.id;

          return (
            <motion.button
              key={c.id}
              type="button"
              onMouseEnter={() => setHovered(c.id)}
              onMouseLeave={() => setHovered(null)}
              initial={{ x, y, scale: 1 }}
              animate={{ x, y, scale: isActive ? 1.07 : 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className={`absolute z-20 flex w-[68px] flex-col items-center gap-1 rounded-xl border px-2 py-2 backdrop-blur-md transition-colors ${
                isActive
                  ? "border-white/30 bg-[#18181C] shadow-[0_0_24px_rgba(255,255,255,0.12)]"
                  : "border-white/[0.09] bg-[#111114]/95 hover:border-white/20"
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? "text-white" : "text-zinc-300"}`} />
              <span className="text-[10px] font-medium text-zinc-200">{c.name}</span>
              <span className="font-mono text-[8.5px] uppercase tracking-wider text-zinc-500">MCP</span>
            </motion.button>
          );
        })}
      </div>

      {/* Right Telemetry & RPC Stream Card */}
      <div className="space-y-3 lg:col-span-3">
        <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-4 space-y-3">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
            <span>MCP Connector Hub</span>
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Live
            </span>
          </div>
          <div className="rounded-lg border border-white/[0.07] bg-black/40 p-2.5 font-mono text-[11px] text-zinc-300">
            <div className="text-zinc-200">Model Context Protocol</div>
            <div className="text-[10px] text-zinc-500">mcp://momentum-lab/hub</div>
          </div>
          <div className="space-y-1.5 font-mono text-[11px]">
            {[
              ["Status", "Connected", "text-emerald-400"],
              ["Latency", "14ms", "text-zinc-200"],
              ["Connectors", "6 active", "text-zinc-200"],
              ["Tools", "48 scoped", "text-zinc-200"],
            ].map(([k, v, cls]) => (
              <div key={k} className="flex items-center justify-between">
                <span className="text-zinc-500">{k}</span>
                <span className={cls}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#111114] p-4 space-y-2">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
            Recent Activity
          </div>
          <div className="space-y-1.5 font-mono text-[10.5px]">
            {CONNECTORS.map((c) => {
              const isActive = activeId === c.id;
              return (
                <div
                  key={c.id}
                  className={`flex items-center justify-between rounded px-1.5 py-0.5 transition-colors ${
                    isActive ? "bg-white/[0.07] text-white" : "text-zinc-400"
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-400" : "bg-zinc-600"}`} />
                    <span className="truncate">{c.rpc}</span>
                  </span>
                  <span className="shrink-0 text-zinc-500 ml-2">{c.ms}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default OrbitalMcpHub;