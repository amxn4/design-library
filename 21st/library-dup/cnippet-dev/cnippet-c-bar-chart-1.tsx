"use client"

import * as RechartsPrimitive from "recharts"
import { Bar, BarChart as RechartsBarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"
import { ChartNoAxesColumnIcon } from "lucide-react"
import * as React from "react"
import { useCallback, useSyncExternalStore } from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { cva, type VariantProps } from "class-variance-authority"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

// ---- inlined from registry/default/lib/utils.ts ----
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ---- inlined from registry/default/ui/empty.tsx ----
const emptyMediaVariants = cva(
  "flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "relative flex size-9 shrink-0 items-center justify-center rounded-md border bg-card not-dark:bg-clip-padding text-foreground shadow-sm/5 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-md)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)] [&_svg:not([class*='size-'])]:size-4.5",
      },
    },
  },
);

export function Empty({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 text-balance px-6 py-12 text-center md:py-20",
        className,
      )}
      data-slot="empty"
      {...props}
    />
  );
}

export function EmptyHeader({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "flex max-w-sm flex-col items-center text-center",
        className,
      )}
      data-slot="empty-header"
      {...props}
    />
  );
}

export function EmptyMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof emptyMediaVariants>): React.ReactElement {
  return (
    <div
      className={cn("relative mb-6", className)}
      data-slot="empty-media"
      data-variant={variant}
      {...props}
    >
      {variant === "icon" && (
        <>
          <div
            aria-hidden="true"
            className={cn(
              emptyMediaVariants({ className, variant }),
              "pointer-events-none absolute bottom-px origin-bottom-left -translate-x-0.5 -rotate-10 scale-84 shadow-none",
            )}
          />
          <div
            aria-hidden="true"
            className={cn(
              emptyMediaVariants({ className, variant }),
              "pointer-events-none absolute bottom-px origin-bottom-right translate-x-0.5 rotate-10 scale-84 shadow-none",
            )}
          />
        </>
      )}
      <div
        className={cn(emptyMediaVariants({ className, variant }))}
        {...props}
      />
    </div>
  );
}

export function EmptyTitle({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn("font-heading font-semibold text-xl", className)}
      data-slot="empty-title"
      {...props}
    />
  );
}

export function EmptyDescription({
  className,
  ...props
}: React.ComponentProps<"p">): React.ReactElement {
  return (
    <div
      className={cn(
        "text-muted-foreground text-sm [&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4 [[data-slot=empty-title]+&]:mt-1",
        className,
      )}
      data-slot="empty-description"
      {...props}
    />
  );
}

export function EmptyContent({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "flex w-full min-w-0 max-w-sm flex-col items-center gap-4 text-balance text-sm",
        className,
      )}
      data-slot="empty-content"
      {...props}
    />
  );
}

// ---- inlined from registry/default/charts/chart-empty.tsx ----
export type ChartEmptyProps = {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Defaults to a bar-chart icon. */
  icon?: React.ReactNode;
  /** e.g. a "Clear filters" or "Change range" button. */
  action?: React.ReactNode;
  className?: string;
};

export function ChartEmpty({
  title = "No data",
  description = "There's nothing to show for this range yet.",
  icon = <ChartNoAxesColumnIcon />,
  action,
  className,
}: ChartEmptyProps) {
  return (
    <Empty
      className={cn("aspect-video w-full gap-4 py-6 md:py-6", className)}
      data-slot="chart-empty"
    >
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description ? (
          <EmptyDescription>{description}</EmptyDescription>
        ) : null}
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
}

// ---- inlined from registry/default/ui/skeleton.tsx ----
export function Skeleton({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "animate-skeleton rounded-sm [--skeleton-highlight:--alpha(var(--color-white)/64%)] [background:linear-gradient(120deg,transparent_40%,var(--skeleton-highlight),transparent_60%)_var(--color-muted)_0_0/200%_100%_fixed] dark:[--skeleton-highlight:--alpha(var(--color-white)/4%)]",
        className,
      )}
      data-slot="skeleton"
      {...props}
    />
  );
}

// ---- inlined from registry/default/charts/chart-skeleton.tsx ----
export type ChartSkeletonProps = {
  variant?: "bar" | "line" | "area" | "donut";
  className?: string;
};

// Fixed heights (%) so server and client render the same bars.
const BARS = [46, 72, 58, 88, 64, 80, 52, 94, 70, 60, 84, 76];
const LINE =
  "M0 70 L9 58 L18 64 L27 44 L36 50 L45 32 L55 40 L64 26 L73 34 L82 18 L91 24 L100 12";

export function ChartSkeleton({
  variant = "bar",
  className,
}: ChartSkeletonProps) {
  return (
    <div
      aria-busy="true"
      className={cn("relative flex aspect-video w-full", className)}
      data-slot="chart-skeleton"
      role="status"
    >
      <span className="sr-only">Loading chart</span>
      {variant === "bar" ? (
        <div className="flex size-full items-end gap-[3%]">
          {BARS.map((h) => (
            <Skeleton
              className="flex-1 rounded-b-none motion-reduce:animate-none"
              key={h}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      ) : null}
      {variant === "line" || variant === "area" ? (
        <svg
          aria-hidden="true"
          className="size-full animate-pulse overflow-visible motion-reduce:animate-none"
          preserveAspectRatio="none"
          viewBox="0 0 100 80"
        >
          {variant === "area" ? (
            <path className="fill-muted" d={`${LINE} L100 80 L0 80 Z`} />
          ) : null}
          <path
            className="fill-none stroke-muted-foreground/24"
            d={LINE}
            strokeLinejoin="round"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      ) : null}
      {variant === "donut" ? (
        <Skeleton className="m-auto aspect-square h-full max-h-full rounded-full [mask:radial-gradient(circle,transparent_56%,#000_57%)] motion-reduce:animate-none" />
      ) : null}
    </div>
  );
}

// ---- inlined from registry/default/ui/chart.tsx ----
//biome-ignore-all lint/suspicious/noArrayIndexKey:<>
"use client";


// Format: { THEME_NAME: CSS_SELECTOR }
const THEMES = { dark: ".dark", light: "" } as const;

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode;
    icon?: React.ComponentType;
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  );
};

type ChartContextProps = {
  config: ChartConfig;
};

const ChartContext = React.createContext<ChartContextProps | null>(null);

function useChart() {
  const context = React.useContext(ChartContext);

  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />");
  }

  return context;
}

