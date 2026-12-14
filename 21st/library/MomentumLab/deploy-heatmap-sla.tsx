"use client";

/**
 * Deploy Heatmap & 90-Day Multi-Region Cluster SLA Matrix
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";

type WindowKey = "90D" | "52W" | "All";

const REGIONS = [
  { name: "us-east-1", sla: "99.99%", target: "≥ 99.95%", dipDay: 41 },
  { name: "us-west-2", sla: "99.98%", target: "≥ 99.95%", dipDay: 24 },
  { name: "eu-central-1", sla: "99.98%", target: "≥ 99.95%", dipDay: 52 },
  { name: "ap-southeast-1", sla: "99.97%", target: "≥ 99.95%", dipDay: 14 },
];

const LEVELS = [
  "bg-zinc-900 border-white/[0.04]",
  "bg-emerald-950/90 border-emerald-900/40",
  "bg-emerald-800/80 border-emerald-700/50",
  "bg-emerald-500/85 border-emerald-400/60",
  "bg-emerald-300 border-emerald-200",
];

export function DeployHeatmapSla(): React.ReactElement {
  const [win, setWin] = useState<WindowKey>("52W");
  const [hoveredCell, setHoveredCell] = useState<{ count: number; date: string } | null>({
    count: 42,
    date: "Nov 18",
  });
  const [hoveredBar, setHoveredBar] = useState<{ region: string; day: number; pct: string } | null>(null);

  const weeks = win === "90D" ? 16 : 52;

  const grid = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return Array.from({ length: weeks }, (_, w) =>
      Array.from({ length: 7 }, (_, d) => {
        const seed = Math.abs(Math.sin(w * 19.7 + d * 7.3) * 43758.5453) % 1;
        const count = seed < 0.14 ? 0 : seed < 0.42 ? 3 : seed < 0.72 ? 8 : seed < 0.9 ? 16 : 28;
        const level = count === 0 ? 0 : count <= 4 ? 1 : count <= 10 ? 2 : count <= 18 ? 3 : 4;
        const month = months[(w * 12) % 12];
        const day = ((w * 7 + d) % 28) + 1;
        return { count, level, date: `${month} ${day}` };
      })
    );
  }, [weeks]);

  const totalDeploys = win === "90D" ? "648" : win === "52W" ? "2,184" : "4,920";

  return (
    <div className="w-full space-y-5 rounded-2xl border border-white/[0.08] bg-[#0B0C10] p-5 sm:p-6 text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-white">Developer Activity &amp; Cluster Uptime</h2>
          <p className="text-xs text-zinc-400">Deployments, streaks, and production SLA across global compute clusters.</p>
        </div>

        <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#121318] p-0.5">
          {(["90D", "52W", "All"] as WindowKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setWin(k)}
              className={`rounded-md px-3 py-1 font-mono text-[11px] transition-colors ${
                win === k ? "bg-white text-zinc-950 font-semibold" : "text-zinc-400 hover:text-white"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {/* 52-Week Heatmap Panel */}
      <div className="rounded-xl border border-white/[0.08] bg-[#111216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white">Deployments ({win})</h3>
            <p className="text-[11px] text-zinc-500">Weekly production rollout cadence across all environments</p>
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px]">
            {hoveredCell && (
              <motion.span
                key={`${hoveredCell.date}-${hoveredCell.count}`}
                initial={{ opacity: 0, y: -2 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-md border border-white/15 bg-[#191B22] px-2.5 py-1 text-zinc-100 shadow"
              >
                <span className="text-emerald-400 font-semibold">{hoveredCell.count} deploys</span> · {hoveredCell.date}
              </motion.span>
            )}
            <span className="hidden sm:inline text-emerald-400">{totalDeploys} total</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-flex gap-1 min-w-max">
            {grid.map((col, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1">
                {col.map((cell, dIdx) => (
                  <button
                    key={dIdx}
                    type="button"
                    onMouseEnter={() => setHoveredCell({ count: cell.count, date: cell.date })}
                    className={`h-2.5 w-2.5 rounded-[2px] border transition-transform hover:scale-125 hover:border-white/70 ${LEVELS[cell.level]}`}
                    title={`${cell.count} deploys on ${cell.date}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Summary Stats Strip */}
        <div className="grid grid-cols-2 gap-4 border-t border-white/[0.07] pt-4 sm:grid-cols-5">
          {[
            ["Current Streak", "63 days", "+7d"],
            ["Longest Streak", "142 days", null],
            ["Active Weeks", `${weeks} / ${weeks}`, null],
            ["Total Deploys", totalDeploys, null],
            ["Weekly Avg", "42.0", null],
          ].map(([k, v, badge]) => (
            <div key={k as string}>
              <div className="text-[11px] text-zinc-500">{k}</div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="text-lg font-semibold text-white tabular-nums">{v}</span>
                {badge && (
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-400">
                    {badge}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 90-Day Multi-Region Cluster Uptime */}
      <div className="rounded-xl border border-white/[0.08] bg-[#111216] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">Cluster Uptime (Last 90 Days)</h3>
            <p className="text-[11px] text-zinc-500">Production SLA across regional edge pools</p>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            {hoveredBar && (
              <span className="rounded-md border border-white/10 bg-black/50 px-2.5 py-1 text-zinc-300">
                {hoveredBar.region} · Day {hoveredBar.day}: <span className="text-emerald-400">{hoveredBar.pct}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-400">
              Global SLA: 99.98%
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {REGIONS.map((reg) => (
            <div key={reg.name} className="grid grid-cols-12 items-center gap-3 text-xs">
              <div className="col-span-4 sm:col-span-3 flex items-center gap-2 font-mono text-zinc-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>{reg.name}</span>
              </div>
              <div className="hidden sm:block sm:col-span-1 font-mono text-zinc-300 tabular-nums">{reg.sla}</div>
              <div className="col-span-6 sm:col-span-7 flex items-center gap-[2px]">
                {Array.from({ length: 48 }, (_, i) => {
                  const minorDip = i === reg.dipDay || i === reg.dipDay - 18;
                  return (
                    <button
                      key={i}
                      type="button"
                      onMouseEnter={() =>
                        setHoveredBar({
                          region: reg.name,
                          day: i + 1,
                          pct: minorDip ? "99.91%" : "100.00%",
                        })
                      }
                      className={`h-5 flex-1 rounded-[1.5px] transition-transform hover:scale-y-125 ${
                        minorDip ? "bg-amber-400/80" : "bg-emerald-500/80 hover:bg-emerald-300"
                      }`}
                    />
                  );
                })}
              </div>
              <div className="col-span-2 sm:col-span-1 text-right font-mono text-[10.5px] text-zinc-500">
                {reg.target}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DeployHeatmapSla;