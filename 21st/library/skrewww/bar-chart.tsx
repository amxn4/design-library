/** @skrewww-component bar-chart */
"use client";

import { Bar, BarChart as RechartsBarChart } from "recharts";
import { ChartFrame } from "@/components/ui/internal/ChartFrame";
import { cartesianParts } from "@/components/ui/internal/cartesian-parts";
import {
  buildChartTable,
  hasNegativeValue,
  resolveChartSeries,
  toPlotData,
  type ChartDatum,
  type ChartRow,
  type ChartSeries,
} from "@/components/ui/internal/chart-data";
import type { ChartLabelFormat, ChartValueFormat } from "@/components/ui/internal/chart-format";

export type { ChartRow, ChartSeries, ChartSeriesColor } from "@/components/ui/internal/chart-data";
export type { ChartLabelFormat, ChartValueFormat } from "@/components/ui/internal/chart-format";

export type BarChartDatum = ChartDatum;

export type BarChartProps = {
  /**
   * One row per category: `{ label, value }` for a single series, or `{ label, [series.key]: number | null }`
   * with `series` for several. `null` means "no data" and draws no bar.
   */
  data: ChartRow[];
  /** Accessible name for the chart — also used as the hidden data table's caption. */
  label: string;
  /** Fixed pixel height — width is fluid, filling the parent container. */
  height?: number;
  /** Series definitions. Omit for a single series read from each row's `value`. */
  series?: ChartSeries[];
  /** "vertical" draws columns (default); "horizontal" draws bars growing left to right. */
  orientation?: "vertical" | "horizontal";
  /** "none" groups series side by side (default); "stacked" stacks them; "percent" stacks to 100% of each category. */
  stacking?: "none" | "stacked" | "percent";
  /** Show a legend. Defaults to true when there is more than one series. */
  legend?: boolean;
  /** Show a hover/touch tooltip. Defaults to false. */
  tooltip?: boolean;
  /** Show the category axis labels. Defaults to true. */
  showCategoryAxis?: boolean;
  /** Show the value axis ticks. Defaults to false. */
  showValueAxis?: boolean;
  /** Show grid lines. Defaults to false. */
  showGrid?: boolean;
  /** Format for value-axis ticks, the tooltip and the hidden table. Default: the raw number. */
  valueFormat?: ChartValueFormat;
  /** Format for category labels (axis, tooltip, hidden table). Default: the label as given. */
  labelFormat?: ChartLabelFormat;
  className?: string;
};

/**
 * Built against Figma's "Bar Chart (example)" (Content/Charts): a single
 * semantic/action/primary fill, real proportional bar heights, category labels
 * below in semantic/text/secondary. With no extra props the output is that
 * static single-series chart — no value axis, grid, legend or tooltip. Multi-series,
 * horizontal, stacked and 100% stacked modes, the value axis, grid, legend and
 * tooltip are CH-2 additions with no Figma reference (see registry openQuestions).
 *
 * The accessible wrapper, hidden data table, legend and ResponsiveContainer live
 * in the shared `ChartFrame`; axes, grid and tooltip come from `cartesianParts`.
 * Colors are the frame-owned `--chart-series-*` custom properties.
 */
export function BarChart({
  data,
  label,
  height = 240,
  series,
  orientation = "vertical",
  stacking = "none",
  legend,
  tooltip = false,
  showCategoryAxis = true,
  showValueAxis = false,
  showGrid = false,
  valueFormat,
  labelFormat,
  className,
}: BarChartProps) {
  const resolved = resolveChartSeries(series);
  const plotData = toPlotData(data, resolved);
  const showLegend = legend ?? resolved.length > 1;

  return (
    <ChartFrame
      label={label}
      height={height}
      table={buildChartTable(plotData, resolved, { valueFormat, labelFormat })}
      legend={showLegend ? resolved.map((entry) => ({ label: entry.label, colorVar: entry.colorVar, marker: "square" as const })) : undefined}
      className={className}
    >
      <RechartsBarChart
        data={plotData}
        layout={orientation === "horizontal" ? "vertical" : "horizontal"}
        stackOffset={stacking === "percent" ? "expand" : stacking === "stacked" ? "sign" : "none"}
      >
        {cartesianParts({
          layout: orientation === "horizontal" ? "vertical" : "horizontal",
          series: resolved,
          showCategoryAxis,
          showValueAxis,
          showGrid,
          tooltip,
          baseline: hasNegativeValue(plotData, resolved),
          percent: stacking === "percent",
          valueFormat,
          labelFormat,
          cursor: "band",
        })}
        {resolved.map((entry) => (
          <Bar
            key={entry.key}
            dataKey={entry.key}
            fill={entry.colorVar}
            stackId={stacking === "none" ? undefined : "stack"}
            isAnimationActive={false}
          />
        ))}
      </RechartsBarChart>
    </ChartFrame>
  );
}