function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: React.ComponentProps<"div"> & {
  config: ChartConfig;
  children: React.ComponentProps<
    typeof RechartsPrimitive.ResponsiveContainer
  >["children"];
}) {
  const uniqueId = React.useId();
  const chartId = `chart-${id || uniqueId.replace(/:/g, "")}`;
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState<{
    width: number;
    height: number;
  } | null>(null);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { height, width } = entry.contentRect;
      if (width > 0 && height > 0) setSize({ height, width });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        className={cn(
          "flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-sector]:outline-hidden [&_.recharts-surface]:outline-hidden",
          className,
        )}
        data-chart={chartId}
        data-slot="chart"
        ref={containerRef}
        {...props}
      >
        <ChartStyle config={config} id={chartId} />
        {size && (
          <RechartsPrimitive.ResponsiveContainer
            height={size.height}
            width={size.width}
          >
            {children}
          </RechartsPrimitive.ResponsiveContainer>
        )}
      </div>
    </ChartContext.Provider>
  );
}

const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const colorConfig = Object.entries(config).filter(
    ([, config]) => config.theme || config.color,
  );

  if (!colorConfig.length) {
    return null;
  }

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: Object.entries(THEMES)
          .map(
            ([theme, prefix]) => `
${prefix} [data-chart=${id}] {
${colorConfig
  .map(([key, itemConfig]) => {
    const color =
      itemConfig.theme?.[theme as keyof typeof itemConfig.theme] ||
      itemConfig.color;
    return color ? `  --color-${key}: ${color};` : null;
  })
  .join("\n")}
}
`,
          )
          .join("\n"),
      }}
    />
  );
};

const ChartTooltip = RechartsPrimitive.Tooltip;

type TooltipPayloadItem = {
  color?: string;
  dataKey?: string | number;
  fill?: string;
  name?: string;
  payload?: { fill?: string; [key: string]: unknown };
  type?: string;
  value?: number | string | Array<number | string>;
};

function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
}: React.ComponentProps<"div"> & {
  active?: boolean;
  color?: string;
  formatter?: (
    value: number | string | Array<number | string>,
    name: string | number,
    item: TooltipPayloadItem,
    index: number,
    payload: TooltipPayloadItem[],
  ) => React.ReactNode;
  hideIndicator?: boolean;
  hideLabel?: boolean;
  indicator?: "line" | "dot" | "dashed";
  label?: string | number;
  labelClassName?: string;
  labelFormatter?: (
    label: React.ReactNode,
    payload: TooltipPayloadItem[],
  ) => React.ReactNode;
  labelKey?: string;
  nameKey?: string;
  payload?: TooltipPayloadItem[];
}) {
  const { config } = useChart();

  const tooltipLabel = React.useMemo(() => {
    if (hideLabel || !payload?.length) {
      return null;
    }

    const [item] = payload;
    const key = `${labelKey || item?.dataKey || item?.name || "value"}`;
    const itemConfig = getPayloadConfigFromPayload(config, item, key);
    const value =
      !labelKey && typeof label === "string"
        ? config[label as keyof typeof config]?.label || label
        : itemConfig?.label;

    if (labelFormatter) {
      return (
        <div className={cn("font-medium", labelClassName)}>
          {labelFormatter(value, payload)}
        </div>
      );
    }

    if (!value) {
      return null;
    }

    return <div className={cn("font-medium", labelClassName)}>{value}</div>;
  }, [
    label,
    labelFormatter,
    payload,
    hideLabel,
    labelClassName,
    config,
    labelKey,
  ]);

  if (!active || !payload?.length) {
    return null;
  }

  const nestLabel = payload.length === 1 && indicator !== "dot";

  return (
    <div
      className={cn(
        "grid min-w-32 items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl",
        className,
      )}
    >
      {!nestLabel ? tooltipLabel : null}
      <div className="grid gap-1.5">
        {payload
          .filter((item) => item.type !== "none")
          .map((item, index) => {
            const key = `${nameKey || item.name || item.dataKey || "value"}`;
            const itemConfig = getPayloadConfigFromPayload(config, item, key);
            const indicatorColor = color || item.payload?.fill || item.color;

            return (
              <div
                className={cn(
                  "flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground",
                  indicator === "dot" && "items-center",
                )}
                key={item.dataKey}
              >
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && (
                        <div
                          className={cn(
                            "shrink-0 rounded-xs border-(--color-border) bg-(--color-bg)",
                            {
                              "h-2.5 w-2.5": indicator === "dot",
                              "my-0.5": nestLabel && indicator === "dashed",
                              "w-0 border-[1.5px] border-dashed bg-transparent":
                                indicator === "dashed",
                              "w-1": indicator === "line",
                            },
                          )}
                          style={
                            {
                              "--color-bg": indicatorColor,
                              "--color-border": indicatorColor,
                            } as React.CSSProperties
                          }
                        />
                      )
                    )}
                    <div
                      className={cn(
                        "flex flex-1 justify-between leading-none",
                        nestLabel ? "items-end" : "items-center",
                      )}
                    >
                      <div className="grid gap-1.5">
                        {nestLabel ? tooltipLabel : null}
                        <span className="text-muted-foreground">
                          {itemConfig?.label || item.name}
                        </span>
                      </div>
                      {item.value && (
                        <span className="font-medium font-mono text-foreground tabular-nums">
                          {item.value.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}

const ChartLegend = RechartsPrimitive.Legend;

type LegendPayloadItem = {
  color?: string;
  dataKey?: string | number;
  type?: string;
  value?: string;
};

function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = "bottom",
  nameKey,
}: React.ComponentProps<"div"> & {
  hideIcon?: boolean;
  nameKey?: string;
  payload?: LegendPayloadItem[];
  verticalAlign?: "bottom" | "middle" | "top";
}) {
  const { config } = useChart();

  if (!payload?.length) {
    return null;
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center gap-4",
        verticalAlign === "top" ? "pb-3" : "pt-3",
        className,
      )}
    >
      {payload
        .filter((item) => item.type !== "none")
        .map((item, index) => {
          const key = `${nameKey || item.dataKey || "value"}`;
          const itemConfig = getPayloadConfigFromPayload(config, item, key);

          return (
            <div
              className={cn(
                "flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3 [&>svg]:text-muted-foreground",
              )}
              key={`${item.dataKey ?? key}-${index}`}
            >
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <div
                  className="h-2 w-2 shrink-0 rounded-xs"
                  style={{
                    backgroundColor: item.color,
                  }}
                />
              )}
              {itemConfig?.label}
            </div>
          );
        })}
    </div>
  );
}

