import * as React from "react";

export type LineChartCurve = "linear" | "smooth";

export interface LineChartPoint {
  label?: string;
  value?: number | string;
}

export interface LineChartSeriesInput {
  label?: string;
  color?: string;
  points?: LineChartPoint[];
}

export interface LineChartProps {
  series?: LineChartSeriesInput[];
  title?: string;
  description?: string;
  ariaLabel?: string;
  emptyLabel?: string;
  valueSuffix?: string;
  width?: number | string;
  height?: number | string;
  minValue?: number | string;
  maxValue?: number | string;
  curve?: LineChartCurve;
  animated?: boolean;
  showArea?: boolean;
  showPoints?: boolean;
  showValues?: boolean;
  showLabels?: boolean;
  showAxis?: boolean;
  className?: string;
}

interface CartesianChartDomain {
  min: number;
  max: number;
}

interface ResolvedPoint {
  label: string;
  value: number;
  formattedValue: string;
  x: number;
  y: number;
  valueLabelY: number;
  valueLabelBaseline: "auto" | "hanging";
}

interface ResolvedSeries {
  label: string;
  color: string;
  path: string;
  areaPath: string;
  points: ResolvedPoint[];
}

interface ResolvedGridLine {
  value: number;
  formattedValue: string;
  y: number;
}

interface ResolvedLabel {
  label: string;
  x: number;
  y: number;
}

// Default series palette. The original PureStack component resolves these from
// a shared theme-engine (@purestack/ts-style semantic tones); that engine isn't
// part of this component, so plain hex values approximating the same semantic
// intent (accent/feature/success/info/warning/secondary/danger/custom) are used.
const DEFAULT_CHART_COLORS = [
  "#6366f1",
  "#a855f7",
  "#22c55e",
  "#3b82f6",
  "#f59e0b",
  "#64748b",
  "#ef4444",
  "#ec4899",
];

const DEFAULT_CHART_EMPTY_LABEL = "No data";

const CARTESIAN_CHART_PLOT_X = 8;
const CARTESIAN_CHART_PLOT_Y = 6;
const CARTESIAN_CHART_PLOT_WIDTH = 86;
const CARTESIAN_CHART_PLOT_HEIGHT = 43;
const DEFAULT_CARTESIAN_GRID_LINE_COUNT = 5;

const VALUE_LABEL_OFFSET = 2.6;
const CATEGORY_LABEL_Y = 60;
const MAX_X_LABEL_COUNT = 7;

function readChartNumber(value: number | string | undefined, fallback: number) {
  const number =
    typeof value === "number" ? value : Number.parseFloat(String(value));
  return Number.isFinite(number) ? number : fallback;
}

function resolveChartText(value?: string) {
  return typeof value === "string" ? value.trim() : "";
}

function resolveChartSize(
  size: number | string | undefined,
  fallback: number | string | undefined,
) {
  if (typeof size === "number" && Number.isFinite(size)) {
    return Math.max(1, size);
  }
  if (typeof size !== "string") return fallback;
  const trimmed = size.trim();
  return trimmed || fallback;
}

function formatChartNumber(value: number, precision = 2) {
  return Number.parseFloat(value.toFixed(precision)).toString();
}

function formatChartValue(value: number, suffix: string) {
  const formatted = Number.isInteger(value)
    ? String(value)
    : formatChartNumber(value);
  return suffix ? `${formatted}${suffix}` : formatted;
}

function formatChartPoint(point: { x: number; y: number }) {
  return `${formatChartNumber(point.x)} ${formatChartNumber(point.y)}`;
}

function resolveCartesianChartDomain(
  values: number[],
  minValue: number | string | undefined,
  maxValue: number | string | undefined,
): CartesianChartDomain {
  const fallbackMax = values.length ? Math.max(...values) : 1;
  const fallbackMin = values.length ? Math.min(...values) : 0;
  let min = Math.min(
    readChartNumber(minValue, Math.min(0, fallbackMin)),
    fallbackMin,
    0,
  );
  let max = Math.max(
    readChartNumber(maxValue, Math.max(0, fallbackMax)),
    fallbackMax,
    0,
  );

  if (min === max) {
    if (min === 0) max = 1;
    else if (min > 0) min = 0;
    else max = 0;
  }

  if (min > max) [min, max] = [max, min];

  return { min, max };
}

function valueToCartesianChartY(value: number, domain: CartesianChartDomain) {
  const range = domain.max - domain.min;
  if (range <= 0) return CARTESIAN_CHART_PLOT_Y + CARTESIAN_CHART_PLOT_HEIGHT;
  const ratio = (domain.max - value) / range;
  return CARTESIAN_CHART_PLOT_Y + ratio * CARTESIAN_CHART_PLOT_HEIGHT;
}

function pointIndexToCartesianChartX(index: number, count: number) {
  if (count <= 1) {
    return CARTESIAN_CHART_PLOT_X + CARTESIAN_CHART_PLOT_WIDTH / 2;
  }
  return (
    CARTESIAN_CHART_PLOT_X + (index / (count - 1)) * CARTESIAN_CHART_PLOT_WIDTH
  );
}

