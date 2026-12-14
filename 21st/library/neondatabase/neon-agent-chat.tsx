"use client"

import { ArrowDownIcon, ArrowRight01Icon, Cancel01Icon, Loading03Icon, Loading03Icon as Loading03IconToolCallChip, SentIcon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, HugeiconsIcon as HugeiconsIconMessageScroller, HugeiconsIcon as HugeiconsIconToolCallChip } from "@hugeicons/react"
import { type ChatStatus, type UIMessage } from "ai"
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react"
import * as React from "react"
import { useCallback, useEffect, useRef, useRef as useRefNeonLoader, useState, type CSSProperties, type ComponentProps, type ComponentProps as ComponentPropsEmptyState, type ComponentProps as ComponentPropsNeonLoader, type ComponentProps as ComponentPropsToolCallChip, type FormEvent, type KeyboardEvent, type ReactNode, type ReactNode as ReactNodeEmptyState } from "react"
import { Streamdown } from "streamdown"
import { cn, cn as cnButton, cn as cnEmptyState, cn as cnMarker, cn as cnMessageScroller, cn as cnNeonLoader, cn as cnToolCallChip } from "@/lib/utils"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { MessageScroller as MessageScrollerPrimitive, useMessageScroller, useMessageScrollerScrollable, useMessageScrollerVisibility } from "@shadcn/react/message-scroller"

// ---- inlined from src/components/empty-state/empty-state.tsx ----
export type EmptyStateProps = Omit<ComponentPropsEmptyState<"div">, "title"> & {
  /** One line naming what's missing, e.g. "No apps yet". */
  title: ReactNodeEmptyState;
  /** Optional supporting line explaining how the space fills. */
  description?: ReactNodeEmptyState;
  /** Replace the faded Neon mark, e.g. with an icon. */
  icon?: ReactNodeEmptyState;
  /** Optional call to action, e.g. a Button. */
  action?: ReactNodeEmptyState;
  /** Vertical breathing room. */
  size?: "sm" | "md" | "lg";
  /**
   * "panel" draws the dashed frame and stripe wash; "bare" drops both for
   * embedding inside an already-bordered surface, e.g. a chat pane.
   */
  variant?: "panel" | "bare";
};

/* ─────────────────────────────────────────────────────────
 * An intentional empty state, not an absence. Three moves
 * from the Neon identity mark the space as "waiting":
 *
 *  texture   faint 45° hairline stripes wash the panel —
 *            the same fill MetricCard draws under trends,
 *            here reading as unclaimed ground
 *  mark      the Neon mark faded to a watermark — the
 *            brand holding the space open
 *  type      one foreground line, one muted line, action
 *            last; everything else stays quiet
 * ───────────────────────────────────────────────────────── */
const SIZE_PADDING: Record<NonNullable<EmptyStateProps["size"]>, string> = {
  lg: "px-8 py-20",
  md: "px-6 py-14",
  sm: "px-4 py-8",
};

/** Official Neon mark, from the published brand SVG (viewBox 0 0 31.3 31.6). */
const NEON_MARK_PATH =
  "M31.3,0v31.6l-12.2-10.6v10.6H0V0h31.3ZM3.8,27.7h11.4v-15.2l12.2,10.8V3.8H3.8s0,23.9,0,23.9Z";

/** The Neon mark, faded into the panel like a watermark. */
const FadedMark = () => (
  <svg
    aria-hidden="true"
    className="size-5 fill-muted-foreground/30"
    viewBox="0 0 31.3 31.6"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d={NEON_MARK_PATH} />
  </svg>
);

