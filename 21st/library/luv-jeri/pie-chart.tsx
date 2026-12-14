"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { chartColor, chartColors, clamp, type ChartColor, type ChartPoint, type ChartSeries } from "@/components/ui/pie-chart-utils/geometry";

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
  appearance?: "analysis" | "brief" | "ledger";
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

/** A trimmed, self-contained frame: legend + a resizable SVG plot. */
export function ChartFrame({
  data,
  series,
  caption = "Chart",
  description,
  className,
  legendMode = "series",
  emptyMessage = "No observations to plot.",
  children,
}: ChartFrameProps) {
  const id = React.useId().replace(/:/g, "");
  const plotRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(640);
  const [active, setActive] = React.useState<number | null>(null);
  const [hidden, setHidden] = React.useState<string[]>([]);
  const height = 300;

  const legend =
    legendMode === "points"
      ? data.map((point, index) => ({
          key: `point-${index}`,
          label: point.label,
          color: (point.color as ChartColor | undefined) ?? chartColors[index % chartColors.length],
        }))
      : series.map((item, index) => ({
          key: item.key,
          label: item.label,
          color: item.color ?? chartColors[index % chartColors.length],
        }));
  const visibleData: ChartPoint[] =
    legendMode === "points"
      ? data.map((point, index) => ({ ...point, color: legend[index].color })).filter((_, index) => !hidden.includes(`point-${index}`))
      : data;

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

  const inspect = (index: number) => setActive(Math.round(clamp(index, 0, visibleData.length - 1)));
  const hasValues = visibleData.length > 0;

  return (
    <figure data-slot="chart-container" className={cn("min-w-0", className)}>
      <Card>
        <CardHeader>
          <CardTitle>{caption}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label={`${caption} visible data`}>
            {legend.map((item) => (
              <Button
                key={item.key}
                type="button"
                variant="ghost"
                size="sm"
                aria-pressed={!hidden.includes(item.key)}
                className={cn("gap-2", hidden.includes(item.key) && "opacity-50")}
                onClick={() => {
                  setHidden((items) => (items.includes(item.key) ? items.filter((key) => key !== item.key) : [...items, item.key]));
                  setActive(null);
                }}
              >
                <span aria-hidden="true" className="inline-block size-2.5 rounded-full" style={{ background: chartColor(item.color) }} />
                {item.label}
              </Button>
            ))}
          </div>
          <div ref={plotRef} className="relative w-full" style={{ height }} onPointerLeave={() => setActive(null)}>
            {hasValues ? (
              <svg
                viewBox={`0 0 ${width} ${height}`}
                role="group"
                aria-label={caption}
                className="block h-full w-full overflow-visible"
              >
                {children({
                  width,
                  height,
                  left: 42,
                  right: width - 18,
                  top: 24,
                  bottom: height - 42,
                  data: visibleData,
                  series,
                  active,
                  id,
                  inspect,
                })}
              </svg>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
                {hidden.length ? "Choose a legend item to show its data." : emptyMessage}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </figure>
  );
}