function resolveCartesianChartGridLines(
  domain: CartesianChartDomain,
  valueSuffix: string,
): ResolvedGridLine[] {
  const step =
    (domain.max - domain.min) / (DEFAULT_CARTESIAN_GRID_LINE_COUNT - 1);
  return Array.from(
    { length: DEFAULT_CARTESIAN_GRID_LINE_COUNT },
    (_, index) => {
      const value = domain.max - step * index;
      return {
        value,
        formattedValue: formatChartValue(value, valueSuffix),
        y: valueToCartesianChartY(value, domain),
      };
    },
  );
}

function resolveLinePath(points: ResolvedPoint[], curve: LineChartCurve) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${formatChartPoint(points[0])}`;
  if (curve === "linear") {
    return points
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"} ${formatChartPoint(point)}`,
      )
      .join(" ");
  }

  return [
    `M ${formatChartPoint(points[0])}`,
    ...points.slice(1).map((point, index) => {
      const previous = points[index];
      const midpointX = (previous.x + point.x) / 2;
      return [
        "C",
        formatChartNumber(midpointX),
        formatChartNumber(previous.y),
        formatChartNumber(midpointX),
        formatChartNumber(point.y),
        formatChartPoint(point),
      ].join(" ");
    }),
  ].join(" ");
}

function resolveAreaPath(
  points: ResolvedPoint[],
  zeroY: number,
  curve: LineChartCurve,
) {
  if (!points.length) return "";
  const first = points[0];
  const last = points.at(-1) || first;
  return [
    `M ${formatChartNumber(first.x)} ${formatChartNumber(zeroY)}`,
    resolveLinePath(points, curve).replace(/^M /, "L "),
    `L ${formatChartNumber(last.x)} ${formatChartNumber(zeroY)}`,
    "Z",
  ].join(" ");
}

function resolveXLabels(series: ResolvedSeries[]): ResolvedLabel[] {
  const points = series[0]?.points || [];
  if (!points.length) return [];

  const step = Math.max(1, Math.ceil(points.length / MAX_X_LABEL_COUNT));
  return points
    .filter((_, index) => index % step === 0 || index === points.length - 1)
    .map((point) => ({
      label: point.label,
      x: point.x,
      y: CATEGORY_LABEL_Y,
    }));
}

interface SourceSeries {
  label: string;
  color: string;
  points: Array<{ label: string; value: number }>;
}

function resolveSourcePoints(pointsInput: LineChartPoint[] | undefined) {
  return (pointsInput || [])
    .map((point, index) => {
      const value = readChartNumber(point?.value, Number.NaN);
      return {
        label: resolveChartText(point?.label) || `Point ${index + 1}`,
        value,
      };
    })
    .filter((point) => Number.isFinite(point.value));
}

function resolveSourceSeries(
  seriesInput: LineChartSeriesInput[] | undefined,
): SourceSeries[] {
  return (seriesInput || [])
    .map((series, index) => ({
      label: resolveChartText(series?.label) || `Series ${index + 1}`,
      color: resolveChartText(series?.color),
      points: resolveSourcePoints(series?.points),
    }))
    .filter((series) => series.points.length > 0);
}

function resolveChartSeries(
  sourceSeries: SourceSeries[],
  domain: CartesianChartDomain,
  valueSuffix: string,
  curve: LineChartCurve,
): ResolvedSeries[] {
  const zeroY = valueToCartesianChartY(0, domain);

  return sourceSeries.map((series, index) => {
    const points = series.points.map((point, pointIndex) => {
      const x = pointIndexToCartesianChartX(pointIndex, series.points.length);
      const y = valueToCartesianChartY(point.value, domain);
      const valueLabelY =
        point.value < 0
          ? y + VALUE_LABEL_OFFSET
          : Math.max(2, y - VALUE_LABEL_OFFSET);

      return {
        label: point.label,
        value: point.value,
        formattedValue: formatChartValue(point.value, valueSuffix),
        x,
        y,
        valueLabelY,
        valueLabelBaseline: (point.value < 0 ? "hanging" : "auto") as
          "auto" | "hanging",
      };
    });

    return {
      label: series.label,
      color:
        series.color ||
        DEFAULT_CHART_COLORS[index % DEFAULT_CHART_COLORS.length],
      path: resolveLinePath(points, curve),
      areaPath: resolveAreaPath(points, zeroY, curve),
      points,
    };
  });
}

