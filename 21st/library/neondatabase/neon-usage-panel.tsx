"use client"

import * as React from "react"
import { useEffect, useId, useRef, type CSSProperties, type ComponentProps, type ComponentProps as ComponentPropsMetricCard, type ComponentProps as ComponentPropsNeonLoader, type ReactNode, type ReactNode as ReactNodeMetricCard } from "react"
import { cn, cn as cnBadge, cn as cnButton, cn as cnCard, cn as cnChart, cn as cnMetricCard, cn as cnNeonLoader, cn as cnSkeleton } from "@/lib/utils"
import { Alert02Icon, MinusSignIcon, TradeDownIcon, TradeUpIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import * as RechartsPrimitive from "recharts"
import { Area, AreaChart, XAxis, YAxis, type TooltipValueType } from "recharts"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { Button as ButtonPrimitive } from "@base-ui/react/button"

// ---- inlined from src/components/neon-loader/neon-loader.tsx ----
export type NeonLoaderSize = "sm" | "md" | "lg";

export interface LoaderMark {
  /** SVG path data for the mark, in the mark's own coordinate space. */
  path: string;
  /** ViewBox width of the path. */
  width: number;
  /** ViewBox height of the path. */
  height: number;
}

export type NeonLoaderProps = Omit<ComponentPropsNeonLoader<"div">, "children"> & {
  /** Accessible status text and, by default, the visible label. */
  label?: string;
  /** Preset or exact pixel size of the Neon mark. */
  size?: NeonLoaderSize | number;
  /** Hide the visible label while retaining it for assistive technology. */
  showLabel?: boolean;
  /** Remove status semantics when the loader is purely decorative. */
  decorative?: boolean;
  /** Duration of one noise-resolve loop in milliseconds. */
  duration?: number;
  /** Swap the Neon mark for your own logo path. */
  mark?: LoaderMark;
};

/* ─────────────────────────────────────────────────────────
 * ANIMATION STORYBOARD (one loop, canvas-rendered)
 *
 *   0%   pure grain, logo fully hidden
 *  20%   grain starts collapsing into the mark
 *  45%   mark fully resolved, grain gone
 *  78%   mark holds solid
 * 100%   mark dissolved back into grain; loop restarts
 * ───────────────────────────────────────────────────────── */
const LOADER_TIMING = {
  /** One full noise → logo → noise loop. */
  durationMs: 4000,
  /** Mark begins dissolving. */
  holdEnd: 0.78,
  /** Mark fully resolved. */
  holdStart: 0.45,
  /** Grain refresh rate in frames per second. */
  noiseFps: 20,
  /** Grain begins collapsing into the mark. */
  resolveStart: 0.2,
};

const LOADER_SIZE: Record<NeonLoaderSize, number> = {
  lg: 48,
  md: 32,
  sm: 24,
};

/** Official Neon mark, from the published brand SVG (viewBox 0 0 31.3 31.6). */
const NEON_MARK_PATH =
  "M31.3,0v31.6l-12.2-10.6v10.6H0V0h31.3ZM3.8,27.7h11.4v-15.2l12.2,10.8V3.8H3.8s0,23.9,0,23.9Z";

const MARK_WIDTH = 31.3;
const MARK_HEIGHT = 31.6;

/** Default mark: the official Neon logo. */
const NEON_MARK: LoaderMark = {
  height: MARK_HEIGHT,
  path: NEON_MARK_PATH,
  width: MARK_WIDTH,
};

/** Encode any mark as an SVG data URI for use as a CSS mask. */
const markUri = (mark: LoaderMark) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${mark.width} ${mark.height}"><path d="${mark.path}"/></svg>`
  )}`;
/** Mask cells per row: fine enough to read as grain over the crisp mark. */
const GRID = 40;

/** Deterministic pseudo-random noise, stable for a given cell and tick. */
const hashNoise = (cell: number, tick: number) => {
  const raw = Math.sin(cell * 127.1 + tick * 311.7) * 43_758.5453;
  return raw - Math.floor(raw);
};

/** Smoothstep ease-in-out: slow start, fast middle, slow settle. */
const easeInOut = (x: number) => x * x * (3 - 2 * x);

/** 0 → all grain, 1 → fully resolved mark. */
const resolveProgress = (t: number) => {
  const { holdEnd, holdStart, resolveStart } = LOADER_TIMING;

  if (t < resolveStart) {
    return 0;
  }
  if (t < holdStart) {
    return easeInOut((t - resolveStart) / (holdStart - resolveStart));
  }
  if (t < holdEnd) {
    return 1;
  }

  return 1 - easeInOut((t - holdEnd) / (1 - holdEnd));
};

export const NeonLoader = ({
  className,
  decorative = false,
  duration = LOADER_TIMING.durationMs,
  label = "Loading",
  mark = NEON_MARK,
  showLabel = false,
  size = "md",
  ...props
}: NeonLoaderProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resolvedSize = typeof size === "number" ? size : LOADER_SIZE[size];

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");

    if (!context) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelSize = resolvedSize * dpr;
    canvas.width = pixelSize;
    canvas.height = pixelSize;

    const cellSize = pixelSize / GRID;
    const scale = pixelSize / Math.max(mark.width, mark.height);
    const markShape = new Path2D(mark.path);

    const styles = getComputedStyle(canvas);
    const primary = styles.color;
    const mono =
      styles.getPropertyValue("--muted-foreground").trim() || "#9ca3af";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const drawResolvedMark = () => {
      context.clearRect(0, 0, pixelSize, pixelSize);
      context.save();
      context.fillStyle = primary;
      context.scale(scale, scale);
      // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- canvas path fill, not Array#fill
      context.fill(markShape, "nonzero");
      context.restore();
    };

    const draw = (now: number) => {
      // Skip canvas work while hidden — keep the loop alive, drop the cost.
      if (!(canvas.checkVisibility?.() ?? true)) {
        frame = requestAnimationFrame(draw);
        return;
      }

      const t = (now % duration) / duration;
      const progress = resolveProgress(t);
      const tick = Math.floor((now / 1000) * LOADER_TIMING.noiseFps);

      context.clearRect(0, 0, pixelSize, pixelSize);

      // 1. Draw the crisp vector mark: monochrome while grainy, easing
      // into the neon primary as it resolves. Never redrawn as blocks.
      context.save();
      context.scale(scale, scale);
      context.fillStyle = mono;
      // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- canvas path fill, not Array#fill
      context.fill(markShape, "nonzero");

      if (progress > 0) {
        context.globalAlpha = progress ** 1.5;
        context.fillStyle = primary;
        // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- canvas path fill, not Array#fill
        context.fill(markShape, "nonzero");
        context.globalAlpha = 1;
      }

      context.restore();

      // 2. Erode it with grain: cells whose noise exceeds the resolve
      // progress are punched out, so low progress = mostly static.
      context.globalCompositeOperation = "destination-out";

      for (let cell = 0; cell < GRID * GRID; cell += 1) {
        const noise = hashNoise(cell, tick);

        if (noise < progress) {
          continue;
        }

        const x = (cell % GRID) * cellSize;
        const y = Math.floor(cell / GRID) * cellSize;

        context.globalAlpha = 0.55 + noise * 0.45;
        context.fillRect(x, y, cellSize + 0.5, cellSize + 0.5);
      }

      context.globalCompositeOperation = "source-over";
      context.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    if (reduced.matches) {
      drawResolvedMark();
      return;
    }

    frame = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(frame);
  }, [duration, resolvedSize, mark]);

  return (
    <div
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : label}
      aria-live={decorative ? undefined : "polite"}
      className={cnNeonLoader("inline-flex items-center gap-3", className)}
      data-slot="neon-loader"
      role={decorative ? undefined : "status"}
      {...props}
    >
      <canvas
        aria-hidden="true"
        className="shrink-0 text-primary"
        ref={canvasRef}
        style={{ height: resolvedSize, width: resolvedSize }}
      />
      {showLabel ? (
        <span className="font-mono text-[10px] text-muted-foreground">
          {label}
        </span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </div>
  );
};

export type NeonMarkShimmerProps = Omit<ComponentPropsNeonLoader<"span">, "children"> & {
  /** Pixel height of the mark; width follows the mark's aspect ratio. */
  size?: number;
  /** Swap the Neon mark for your own logo path. */
  mark?: LoaderMark;
};

/**
 * The Neon mark painted with the shadcn `shimmer` gradient. Mount it next to
 * a `shimmer` text element and both sweep on the same clock; tune both at
 * once with `shimmer-duration-*` / `shimmer-color-*` on a shared parent.
 */
export const NeonMarkShimmer = ({
  className,
  mark = NEON_MARK,
  size = 16,
  style,
  ...props
}: NeonMarkShimmerProps) => (
  <span
    aria-hidden="true"
    className={cnNeonLoader("neon-mark-shimmer shrink-0", className)}
    data-slot="neon-mark-shimmer"
    style={
      {
        "--neon-mark-uri": `url("${markUri(mark)}")`,
        height: size,
        width: (size * mark.width) / mark.height,
        ...style,
      } as CSSProperties
    }
    {...props}
  />
);

// ---- inlined from src/components/ui/badge.tsx ----
const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cnBadge(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants };

// ---- inlined from src/components/ui/card.tsx ----
function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cnCard(
        "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cnCard(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cnCard(
        "text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cnCard("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cnCard(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cnCard("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cnCard(
        "flex items-center rounded-b-xl border-t bg-muted/50 p-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent };

// ---- inlined from src/components/ui/chart.tsx ----
// Format: { THEME_NAME: CSS_SELECTOR }
const THEMES = { light: "", dark: ".dark" } as const

const INITIAL_DIMENSION = { width: 320, height: 200 } as const
type TooltipNameType = number | string

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode
    icon?: React.ComponentType
  } & (
    | { color?: string; theme?: never }
    | { color?: never; theme: Record<keyof typeof THEMES, string> }
  )
>

type ChartContextProps = {
  config: ChartConfig
}

const ChartContext = React.createContext<ChartContextProps | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)

  if (!context) {
    throw new Error("useChart must be used within a <ChartContainer />")
  }

  return context
}

function ChartContainer({
  id,
  className,
  children,
  config,
  initialDimension = INITIAL_DIMENSION,
  ...props
}: React.ComponentProps<"div"> & {
  config: ChartConfig
  children: React.ComponentProps<
    typeof RechartsPrimitive.ResponsiveContainer
  >["children"]
  initialDimension?: {
    width: number
    height: number
  }
}) {
  const uniqueId = React.useId()
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, "")}`

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        className={cnChart(
          "flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden",
          className
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer
          initialDimension={initialDimension}
        >
          {children}
        </RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
}

const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const colorConfig = Object.entries(config).filter(
    ([, config]) => config.theme ?? config.color
  )

  if (!colorConfig.length) {
    return null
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
      itemConfig.theme?.[theme as keyof typeof itemConfig.theme] ??
      itemConfig.color
    return color ? `  --color-${key}: ${color};` : null
  })
  .join("\n")}
}
`
          )
          .join("\n"),
      }}
    />
  )
}

const ChartTooltip = RechartsPrimitive.Tooltip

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
}: React.ComponentProps<typeof RechartsPrimitive.Tooltip> &
  React.ComponentProps<"div"> & {
    hideLabel?: boolean
    hideIndicator?: boolean
    indicator?: "line" | "dot" | "dashed"
    nameKey?: string
    labelKey?: string
  } & Omit<
    RechartsPrimitive.DefaultTooltipContentProps<
      TooltipValueType,
      TooltipNameType
    >,
    "accessibilityLayer"
  >) {
  const { config } = useChart()

  const tooltipLabel = React.useMemo(() => {
    if (hideLabel || !payload?.length) {
      return null
    }

    const [item] = payload
    const key = `${labelKey ?? item?.dataKey ?? item?.name ?? "value"}`
    const itemConfig = getPayloadConfigFromPayload(config, item, key)
    const value =
      !labelKey && typeof label === "string"
        ? (config[label]?.label ?? label)
        : itemConfig?.label

    if (labelFormatter) {
      return (
        <div className={cnChart("font-medium", labelClassName)}>
          {labelFormatter(value, payload)}
        </div>
      )
    }

    if (!value) {
      return null
    }

    return <div className={cnChart("font-medium", labelClassName)}>{value}</div>
  }, [
    label,
    labelFormatter,
    payload,
    hideLabel,
    labelClassName,
    config,
    labelKey,
  ])

  if (!active || !payload?.length) {
    return null
  }

  const nestLabel = payload.length === 1 && indicator !== "dot"

  return (
    <div
      className={cnChart(
        "grid min-w-32 items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl",
        className
      )}
    >
      {!nestLabel ? tooltipLabel : null}
      <div className="grid gap-1.5">
        {payload
          .filter((item) => item.type !== "none")
          .map((item, index) => {
            const key = `${nameKey ?? item.name ?? item.dataKey ?? "value"}`
            const itemConfig = getPayloadConfigFromPayload(config, item, key)
            const indicatorColor = color ?? item.payload?.fill ?? item.color

            return (
              <div
                key={index}
                className={cnChart(
                  "flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground",
                  indicator === "dot" && "items-center"
                )}
              >
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && (
                        <div
                          className={cnChart(
                            "shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg)",
                            {
                              "h-2.5 w-2.5": indicator === "dot",
                              "w-1": indicator === "line",
                              "w-0 border-[1.5px] border-dashed bg-transparent":
                                indicator === "dashed",
                              "my-0.5": nestLabel && indicator === "dashed",
                            }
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
                      className={cnChart(
                        "flex flex-1 justify-between leading-none",
                        nestLabel ? "items-end" : "items-center"
                      )}
                    >
                      <div className="grid gap-1.5">
                        {nestLabel ? tooltipLabel : null}
                        <span className="text-muted-foreground">
                          {itemConfig?.label ?? item.name}
                        </span>
                      </div>
                      {item.value != null && (
                        <span className="font-mono font-medium text-foreground tabular-nums">
                          {typeof item.value === "number"
                            ? item.value.toLocaleString()
                            : String(item.value)}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}

const ChartLegend = RechartsPrimitive.Legend

function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = "bottom",
  nameKey,
}: React.ComponentProps<"div"> & {
  hideIcon?: boolean
  nameKey?: string
} & RechartsPrimitive.DefaultLegendContentProps) {
  const { config } = useChart()

  if (!payload?.length) {
    return null
  }

  return (
    <div
      className={cnChart(
        "flex items-center justify-center gap-4",
        verticalAlign === "top" ? "pb-3" : "pt-3",
        className
      )}
    >
      {payload
        .filter((item) => item.type !== "none")
        .map((item, index) => {
          const key = `${nameKey ?? item.dataKey ?? "value"}`
          const itemConfig = getPayloadConfigFromPayload(config, item, key)

          return (
            <div
              key={index}
              className={cnChart(
                "flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3 [&>svg]:text-muted-foreground"
              )}
            >
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <div
                  className="h-2 w-2 shrink-0 rounded-[2px]"
                  style={{
                    backgroundColor: item.color,
                  }}
                />
              )}
              {itemConfig?.label}
            </div>
          )
        })}
    </div>
  )
}

function getPayloadConfigFromPayload(
  config: ChartConfig,
  payload: unknown,
  key: string
) {
  if (typeof payload !== "object" || payload === null) {
    return undefined
  }

  const payloadPayload =
    "payload" in payload &&
    typeof payload.payload === "object" &&
    payload.payload !== null
      ? payload.payload
      : undefined

  let configLabelKey: string = key

  if (
    key in payload &&
    typeof payload[key as keyof typeof payload] === "string"
  ) {
    configLabelKey = payload[key as keyof typeof payload] as string
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === "string"
  ) {
    configLabelKey = payloadPayload[
      key as keyof typeof payloadPayload
    ] as string
  }

  return configLabelKey in config ? config[configLabelKey] : config[key]
}

export { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, ChartStyle };

// ---- inlined from src/components/ui/skeleton.tsx ----
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cnSkeleton(
        "animate-[neon-skeleton-pulse_2.8s_cubic-bezier(0.4,0,0.2,1)_infinite] rounded-md bg-muted will-change-[opacity] motion-reduce:animate-none motion-reduce:opacity-80",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton };

// ---- inlined from src/components/metric-card/metric-card.tsx ----
export type MetricFormat =
  | "number"
  | "bytes"
  | "percent"
  | "currency"
  | "duration";

export interface MetricTrendPoint {
  label: string;
  value: number;
}

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");
const CURRENCY_FORMAT = new Intl.NumberFormat("en-US", {
  currency: "USD",
  style: "currency",
});
const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB"] as const;
const BYTE_STEP = 1024;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;

const formatBytes = (bytes: number) => {
  if (bytes === 0) {
    return "0 B";
  }

  const exponent = Math.min(
    Math.floor(Math.log(Math.abs(bytes)) / Math.log(BYTE_STEP)),
    BYTE_UNITS.length - 1
  );
  const value = bytes / BYTE_STEP ** exponent;

  return `${value.toFixed(value >= 100 || exponent === 0 ? 0 : 1)} ${BYTE_UNITS[exponent]}`;
};

const formatDuration = (seconds: number) => {
  if (seconds < SECONDS_PER_MINUTE) {
    return `${Math.round(seconds)}s`;
  }
  if (seconds < SECONDS_PER_HOUR) {
    return `${Math.floor(seconds / SECONDS_PER_MINUTE)}m ${Math.round(seconds % SECONDS_PER_MINUTE)}s`;
  }

  return `${Math.floor(seconds / SECONDS_PER_HOUR)}h ${Math.floor((seconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE)}m`;
};

const formatValue = (value: number | string, format: MetricFormat) => {
  if (typeof value === "string") {
    return value;
  }

  switch (format) {
    case "bytes": {
      return formatBytes(value);
    }
    case "percent": {
      return `${NUMBER_FORMAT.format(value)}%`;
    }
    case "currency": {
      return CURRENCY_FORMAT.format(value);
    }
    case "duration": {
      return formatDuration(value);
    }
    default: {
      return NUMBER_FORMAT.format(value);
    }
  }
};

const deltaDirection = (delta: number | undefined): "up" | "down" | "flat" => {
  if (delta === undefined || delta === 0) {
    return "flat";
  }

  return delta > 0 ? "up" : "down";
};

const DeltaBadge = ({ delta }: { delta: number }) => {
  const direction = deltaDirection(delta);

  return (
    <Badge
      className={cnMetricCard(
        "h-5 border-0 px-1.5 py-0 text-[11px] tabular-nums shadow-none",
        direction === "up" && "bg-primary/10 text-primary",
        direction === "down" && "bg-destructive/10 text-destructive",
        direction === "flat" && "bg-muted text-muted-foreground"
      )}
      variant="secondary"
    >
      {direction === "up" ? (
        <HugeiconsIcon icon={TradeUpIcon} strokeWidth={2} />
      ) : null}
      {direction === "down" ? (
        <HugeiconsIcon icon={TradeDownIcon} strokeWidth={2} />
      ) : null}
      {direction === "flat" ? (
        <HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} />
      ) : null}
      {direction === "up" ? "+" : ""}
      {NUMBER_FORMAT.format(Math.abs(delta))}%
    </Badge>
  );
};

const CHART_HEIGHT = 56;

interface TrendPoint extends MetricTrendPoint {
  index: number;
}

const normalizeTrend = (trend: (number | MetricTrendPoint)[]): TrendPoint[] =>
  trend.map((point, index) => ({
    index,
    label: typeof point === "number" ? `Point ${index + 1}` : point.label,
    value: typeof point === "number" ? point : point.value,
  }));

/** Row renderer for the sparkline tooltip: the metric's own name and value. */
const trendTooltipFormatter = (
  label: string,
  format: MetricFormat,
  unitText: string
) =>
  function TrendTooltipRow(value: unknown) {
    return (
      <div className="flex flex-1 items-center justify-between gap-3 leading-none">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium font-mono text-foreground tabular-nums">
          {formatValue(Number(value), format)}
          {unitText}
        </span>
      </div>
    );
  };

const TrendChart = ({
  direction,
  format,
  label,
  trend,
  unit,
}: {
  direction: "up" | "down" | "flat";
  format: MetricFormat;
  label: string;
  trend: (number | MetricTrendPoint)[];
  unit?: ReactNodeMetricCard;
}) => {
  const chartId = useId().replaceAll(":", "");
  const gradientId = `metric-trend-gradient-${chartId}`;
  const stripeId = `metric-trend-stripes-${chartId}`;
  const data = normalizeTrend(trend);
  const values = data.map((point) => point.value);
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const domainPadding = (maximum - minimum || 1) * 0.12;
  const color = direction === "down" ? "var(--destructive)" : "var(--primary)";
  const unitText = typeof unit === "string" ? ` ${unit}` : "";
  const firstLabel = data[0]?.label ?? "";
  const middleLabel = data[Math.round((data.length - 1) / 2)]?.label ?? "";
  const lastLabel = data.at(-1)?.label ?? "";

  const config: ChartConfig = {
    value: { color, label },
  };

  return (
    <div className="relative">
      <ChartContainer className="aspect-auto h-14 w-full" config={config}>
        <AreaChart
          accessibilityLayer
          data={data}
          margin={{ bottom: 2, left: 0, right: 0, top: 2 }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.18} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
            {/* House texture: a hairline rule every 8px under the fill. */}
            <pattern
              height={CHART_HEIGHT}
              id={stripeId}
              patternUnits="userSpaceOnUse"
              width="8"
            >
              <line
                stroke={color}
                strokeOpacity={0.16}
                strokeWidth={0.75}
                x1="0.5"
                x2="0.5"
                y1="0"
                y2={CHART_HEIGHT}
              />
            </pattern>
          </defs>

          <XAxis dataKey="label" hide />
          <YAxis
            domain={[minimum - domainPadding, maximum + domainPadding]}
            hide
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={trendTooltipFormatter(label, format, unitText)}
                hideIndicator
                labelKey="label"
              />
            }
            cursor={{ stroke: "var(--border)", strokeDasharray: "2 3" }}
          />

          <Area
            dataKey="value"
            fill={`url(#${gradientId})`}
            stroke="none"
            type="monotone"
          />
          <Area
            dataKey="value"
            fill={`url(#${stripeId})`}
            stroke={color}
            strokeWidth={1.75}
            type="monotone"
          />
        </AreaChart>
      </ChartContainer>

      <div
        aria-hidden="true"
        className="mt-1 grid grid-cols-3 px-[3px] text-[9px] text-muted-foreground/70 leading-none tabular-nums"
      >
        <span>{firstLabel}</span>
        <span className="text-center">{middleLabel}</span>
        <span className="text-right">{lastLabel}</span>
      </div>
    </div>
  );
};

