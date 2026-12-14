"use client";

/**
 * Institutional Portfolio & Treasury Terminal — Spline Chart + Bidirectional Allocation Donut
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";

type Horizon = "1D" | "1W" | "1M" | "1Y" | "ALL";

const SERIES: Record<Horizon, { balance: string; delta: string; vals: number[]; labels: string[] }> = {
  "1D": { balance: "$284,910.42", delta: "+1.4% ($3,940)", vals: [280.9, 281.8, 281.4, 282.7, 283.5, 284.1, 284.9], labels: ["09:30", "10:30", "11:30", "12:30", "13:30", "14:30", "16:00"] },
  "1W": { balance: "$284,910.42", delta: "+4.2% ($11,480)", vals: [273.4, 274.9, 276.8, 275.6, 279.2, 282.1, 284.9], labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
  "1M": { balance: "$284,910.42", delta: "+14.8% ($36,720)", vals: [248.1, 253.8, 251.4, 259.6, 263.4, 271.2, 277.8, 284.9], labels: ["Dec 1", "Dec 5", "Dec 9", "Dec 13", "Dec 17", "Dec 21", "Dec 25", "Dec 29"] },
  "1Y": { balance: "$284,910.42", delta: "+41.6% ($83,710)", vals: [201.2, 214.5, 222.8, 236.4, 249.1, 266.2, 284.9], labels: ["Feb", "Apr", "Jun", "Aug", "Oct", "Dec", "Jan"] },
  ALL: { balance: "$284,910.42", delta: "+184.9% ($184,910)", vals: [100.0, 128.4, 156.2, 194.8, 224.0, 256.5, 284.9], labels: ["2021", "2022", "2023", "2024", "2025", "2026", "Now"] },
};

const ASSETS = [
  { ticker: "EQTY", name: "Global Public Equities", val: "$160,042.66", pct: 56.2, delta: "+16.3%", color: "#34D399" },
  { ticker: "BOND", name: "Investment Grade Bonds", val: "$68,608.41", pct: 24.1, delta: "+8.7%", color: "#60A5FA" },
  { ticker: "DIGI", name: "Digital Assets (BTC, ETH)", val: "$35,887.84", pct: 12.6, delta: "+27.4%", color: "#FBBF24" },
  { ticker: "CASH", name: "Cash & Equivalents (USD, T-Bills)", val: "$20,371.51", pct: 7.1, delta: "+2.1%", color: "#A1A1AA" },
];

export function PortfolioTerminal(): React.ReactElement {
  const [horizon, setHorizon] = useState<Horizon>("1M");
  const [activeAsset, setActiveAsset] = useState<string | null>(null);
  const [scrubIdx, setScrubIdx] = useState<number | null>(null);

  const cur = SERIES[horizon];
  const { spline, area, coords } = useMemo(() => {
    const W = 520;
    const H = 195;
    const min = Math.min(...cur.vals) * 0.97;
    const max = Math.max(...cur.vals) * 1.02;
    const pts = cur.vals.map((v, i) => [
      12 + (i / (cur.vals.length - 1)) * (W - 24),
      H - 18 - ((v - min) / Math.max(0.1, max - min)) * (H - 36),
    ] as const);

    const d = pts
      .map(([x, y], i) => {
        if (i === 0) return `M ${x.toFixed(1)},${y.toFixed(1)}`;
        const [px, py] = pts[i - 1];
        const cx = ((px + x) / 2).toFixed(1);
        return `C ${cx},${py.toFixed(1)} ${cx},${y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

    return {
      spline: d,
      area: `${d} L ${pts[pts.length - 1][0].toFixed(1)},${H} L ${pts[0][0].toFixed(1)},${H} Z`,
      coords: pts,
    };
  }, [cur]);

  const highlighted = ASSETS.find((a) => a.ticker === activeAsset) ?? null;

  // Donut segments calculation (circumference r=44 => 276.46)
  const C = 2 * Math.PI * 44;
  let offsetAcc = 0;

  return (
    <div className="grid w-full grid-cols-1 gap-5 rounded-2xl border border-white/[0.08] bg-[#0B0C10] p-5 sm:p-6 text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] lg:grid-cols-12">
      {/* Left Spline Performance Card */}
      <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111216] p-5">
        <div>
          <span className="text-xs font-medium text-zinc-400">Total Portfolio Value</span>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <span className="text-3xl font-semibold tracking-tight text-white tabular-nums">
              {scrubIdx !== null ? `$${(cur.vals[scrubIdx] * 1000).toLocaleString("en-US", { maximumFractionDigits: 0 })}` : cur.balance}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-medium text-emerald-400">
              <TrendingUp className="h-3 w-3" />
              {cur.delta}
            </span>
          </div>
          <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
            Institutional Portfolio · 4 Assets · Live Telemetry
          </div>

          {/* Timeframe Pills */}
          <div className="mt-4 inline-flex gap-1 rounded-lg border border-white/[0.08] bg-black/40 p-1">
            {(["1D", "1W", "1M", "1Y", "ALL"] as Horizon[]).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizon(h)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  horizon === h ? "bg-white/[0.14] text-white font-semibold" : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {h}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Spline Chart */}
        <div className="mt-5">
          <svg viewBox="0 0 520 195" className="h-[205px] w-full overflow-visible">
            <defs>
              <linearGradient id="portFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(52, 211, 153, 0.30)" />
                <stop offset="100%" stopColor="rgba(52, 211, 153, 0.0)" />
              </linearGradient>
            </defs>
            {[45, 95, 145].map((y) => (
              <line key={y} x1="12" y1={y} x2="508" y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 4" />
            ))}
            <path d={area} fill="url(#portFill)" />
            <motion.path
              key={horizon}
              d={spline}
              fill="none"
              stroke="#34D399"
              strokeWidth="2.4"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            />
            {coords.map(([x, y], i) => (
              <g key={i}>
                {scrubIdx === i && (
                  <>
                    <line x1={x} y1={12} x2={x} y2={185} stroke="rgba(255,255,255,0.2)" strokeDasharray="2 3" />
                    <circle cx={x} cy={y} r="5" fill="#34D399" stroke="#111216" strokeWidth="2" />
                  </>
                )}
                <rect
                  x={x - 28}
                  y={0}
                  width={56}
                  height={195}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setScrubIdx(i)}
                  onMouseLeave={() => setScrubIdx(null)}
                />
              </g>
            ))}
          </svg>
          <div className="mt-1 flex justify-between px-2 font-mono text-[10px] text-zinc-500">
            {cur.labels.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Allocation Donut + Holdings Table */}
      <div className="lg:col-span-5 space-y-4">
        {/* Allocation Card */}
        <div className="rounded-xl border border-white/[0.08] bg-[#111216] p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-white">Allocation</h3>
            <span className="text-[11px] text-zinc-500">By market value</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="relative h-28 w-28 shrink-0">
              <svg viewBox="0 0 110 110" className="h-28 w-28 -rotate-90">
                {ASSETS.map((a) => {
                  const len = (a.pct / 100) * C;
                  const dashArray = `${Math.max(2, len - 3)} ${C}`;
                  const dashOffset = -offsetAcc;
                  offsetAcc += len;
                  const dimmed = activeAsset !== null && activeAsset !== a.ticker;
                  return (
                    <circle
                      key={a.ticker}
                      cx="55"
                      cy="55"
                      r="44"
                      fill="none"
                      stroke={a.color}
                      strokeWidth={activeAsset === a.ticker ? 12 : 9.5}
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                      opacity={dimmed ? 0.28 : 1}
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setActiveAsset(a.ticker)}
                      onMouseLeave={() => setActiveAsset(null)}
                    />
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-[11px] font-semibold text-white">
                  {highlighted ? highlighted.pct + "%" : "$284.9K"}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-zinc-500">
                  {highlighted ? highlighted.ticker : "TOTAL"}
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-2 text-xs">
              {ASSETS.map((a) => (
                <button
                  key={a.ticker}
                  type="button"
                  onMouseEnter={() => setActiveAsset(a.ticker)}
                  onMouseLeave={() => setActiveAsset(null)}
                  className="flex w-full items-center justify-between gap-2 text-left transition-opacity hover:opacity-100"
                >
                  <span className="flex items-center gap-2 text-zinc-300 truncate">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: a.color }} />
                    <span className="truncate">{a.name}</span>
                  </span>
                  <span className="font-mono text-zinc-400 tabular-nums">{a.pct}%</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Holdings Card */}
        <div className="rounded-xl border border-white/[0.08] bg-[#111216] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Holdings</h3>
            <span className="font-mono text-[10px] text-zinc-500">4 ASSETS</span>
          </div>

          <div className="space-y-2">
            {ASSETS.map((a) => {
              const active = activeAsset === a.ticker;
              return (
                <div
                  key={a.ticker}
                  onMouseEnter={() => setActiveAsset(a.ticker)}
                  onMouseLeave={() => setActiveAsset(null)}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 transition-colors ${
                    active ? "border-white/20 bg-white/[0.05]" : "border-white/[0.06] bg-black/25"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 font-mono text-[10px] font-semibold"
                      style={{ color: a.color, backgroundColor: "rgba(255,255,255,0.03)" }}
                    >
                      {a.ticker.slice(0, 2)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white">{a.ticker}</div>
                      <div className="truncate text-[10px] text-zinc-500">{a.name}</div>
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-xs font-medium text-zinc-100 tabular-nums">{a.val}</div>
                    <div className="text-[10px] text-emerald-400">{a.delta}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PortfolioTerminal;