export default function LineChart({
  series,
  title,
  description,
  ariaLabel,
  emptyLabel,
  valueSuffix,
  width,
  height,
  minValue,
  maxValue,
  curve = "smooth",
  animated = true,
  showArea = false,
  showPoints = true,
  showValues = false,
  showLabels = true,
  showAxis = true,
  className,
}: LineChartProps) {
  const resolvedCurve: LineChartCurve =
    curve === "linear" ? "linear" : "smooth";
  const suffix = resolveChartText(valueSuffix);

  const sourceSeries = React.useMemo(
    () => resolveSourceSeries(series),
    [series],
  );

  const domain = React.useMemo(() => {
    const values = sourceSeries.flatMap((s) => s.points.map((p) => p.value));
    return resolveCartesianChartDomain(values, minValue, maxValue);
  }, [sourceSeries, minValue, maxValue]);

  const chartSeries = React.useMemo(
    () => resolveChartSeries(sourceSeries, domain, suffix, resolvedCurve),
    [sourceSeries, domain, suffix, resolvedCurve],
  );

  const gridLines = React.useMemo(
    () => resolveCartesianChartGridLines(domain, suffix),
    [domain, suffix],
  );

  const xLabels = React.useMemo(
    () => resolveXLabels(chartSeries),
    [chartSeries],
  );

  const hasSeries = chartSeries.length > 0;
  const zeroLineY = valueToCartesianChartY(0, domain);

  const resolvedWidth = resolveChartSize(width, "100%");
  const resolvedHeight = resolveChartSize(height, undefined);
  const resolvedAriaLabel =
    resolveChartText(ariaLabel) || resolveChartText(title) || "Line chart";
  const resolvedEmptyLabel =
    resolveChartText(emptyLabel) || DEFAULT_CHART_EMPTY_LABEL;

  return (
    <svg
      className={["line-chart", className].filter(Boolean).join(" ")}
      viewBox="-6 0 112 64"
      width={resolvedWidth}
      height={resolvedHeight}
      role="img"
      aria-label={resolvedAriaLabel}
    >
      {title ? <title>{title}</title> : null}
      {description ? <desc>{description}</desc> : null}
      {hasSeries && showAxis ? (
        <g className="line-chart__grid">
          {gridLines.map((line, index) => (
            <g key={index} className="line-chart__grid-line">
              <line x1={8} x2={94} y1={line.y} y2={line.y} />
              <text x={5.4} y={line.y}>
                {line.formattedValue}
              </text>
            </g>
          ))}
        </g>
      ) : null}
      {hasSeries && showAxis ? (
        <line
          className="line-chart__zero-line"
          x1={8}
          x2={94}
          y1={zeroLineY}
          y2={zeroLineY}
        />
      ) : null}
      {hasSeries && showArea ? (
        <g className="line-chart__areas">
          {chartSeries.map((item, index) => (
            <path
              key={index}
              className="line-chart__area"
              d={item.areaPath}
              fill={item.color}
              aria-label={item.label}
            />
          ))}
        </g>
      ) : null}
      {hasSeries ? (
        <g className="line-chart__series">
          {chartSeries.map((item, index) => (
            <path
              key={index}
              className="line-chart__line"
              d={item.path}
              stroke={item.color}
              aria-label={item.label}
            >
              <title>{item.label}</title>
              {animated ? (
                <animate
                  attributeName="stroke-opacity"
                  from="0"
                  to="1"
                  dur="820ms"
                  fill="freeze"
                />
              ) : null}
            </path>
          ))}
        </g>
      ) : null}
      {hasSeries && showPoints ? (
        <g className="line-chart__points">
          {chartSeries.map((item, seriesIndex) => (
            <g key={seriesIndex} className="line-chart__point-series">
              {item.points.map((point, pointIndex) => (
                <circle
                  key={pointIndex}
                  className="line-chart__point"
                  cx={point.x}
                  cy={point.y}
                  r={0.9}
                  fill={item.color}
                  aria-label={`${item.label}, ${point.label}: ${point.formattedValue}`}
                >
                  <title>{`${item.label}, ${point.label}: ${point.formattedValue}`}</title>
                  {animated ? (
                    <animate
                      attributeName="r"
                      from="0"
                      to="0.9"
                      dur="520ms"
                      fill="freeze"
                    />
                  ) : null}
                </circle>
              ))}
            </g>
          ))}
        </g>
      ) : null}
      {hasSeries && showValues ? (
        <g className="line-chart__values">
          {chartSeries.map((item, seriesIndex) => (
            <g key={seriesIndex} className="line-chart__value-series">
              {item.points.map((point, pointIndex) => (
                <text
                  key={pointIndex}
                  className="line-chart__value"
                  x={point.x}
                  y={point.valueLabelY}
                  textAnchor="middle"
                  dominantBaseline={point.valueLabelBaseline}
                >
                  {point.formattedValue}
                </text>
              ))}
            </g>
          ))}
        </g>
      ) : null}
      {hasSeries && showLabels ? (
        <g className="line-chart__labels">
          {xLabels.map((label, index) => (
            <text
              key={index}
              className="line-chart__label"
              x={label.x}
              y={label.y}
              textAnchor="middle"
            >
              {label.label}
            </text>
          ))}
        </g>
      ) : null}
      {!hasSeries ? (
        <text className="line-chart__empty" x={50} y={30} textAnchor="middle">
          {resolvedEmptyLabel}
        </text>
      ) : null}
    </svg>
  );
}
