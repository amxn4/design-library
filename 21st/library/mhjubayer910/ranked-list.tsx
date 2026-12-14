// Ranked list from the Loopo dashboard system by Ingot UI (https://ingotui.com/systems/loopo). MIT.
import * as React from "react";

export interface RankedRow {
  label: string;
  value: number;
  /** Short code shown before the label, such as a country code. */
  code?: string;
}

export interface RankedListProps {
  rows?: RankedRow[];
  /** Bar colour as a hex value. */
  color?: string;
  title?: string;
  valueLabel?: string;
  className?: string;
}

const DEFAULT: RankedRow[] = [
  { label: "United States", code: "US", value: 18420 },
  { label: "Germany", code: "DE", value: 9310 },
  { label: "United Kingdom", code: "GB", value: 7860 },
  { label: "Canada", code: "CA", value: 5120 },
  { label: "Bangladesh", code: "BD", value: 3940 },
];

/** Each row is its own bar: the pale fill shows the share, the label sits inside and the value at the end. */
export function RankedList({ rows = DEFAULT, color = "#fd4b23", title = "Top countries", valueLabel = "Visitors", className = "" }: RankedListProps) {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <div className={"w-full " + className}>
      <div className="mb-2 flex justify-between px-1 text-[11px] font-medium uppercase tracking-[0.04em] text-muted-foreground">
        <span>{title}</span>
        <span>{valueLabel}</span>
      </div>
      <ul className="flex flex-col gap-1">
        {rows.map((r, i) => (
          <li key={r.label} className="relative flex h-9 items-center overflow-hidden rounded-lg px-2.5 text-[13px]">
            <span
              className="absolute inset-y-0 left-0 rounded-lg"
              style={{
                width: (r.value / max) * 100 + "%",
                background: color,
                opacity: i === 0 ? 0.16 : 0.09,
                boxShadow: "inset 0 0 0 1px " + color,
              }}
            />
            {r.code && <span className="relative mr-2 w-6 font-mono text-[11px] text-muted-foreground">{r.code}</span>}
            <span className="relative flex-1 text-foreground/80">{r.label}</span>
            <span className="relative font-medium tabular-nums text-foreground">{r.value.toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
