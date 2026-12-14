"use client";
// Capsule bar chart from the Loopo dashboard system by Ingot UI (https://ingotui.com/systems/loopo). MIT.
import * as React from "react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DEFAULT = [42, 55, 48, 63, 58, 71, 66, 79, 74, 88, 82, 94];

export interface CapsuleBarsProps {
  data?: number[];
  labels?: string[];
  /** Bar colour as a hex value. */
  color?: string;
  title?: string;
  /** Turns a value into tooltip text. */
  format?: (value: number) => string;
  /** Period shown in the tooltip after the label. */
  period?: string;
  className?: string;
}

function lighten(hex: string, amount: number) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return "#" + c.map((v) => Math.round(v + (255 - v) * amount).toString(16).padStart(2, "0")).join("");
}

/** Values as capsules in full-height pale tracks. The focused period is saturated; the rest are tinted and hatched. Hover a bar to focus it. */
export function CapsuleBars({
  data = DEFAULT,
  labels = MONTHS,
  color = "#fd4b23",
  title = "Revenue",
  format = (v) => "$" + v + "k",
  period = "2026",
  className = "",
}: CapsuleBarsProps) {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const [focus, setFocus] = React.useState(data.length - 1);
  const W = 560;
  const H = 200;
  const gap = 14;
  const w = (W - gap * (data.length - 1)) / data.length;
  const max = Math.max(...data) * 1.08;
  return (
    <div className={"relative w-full pt-16 " + className}>
      <div className="pointer-events-none absolute left-0 top-0 min-w-40 rounded-[10px] border border-border bg-popover px-3 py-2.5 text-popover-foreground shadow-md">
        <p className="text-[11px] text-muted-foreground">
          {labels[focus]} {period}
        </p>
        <div className="mt-1.5 flex items-center gap-2 text-xs">
          <span className="size-2 rounded-[3px]" style={{ background: color }} />
          <span className="flex-1 text-muted-foreground">{title}</span>
          <span className="font-medium tabular-nums">{format(data[focus])}</span>
        </div>
      </div>
      <svg viewBox={"0 0 " + W + " " + (H + 24)} className="w-full overflow-visible" role="img" aria-label={title + " by period"}>
        <defs>
          <linearGradient id={"g" + id} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={lighten(color, 0.13)} />
            <stop offset="1" stopColor={color} />
          </linearGradient>
          <pattern id={"h" + id} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="1.3" height="5" className="fill-card" opacity="0.7" />
          </pattern>
        </defs>
        {data.map((v, i) => {
          const x = i * (w + gap);
          const h = (v / max) * H;
          const on = i === focus;
          return (
            <g key={i} onMouseEnter={() => setFocus(i)} className="cursor-pointer">
              <rect x={x} y={0} width={w} height={H} rx={w / 2} className="fill-muted" />
              <rect x={x} y={H - h} width={w} height={h} rx={w / 2} fill={on ? "url(#g" + id + ")" : color} fillOpacity={on ? 1 : 0.24} />
              {!on && <rect x={x} y={H - h} width={w} height={h} rx={w / 2} fill={"url(#h" + id + ")"} />}
              <rect x={x + 0.5} y={H - h + 0.5} width={w - 1} height={h - 1} rx={w / 2 - 0.5} fill="none" stroke={color} strokeOpacity={on ? 0.5 : 0.2} />
              <text
                x={x + w / 2}
                y={H + 18}
                textAnchor="middle"
                fontSize="11"
                fontWeight={on ? 500 : 400}
                className={on ? "fill-foreground" : "fill-muted-foreground"}
              >
                {labels[i]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
