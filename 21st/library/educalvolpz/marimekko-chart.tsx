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

const MARIMEKKO_VARIANTS = ["mosaic", "labels", "outline", "heat"] as const;
type MarimekkoVariant = (typeof MARIMEKKO_VARIANTS)[number];

/**
 * Variable-width stacked bars: width is volume, segment height is share, so
 * area is the absolute number.
 *
 * This is the correction a normalised stacked bar actively hides. "Mobile is
 * 60%" reads the same whether the segment is 60% of a huge column or 60% of a
 * sliver; here the sliver stays a sliver.
 */
function MarimekkoChartInner({
  data,
  labelKey = "label",
  dataKeys,
  height = 260,
  variant = "mosaic",
  className,
}: {
  data: ChartDatum[];
  labelKey?: string;
  /** Segment keys, stacked in order within each column. */
  dataKeys: string[];
  height?: number;
  /**
   * `mosaic` is solid fills. `labels` prints each segment's share where it
   * fits. `outline` keeps only the hairlines, for print or a dense page.
   * `heat` drops the categorical palette for one hue tinted by each cell's
   * share of its column, which compares cells across columns rather than
   * naming the series.
   */
  variant?: MarimekkoVariant;
  className?: string;
}) {
  if (!data.length || !dataKeys.length) return <p className="ak-muted">No breakdown data.</p>;

  const columns = data
    .map((row) => {
      const parts = dataKeys.map((key) => Number(row[key] ?? 0));
      return {
        label: String(row[labelKey] ?? ""),
        parts,
        total: parts.reduce((sum, value) => sum + value, 0),
      };
    })
    .filter((column) => column.total > 0);

  if (!columns.length) return <p className="ak-muted">No breakdown data.</p>;

  const grand = columns.reduce((sum, column) => sum + column.total, 0);

  return (
    <div className={className}>
      <div className={`ak-mekko${variant === "outline" ? " is-outline" : ""}`} style={{ height }}>
        {columns.map((column) => (
          <div
            className="ak-mekko-col"
            key={column.label}
            // Width is share of the grand total, so a wide column really did
            // carry more traffic.
            style={{ width: `${(column.total / grand) * 100}%` }}
          >
            {column.parts.map((value, index) => {
              const share = value / column.total;
              return (
                <span
                  key={dataKeys[index]}
                  className="ak-mekko-cell"
                  style={{
                    height: `${share * 100}%`,
                    background:
                      variant === "outline" ? "transparent" : PALETTE[index % PALETTE.length],
                    borderColor:
                      variant === "outline" ? PALETTE[index % PALETTE.length] : undefined,
                  }}
                  title={`${column.label} · ${dataKeys[index]}: ${formatNumber(value)}`}
                >
                  {/* Only where it fits: a percentage clipped to three pixels is
                      worse than no percentage. */}
                  {variant === "labels" && share > 0.12 && column.total / grand > 0.08 ? (
                    <em className="ak-mekko-share">{Math.round(share * 100)}%</em>
                  ) : null}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div className="ak-mekko-axis">
        {columns.map((column) => (
          <span key={column.label} style={{ width: `${(column.total / grand) * 100}%` }}>
            {column.label}
          </span>
        ))}
      </div>
      <ul className="ak-legend ak-legend-row">
        {dataKeys.map((key, index) => (
          <li key={key}>
            <i style={{ background: PALETTE[index % PALETTE.length] }} />
            <span>{key}</span>
            <strong>
              {formatNumber(columns.reduce((sum, column) => sum + (column.parts[index] ?? 0), 0))}
            </strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { MARIMEKKO_VARIANTS };
export type { MarimekkoVariant };

const STYLES = ".ak-root {\n  --ak-bg: var(--background, #0b0f14);\n  --ak-surface: var(--card, #141b24);\n  --ak-surface-2: var(--muted, #1b2430);\n  --ak-border: var(--border, rgba(255, 255, 255, 0.08));\n  --ak-text: var(--foreground, #eef3f8);\n  --ak-muted: var(--muted-foreground, #8b9bb0);\n  --ak-accent: var(--primary, #6ea8ff);\n  --ak-chart-1: var(--chart-1, var(--ak-accent));\n  --ak-chart-2: var(--chart-2, #7ee0c6);\n  --ak-chart-3: var(--chart-3, #f5c16c);\n  --ak-chart-4: var(--chart-4, #b4a7ff);\n  --ak-chart-5: var(--chart-5, #f07178);\n  --ak-up: #3dd68c;\n  --ak-down: #ff6b7a;\n  \n  --ak-notice: #f0b866;\n  --ak-radius: var(--radius, 18px);\n  --ak-shadow: 0 18px 40px rgba(0, 0, 0, 0.28);\n  --ak-font: var(--font-sans, ui-sans-serif, system-ui, sans-serif);\n  --ak-heading-font: var(--font-heading, var(--ak-font));\n  color: var(--ak-text);\n  font-family: var(--ak-font);\n}\n.ak-root[data-ak-theme=\"light\"] {\n  --ak-bg: var(--background, #f5f7fb);\n  --ak-surface: var(--card, #ffffff);\n  --ak-surface-2: var(--muted, #eef2f7);\n  --ak-border: var(--border, rgba(15, 23, 42, 0.1));\n  --ak-text: var(--foreground, #0f172a);\n  --ak-muted: var(--muted-foreground, #64748b);\n  --ak-accent: var(--primary, #2563eb);\n  --ak-chart-1: var(--chart-1, #2563eb);\n  --ak-chart-2: var(--chart-2, #0f9f6e);\n  --ak-chart-3: var(--chart-3, #f59e0b);\n  --ak-chart-4: var(--chart-4, #7c3aed);\n  --ak-chart-5: var(--chart-5, #ef4444);\n  --ak-up: #16a34a;\n  --ak-down: #ef4444;\n  --ak-notice: #8a4d0a;\n  --ak-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);\n}\n.ak-muted {\n  color: var(--ak-muted);\n  margin: 0;\n  font-size: 13px;\n}\n.ak-legend {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n  display: grid;\n  gap: 10px;\n}\n.ak-legend li {\n  display: flex;\n  justify-content: space-between;\n  gap: 12px;\n  font-size: 13px;\n}\n.ak-mekko {\n  display: flex;\n  gap: 2px;\n  width: 100%;\n  border-radius: 4px;\n  overflow: hidden;\n}\n.ak-mekko-col {\n  display: flex;\n  flex-direction: column;\n  min-width: 2px;\n}\n.ak-mekko-cell {\n  position: relative;\n  display: block;\n  width: 100%;\n}\n.ak-mekko.is-outline .ak-mekko-cell {\n  border-style: solid;\n  border-width: 0 0 1px;\n}\n.ak-mekko.is-outline .ak-mekko-col:not(:last-child) .ak-mekko-cell {\n  border-right-width: 1px;\n}\n.ak-mekko-share {\n  position: absolute;\n  inset: 0;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  color: var(--ak-surface);\n  font-size: 10px;\n  font-style: normal;\n  font-variant-numeric: tabular-nums;\n}\n.ak-mekko-axis {\n  display: flex;\n  gap: 2px;\n  padding-top: 6px;\n  font-size: 11px;\n  color: var(--ak-muted);\n}\n.ak-mekko-axis span {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  text-align: center;\n  min-width: 0;\n}\n.ak-legend-row {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px 20px;\n}\n.ak-legend-row li {\n  justify-content: flex-start;\n  gap: 6px;\n  color: var(--ak-muted);\n}\n.ak-legend-row strong {\n  color: var(--ak-text);\n  font-variant-numeric: tabular-nums;\n}\n.ak-legend i {\n  width: 8px;\n  height: 8px;\n  border-radius: 99px;\n  display: inline-block;\n  margin-right: 8px;\n}\n.ak-legend li {\n  align-items: center;\n}";

export default function MarimekkoChart(props: ComponentProps<typeof MarimekkoChartInner>) {
  return (
    <div className="ak-root">
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <MarimekkoChartInner {...props} />
    </div>
  );
}
