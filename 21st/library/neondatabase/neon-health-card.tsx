"use client"

import { Alert02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useEffect, useRef, type CSSProperties, type ComponentProps, type ComponentProps as ComponentPropsNeonLoader } from "react"
import { cn, cn as cnNeonLoader, cn as cnSkeleton } from "@/lib/utils"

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

/** Operational health of a surface, worst-first: down > degraded > maintenance > healthy. */
export type HealthStatus = "healthy" | "degraded" | "maintenance" | "down";

export interface HealthSignal {
  /** Short mono caption, e.g. "Latency p99". */
  label: string;
  /** Preformatted figure, e.g. "128 ms" or "99.98%". */
  value: string;
  /** Optional tint for this signal's dot; omit for no color. */
  status?: HealthStatus;
}

/* ─────────────────────────────────────────────────────────
 * HEALTH ROLLUP, on the MetricCard shell
 *
 *  The overall status is the light: a faint status-tinted
 *  grain wash rises from the bottom edge and a mono pill
 *  names it,
 *  both drawn from the house status vocabulary — active
 *  green, scaling amber, sleeping gray, destructive red.
 *  Beneath, the supporting signals (latency, errors, uptime)
 *  read as a quiet mono grid; a signal only takes color when
 *  it is the reason the rollup is not green. Text stays
 *  muted so a wall of cards reads calm. No motion.
 * ───────────────────────────────────────────────────────── */
const STATUS_DOT: Record<HealthStatus, string> = {
  degraded: "bg-[var(--status-scaling)]",
  down: "bg-destructive",
  healthy: "bg-[var(--status-active)]",
  maintenance: "bg-[var(--status-sleeping)]",
};

/** Wash tint: set as text color so neon-card-wash reads `currentColor`. */
const STATUS_TINT: Record<HealthStatus, string> = {
  degraded: "text-[var(--status-scaling)]",
  down: "text-destructive",
  healthy: "text-[var(--status-active)]",
  maintenance: "text-[var(--status-sleeping)]",
};

const STATUS_LABEL: Record<HealthStatus, string> = {
  degraded: "degraded",
  down: "down",
  healthy: "healthy",
  maintenance: "maintenance",
};

const HealthBadge = ({
  status,
  label,
}: {
  status: HealthStatus;
  label?: string;
}) => (
  <span
    className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-border/60 bg-card px-2 py-0.5 font-mono text-muted-foreground text-xs"
    data-slot="health-card-badge"
    data-status={status}
  >
    <span
      aria-hidden="true"
      className={cn("size-1.5 shrink-0", STATUS_DOT[status])}
    />
    {label ?? STATUS_LABEL[status]}
  </span>
);

export type HealthCardProps = Omit<ComponentProps<"div">, "children"> & {
  /** Rollup title, e.g. "Production" or a project name. */
  label: string;
  /** Overall status, driving the pill and the top wash. */
  status: HealthStatus;
  /** One-line human summary, e.g. "All systems operational". */
  summary?: string;
  /** Supporting figures (latency, error rate, uptime). */
  signals?: HealthSignal[];
  /** Last check, already formatted, e.g. "checked 30s ago". */
  updatedAt?: string;
  isLoading?: boolean;
  error?: Error | string | null;
};

const healthCardClassName =
  "relative isolate flex min-h-[168px] flex-col overflow-hidden rounded-lg border border-border/60 bg-card shadow-none ring-0 transition-colors hover:border-border";

const labelClassName =
  "truncate font-mono font-medium text-muted-foreground text-xs";

export const HealthCard = ({
  label,
  status,
  summary,
  signals,
  updatedAt,
  isLoading = false,
  error = null,
  className,
  ...props
}: HealthCardProps) => {
  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label={`Loading ${label}`}
        className={cn(healthCardClassName, className)}
        data-slot="health-card"
        {...props}
      >
        <div className="flex items-center justify-between gap-3 px-4 pt-4">
          <p className={labelClassName} title={label}>
            {label}
          </p>
          <NeonLoader className="shrink-0" label="Loading health" size={16} />
        </div>
        <div className="mt-auto grid grid-cols-2 gap-x-4 gap-y-3 px-4 pt-4 pb-4">
          <Skeleton aria-hidden="true" className="h-8 w-20" />
          <Skeleton aria-hidden="true" className="h-8 w-20" />
        </div>
      </div>
    );
  }

  if (error) {
    const message = typeof error === "string" ? error : error.message;

    return (
      <div
        className={cn(healthCardClassName, className)}
        data-slot="health-card"
        role="alert"
        {...props}
      >
        <div className="px-4 pt-4">
          <p className={labelClassName} title={label}>
            {label}
          </p>
        </div>
        <div className="mt-auto px-4 pt-3 pb-4">
          <div className="rounded-md border border-destructive/20 bg-destructive/[0.045] p-3">
            <div className="flex items-center gap-2 text-destructive">
              <HugeiconsIcon
                aria-hidden="true"
                className="size-3.5"
                icon={Alert02Icon}
                strokeWidth={2}
              />
              <p className="font-medium text-xs">Health unavailable</p>
            </div>
            <p className="mt-2 text-pretty text-muted-foreground text-xs leading-relaxed">
              {message}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(healthCardClassName, className)}
      data-slot="health-card"
      data-status={status}
      {...props}
    >
      <div
        aria-hidden="true"
        className={cn(
          "neon-card-wash -z-10 pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-[0.12]",
          STATUS_TINT[status]
        )}
      />

      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div className="min-w-0">
          <p className={labelClassName} title={label}>
            {label}
          </p>
          {summary ? (
            <p className="mt-1 line-clamp-2 text-pretty text-foreground/90 text-sm leading-snug">
              {summary}
            </p>
          ) : null}
        </div>
        <HealthBadge status={status} />
      </div>

      {signals && signals.length > 0 ? (
        <div className="mt-auto grid grid-cols-2 gap-x-4 gap-y-3 px-4 pt-4 pb-3">
          {signals.map((signal) => (
            <div className="min-w-0" key={signal.label}>
              <div className="flex items-center gap-1.5">
                {signal.status ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 shrink-0",
                      STATUS_DOT[signal.status]
                    )}
                  />
                ) : null}
                <span
                  className="truncate font-mono text-[10px] text-muted-foreground/70"
                  title={signal.label}
                >
                  {signal.label}
                </span>
              </div>
              <p className="mt-0.5 font-semibold text-foreground text-lg tabular-nums tracking-tight">
                {signal.value}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-auto" />
      )}

      {updatedAt ? (
        <p className="px-4 pb-3 font-mono text-[10px] text-muted-foreground/70 tabular-nums">
          {updatedAt}
        </p>
      ) : null}
    </div>
  );
};

export default HealthCard