export const EmptyState = ({
  action,
  className,
  description,
  icon,
  size = "md",
  title,
  variant = "panel",
  ...props
}: EmptyStateProps) => (
  <div
    className={cnEmptyState(
      "relative isolate flex flex-col items-center justify-center text-center",
      variant === "panel" && "rounded-lg border border-border/60 border-dashed",
      SIZE_PADDING[size],
      className
    )}
    data-slot="empty-state"
    data-variant={variant}
    {...props}
  >
    {variant === "panel" ? (
      <div
        aria-hidden="true"
        className="-z-10 absolute inset-0 bg-[repeating-linear-gradient(-45deg,var(--border)_0_1px,transparent_1px_7px)] opacity-[0.18]"
      />
    ) : null}
    <span
      aria-hidden="true"
      className="mb-3 text-muted-foreground/70 [&_svg:not([class*='size-'])]:size-5"
      data-slot="empty-state-icon"
    >
      {icon ?? <FadedMark />}
    </span>
    <p className="text-balance font-medium text-foreground text-sm">{title}</p>
    {description ? (
      <p className="mt-1.5 max-w-xs text-pretty text-muted-foreground text-xs leading-5">
        {description}
      </p>
    ) : null}
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);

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
const NEON_MARK_PATHNeonLoader =
  "M31.3,0v31.6l-12.2-10.6v10.6H0V0h31.3ZM3.8,27.7h11.4v-15.2l12.2,10.8V3.8H3.8s0,23.9,0,23.9Z";

const MARK_WIDTH = 31.3;
const MARK_HEIGHT = 31.6;

/** Default mark: the official Neon logo. */
const NEON_MARK: LoaderMark = {
  height: MARK_HEIGHT,
  path: NEON_MARK_PATHNeonLoader,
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
  const canvasRef = useRefNeonLoader<HTMLCanvasElement>(null);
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

// ---- inlined from src/components/tool-call-chip/tool-call-chip.tsx ----
export type ToolCallState = "running" | "done" | "error";

export type ToolCallChipProps = Omit<ComponentPropsToolCallChip<"span">, "children"> & {
  /** Tool name, shown in mono, e.g. "writeFile". */
  name: string;
  /** Lifecycle state of the invocation. */
  state?: ToolCallState;
  /** What the tool touched, e.g. a file path or command. */
  detail?: string;
};

/* ─────────────────────────────────────────────────────────
 * A quiet log line, not a badge: a tiny status glyph, the
 * tool name in mono, and the target dimmed after it. No
 * border, no fill — the states speak through the glyph:
 * spinner while running, a small green check when done, a
 * red cross on error. Color only ever touches the glyph.
 * ───────────────────────────────────────────────────────── */
const STATE_ICON: Record<ToolCallState, typeof Tick02Icon> = {
  done: Tick02Icon,
  error: Cancel01Icon,
  running: Loading03IconToolCallChip,
};

export const ToolCallChip = ({
  className,
  detail,
  name,
  state = "done",
  ...props
}: ToolCallChipProps) => {
  const Icon = STATE_ICON[state];

  return (
    <span
      className={cnToolCallChip(
        "inline-flex max-w-full items-center gap-2 py-0.5 font-mono text-muted-foreground text-xs",
        className
      )}
      data-slot="tool-call-chip"
      data-state={state}
      {...props}
    >
      <HugeiconsIconToolCallChip
        aria-hidden="true"
        icon={Icon}
        strokeWidth={2}
        className={cnToolCallChip(
          "size-3 shrink-0",
          state === "running" && "animate-spin text-muted-foreground/70",
          state === "done" && "text-primary",
          state === "error" && "text-destructive"
        )}
      />
      <span className="shrink-0">{name}</span>
      {detail ? (
        <span
          className="min-w-0 truncate text-muted-foreground/50"
          title={detail}
        >
          {detail}
        </span>
      ) : null}
      <span className="sr-only">{state === "running" ? "running" : state}</span>
    </span>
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

// ---- inlined from src/components/ui/marker.tsx ----
const markerVariants = cva(
  "group/marker relative flex min-h-4 w-full items-center gap-2 text-left text-sm text-muted-foreground [&_svg:not([class*='size-'])]:size-4 [a]:underline [a]:underline-offset-3 [a]:hover:text-foreground",
  {
    variants: {
      variant: {
        default: "",
        separator:
          "before:mr-1 before:h-px before:min-w-0 before:flex-1 before:bg-border after:ml-1 after:h-px after:min-w-0 after:flex-1 after:bg-border",
        border: "border-b border-border pb-2",
      },
    },
  }
)

function Marker({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"div"> & VariantProps<typeof markerVariants>) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cnMarker(markerVariants({ variant, className })),
      },
      props
    ),
    render,
    state: {
      slot: "marker",
      variant,
    },
  })
}

function MarkerIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="marker-icon"
      aria-hidden="true"
      className={cnMarker(
        "size-4 shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function MarkerContent({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="marker-content"
      className={cnMarker(
        "min-w-0 wrap-break-word group-data-[variant=separator]/marker:flex-none group-data-[variant=separator]/marker:text-center *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Marker, MarkerIcon, MarkerContent, markerVariants };

// ---- inlined from src/components/ui/message-scroller.tsx ----
function MessageScrollerProvider(
  props: React.ComponentProps<typeof MessageScrollerPrimitive.Provider>
) {
  return <MessageScrollerPrimitive.Provider {...props} />
}

function MessageScroller({
  className,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Root>) {
  return (
    <MessageScrollerPrimitive.Root
      data-slot="message-scroller"
      className={cnMessageScroller(
        "group/message-scroller relative flex size-full min-h-0 flex-col overflow-hidden",
        className
      )}
      {...props}
    />
  )
}

function MessageScrollerViewport({
  className,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Viewport>) {
  return (
    <MessageScrollerPrimitive.Viewport
      data-slot="message-scroller-viewport"
      className={cnMessageScroller(
        "size-full min-h-0 min-w-0 scroll-fade-b scrollbar-thin scrollbar-gutter-stable overflow-y-auto overscroll-contain contain-content data-autoscrolling:scrollbar-thumb-transparent data-autoscrolling:scrollbar-track-transparent",
        className
      )}
      {...props}
    />
  )
}

function MessageScrollerContent({
  className,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Content>) {
  return (
    <MessageScrollerPrimitive.Content
      data-slot="message-scroller-content"
      className={cnMessageScroller("flex h-max min-h-full flex-col gap-6", className)}
      {...props}
    />
  )
}

function MessageScrollerItem({
  className,
  scrollAnchor = false,
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Item>) {
  return (
    <MessageScrollerPrimitive.Item
      data-slot="message-scroller-item"
      scrollAnchor={scrollAnchor}
      className={cnMessageScroller(
        "min-w-0 shrink-0 [contain-intrinsic-size:auto_10rem] [content-visibility:auto]",
        className
      )}
      {...props}
    />
  )
}

function MessageScrollerButton({
  direction = "end",
  className,
  children,
  render,
  variant = "secondary",
  size = "icon-sm",
  ...props
}: React.ComponentProps<typeof MessageScrollerPrimitive.Button> &
  Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  return (
    <MessageScrollerPrimitive.Button
      data-slot="message-scroller-button"
      data-direction={direction}
      data-variant={variant}
      data-size={size}
      direction={direction}
      className={cnMessageScroller(
        "absolute inset-s-1/2 -translate-x-1/2 border-border bg-background text-foreground transition-[translate,scale,opacity] duration-200 hover:bg-muted hover:text-foreground data-[active=false]:pointer-events-none data-[active=false]:scale-95 data-[active=false]:opacity-0 data-[active=false]:duration-400 data-[active=false]:ease-[cubic-bezier(0.7,0,0.84,0)] data-[active=true]:translate-y-0 data-[active=true]:scale-100 data-[active=true]:opacity-100 data-[active=true]:ease-[cubic-bezier(0.23,1,0.32,1)] data-[direction=end]:bottom-4 data-[direction=end]:data-[active=false]:translate-y-full data-[direction=start]:top-4 data-[direction=start]:data-[active=false]:-translate-y-full rtl:translate-x-1/2 data-[direction=start]:[&_svg]:rotate-180",
        className
      )}
      render={render ?? <Button variant={variant} size={size} />}
      {...props}
    >
      {children ?? (
        <>
          <HugeiconsIconMessageScroller icon={ArrowDownIcon} strokeWidth={2} />
          <span className="sr-only">
            {direction === "end" ? "Scroll to end" : "Scroll to start"}
          </span>
        </>
      )}
    </MessageScrollerPrimitive.Button>
  )
}

export { MessageScrollerProvider, MessageScroller, MessageScrollerViewport, MessageScrollerContent, MessageScrollerItem, MessageScrollerButton, useMessageScroller, useMessageScrollerScrollable, useMessageScrollerVisibility };

/* ─────────────────────────────────────────────────────────
 * BLOCK STORYBOARD
 *
 * A full agent chat pane.
 *
 *  entrance   each new turn rises 8px on a quick spring
 *  rhythm     a reply sits tight under its prompt; turns
 *             breathe with more air between exchanges
 *  streaming  the scroller follows while pinned, backs off
 *             when the reader scrolls up, and offers a
 *             jump-to-latest button
 *  busy       the Neon mark and status line shimmer in sync
 *             "Agent is working" until tokens arrive
 *  switches   a user turn whose metadata carries a new
 *             model/effort gets a quiet "switched to"
 *             marker above it
 *  composer   flush foot of the pane: textarea on top,
 *             model controls + send below, the top border
 *             warms to primary on focus
 * ───────────────────────────────────────────────────────── */
const TURN_SPRING = {
  damping: 32,
  stiffness: 420,
  type: "spring" as const,
};

const TURN_RISE_PX = 8;

/** Rises new turns in; static under reduced motion. */
const TurnEntrance = ({ children }: { children: ReactNode }) => {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div>{children}</div>;
  }

  return (
    <m.div
      animate={{ opacity: 1, y: 0 }}
      initial={{ opacity: 0, y: TURN_RISE_PX }}
      transition={TURN_SPRING}
    >
      {children}
    </m.div>
  );
};

/** Attach to user turns via sendMessage metadata to record the controls used. */
export interface AgentChatTurnMetadata {
  /** Model id, e.g. "gpt-5-2". */
  model?: string;
  /** Display name for the marker, e.g. "GPT-5.2". Falls back to model. */
  modelName?: string;
  /** Reasoning effort used for the turn. */
  effort?: string;
}

const turnMetadata = (message: UIMessage): AgentChatTurnMetadata | null => {
  const { metadata } = message;

  if (metadata && typeof metadata === "object" && "model" in metadata) {
    return metadata as AgentChatTurnMetadata;
  }

  return null;
};

/** "switched to GPT-5.2 · high thinking" when a turn changes controls. */
const switchLabel = (
  current: AgentChatTurnMetadata,
  previous: AgentChatTurnMetadata | null
): string | null => {
  const modelChanged =
    previous !== null && current.model !== undefined
      ? current.model !== previous.model
      : false;
  const effortChanged =
    previous !== null && current.effort !== undefined
      ? current.effort !== previous.effort
      : false;

  if (!(modelChanged || effortChanged)) {
    return null;
  }

  const name = current.modelName ?? current.model ?? "";
  const effort =
    current.effort && current.effort !== "off"
      ? ` · ${current.effort} thinking`
      : "";

  return `switched to ${name}${effort}`;
};

const chipState = (state: string): ToolCallState => {
  if (state === "output-error") {
    return "error";
  }

  return state === "output-available" ? "done" : "running";
};

type Part = UIMessage["parts"][number];

/**
 * A finished turn has no running tools. History-hydrated parts don't carry
 * the live stream's state strings, so anything still "running" in a settled
 * message is actually done.
 */
const settleTools = (tools: ToolEntry[]): ToolEntry[] =>
  tools.map((tool) =>
    tool.state === "running" ? { ...tool, state: "done" } : tool
  );

export interface ToolEntry {
  detail?: string;
  name: string;
  state: ToolCallState;
}

type Segment =
  | { kind: "text"; text: string }
  | { kind: "reasoning"; text: string }
  | { kind: "tools"; tools: ToolEntry[] };

/** First string value of a tool's input, e.g. the path or command. */
const toolDetail = (part: Part): string | undefined => {
  if (!("input" in part) || typeof part.input !== "object" || !part.input) {
    return undefined;
  }

  return Object.values(part.input).find(
    (value): value is string => typeof value === "string"
  );
};

/** Fold message parts into render segments, grouping tool runs. */
const segmentParts = (parts: Part[]): Segment[] => {
  const segments: Segment[] = [];

  for (const part of parts) {
    if (part.type === "text") {
      segments.push({ kind: "text", text: part.text });
      continue;
    }

    if (part.type === "reasoning") {
      segments.push({ kind: "reasoning", text: part.text });
      continue;
    }

    let tool: ToolEntry | null = null;

    if (part.type === "dynamic-tool") {
      tool = {
        detail: toolDetail(part),
        name: part.toolName,
        state: chipState(part.state),
      };
    } else if (part.type.startsWith("tool-") && "state" in part) {
      tool = {
        detail: toolDetail(part),
        name: part.type.slice("tool-".length),
        state: chipState(String(part.state)),
      };
    }

    if (tool) {
      const last = segments.at(-1);

      if (last?.kind === "tools") {
        last.tools.push(tool);
      } else {
        segments.push({ kind: "tools", tools: [tool] });
      }
    }
  }

  return segments;
};

/* ─────────────────────────────────────────────────────
 * A run of tool calls folded into one working block: while any
 * call is live the header shimmers ("Working…") and the log is
 * open; when the run lands it collapses to a one-line receipt
 * ("n steps") the reader can reopen. The chips inside stay the
 * house log-line vocabulary.
 * ─────────────────────────────────────────────────── */
export const ToolGroup = ({
  tools,
  live = false,
}: {
  tools: ToolEntry[];
  /** The turn is still streaming — hold open across gaps between calls. */
  live?: boolean;
}) => {
  const running = tools.some((tool) => tool.state === "running");
  // "Working" for the entire live turn: between tool calls every chip is
  // momentarily settled, and folding in those gaps reads as a glitch.
  const working = live || running;
  const failed = tools.filter((tool) => tool.state === "error").length;
  // User toggle wins; otherwise open while working, closed at rest.
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const open = userOpen ?? working;

  const summary = working
    ? "Working…"
    : `${tools.length} step${tools.length === 1 ? "" : "s"}${failed > 0 ? ` · ${failed} failed` : ""}`;

  return (
    <div
      className="border-border/60 border-l-2 pl-2.5"
      data-slot="tool-group"
      data-state={working ? "working" : "done"}
    >
      <button
        aria-expanded={open}
        className="group inline-flex items-center gap-1 py-0.5 text-muted-foreground text-xs transition-colors hover:text-foreground"
        onClick={() => setUserOpen(!open)}
        type="button"
      >
        <HugeiconsIcon
          aria-hidden
          icon={ArrowRight01Icon}
          strokeWidth={2}
          className={cn(
            "size-3 transition-transform duration-200 motion-reduce:transition-none",
            open && "rotate-90"
          )}
        />
        {working ? (
          <span className="shimmer shimmer-duration-2400">{summary}</span>
        ) : (
          <span>{summary}</span>
        )}
      </button>
      {open && (
        <div className="mt-1 flex flex-col items-start gap-1 pb-0.5">
          {tools.map((tool, toolIndex) => (
            <ToolCallChip
              detail={tool.detail}
              key={`${tool.name}-${toolIndex.toString()}`}
              name={tool.name}
              state={tool.state}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/** Explicit markdown styling — no typography plugin required. */
const MARKDOWN_CLASS = cn(
  "text-sm leading-relaxed",
  "[&_p]:my-2 first:[&_p]:mt-0 last:[&_p]:mb-0",
  "[&_h1]:mt-4 [&_h1]:mb-2 [&_h1]:font-semibold [&_h1]:text-base",
  "[&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:font-semibold [&_h2]:text-sm",
  "[&_h3]:mt-3 [&_h3]:mb-1.5 [&_h3]:font-medium [&_h3]:text-sm",
  "[&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-0.5",
  "[&_code]:bg-muted/60 [&_code]:px-1 [&_code]:py-px [&_code]:font-mono [&_code]:text-[0.85em]",
  "[&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-border/60 [&_pre]:bg-muted/30 [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2",
  "[&_blockquote]:my-2 [&_blockquote]:border-border/60 [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground",
  "[&_strong]:font-semibold"
);

export type ChatMessageProps = Omit<ComponentProps<"div">, "children"> & {
  message: UIMessage;
  /**
   * The turn is still streaming: tool groups hold open for the whole run
   * instead of folding in the gaps between calls.
   */
  isLive?: boolean;
};

/** One conversation turn: user bubble or agent markdown with tool chips. */
export const ChatMessage = ({
  className,
  message,
  isLive = false,
  ...props
}: ChatMessageProps) => {
  if (message.role === "user") {
    const text = message.parts
      .map((part) => (part.type === "text" ? part.text : ""))
      .join("");

    return (
      <div
        className={cn("flex justify-end", className)}
        data-role="user"
        {...props}
      >
        <div className="max-w-[85%] whitespace-pre-wrap bg-primary px-3 py-2 text-primary-foreground text-sm">
          {text}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("space-y-2.5", className)}
      data-role="assistant"
      {...props}
    >
      {segmentParts(message.parts).map((segment, index) => {
        const key = `${message.id}-${index.toString()}`;

        if (segment.kind === "reasoning") {
          return (
            <p
              className="border-border/60 border-l-2 pl-2.5 text-muted-foreground/80 text-xs leading-relaxed"
              key={key}
            >
              {segment.text}
            </p>
          );
        }

        if (segment.kind === "tools") {
          const tools = isLive ? segment.tools : settleTools(segment.tools);
          // One call is a log line, not a folder.
          if (tools.length === 1 && tools[0]) {
            return (
              <div className="border-border/60 border-l-2 pl-2.5" key={key}>
                <ToolCallChip
                  detail={tools[0].detail}
                  name={tools[0].name}
                  state={tools[0].state}
                />
              </div>
            );
          }
          return <ToolGroup key={key} live={isLive} tools={tools} />;
        }

        return (
          <div className={MARKDOWN_CLASS} key={key}>
            <Streamdown>{segment.text}</Streamdown>
          </div>
        );
      })}
    </div>
  );
};

const autoGrow = (event: FormEvent<HTMLTextAreaElement>) => {
  const textarea = event.currentTarget;
  textarea.style.height = "auto";
  textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
};

export interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
  busy?: boolean;
  placeholder?: string;
  /** Slot at the left of the composer's control row, e.g. ThinkingModelSelect. */
  controls?: ReactNode;
  className?: string;
}

/** Composer: auto-growing textarea, controls slot, and a send action. */
export const ChatInput = ({
  busy = false,
  className,
  controls,
  disabled = false,
  onSend,
  placeholder = "Describe a change…",
}: ChatInputProps) => {
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const submit = useCallback(() => {
    const trimmed = text.trim();

    if (!trimmed || busy || disabled) {
      return;
    }

    onSend(trimmed);
    setText("");

    const textarea = textareaRef.current;

    if (textarea) {
      textarea.style.height = "auto";
      textarea.focus();
    }
  }, [busy, disabled, onSend, text]);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div
      className={cn(
        "border-border/60 border-t bg-card transition-colors focus-within:border-primary/50",
        disabled && "opacity-60",
        className
      )}
      data-slot="chat-input"
    >
      <textarea
        aria-label="Message the agent"
        className="block max-h-40 w-full resize-none bg-transparent px-3.5 pt-3 pb-1.5 text-base outline-none placeholder:text-muted-foreground sm:text-sm"
        disabled={disabled}
        onChange={(event) => setText(event.target.value)}
        onInput={autoGrow}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        ref={textareaRef}
        rows={1}
        value={text}
      />
      <div className="flex items-end justify-between gap-2 px-2.5 pb-2.5">
        <div className="flex min-w-0 items-center gap-2">{controls}</div>
        <Button
          aria-label={busy ? "Waiting for the agent" : "Send message"}
          className="shrink-0"
          disabled={disabled || busy || text.trim().length === 0}
          onClick={submit}
          size="icon-sm"
        >
          {busy ? (
            <HugeiconsIcon
              className="animate-spin"
              icon={Loading03Icon}
              strokeWidth={2}
            />
          ) : (
            <HugeiconsIcon icon={SentIcon} strokeWidth={2} />
          )}
        </Button>
      </div>
    </div>
  );
};

const DefaultEmptyState = () => (
  <EmptyState
    className="h-full py-10"
    description="Describe a feature and the agent edits the live app, database included."
    title="Start building"
  />
);

export type ChatWorkingIndicatorProps = ComponentProps<"div"> & {
  /** Status line beside the resolving Neon mark. */
  label?: string;
};

/** The busy row: the Neon mark and a status line sharing one shimmer sweep. */
export const ChatWorkingIndicator = ({
  className,
  label = "Agent is working\u2026",
  ...props
}: ChatWorkingIndicatorProps) => (
  <div
    aria-live="polite"
    className={cn(
      "flex items-center gap-2 text-muted-foreground text-xs",
      className
    )}
    data-slot="chat-working-indicator"
    {...props}
  >
    <NeonMarkShimmer className="text-primary" size={14} />
    <span className="shimmer">{label}</span>
  </div>
);

export type AgentChatProps = Omit<ComponentProps<"div">, "children"> & {
  messages: UIMessage[];
  /** useChat status: "submitted" | "streaming" | "ready" | "error". */
  status: ChatStatus;
  onSend: (text: string) => void;
  /** Disable the composer, e.g. while an environment provisions. */
  disabled?: boolean;
  placeholder?: string;
  /** Rendered while the conversation is empty. */
  emptyState?: ReactNode;
  /** Slot at the left of the composer's control row. */
  controls?: ReactNode;
  /**
   * The controls currently selected in the composer. When they differ from
   * the last sent turn's metadata, a "switched to" marker previews at the
   * end of the timeline immediately.
   */
  activeControls?: AgentChatTurnMetadata;
  /** Shown in the error state; called to resend the last message. */
  onRetry?: () => void;
};

export const AgentChat = ({
  activeControls,
  className,
  controls,
  disabled = false,
  emptyState,
  messages,
  onRetry,
  onSend,
  placeholder,
  status,
  ...props
}: AgentChatProps) => {
  const busy = status === "submitted" || status === "streaming";
  const lastUserIndex = messages.findLastIndex(
    (message) => message.role === "user"
  );
  const lastUserMetadata =
    lastUserIndex !== -1 && messages[lastUserIndex]
      ? turnMetadata(messages[lastUserIndex])
      : null;
  const pendingSwitch =
    activeControls && lastUserMetadata
      ? switchLabel(activeControls, lastUserMetadata)
      : null;

  return (
    <LazyMotion features={domAnimation} strict>
      <div
        className={cn("flex min-h-0 flex-col", className)}
        data-slot="agent-chat"
        {...props}
      >
        <MessageScrollerProvider autoScroll defaultScrollPosition="end">
          <MessageScroller className="relative min-h-0 flex-1">
            <MessageScrollerViewport className="neon-scroll-fade h-full">
              <MessageScrollerContent className="p-4">
                {messages.length === 0 && (emptyState ?? <DefaultEmptyState />)}
                {messages.map((message, index) => {
                  let marker: string | null = null;

                  if (message.role === "user") {
                    const metadata = turnMetadata(message);
                    const previous = messages
                      .slice(0, index)
                      .findLast((entry) => entry.role === "user");

                    if (metadata) {
                      marker = switchLabel(
                        metadata,
                        previous ? turnMetadata(previous) : null
                      );
                    }
                  }

                  return (
                    <MessageScrollerItem
                      className={cn(
                        message.role === "user"
                          ? "mt-6 first:mt-0"
                          : "mt-3 first:mt-0"
                      )}
                      key={message.id}
                      scrollAnchor={index === lastUserIndex}
                    >
                      <TurnEntrance>
                        {marker ? (
                          <Marker className="mb-3" variant="separator">
                            <MarkerContent className="font-mono text-[10px]">
                              {marker}
                            </MarkerContent>
                          </Marker>
                        ) : null}
                        <ChatMessage
                          isLive={busy && index === messages.length - 1}
                          message={message}
                        />
                      </TurnEntrance>
                    </MessageScrollerItem>
                  );
                })}
                {status === "submitted" && (
                  <ChatWorkingIndicator className="mt-3" />
                )}
                {pendingSwitch && !busy ? (
                  <TurnEntrance>
                    <Marker
                      aria-live="polite"
                      className="mt-3"
                      variant="separator"
                    >
                      <MarkerContent className="font-mono text-[10px]">
                        {pendingSwitch}
                      </MarkerContent>
                    </Marker>
                  </TurnEntrance>
                ) : null}
                {status === "error" && (
                  <div
                    className="mt-3 flex items-center justify-between gap-3 rounded-md border border-destructive/20 bg-destructive/[0.045] px-3 py-2"
                    role="alert"
                  >
                    <p className="text-destructive text-xs">
                      The agent hit an error. Your message wasn’t lost.
                    </p>
                    {onRetry ? (
                      <button
                        className="shrink-0 rounded-sm border border-border/60 px-2 py-1 text-foreground text-xs transition-colors hover:border-border"
                        onClick={onRetry}
                        type="button"
                      >
                        Retry
                      </button>
                    ) : null}
                  </div>
                )}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton className="-translate-x-1/2 absolute bottom-3 left-1/2" />
          </MessageScroller>
        </MessageScrollerProvider>

        <ChatInput
          busy={busy}
          className="shrink-0"
          controls={controls}
          disabled={disabled}
          onSend={onSend}
          placeholder={placeholder}
        />
      </div>
    </LazyMotion>
  );
};

export default AgentChat