// Helper to extract item config from a payload.
function getPayloadConfigFromPayload(
  config: ChartConfig,
  payload: unknown,
  key: string,
) {
  if (typeof payload !== "object" || payload === null) {
    return undefined;
  }

  const payloadPayload =
    "payload" in payload &&
    typeof payload.payload === "object" &&
    payload.payload !== null
      ? payload.payload
      : undefined;

  let configLabelKey: string = key;

  if (
    key in payload &&
    typeof payload[key as keyof typeof payload] === "string"
  ) {
    configLabelKey = payload[key as keyof typeof payload] as string;
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === "string"
  ) {
    configLabelKey = payloadPayload[
      key as keyof typeof payloadPayload
    ] as string;
  }

  return configLabelKey in config
    ? config[configLabelKey]
    : config[key as keyof typeof config];
}

export { ChartContainer, ChartLegend, ChartLegendContent, ChartStyle, ChartTooltip, ChartTooltipContent };

// ---- inlined from registry/default/lib/chart-utils.ts ----
const CHART_COLORS = 5;

/** Props shared by every data-driven chart (area, bar, line, …). */
export type BaseChartProps<T extends Record<string, unknown>> = {
  data: T[];
  /** Key of the x-axis / category field, e.g. "month". */
  index: keyof T & string;
  /** Keys of the numeric series to plot, e.g. ["desktop", "mobile"]. */
  categories: (keyof T & string)[];
  /** Labels, icons or colours per series; built from `categories` when omitted. */
  config?: ChartConfig;
  /** Formats values on the y-axis and in the tooltip. Default: formatCompact. */
  valueFormatter?: (value: number) => string;
  /** Formats `index` values on the x-axis and in the tooltip heading. */
  indexFormatter?: (value: string) => string;
  showXAxis?: boolean;
  showYAxis?: boolean;
  showGrid?: boolean;
  /** Default: true when there is more than one series. */
  showLegend?: boolean;
  showTooltip?: boolean;
  legendPosition?: "top" | "bottom";
  yAxisWidth?: number;
  /** Renders a ChartSkeleton instead of the chart. */
  loading?: boolean;
  /** Shown when `data` is empty. Default: <ChartEmpty />. */
  emptyState?: React.ReactNode;
  /** Sizing lives here, e.g. "h-72". */
  className?: string;
  "aria-label"?: string;
  /** Extra Recharts elements drawn inside the chart, e.g. <ReferenceLine />. */
  children?: React.ReactNode;
  /** Charts with the same syncId share one cursor and tooltip position. */
  syncId?: string;
};

/** Default accessible name: "Area chart of desktop and mobile by month". */
export function describeChart(
  kind: string,
  categories: string[],
  index: string,
): string {
  const names = categories.map((c) => titleCase(c).toLowerCase());
  const list =
    names.length > 1
      ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
      : (names[0] ?? "values");
  return `${kind} of ${list} by ${titleCase(index).toLowerCase()}`;
}

/** 1234 → "1.2K", 1_250_000 → "1.3M" */
export function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
    notation: "compact",
  }).format(value);
}

/** 12400 → "$12.4K". Pass `compact: false` for "$12,400.00". */
export function formatCurrency(
  value: number,
  currency = "USD",
  { compact = true }: { compact?: boolean } = {},
): string {
  return new Intl.NumberFormat("en-US", {
    currency,
    maximumFractionDigits: compact ? 1 : 2,
    notation: compact ? "compact" : "standard",
    style: "currency",
  }).format(value);
}

/** Takes a fraction: 0.384 → "38.4%". `signed` adds "+" to positive values. */
export function formatPercent(
  value: number,
  { digits = 1, signed = false }: { digits?: number; signed?: boolean } = {},
): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    signDisplay: signed ? "exceptZero" : "auto",
    style: "percent",
  }).format(value);
}

