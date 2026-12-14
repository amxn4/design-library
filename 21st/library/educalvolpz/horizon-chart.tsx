"use client";

import type { ComponentProps } from "react";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

function formatNumber(value: number): string {
  return Number.isFinite(value) ? NUMBER_FORMAT.format(value) : "—";
}

const PALETTE = [
  "var(--ak-chart-1)",
  "var(--ak-chart-2)",
  "var(--ak-chart-3)",
  "var(--ak-chart-4)",
  "var(--ak-chart-5)",
];

type ChartDatum = Record<string, string | number>;

const HORIZON_CHART_VARIANTS = ["bands", "mirror"] as const;
type HorizonChartVariant = (typeof HORIZON_CHART_VARIANTS)[number];

/**
 * One horizon band: the series is clipped to a slice of its range and every
 * slice is redrawn against the same baseline, so a lane needs a fraction of the
 * height a line chart would want for the same resolution.
 */
function Lane({
  values,
  bands,
  color,
  height,
  mirror,
}: {
  values: number[];
  bands: number;
  color: string;
  height: number;
  mirror: boolean;
}) {
  const max = Math.max(...values.map((value) => Math.abs(value)), 1);
  const width = 100;
  const step = max / bands;

  return (
    <svg
      className="ak-horizon-lane"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      height={height}
      aria-hidden="true"
    >
      {Array.from({ length: bands }, (_, band) => {
        const floor = band * step;
        const negative = mirror && values.some((value) => value < 0);
        const points = values
          .map((value, index) => {
            const magnitude = negative ? Math.abs(value) : Math.max(0, value);
            const clipped = Math.min(Math.max(magnitude - floor, 0), step);
            const x = (index / Math.max(values.length - 1, 1)) * width;
            const y = height - (clipped / step) * height;
            return `${x.toFixed(2)},${y.toFixed(2)}`;
          })
          .join(" ");
        return (
          <polygon
            key={band}
            points={`0,${height} ${points} ${width},${height}`}
            fill={color}
            // Each band sits on top of the last, so opacity compounds into the
            // darker tone that reads as "higher" without any extra hue.
            fillOpacity={0.22 + band * (0.6 / bands)}
          />
        );
      })}
    </svg>
  );
}

function HorizonChartInner({
  data,
  dataKeys,
  labelKey = "date",
  variant = "bands",
  bands = 3,
  laneHeight = 26,
  className,
}: {
  data: ChartDatum[];
  /** One lane per key. */
  dataKeys: string[];
  labelKey?: string;
  variant?: HorizonChartVariant;
  /** How many times the range is folded. Three is the usual sweet spot. */
  bands?: number;
  laneHeight?: number;
  className?: string;
}) {
  if (!data.length || !dataKeys.length) return <p className="ak-muted">No series data.</p>;

  const first = String(data[0]?.[labelKey] ?? "");
  const last = String(data[data.length - 1]?.[labelKey] ?? "");

  return (
    <div className={className}>
      <div className="ak-horizon">
        {dataKeys.map((key, index) => {
          const values = data.map((row) => Number(row[key] ?? 0));
          const total = values.reduce((acc, value) => acc + value, 0);
          return (
            <div className="ak-horizon-row" key={key}>
              <span className="ak-horizon-label" title={key}>
                {key}
              </span>
              <Lane
                values={values}
                bands={Math.max(1, bands)}
                color={PALETTE[index % PALETTE.length]}
                height={laneHeight}
                mirror={variant === "mirror"}
              />
              <span className="ak-horizon-total">{formatNumber(total)}</span>
            </div>
          );
        })}
      </div>
      <div className="ak-horizon-axis">
        <span>{first.slice(0, 10)}</span>
        <span>{last.slice(0, 10)}</span>
      </div>
      <p className="ak-sr-only">
        {dataKeys.length} series over {data.length} points, from {first} to {last}.
      </p>
    </div>
  );
}

export { HORIZON_CHART_VARIANTS };
export type { HorizonChartVariant };

const STYLES = ".ak-root {\n  --ak-bg: var(--background, #0b0f14);\n  --ak-surface: var(--card, #141b24);\n  --ak-surface-2: var(--muted, #1b2430);\n  --ak-border: var(--border, rgba(255, 255, 255, 0.08));\n  --ak-text: var(--foreground, #eef3f8);\n  --ak-muted: var(--muted-foreground, #8b9bb0);\n  --ak-accent: var(--primary, #6ea8ff);\n  --ak-chart-1: var(--chart-1, var(--ak-accent));\n  --ak-chart-2: var(--chart-2, #7ee0c6);\n  --ak-chart-3: var(--chart-3, #f5c16c);\n  --ak-chart-4: var(--chart-4, #b4a7ff);\n  --ak-chart-5: var(--chart-5, #f07178);\n  --ak-up: #3dd68c;\n  --ak-down: #ff6b7a;\n  \n  --ak-notice: #f0b866;\n  --ak-radius: var(--radius, 18px);\n  --ak-shadow: 0 18px 40px rgba(0, 0, 0, 0.28);\n  --ak-font: var(--font-sans, ui-sans-serif, system-ui, sans-serif);\n  --ak-heading-font: var(--font-heading, var(--ak-font));\n  color: var(--ak-text);\n  font-family: var(--ak-font);\n}\n.ak-root[data-ak-theme=\"light\"] {\n  --ak-bg: var(--background, #f5f7fb);\n  --ak-surface: var(--card, #ffffff);\n  --ak-surface-2: var(--muted, #eef2f7);\n  --ak-border: var(--border, rgba(15, 23, 42, 0.1));\n  --ak-text: var(--foreground, #0f172a);\n  --ak-muted: var(--muted-foreground, #64748b);\n  --ak-accent: var(--primary, #2563eb);\n  --ak-chart-1: var(--chart-1, #2563eb);\n  --ak-chart-2: var(--chart-2, #0f9f6e);\n  --ak-chart-3: var(--chart-3, #f59e0b);\n  --ak-chart-4: var(--chart-4, #7c3aed);\n  --ak-chart-5: var(--chart-5, #ef4444);\n  --ak-up: #16a34a;\n  --ak-down: #ef4444;\n  --ak-notice: #8a4d0a;\n  --ak-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);\n}\n.ak-muted {\n  color: var(--ak-muted);\n  margin: 0;\n  font-size: 13px;\n}\n.ak-horizon {\n  display: grid;\n  gap: 3px;\n}\n.ak-horizon-row {\n  display: grid;\n  grid-template-columns: minmax(56px, 96px) 1fr auto;\n  align-items: center;\n  gap: 12px;\n}\n.ak-horizon-label, .ak-horizon-total {\n  font-size: 12px;\n  color: var(--ak-muted);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.ak-horizon-total {\n  font-variant-numeric: tabular-nums;\n  color: var(--ak-text);\n}\n.ak-horizon-lane {\n  display: block;\n  width: 100%;\n  background: var(--ak-surface-2);\n  border-radius: 3px;\n}\n.ak-horizon-axis {\n  display: flex;\n  justify-content: space-between;\n  font-size: 12px;\n  color: var(--ak-muted);\n  padding-top: 8px;\n}\n.ak-sr-only {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  padding: 0;\n  margin: -1px;\n  overflow: hidden;\n  clip-path: inset(50%);\n  white-space: nowrap;\n  border: 0;\n}";

export default function HorizonChart(props: ComponentProps<typeof HorizonChartInner>) {
  return (
    <div className="ak-root">
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <HorizonChartInner {...props} />
    </div>
  );
}