export type MetricCardProps = Omit<ComponentPropsMetricCard<typeof Card>, "children"> & {
  label: string;
  value: number | string;
  /** Signed percentage change versus the previous period. */
  delta?: number;
  /** Human-readable context for the delta (for example, "vs yesterday"). */
  comparisonLabel?: string;
  /** Series driving the trend chart; needs at least two points to render. */
  trend?: (number | MetricTrendPoint)[];
  format?: MetricFormat;
  /** Unit suffix rendered after the value (for example, "hrs"). */
  unit?: ReactNodeMetricCard;
  isLoading?: boolean;
  error?: Error | string | null;
};

const metricCardClassName =
  "min-h-[168px] gap-0 overflow-hidden rounded-lg border border-border/60 bg-card py-0 shadow-none ring-0 transition-colors hover:border-border";

export const MetricCard = ({
  label,
  value,
  delta,
  comparisonLabel,
  trend,
  format = "number",
  unit,
  isLoading = false,
  error = null,
  className,
  ...props
}: MetricCardProps) => {
  if (isLoading) {
    return (
      <Card
        aria-busy="true"
        aria-label={`Loading ${label}`}
        className={cnMetricCard(metricCardClassName, className)}
        {...props}
      >
        <CardHeader className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 pt-4">
          <CardTitle
            className="truncate font-mono font-medium text-muted-foreground text-xs"
            title={label}
          >
            {label}
          </CardTitle>
          <NeonLoader
            className="shrink-0"
            label="Loading metric data"
            size={16}
          />
        </CardHeader>
        <CardContent className="mt-auto px-4 pt-3 pb-3">
          <Skeleton aria-hidden="true" className="h-8 w-24" />
          <Skeleton
            aria-hidden="true"
            className="mt-3 h-[72px] w-full bg-muted/60"
          />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    const message = typeof error === "string" ? error : error.message;

    return (
      <Card
        className={cnMetricCard(metricCardClassName, className)}
        role="alert"
        {...props}
      >
        <CardHeader className="px-4 pt-4">
          <CardTitle
            className="truncate font-mono font-medium text-muted-foreground text-xs"
            title={label}
          >
            {label}
          </CardTitle>
        </CardHeader>
        <CardContent className="mt-auto px-4 pt-3 pb-3">
          <div className="rounded-md border border-destructive/20 bg-destructive/[0.045] p-3">
            <div className="flex items-center gap-2 text-destructive">
              <HugeiconsIcon
                aria-hidden="true"
                className="size-3.5"
                icon={Alert02Icon}
                strokeWidth={2}
              />
              <p className="font-medium text-xs">Data unavailable</p>
            </div>
            <p className="mt-2 text-pretty text-muted-foreground text-xs leading-relaxed">
              {message}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const direction = deltaDirection(delta);

  return (
    <Card className={cnMetricCard(metricCardClassName, className)} {...props}>
      <CardHeader className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 px-4 pt-4">
        <CardTitle
          className="truncate font-mono font-medium text-muted-foreground text-xs"
          title={label}
        >
          {label}
        </CardTitle>
        {delta === undefined ? null : (
          <div className="flex shrink-0 flex-col items-end gap-1">
            <DeltaBadge delta={delta} />
            {comparisonLabel ? (
              <span className="whitespace-nowrap text-[10px] text-muted-foreground leading-none">
                {comparisonLabel}
              </span>
            ) : null}
          </div>
        )}
      </CardHeader>

      <CardContent className="mt-auto px-4 pt-3 pb-3">
        <div className="flex items-baseline gap-1.5">
          <span className="font-semibold text-3xl tracking-tight tabular-nums">
            {formatValue(value, format)}
          </span>
          {unit ? (
            <span className="text-muted-foreground text-sm">{unit}</span>
          ) : null}
        </div>

        {trend === undefined ? null : (
          <div
            className={cnMetricCard(
              "relative -mx-1 mt-3 overflow-hidden bg-gradient-to-b to-transparent px-1 pt-1",
              trend.length <= 1 && "from-muted/20",
              trend.length > 1 && direction === "up" && "from-primary/[0.045]",
              trend.length > 1 &&
                direction === "down" &&
                "from-destructive/[0.07]",
              trend.length > 1 && direction === "flat" && "from-muted/20"
            )}
          >
            {trend.length > 1 ? (
              <TrendChart
                direction={direction}
                format={format}
                label={label}
                trend={trend}
                unit={unit}
              />
            ) : (
              <div className="flex h-[72px] items-center justify-center gap-2 text-muted-foreground">
                <HugeiconsIcon
                  aria-hidden="true"
                  className="size-3.5"
                  icon={MinusSignIcon}
                  strokeWidth={2}
                />
                <span className="text-[11px]">No trend data</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// ---- inlined from src/components/ui/button.tsx ----
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cnButton(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants };

export interface UsageMetric extends Pick<
  MetricCardProps,
  "label" | "value" | "delta" | "comparisonLabel" | "trend" | "format" | "unit"
> {
  /** Stable id, e.g. "compute_unit_seconds". */
  id: string;
  /** Locked behind a paid plan; renders the gate instead of the value. */
  gated?: boolean;
}

export type UsagePanelProps = Omit<ComponentProps<"section">, "children"> & {
  /** The per-project metrics, in display order. */
  metrics: UsageMetric[];
  /** Billing period readout, e.g. "Jul 1 – Jul 18". */
  period?: string;
  /**
   * Header filter slot, e.g. a DateRangePicker. Renders right-aligned;
   * takes the period readout's place when both are set.
   */
  filter?: ReactNode;
  /**
   * Metering-lag notice: when consumption data trails real time, say
   * so, e.g. "metered through 21:40 UTC". Renders as a quiet footer.
   */
  meteredThrough?: string;
  /** Renders the upgrade action on gated metrics. */
  onUpgrade?: () => void;
  /** Skeletons every card. */
  isLoading?: boolean;
  /** Panel-level failure rendered above the grid. */
  error?: string | null;
  /** Extra content after the footer, e.g. a link to invoices. */
  footer?: ReactNode;
};

/* ─────────────────────────────────────────────────────────
 * PANEL STORYBOARD
 *
 *  entrance  cards rise one at a time, 60ms apart, in
 *            metric order — MetricCard's own entrance
 *            rhythm, orchestrated
 *  rest      a mono header row (usage · period) over the
 *            MetricCard grid; the cards do the talking
 *  gated     a locked metric keeps the card frame but
 *            holds its voice: mono "available on a paid
 *            plan" where the value would be, with a quiet
 *            upgrade action — the gate is an invitation,
 *            not a wall
 *  lag       when metering trails real time, a mono footer
 *            says exactly how far — never pretend the
 *            numbers are live
 *  loading   every card skeletons through MetricCard
 *  error     the house error line above the grid; cards
 *            hold their last values
 * ───────────────────────────────────────────────────────── */
const CARD_STAGGER_MS = 60;

const RISE =
  "fill-mode-backwards fade-in-0 slide-in-from-bottom-2 animate-in duration-500 motion-reduce:animate-none";

/** The locked metric: same frame, held voice, an invitation. */
const GatedCard = ({
  label,
  onUpgrade,
}: {
  label: string;
  onUpgrade?: () => void;
}) => (
  <div
    className="flex min-h-[168px] flex-col overflow-hidden rounded-lg border border-border/60 bg-card transition-colors hover:border-border"
    data-slot="usage-panel-gated"
  >
    <p
      className="truncate px-4 pt-4 font-medium font-mono text-muted-foreground text-xs"
      title={label}
    >
      {label}
    </p>
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 pb-4">
      <p className="text-[10px] text-muted-foreground/70">
        available on a paid plan
      </p>
      {onUpgrade ? (
        <Button
          className="h-6 rounded-full border border-border/60 px-2.5 text-muted-foreground text-xs transition-colors hover:border-primary/60 hover:bg-transparent hover:text-primary active:scale-[0.98]"
          onClick={onUpgrade}
          size="sm"
          variant="ghost"
        >
          Upgrade
        </Button>
      ) : null}
    </div>
  </div>
);

export const UsagePanel = ({
  className,
  error = null,
  filter,
  footer,
  isLoading = false,
  meteredThrough,
  metrics,
  onUpgrade,
  period,
  ...props
}: UsagePanelProps) => (
  <section
    className={cn("flex w-full flex-col gap-3", className)}
    data-slot="usage-panel"
    {...props}
  >
    <div className="flex items-center justify-between gap-3">
      <h3 className="font-mono text-muted-foreground text-xs">usage</h3>
      {filter ??
        (period ? (
          <span className="font-mono text-[10px] text-muted-foreground/70 tabular-nums">
            {period}
          </span>
        ) : null)}
    </div>

    {error ? (
      <p
        className="flex items-baseline gap-2 text-sm"
        data-slot="usage-panel-error"
        role="alert"
      >
        <span className="font-mono text-destructive text-xs">error</span>
        <span className="text-foreground">{error}</span>
      </p>
    ) : null}

    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {metrics.map(({ gated, id, ...metric }, index) => (
        <div
          className={RISE}
          key={id}
          style={{ animationDelay: `${index * CARD_STAGGER_MS}ms` }}
        >
          {gated ? (
            <GatedCard label={metric.label} onUpgrade={onUpgrade} />
          ) : (
            <MetricCard isLoading={isLoading} {...metric} />
          )}
        </div>
      ))}
    </div>

    {meteredThrough ? (
      <p
        className="text-[10px] text-muted-foreground/70 tabular-nums"
        data-slot="usage-panel-lag"
      >
        {meteredThrough}
      </p>
    ) : null}
    {footer}
  </section>
);

export default UsagePanel
