"use client";
// Donut chart from the Loopo dashboard system by Ingot UI (https://ingotui.com/systems/loopo). MIT.
import * as React from "react";

export interface DonutSlice {
  label: string;
  value: number;
  /** Hex colour. */
  color: string;
}

export interface DonutChartProps {
  data?: DonutSlice[];
  caption?: string;
  className?: string;
}

const DEFAULT: DonutSlice[] = [
  { label: "Direct", value: 4820, color: "#fd4b23" },
  { label: "Organic search", value: 3140, color: "#4d98fe" },
  { label: "Referral", value: 1760, color: "#ff72ab" },
  { label: "Social", value: 980, color: "#f3c83d" },
];

function lighten(hex: string, amount: number) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return "#" + c.map((v) => Math.round(v + (255 - v) * amount).toString(16).padStart(2, "0")).join("");
}

/** Thick ring with rounded ends and gaps, a centre value and a legend with values and shares. Hover a slice or a legend row. */
export function DonutChart({ data = DEFAULT, caption = "Total visits", className = "" }: DonutChartProps) {
  const [active, setActive] = React.useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const R = 70;
  const T = 18;
  const gapDeg = 6;
  let start = -90;
  const arcs = data.map((d, i) => {
    const sweep = (d.value / total) * 360 - gapDeg;
    const a0 = ((start + gapDeg / 2) * Math.PI) / 180;
    const a1 = ((start + gapDeg / 2 + sweep) * Math.PI) / 180;
    start += (d.value / total) * 360;
    const p = (a: number) => (90 + R * Math.cos(a)).toFixed(2) + " " + (90 + R * Math.sin(a)).toFixed(2);
    return { d: "M" + p(a0) + " A" + R + " " + R + " 0 " + (sweep > 180 ? 1 : 0) + " 1 " + p(a1), color: d.color, i };
  });
  const shown = active === null ? null : data[active];
  return (
    <div className={"flex w-full flex-wrap items-center gap-6 " + className}>
      <svg viewBox="0 0 180 180" className="w-40 shrink-0" role="img" aria-label={caption}>
        <circle cx="90" cy="90" r={R} fill="none" className="stroke-muted" strokeWidth={T} />
        {arcs.map((a) => (
          <path
            key={a.i}
            d={a.d}
            fill="none"
            stroke={a.color}
            strokeWidth={active === a.i ? T + 4 : T}
            strokeLinecap="round"
            opacity={active === null || active === a.i ? 1 : 0.35}
            className="cursor-pointer transition-[opacity,stroke-width] duration-150"
            onMouseEnter={() => setActive(a.i)}
            onMouseLeave={() => setActive(null)}
          />
        ))}
        <text x="90" y="86" textAnchor="middle" fontSize="22" fontWeight="500" className="fill-foreground">
          {(shown ? shown.value : total).toLocaleString()}
        </text>
        <text x="90" y="106" textAnchor="middle" fontSize="11" className="fill-muted-foreground">
          {shown ? shown.label : caption}
        </text>
      </svg>
      <ul className="flex min-w-48 flex-1 flex-col gap-2.5">
        {data.map((d, i) => (
          <li
            key={d.label}
            className="flex items-center gap-2.5 text-[13px]"
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
          >
            <span className="size-2.5 rounded-[3px]" style={{ background: "linear-gradient(" + lighten(d.color, 0.13) + "," + d.color + ")" }} />
            <span className="flex-1 text-foreground/80">{d.label}</span>
            <span className="tabular-nums text-muted-foreground">{Math.round((d.value / total) * 100)}%</span>
            <span className="w-14 text-right font-medium tabular-nums text-foreground">{d.value.toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