/** "2026-03-14" → "Mar 14". Pass Intl options for other shapes. */
export function formatDate(
  date: Date | string | number,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
): string {
  // Date-only strings parse as UTC; format in UTC so "2026-03-14" never shows as Mar 13.
  const timeZone =
    typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? "UTC"
      : undefined;
  return new Intl.DateTimeFormat("en-US", { timeZone, ...options }).format(
    new Date(date),
  );
}

/**
 * Builds a ChartConfig from series keys, assigning `var(--chart-1…5)` in
 * order (cycling) and a title-cased label. `overrides` win per key.
 */
export function buildChartConfig(
  categories: string[],
  overrides: ChartConfig = {},
): ChartConfig {
  return Object.fromEntries(
    categories.map((key, i) => [
      key,
      {
        color: `var(--chart-${(i % CHART_COLORS) + 1})`,
        label: titleCase(key),
        ...overrides[key],
      },
    ]),
  ) as ChartConfig;
}

/**
 * Makes a data value safe as a config key / CSS variable name (`--color-<key>`):
 * "Mid market" → "Mid-market".
 */
export function toConfigKey(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "-");
}

/**
 * `var(--success)` when the series ends higher than it starts, `var(--destructive)`
 * when lower (swapped with `invert`), undefined when flat or empty.
 */
export function trendColor(
  values: unknown[],
  invert = false,
): string | undefined {
  const nums = values.filter(
    (v): v is number => typeof v === "number" && Number.isFinite(v),
  );
  const first = nums[0];
  const last = nums.at(-1);
  if (first === undefined || last === undefined || first === last) return;
  return last > first !== invert ? "var(--success)" : "var(--destructive)";
}

/** Sums `keys` across rows, skipping null and non-numeric values. */
export function sumBy<T extends Record<string, unknown>>(
  rows: T[],
  keys: (keyof T & string)[],
): number {
  let total = 0;
  for (const row of rows) {
    for (const key of keys) {
      const value = row[key];
      if (typeof value === "number" && Number.isFinite(value)) total += value;
    }
  }
  return total;
}

/**
 * Y-axis `domain` and round `ticks` that fit [min, max], for charts that
 * shouldn't start at zero. Spread onto the axis: `<YAxis {...getYAxisDomain(181, 206)} />`
 * → domain [180, 210], ticks [180, 190, 200, 210].
 */
export function getYAxisDomain(
  min: number,
  max: number,
  tickCount = 5,
): { domain: [number, number]; ticks: number[] } {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return { domain: [0, 1], ticks: [0, 1] };
  }
  const span = max - min || Math.abs(max) || 1;
  const raw = span / Math.max(tickCount - 1, 1);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= raw) ??
    10 * magnitude;
  const lo = Math.floor(min / step) * step;
  const hi = Math.max(Math.ceil(max / step) * step, lo + step);
  const ticks: number[] = [];
  // Rounding keeps float steps (0.1 + 0.2) from drifting off the grid.
  for (let t = lo; t <= hi + step / 2; t += step) {
    ticks.push(Number(t.toPrecision(12)));
  }
  return { domain: [lo, hi], ticks };
}

/**
 * Splits values into `bins` equal-width buckets from min to max:
 * [{ start, end, count }]. The last bucket includes max. Non-finite values are skipped.
 */
export function binValues(
  values: number[],
  bins = 10,
): { start: number; end: number; count: number }[] {
  const nums = values.filter(Number.isFinite);
  if (nums.length === 0) return [];
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const count = max === min ? 1 : Math.max(1, Math.floor(bins));
  const width = (max - min) / count || 1;
  const result = Array.from({ length: count }, (_, i) => ({
    count: 0,
    end: i === count - 1 ? Math.max(max, min + width) : min + (i + 1) * width,
    start: min + i * width,
  }));
  for (const v of nums) {
    const bin = result[Math.min(Math.floor((v - min) / width), count - 1)];
    if (bin) bin.count++;
  }
  return result;
}

/** "desktop" → "Desktop", "newSignups" → "New Signups", "api_calls" → "Api Calls" */
function titleCase(key: string): string {
  return key
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ---- inlined from registry/default/charts/chart-tooltip-presets.tsx ----
// The props Recharts injects into a `<ChartTooltip content={…} />` element.
type TooltipItem = {
  color?: string;
  dataKey?: string | number;
  name?: string | number;
  payload?: Record<string, unknown> & { fill?: string };
  type?: string;
  value?: unknown;
};

type InjectedProps = {
  active?: boolean;
  label?: string | number;
  payload?: TooltipItem[];
};

export type ChartTooltipPresetProps = InjectedProps & {
  /** Same config as the chart's ChartContainer; used for series labels. */
  config?: ChartConfig;
  valueFormatter?: (value: number) => string;
  /** Per-series formatters that override `valueFormatter`, e.g. `{ growth: formatPercent }`. */
  formatters?: Record<string, (value: number) => string>;
  /** Row field that names each item, for pie-style charts where every slice shares one dataKey. */
  nameKey?: string;
  labelFormatter?: (label: string | number) => React.ReactNode;
  hideLabel?: boolean;
  className?: string;
};

type Row = {
  key: string;
  label: React.ReactNode;
  color?: string;
  value: number;
};

function toRows(
  payload: TooltipItem[] = [],
  config: ChartConfig = {},
  nameKey?: string,
): Row[] {
  return payload
    .filter((item) => item.type !== "none" && typeof item.value === "number")
    .map((item) => {
      const key = String(
        (nameKey ? item.payload?.[nameKey] : undefined) ??
          item.dataKey ??
          item.name ??
          "value",
      );
      return {
        // Pie sectors carry their colour on the row; series carry it on the item.
        color: nameKey
          ? item.payload?.fill || item.color
          : item.color || item.payload?.fill,
        key,
        label: config[key]?.label ?? item.name ?? key,
        value: item.value as number,
      };
    });
}

function Shell({
  label,
  labelFormatter,
  hideLabel,
  className,
  children,
}: Pick<
  ChartTooltipPresetProps,
  "label" | "labelFormatter" | "hideLabel" | "className"
> & { children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "grid min-w-36 items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl",
        className,
      )}
    >
      {!hideLabel && label !== undefined ? (
        <div className="font-medium">
          {labelFormatter ? labelFormatter(label) : label}
        </div>
      ) : null}
      <div className="grid gap-1.5">{children}</div>
    </div>
  );
}

function RowView({
  row,
  formatted,
  extra,
}: {
  row: Pick<Row, "label" | "color">;
  formatted: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      {row.color ? (
        <span
          aria-hidden="true"
          className="size-2.5 shrink-0 rounded-xs"
          style={{ backgroundColor: row.color }}
        />
      ) : null}
      <span className="text-muted-foreground">{row.label}</span>
      <span className="ms-auto flex items-center gap-1.5 ps-3 font-medium font-mono text-foreground tabular-nums">
        {formatted}
        {extra}
      </span>
    </div>
  );
}

/** Every series plus a "Total" row — for stacked charts. */
export function ChartTooltipTotal({
  active,
  payload,
  config,
  valueFormatter = formatCompact,
  formatters,
  nameKey,
  totalLabel = "Total",
  ...shell
}: ChartTooltipPresetProps & { totalLabel?: React.ReactNode }) {
  const rows = toRows(payload, config, nameKey);
  if (!active || !rows.length) return null;
  const total = rows.reduce((sum, row) => sum + row.value, 0);

  return (
    <Shell {...shell}>
      {rows.map((row) => (
        <RowView
          formatted={(formatters?.[row.key] ?? valueFormatter)(row.value)}
          key={row.key}
          row={row}
        />
      ))}
      <div className="border-border/50 border-t pt-1.5">
        <RowView
          formatted={valueFormatter(total)}
          row={{ label: totalLabel }}
        />
      </div>
    </Shell>
  );
}

/** Series sorted by value, highest first — for many overlapping lines. */
export function ChartTooltipList({
  active,
  payload,
  config,
  valueFormatter = formatCompact,
  formatters,
  nameKey,
  limit,
  sort = true,
  ...shell
}: ChartTooltipPresetProps & {
  limit?: number;
  /** Set `false` to keep the chart's series order. */
  sort?: boolean;
}) {
  const rows = toRows(payload, config, nameKey);
  if (sort) rows.sort((a, b) => b.value - a.value);
  const shown = rows.slice(0, limit);
  if (!active || !shown.length) return null;

  return (
    <Shell {...shell}>
      {shown.map((row) => (
        <RowView
          formatted={(formatters?.[row.key] ?? valueFormatter)(row.value)}
          key={row.key}
          row={row}
        />
      ))}
    </Shell>
  );
}

/**
 * Each series against its previous-period value, with the % change.
 * `previous` maps a series key to the data field holding last period's value,
 * e.g. `{ revenue: "lastYear" }`.
 */
export function ChartTooltipComparison({
  active,
  payload,
  config,
  valueFormatter = formatCompact,
  formatters,
  nameKey,
  previous,
  invertDelta = false,
  ...shell
}: ChartTooltipPresetProps & {
  previous: Record<string, string>;
  /** Set when a drop is good news (latency, cost). */
  invertDelta?: boolean;
}) {
  const rows = toRows(payload, config, nameKey).filter(
    (row) => row.key in previous,
  );
  if (!active || !rows.length) return null;

  return (
    <Shell {...shell}>
      {rows.map((row) => {
        const format = formatters?.[row.key] ?? valueFormatter;
        const item = payload?.find((p) => String(p.dataKey) === row.key);
        const prev = item?.payload?.[previous[row.key] as string];
        const delta =
          typeof prev === "number" && prev !== 0
            ? (row.value - prev) / Math.abs(prev)
            : undefined;
        const good =
          delta !== undefined && (invertDelta ? delta < 0 : delta > 0);

        return (
          <div className="grid gap-1" key={row.key}>
            <RowView
              extra={
                delta !== undefined ? (
                  <span
                    className={cn(
                      "font-sans text-[0.625rem]",
                      delta === 0
                        ? "text-muted-foreground"
                        : good
                          ? "text-success-foreground"
                          : "text-destructive-foreground",
                    )}
                  >
                    {formatPercent(delta, { signed: true })}
                  </span>
                ) : null
              }
              formatted={format(row.value)}
              row={row}
            />
            {typeof prev === "number" ? (
              <div className="flex justify-between gap-3 ps-4.5 text-muted-foreground">
                <span>Previous</span>
                <span className="font-mono tabular-nums">{format(prev)}</span>
              </div>
            ) : null}
          </div>
        );
      })}
    </Shell>
  );
}

/**
 * A heading and fixed label/value rows, for charts whose tooltip shows one
 * point's fields (candlestick, box plot, waterfall, treemap…). Render it from
 * `<ChartTooltip content={({ active, payload }) => …} />`.
 */
export function ChartTooltipRows({
  title,
  color,
  rows,
  className,
}: {
  title: React.ReactNode;
  /** Swatch shown next to the title. */
  color?: string;
  rows: [label: React.ReactNode, value: string][];
  className?: string;
}) {
  return (
    <Shell className={className} hideLabel>
      <div className="flex items-center gap-2 font-medium">
        {color ? (
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-xs"
            style={{ backgroundColor: color }}
          />
        ) : null}
        {title}
      </div>
      {rows.map(([label, value], i) => (
        <RowView formatted={value} key={i} row={{ label }} />
      ))}
    </Shell>
  );
}

// ---- inlined from registry/default/hooks/use-media-query.ts ----
const BREAKPOINTS = {
  "2xl": 1536,
  "3xl": 1600,
  "4xl": 2000,
  lg: 1024,
  md: 800,
  sm: 640,
  xl: 1280,
} as const;

type Breakpoint = keyof typeof BREAKPOINTS;

type BreakpointQuery =
  | Breakpoint
  | `max-${Breakpoint}`
  | `${Breakpoint}:max-${Breakpoint}`;

function resolveMin(value: Breakpoint | number): string {
  const px = typeof value === "number" ? value : BREAKPOINTS[value];
  return `(min-width: ${px}px)`;
}

function resolveMax(value: Breakpoint | number): string {
  const px = typeof value === "number" ? value : BREAKPOINTS[value];
  return `(max-width: ${px - 1}px)`;
}

function parseQuery(
  query: BreakpointQuery | MediaQueryInput | (string & {}),
): string {
  if (typeof query !== "string") {
    const parts: string[] = [];
    if (query.min != null) parts.push(resolveMin(query.min));
    if (query.max != null) parts.push(resolveMax(query.max));
    if (query.pointer === "coarse") parts.push("(pointer: coarse)");
    if (query.pointer === "fine") parts.push("(pointer: fine)");
    if (parts.length === 0) return "(min-width: 0px)";
    return parts.join(" and ");
  }

  if (query.startsWith("(")) return query;

  const parts: string[] = [];
  for (const segment of query.split(":")) {
    if (segment.startsWith("max-")) {
      const bp = segment.slice(4);
      if (bp in BREAKPOINTS) parts.push(resolveMax(bp as Breakpoint));
    } else if (segment in BREAKPOINTS) {
      parts.push(resolveMin(segment as Breakpoint));
    }
  }

  return parts.length > 0 ? parts.join(" and ") : query;
}

function getServerSnapshot(): boolean {
  return false;
}

export type MediaQueryInput = {
  min?: Breakpoint | number;
  max?: Breakpoint | number;
  /** Touch-like input (finger). Use "fine" for mouse/trackpad. */
  pointer?: "coarse" | "fine";
};

export function useMediaQuery(
  query: BreakpointQuery | MediaQueryInput | (string & {}),
): boolean {
  const mediaQuery = parseQuery(query);

  const subscribe = useCallback(
    (callback: () => void) => {
      if (typeof window === "undefined") return () => {};
      const mql = window.matchMedia(mediaQuery);
      mql.addEventListener("change", callback);
      return () => mql.removeEventListener("change", callback);
    },
    [mediaQuery],
  );

  const getSnapshot = useCallback(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(mediaQuery).matches;
  }, [mediaQuery]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useIsMobile(): boolean {
  return useMediaQuery("max-md");
}

// ---- inlined from registry/default/charts/bar-chart.tsx ----
export type BarChartProps<T extends Record<string, unknown>> =
  BaseChartProps<T> & {
    /** "horizontal" draws columns; "vertical" draws bars growing to the right. */
    layout?: "horizontal" | "vertical";
    /** "stacked" piles series on top of each other; "percent" stacks them to 100%. */
    type?: "default" | "stacked" | "percent";
    /** Print each value at the end of its bar (not for stacked types). */
    showValues?: boolean;
    /** Corner radius of the bar ends, in px. */
    radius?: number;
    /** Gap between groups of bars, e.g. "20%" or 8. */
    barCategoryGap?: string | number;
    onValueClick?: (payload: {
      index: string;
      category: string;
      value: number;
    }) => void;
  };

export function BarChart<T extends Record<string, unknown>>({
  data,
  index,
  categories,
  config,
  valueFormatter = formatCompact,
  indexFormatter,
  showXAxis = true,
  showYAxis = true,
  showGrid = true,
  showLegend = categories.length > 1,
  showTooltip = true,
  legendPosition = "bottom",
  yAxisWidth = 48,
  loading = false,
  emptyState,
  className,
  children,
  syncId,
  "aria-label": ariaLabel,
  layout = "horizontal",
  type = "default",
  showValues = false,
  radius = 4,
  barCategoryGap,
  onValueClick,
}: BarChartProps<T>) {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const resolvedConfig = buildChartConfig(categories, config);
  const stacked = type !== "default";
  const vertical = layout === "vertical";

  if (loading) return <ChartSkeleton className={className} variant="bar" />;
  if (data.length === 0) {
    return emptyState ?? <ChartEmpty className={className} />;
  }

  const formatIndex = (value: unknown) =>
    indexFormatter ? indexFormatter(String(value)) : String(value);
  const formatValue = (value: number) =>
    type === "percent"
      ? formatPercent(value, { digits: 0 })
      : valueFormatter(value);
  // Round only the outer end: the top of a column, the right end of a bar.
  const corners: [number, number, number, number] = vertical
    ? [0, radius, radius, 0]
    : [radius, radius, 0, 0];

  const categoryAxis = {
    axisLine: false,
    dataKey: index as string,
    tickFormatter: formatIndex,
    tickLine: false,
    tickMargin: 8,
    type: "category" as const,
  };
  const valueAxis = {
    axisLine: false,
    tickFormatter: formatValue,
    tickLine: false,
    type: "number" as const,
  };

  return (
    <ChartContainer
      aria-label={ariaLabel ?? describeChart("Bar chart", categories, index)}
      className={cn("w-full", className)}
      config={resolvedConfig}
      role="figure"
    >
      <RechartsBarChart
        accessibilityLayer
        barCategoryGap={barCategoryGap}
        data={data}
        layout={layout}
        margin={{
          left: showYAxis ? 0 : 12,
          right: showValues && vertical ? 40 : 12,
          top: showValues && !vertical ? 20 : 8,
        }}
        stackOffset={type === "percent" ? "expand" : undefined}
        syncId={syncId}
      >
        {showGrid ? (
          <CartesianGrid horizontal={!vertical} vertical={vertical} />
        ) : null}
        {vertical ? (
          <>
            <XAxis {...valueAxis} hide={!showXAxis} />
            <YAxis {...categoryAxis} hide={!showYAxis} width={yAxisWidth} />
          </>
        ) : (
          <>
            <XAxis
              {...categoryAxis}
              hide={!showXAxis}
              interval="preserveStartEnd"
              minTickGap={16}
            />
            <YAxis {...valueAxis} hide={!showYAxis} width={yAxisWidth} />
          </>
        )}
        {showTooltip ? (
          <ChartTooltip
            content={
              stacked ? (
                <ChartTooltipTotal
                  config={resolvedConfig}
                  labelFormatter={indexFormatter && formatIndex}
                  valueFormatter={valueFormatter}
                />
              ) : (
                <ChartTooltipList
                  config={resolvedConfig}
                  labelFormatter={indexFormatter && formatIndex}
                  sort={false}
                  valueFormatter={valueFormatter}
                />
              )
            }
            cursor={false}
          />
        ) : null}
        {showLegend ? (
          <ChartLegend
            content={<ChartLegendContent />}
            itemSorter={null}
            verticalAlign={legendPosition}
          />
        ) : null}
        {categories.map((key, i) => (
          <Bar
            className={onValueClick ? "cursor-pointer" : undefined}
            dataKey={key as string}
            fill={`var(--color-${key})`}
            isAnimationActive={!reduceMotion}
            key={key}
            onClick={
              onValueClick
                ? (entry: { payload?: Record<string, unknown> }) =>
                    onValueClick({
                      category: key,
                      index: String(entry.payload?.[index]),
                      value: Number(entry.payload?.[key]),
                    })
                : undefined
            }
            radius={!stacked || i === categories.length - 1 ? corners : 0}
            stackId={stacked ? "stack" : undefined}
          >
            {showValues && !stacked ? (
              <LabelList
                className="fill-foreground"
                dataKey={key as string}
                fontSize={12}
                formatter={(value: unknown) => valueFormatter(Number(value))}
                position={vertical ? "right" : "top"}
              />
            ) : null}
          </Bar>
        ))}
        {children}
      </RechartsBarChart>
    </ChartContainer>
  );
}

// ---- inlined from registry/default/ui/badge.tsx ----
export const badgeVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-sm border border-transparent font-medium outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-64 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-3.5 sm:[&_svg:not([class*='size-'])]:size-3 [&_svg]:pointer-events-none [&_svg]:shrink-0 [button&,a&]:cursor-pointer [button&,a&]:pointer-coarse:after:absolute [button&,a&]:pointer-coarse:after:size-full [button&,a&]:pointer-coarse:after:min-h-11 [button&,a&]:pointer-coarse:after:min-w-11",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default:
          "h-5.5 min-w-5.5 px-[calc(--spacing(1)-1px)] text-sm sm:h-4.5 sm:min-w-4.5 sm:text-xs",
        lg: "h-6.5 min-w-6.5 px-[calc(--spacing(1.5)-1px)] text-base sm:h-5.5 sm:min-w-5.5 sm:text-sm",
        sm: "h-5 min-w-5 rounded-[.25rem] px-[calc(--spacing(1)-1px)] text-xs sm:h-4 sm:min-w-4 sm:text-[.625rem]",
      },
      variant: {
        default:
          "bg-primary text-primary-foreground [button&,a&]:hover:bg-primary/90",
        destructive:
          "bg-destructive text-white [button&,a&]:hover:bg-destructive/90",
        error:
          "bg-destructive/8 text-destructive-foreground dark:bg-destructive/16",
        info: "bg-info/8 text-info-foreground dark:bg-info/16",
        outline:
          "border-input bg-background text-foreground dark:bg-input/32 [button&,a&]:hover:bg-accent/50 dark:[button&,a&]:hover:bg-input/48",
        secondary:
          "bg-secondary text-secondary-foreground [button&,a&]:hover:bg-secondary/90",
        success: "bg-success/8 text-success-foreground dark:bg-success/16",
        warning: "bg-warning/8 text-warning-foreground dark:bg-warning/16",
      },
    },
  },
);

export interface BadgeProps extends useRender.ComponentProps<"span"> {
  variant?: VariantProps<typeof badgeVariants>["variant"];
  size?: VariantProps<typeof badgeVariants>["size"];
}

export function Badge({
  className,
  variant,
  size,
  render,
  ...props
}: BadgeProps): React.ReactElement {
  const defaultProps = {
    className: cn(badgeVariants({ className, size, variant })),
    "data-slot": "badge",
  };

  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(defaultProps, props),
    render,
  });
}

// ---- inlined from registry/default/ui/card.tsx ----
export function Card({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "relative flex flex-col rounded-2xl border bg-card not-dark:bg-clip-padding text-card-foreground shadow-xs/5 before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-2xl)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
      className,
    ),
    "data-slot": "card",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function CardFrame({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "relative flex flex-col rounded-2xl border bg-card not-dark:bg-clip-padding text-card-foreground shadow-xs/5 [--clip-bottom:-1rem] [--clip-top:-1rem] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-2xl)-1px)] before:bg-muted/72 before:shadow-[0_1px_--theme(--color-black/4%)] *:data-[slot=card]:-m-px *:not-first:data-[slot=card]:rounded-t-xl *:not-last:data-[slot=card]:rounded-b-xl *:data-[slot=card]:bg-clip-padding *:data-[slot=card]:shadow-none *:data-[slot=card]:before:hidden *:not-first:data-[slot=card]:before:rounded-t-[calc(var(--radius-xl)-1px)] *:not-last:data-[slot=card]:before:rounded-b-[calc(var(--radius-xl)-1px)] dark:before:shadow-[0_-1px_--theme(--color-white/6%)] *:data-[slot=card]:[clip-path:inset(var(--clip-top)_1px_var(--clip-bottom)_1px_round_calc(var(--radius-2xl)-1px))] *:data-[slot=card]:last:[--clip-bottom:1px] *:data-[slot=card]:first:[--clip-top:1px]",
      className,
    ),
    "data-slot": "card-frame",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function CardFrameHeader({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "relative flex grid auto-rows-min grid-rows-[auto_auto] flex-col items-start gap-x-4 px-6 py-4 has-data-[slot=card-frame-action]:grid-cols-[1fr_auto]",
      className,
    ),
    "data-slot": "card-frame-header",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function CardFrameTitle({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn("self-center font-semibold text-sm", className),
    "data-slot": "card-frame-title",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function CardFrameDescription({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn("self-center text-muted-foreground text-sm", className),
    "data-slot": "card-frame-description",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function CardFrameAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "col-start-2 nth-3:row-span-2 nth-3:row-start-1 inline-flex self-center justify-self-end",
      className,
    ),
    "data-slot": "card-frame-action",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function CardFrameFooter({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn("px-6 py-4", className),
    "data-slot": "card-frame-footer",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function CardHeader({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 p-6 in-[[data-slot=card]:has(>[data-slot=card-panel])]:pb-4 has-data-[slot=card-action]:grid-cols-[1fr_auto]",
      className,
    ),
    "data-slot": "card-header",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function CardTitle({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn("font-semibold text-lg leading-none", className),
    "data-slot": "card-title",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function CardDescription({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn("text-muted-foreground text-sm", className),
    "data-slot": "card-description",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function CardAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "col-start-2 row-span-2 row-start-1 inline-flex self-start justify-self-end",
      className,
    ),
    "data-slot": "card-action",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function CardPanel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "flex-1 p-6 in-[[data-slot=card]:has(>[data-slot=card-header]:not(.border-b))]:pt-0 in-[[data-slot=card]:has(>[data-slot=card-footer]:not(.border-t))]:pb-0",
      className,
    ),
    "data-slot": "card-panel",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function CardFooter({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "flex items-center p-6 in-[[data-slot=card]:has(>[data-slot=card-panel])]:pt-4",
      className,
    ),
    "data-slot": "card-footer",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export { CardPanel as CardContent };

// ---- inlined from registry/default/charts/chart-card.tsx ----
export type ChartCardProps = Omit<React.ComponentProps<"div">, "title"> & {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Headline number, already formatted, e.g. "$48.2K". */
  value?: React.ReactNode;
  /** Change as a fraction: 0.124 renders "+12.4%". */
  delta?: number;
  /** Set when a drop is good news (churn, latency, cost): flips the badge colour. */
  invertDelta?: boolean;
  /** Top-right slot, e.g. a range select. */
  actions?: React.ReactNode;
  footer?: React.ReactNode;
};

export function ChartCard({
  title,
  description,
  value,
  delta,
  invertDelta = false,
  actions,
  footer,
  children,
  className,
  ...props
}: ChartCardProps) {
  const good = delta !== undefined && (invertDelta ? delta < 0 : delta > 0);
  const bad = delta !== undefined && (invertDelta ? delta > 0 : delta < 0);

  return (
    <Card className={cn("w-full", className)} data-slot="chart-card" {...props}>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {actions ? <CardAction>{actions}</CardAction> : null}
        {value !== undefined || delta !== undefined ? (
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            {value !== undefined ? (
              <span className="font-semibold text-2xl tabular-nums tracking-tight">
                {value}
              </span>
            ) : null}
            {delta !== undefined ? (
              <Badge
                className="tabular-nums"
                variant={good ? "success" : bad ? "error" : "secondary"}
              >
                {formatPercent(delta, { signed: true })}
              </Badge>
            ) : null}
          </div>
        ) : null}
      </CardHeader>
      <CardPanel>{children}</CardPanel>
      {footer ? (
        <CardFooter className="text-muted-foreground text-sm">
          {footer}
        </CardFooter>
      ) : null}
    </Card>
  );
}

const data = [
  { month: "Jan", revenue: 41200 },
  { month: "Feb", revenue: 38900 },
  { month: "Mar", revenue: 45600 },
  { month: "Apr", revenue: 47100 },
  { month: "May", revenue: 52300 },
  { month: "Jun", revenue: 49800 },
  { month: "Jul", revenue: 55400 },
  { month: "Aug", revenue: 58900 },
];

export default function MonthlyRevenue() {
  return (
    <ChartCard
      className="max-w-2xl"
      delta={0.064}
      description="Net revenue per month, 2026"
      title="Revenue"
      value={formatCurrency(58900)}
    >
      <BarChart
        categories={["revenue"]}
        className="h-48"
        data={data}
        index="month"
        valueFormatter={formatCurrency}
      />
    </ChartCard>
  );
}
