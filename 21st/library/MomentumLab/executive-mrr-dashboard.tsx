"use client";

/**
 * Executive MRR & Revenue Analytics Dashboard — Interactive Dual-Series Scrub + Expansions
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Calendar, TrendingUp } from "lucide-react";

type RangeKey = "30D" | "90D" | "12M";
type SeriesKey = "mrr" | "gross";

interface Point {
  label: string;
  curr: number;
  prior: number;
}

const SERIES_BY_RANGE: Record<RangeKey, { kpis: [string, string, string, string]; points: Point[] }> = {
  "30D": {
    kpis: ["$148,420", "118.4%", "1.2%", "$412"],
    points: [
      { label: "Jan 1", curr: 121400, prior: 109800 },
      { label: "Jan 5", curr: 124900, prior: 112100 },
      { label: "Jan 9", curr: 128300, prior: 114400 },
      { label: "Jan 13", curr: 132700, prior: 116900 },
      { label: "Jan 17", curr: 136200, prior: 118500 },
      { label: "Jan 21", curr: 142380, prior: 120436 },
      { label: "Jan 25", curr: 144900, prior: 122100 },
      { label: "Jan 29", curr: 146800, prior: 124200 },
      { label: "Jan 31", curr: 148420, prior: 125604 },
    ],
  },
  "90D": {
    kpis: ["$162,900", "121.2%", "0.9%", "$438"],
    points: [
      { label: "Nov 1", curr: 114200, prior: 98400 },
      { label: "Nov 15", curr: 121800, prior: 102900 },
      { label: "Dec 1", curr: 130400, prior: 108200 },
      { label: "Dec 15", curr: 138900, prior: 113400 },
      { label: "Jan 1", curr: 147100, prior: 118900 },
      { label: "Jan 15", curr: 154600, prior: 124100 },
      { label: "Jan 31", curr: 162900, prior: 129500 },
    ],
  },
  "12M": {
    kpis: ["$184,200", "126.8%", "0.8%", "$465"],
    points: [
      { label: "Feb", curr: 86000, prior: 64000 },
      { label: "Apr", curr: 102400, prior: 76200 },
      { label: "Jun", curr: 119800, prior: 89100 },
      { label: "Aug", curr: 136500, prior: 101400 },
      { label: "Oct", curr: 152900, prior: 114200 },
      { label: "Dec", curr: 169400, prior: 126800 },
      { label: "Jan", curr: 184200, prior: 138900 },
    ],
  },
};

const EXPANSIONS = [
  { customer: "Figma", logo: "F", plan: "Enterprise", delta: "+$8,000", pct: "+33.3%", nextMrr: "$32,000", date: "Jan 29, 2025" },
  { customer: "Notion", logo: "N", plan: "Enterprise", delta: "+$5,000", pct: "+25.0%", nextMrr: "$25,000", date: "Jan 27, 2025" },
  { customer: "Canva", logo: "C", plan: "Business", delta: "+$3,200", pct: "+40.0%", nextMrr: "$11,200", date: "Jan 24, 2025" },
  { customer: "Intercom", logo: "I", plan: "Business", delta: "+$2,400", pct: "+20.0%", nextMrr: "$14,400", date: "Jan 21, 2025" },
  { customer: "GitHub", logo: "G", plan: "Business", delta: "+$2,000", pct: "+16.7%", nextMrr: "$14,000", date: "Jan 18, 2025" },
];

export function ExecutiveMrrDashboard(): React.ReactElement {
  const [range, setRange] = useState<RangeKey>("30D");
  const [series, setSeries] = useState<SeriesKey>("mrr");
  const [hoverIdx, setHoverIdx] = useState<number>(5);
  const [selectedCustomer, setSelectedCustomer] = useState<string>("Figma");

  const data = SERIES_BY_RANGE[range];
  const mult = series === "gross" ? 1.14 : 1;

  const { coords, priorCoords, areaPath, currPath, priorPath } = useMemo(() => {
    const W = 720;
    const H = 190;
    const pts = data.points;
    const vals = pts.flatMap((p) => [p.curr * mult, p.prior * mult]);
    const minV = Math.min(...vals) * 0.92;
    const maxV = Math.max(...vals) * 1.04;

    const toXY = (v: number, i: number) => {
      const x = 16 + (i / (pts.length - 1)) * (W - 32);
      const y = H - 16 - ((v - minV) / Math.max(1, maxV - minV)) * (H - 36);
      return [x, y] as const;
    };

    const c = pts.map((p, i) => toXY(p.curr * mult, i));
    const pr = pts.map((p, i) => toXY(p.prior * mult, i));

    const smooth = (arr: ReadonlyArray<readonly [number, number]>) =>
      arr
        .map(([x, y], i) => {
          if (i === 0) return `M ${x.toFixed(1)},${y.toFixed(1)}`;
          const [px, py] = arr[i - 1];
          const cx = ((px + x) / 2).toFixed(1);
          return `C ${cx},${py.toFixed(1)} ${cx},${y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");

    const cPath = smooth(c);
    const pPath = smooth(pr);
    const aPath = `${cPath} L ${c[c.length - 1][0].toFixed(1)},${H} L ${c[0][0].toFixed(1)},${H} Z`;
    return { coords: c, priorCoords: pr, areaPath: aPath, currPath: cPath, priorPath: pPath };
  }, [data, mult]);

  const safeIdx = Math.min(hoverIdx, data.points.length - 1);
  const pt = data.points[safeIdx];
  const currVal = Math.round(pt.curr * mult);
  const priorVal = Math.round(pt.prior * mult);
  const deltaVal = currVal - priorVal;
  const deltaPct = (((currVal - priorVal) / priorVal) * 100).toFixed(1);

  const kpiCards = [
    { label: "MRR", val: data.kpis[0], pill: "+18.2%", sub: "vs. $125,604 prior period", pos: true },
    { label: "NRR", val: data.kpis[1], pill: "+18.4 pp", sub: "vs. 100.0% baseline", pos: true },
    { label: "Churn", val: data.kpis[2], pill: "-0.8 pp", sub: "vs. 2.0% prior period", pos: true },
    { label: "ARPU", val: data.kpis[3], pill: "+6.7%", sub: "vs. $386 prior period", pos: true },
  ];

  return (
    <div className="w-full space-y-5 rounded-2xl border border-white/[0.08] bg-[#0B0C10] p-5 sm:p-6 text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
      {/* Top Header & Date Range */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-white">Revenue Analytics</h2>
          <p className="text-xs text-zinc-400">Net recurring expansion &amp; cohort retention across your customer base.</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#121318] px-2.5 py-1.5 font-mono text-[11px] text-zinc-300">
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            <span>Jan 1 – Jan 31, 2025</span>
          </div>
          <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#121318] p-0.5">
            {(["30D", "90D", "12M"] as RangeKey[]).map((rk) => (
              <button
                key={rk}
                type="button"
                onClick={() => setRange(rk)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  range === rk ? "bg-white text-zinc-950 font-semibold" : "text-zinc-400 hover:text-white"
                }`}
              >
                {rk}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpiCards.map((k) => (
          <div
            key={k.label}
            className="rounded-xl border border-white/[0.08] bg-[#111216] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
          >
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>{k.label}</span>
              <TrendingUp className="h-3.5 w-3.5 text-zinc-600" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-semibold tracking-tight text-white tabular-nums">{k.val}</span>
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-400">
                {k.pill}
              </span>
            </div>
            <div className="mt-1 text-[11px] text-zinc-500">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Interactive Dual-Series Revenue Area Chart */}
      <div className="rounded-xl border border-white/[0.08] bg-[#111216] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Revenue Trajectory</h3>
            <p className="text-[11px] text-zinc-500">MRR and gross recurring run-rate over time. Hover chart to inspect.</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-indigo-400" /> Current period
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-zinc-500" /> Prior period
              </span>
            </div>

            <div className="inline-flex rounded-lg border border-white/[0.08] bg-black/40 p-0.5">
              {([
                ["mrr", "MRR"],
                ["gross", "Revenue"],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSeries(key)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    series === key ? "bg-white/[0.12] text-white" : "text-zinc-500 hover:text-zinc-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SVG Chart + Floating Hover Readout */}
        <div className="relative">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-[#0B0C10] px-3 py-2 font-mono text-[11px]">
            <span className="text-zinc-300 font-semibold">{pt.label}</span>
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-indigo-300">Current: ${currVal.toLocaleString()}</span>
              <span className="text-zinc-400">Prior: ${priorVal.toLocaleString()}</span>
              <span className="text-emerald-400">+{deltaPct}% (+${deltaVal.toLocaleString()})</span>
            </div>
          </div>

          <svg viewBox="0 0 720 190" className="h-[205px] w-full overflow-visible">
            <defs>
              <linearGradient id="mrrArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(129, 140, 248, 0.34)" />
                <stop offset="100%" stopColor="rgba(129, 140, 248, 0.0)" />
              </linearGradient>
            </defs>

            {[40, 85, 130, 175].map((y) => (
              <line key={y} x1="16" y1={y} x2="704" y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 4" />
            ))}

            <path d={priorPath} fill="none" stroke="rgba(161,161,170,0.45)" strokeWidth="1.5" strokeDasharray="4 4" />
            <path d={areaPath} fill="url(#mrrArea)" />
            <motion.path
              key={`${range}-${series}`}
              d={currPath}
              fill="none"
              stroke="#818CF8"
              strokeWidth="2.25"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.75, ease: "easeOut" }}
            />

            {/* Vertical Hairline & Active Dots */}
            <line
              x1={coords[safeIdx][0]}
              y1="14"
              x2={coords[safeIdx][0]}
              y2="180"
              stroke="rgba(255,255,255,0.2)"
              strokeDasharray="2 3"
            />
            <circle cx={priorCoords[safeIdx][0]} cy={priorCoords[safeIdx][1]} r="3.5" fill="#71717A" />
            <circle
              cx={coords[safeIdx][0]}
              cy={coords[safeIdx][1]}
              r="5"
              fill="#818CF8"
              stroke="#0B0C10"
              strokeWidth="2"
            />

            {/* Hover Scrub Hit Zones */}
            {coords.map(([cx], idx) => (
              <rect
                key={idx}
                x={cx - 32}
                y={0}
                width={64}
                height={190}
                fill="transparent"
                className="cursor-crosshair"
                onMouseEnter={() => setHoverIdx(idx)}
              />
            ))}
          </svg>

          <div className="mt-1 flex justify-between px-3 font-mono text-[10px] text-zinc-500">
            {data.points.map((p) => (
              <span key={p.label}>{p.label}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Customer Expansion Table */}
      <div className="rounded-xl border border-white/[0.08] bg-[#111216] overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-white">Recent customer expansions</h3>
            <p className="text-[11px] text-zinc-500">Accounts upgrading seat or usage tiers in the last 30 days.</p>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400">
            View all <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.06] text-[10px] font-mono uppercase tracking-wider text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Customer</th>
                <th className="px-4 py-2.5">Plan</th>
                <th className="px-4 py-2.5">Change in MRR</th>
                <th className="px-4 py-2.5">New MRR</th>
                <th className="px-4 py-2.5 text-right">Expansion Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {EXPANSIONS.map((row) => {
                const active = selectedCustomer === row.customer;
                return (
                  <tr
                    key={row.customer}
                    onClick={() => setSelectedCustomer(row.customer)}
                    className={`cursor-pointer transition-colors ${
                      active ? "bg-white/[0.05]" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <td className="px-4 py-2.5 font-medium text-white">
                      <span className="inline-flex items-center gap-2.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-white/[0.06] font-mono text-[10px] font-semibold text-zinc-200">
                          {row.logo}
                        </span>
                        {row.customer}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] text-zinc-300">
                        {row.plan}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-emerald-400">
                      {row.delta} <span className="text-emerald-500/70">({row.pct})</span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-zinc-200 tabular-nums">{row.nextMrr}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-zinc-500">{row.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ExecutiveMrrDashboard;