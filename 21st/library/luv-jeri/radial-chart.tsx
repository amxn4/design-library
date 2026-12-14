"use client";

import * as React from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MotionPresence, MotionSurface } from "@/components/ui/radial-chart-utils/presence";
import { ChartTooltip } from "@/components/ui/radial-chart-utils/chart-tooltip";
import { useChoreography } from "@/components/ui/radial-chart-utils/choreography";
import {
  chartColor,
  chartColors,
  clamp,
  finiteValue,
  type ChartPoint,
  type ChartSeries,
  type ChartColor,
} from "@/components/ui/radial-chart-utils/chart-geometry";
import { cn } from "@/lib/utils";

export type ChartContainerProps = React.ComponentProps<"figure">;
export function ChartContainer({ className, ...props }: ChartContainerProps) {
  return (
    <figure
      data-slot="chart-container"
      className={cn("min-w-0", className)}
      {...props}
    />
  );
}

type ChartDatum = { label: string; value: number | null; note?: string };
type ChartDataTableProps = {
  data: ChartDatum[];
  caption?: string;
  visuallyHidden?: boolean;
};
function ChartDataTable({
  data,
  caption = "Chart data",
  visuallyHidden = true,
}: ChartDataTableProps) {
  const hasNotes = data.some((item) => item.note || item.value === null);
  return (
    <table data-slot="chart-data-table" className={visuallyHidden ? "sr-only" : undefined}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th>Label</th>
          <th>Value</th>
          {hasNotes && <th>Note</th>}
        </tr>
      </thead>
      <tbody>
        {data.map((item, index) => (
          <tr key={index}>
            <td>{item.label}</td>
            <td>{item.value ?? "—"}</td>
            {hasNotes && <td>{item.note ?? (item.value === null ? "Not observed" : "")}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export type ChartFrameProps = {
  data: ChartPoint[];
  series: ChartSeries[];
  caption?: string;
  description?: string;
  showTable?: boolean;
  tableVisible?: boolean;
  valueFormatter?: (value: number) => string;
  className?: string;
  legendMode?: "series" | "points";
  interaction?: "x" | "columns" | "y" | "radar" | "shape";
  emptyMessage?: string;
  /** Independent of the data's line/bar/shape geometry. */
  appearance?: "analysis" | "brief" | "ledger";
  /** An explicit source measure; it does not change when a legend series is hidden. */
  summary?: { label: string; value: React.ReactNode; detail?: string };
  children: (plot: ChartPlotState) => React.ReactNode;
};
export type ChartPlotState = {
  width: number;
  height: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  data: ChartPoint[];
  series: ChartSeries[];
  active: number | null;
  id: string;
  inspect: (index: number) => void;
};

function ChartPlotSvg(props: React.ComponentProps<typeof motion.svg>) {
  const present = useIsPresent();
  return (
    <motion.svg
      {...props}
      tabIndex={present ? props.tabIndex : -1}
      aria-hidden={present ? props["aria-hidden"] : true}
      style={{
        ...props.style,
        pointerEvents: present ? props.style?.pointerEvents : "none",
      }}
    />
  );
}

/** Shared composition, focus model, legend and semantic fallback for the chart suite. */
export function ChartFrame({
  data,
  series,
  caption = "Chart",
  description,
  showTable = true,
  tableVisible = false,
  valueFormatter = (value) => value.toLocaleString(),
  className,
  legendMode = "series",
  interaction = "x",
  emptyMessage = "No observations to plot.",
  appearance,
  summary,
  children,
}: ChartFrameProps) {
  const { quiet, transition } = useChoreography();
  const id = React.useId().replace(/:/g, "");
  const plotRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(640);
  const [active, setActive] = React.useState<number | null>(null);
  const [keyboardMode, setKeyboardMode] = React.useState(false);
  const [pointer, setPointer] = React.useState({ x: 80, y: 60 });
  const [hidden, setHidden] = React.useState<string[]>([]);
  const [table, setTable] = React.useState(tableVisible);
  const tableShown = showTable && (appearance === "ledger" || table);
  const measure = summary ?? {
    label: "Source observations",
    value: data.length,
    detail: "Includes rows with missing values.",
  };
  const resolved = series.map((item, index) => ({
    ...item,
    color: item.color ?? chartColors[index % chartColors.length],
  }));
  const legend =
    legendMode === "points"
      ? data.map((point, index) => ({
          key: `point-${index}`,
          label: point.label,
          color:
            (point.color as ChartColor | undefined) ??
            chartColors[index % chartColors.length],
        }))
      : resolved;
  const visibleSeries =
    legendMode === "series"
      ? resolved.filter((item) => !hidden.includes(item.key))
      : resolved;
  const visibleData: ChartPoint[] =
    legendMode === "points"
      ? data
          .map((point, index) => ({ ...point, color: legend[index].color }))
          .filter((_, index) => !hidden.includes(`point-${index}`))
      : data;
  const height = 300;
  const left = interaction === "y" ? Math.min(100, width * 0.27) : 42,
    right = width - 18,
    top = 24,
    bottom = height - 42;
  const current = active !== null ? visibleData[active] : undefined;
  const hasValues =
    visibleData.length > 0 &&
    visibleSeries.some((item) =>
      visibleData.some((point) => finiteValue(point[item.key]) !== null),
    );
  React.useLayoutEffect(() => {
    const node = plotRef.current;
    if (!node) return;
    const measure = () => {
      if (node.clientWidth > 0) setWidth(Math.max(64, node.clientWidth));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const inspect = (index: number) =>
    setActive(Math.round(clamp(index, 0, visibleData.length - 1)));
  const tooltip = current
    ? {
        label: current.label,
        items: visibleSeries.map((item) => ({
          label: item.label,
          value: finiteValue(current[item.key]),
          color:
            legendMode === "points"
              ? (current.color as ChartColor)
              : item.color,
        })),
      }
    : null;
  const tableData = data.flatMap((point) =>
    resolved.map((item) => ({
      label:
        resolved.length === 1 ? point.label : `${point.label} · ${item.label}`,
      value: finiteValue(point[item.key]),
    })),
  );
  const keyboard = (event: React.KeyboardEvent<SVGSVGElement>) => {
    if (event.key === "Escape") {
      setActive(null);
      return;
    }
    if (
      ![
        "ArrowRight",
        "ArrowLeft",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
      ].includes(event.key)
    )
      return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? visibleData.length - 1
          : (active ?? 0) +
            (["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 1);
    const index = Math.round(clamp(next, 0, visibleData.length - 1));
    inspect(index);
    setPointer({
      x:
        left +
        ((right - left) * (index + 0.5)) / Math.max(1, visibleData.length),
      y: height * 0.36,
    });
  };
  return (
    <ChartContainer
      className={cn("v-chart-frame", className)}
      data-appearance={appearance}
      data-table-visible={tableShown}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
    >
      <AnimatePresence initial={!quiet}>
        <motion.div
          key="chart"
          initial={quiet ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: quiet ? 0 : -4 }}
          transition={transition}
        >
          <Card>
            <CardHeader className="v-chart-frame__header">
              <CardTitle id={`${id}-title`}>{caption}</CardTitle>
              {description && (
                <CardDescription id={`${id}-description`}>
                  {description}
                </CardDescription>
              )}
            </CardHeader>
            {appearance === "brief" && (
              <div className="v-chart-summary">
                <span>{measure.label}</span>
                <strong>{measure.value}</strong>
                {measure.detail && <p>{measure.detail}</p>}
                <span className="v-chart-summary__scope">
                  Source measure · not filtered by the legend
                </span>
              </div>
            )}
            <CardContent className="v-chart-frame__content">
              <div
                className="v-chart-legend"
                role="group"
                aria-label={`${caption} visible data`}
              >
                <MotionPresence>
                  {legend.map((item) => (
                    <MotionSurface key={item.key} asChild preset="fade">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-pressed={!hidden.includes(item.key)}
                        className="v-chart-legend__item"
                        onClick={() => {
                          setHidden((items) =>
                            items.includes(item.key)
                              ? items.filter((key) => key !== item.key)
                              : [...items, item.key],
                          );
                          setActive(null);
                        }}
                      >
                        <span
                          className="v-chart-key"
                          style={{ background: chartColor(item.color) }}
                          aria-hidden="true"
                        />
                        {item.label}
                      </Button>
                    </MotionSurface>
                  ))}
                </MotionPresence>
              </div>
              <div
                ref={plotRef}
                className="v-chart-plot"
                data-slot="chart-plot"
                style={{ height }}
                onPointerLeave={() => setActive(null)}
              >
                <AnimatePresence initial={false} mode="wait">
                  {hasValues ? (
                    <ChartPlotSvg
                      key="plot"
                      viewBox={`0 0 ${width} ${height}`}
                      role="group"
                      tabIndex={0}
                      aria-label={`${caption}. Use arrow keys to inspect observations; Escape dismisses the tooltip.`}
                      aria-describedby={current ? `${id}-tooltip` : undefined}
                      className="v-chart-svg"
                      data-slot="chart-svg"
                      initial={quiet ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={transition}
                      onFocus={() => {
                        setKeyboardMode(true);
                        if (active === null) {
                          inspect(0);
                          setPointer({ x: left, y: top });
                        }
                      }}
                      onBlur={() => {
                        setKeyboardMode(false);
                        setActive(null);
                      }}
                      onKeyDown={keyboard}
                      onPointerMove={(event) => {
                        setKeyboardMode(false);
                        const box = event.currentTarget.getBoundingClientRect();
                        const x =
                            ((event.clientX - box.left) * width) / box.width,
                          y = ((event.clientY - box.top) * height) / box.height;
                        setPointer({ x, y });
                        if (interaction === "x")
                          inspect(
                            Math.round(
                              ((x - left) / (right - left)) *
                                Math.max(0, visibleData.length - 1),
                            ),
                          );
                        if (interaction === "columns")
                          inspect(
                            Math.floor(
                              ((x - left) / (right - left)) *
                                visibleData.length,
                            ),
                          );
                        if (interaction === "y")
                          inspect(
                            Math.floor(
                              ((y - top) / (bottom - top)) * visibleData.length,
                            ),
                          );
                        if (interaction === "radar") {
                          const angle =
                            (Math.atan2(y - height / 2, x - width / 2) +
                              Math.PI / 2 +
                              Math.PI * 2) %
                            (Math.PI * 2);
                          inspect(
                            Math.round(
                              (angle / (Math.PI * 2)) * visibleData.length,
                            ) % visibleData.length,
                          );
                        }
                      }}
                    >
                      {children({
                        width,
                        height,
                        left,
                        right,
                        top,
                        bottom,
                        data: visibleData,
                        series: visibleSeries,
                        active,
                        id,
                        inspect,
                      })}
                    </ChartPlotSvg>
                  ) : (
                    <motion.div
                      key="empty"
                      className="v-chart-empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={transition}
                    >
                      <span className="v-chart-key" aria-hidden="true" />
                      {hidden.length
                        ? "Choose a legend item to show its data."
                        : emptyMessage}
                    </motion.div>
                  )}
                </AnimatePresence>
                <span
                  className="sr-only"
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {keyboardMode && current
                    ? `${current.label}. ${visibleSeries.map((item) => `${item.label}: ${finiteValue(current[item.key]) === null ? "No observation" : valueFormatter(finiteValue(current[item.key])!)}`).join(". ")}`
                    : ""}
                </span>
                <ChartTooltip
                  id={`${id}-tooltip`}
                  active={tooltip}
                  position={pointer}
                  bounds={{ width, height }}
                  valueFormatter={valueFormatter}
                />
              </div>
            </CardContent>
            <CardFooter className="v-chart-frame__footer">
              <span>Hover to explore · Arrow keys to inspect</span>
              {showTable && appearance !== "ledger" && (
                <Button
                  variant="ghost"
                  size="sm"
                  aria-expanded={tableShown}
                  aria-controls={`${id}-data`}
                  onClick={() => setTable((value) => !value)}
                >
                  {tableShown ? "Hide data" : "Show data"}
                </Button>
              )}
            </CardFooter>
            {showTable && (
              <div
                id={`${id}-data`}
                className={tableShown ? "v-chart-frame__table" : undefined}
              >
                <ChartDataTable
                  data={tableData}
                  caption={caption}
                  visuallyHidden={!tableShown}
                />
              </div>
            )}
          </Card>
        </motion.div>
      </AnimatePresence>
    </ChartContainer>
  );
}
