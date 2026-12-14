import { type ComponentPropsWithoutRef, type ReactNode } from "react"
import { cn } from "@/lib/utils"

// ---- inlined from src/lib/material.ts ----
/**
 * Surface material of a glass-capable component.
 *
 * The default theme is solid. Glass is opt-in: it applies inside a
 * `data-glass="on"` scope, either on the root (`<html data-glass="on">`) or on
 * one surface. GlassCard, GlassPanel, GlassProgress and LiquidGlass set that
 * attribute on their own root when `material` is `"glass"`, so they stay glass
 * on any page.
 *
 * - `"glass"` (default): inside a glass scope, the page background at the glass
 *   opacity, a backdrop blur, a hairline border and a top highlight
 *   (`vllnt-glass*` classes). Outside a scope the same classes draw the solid
 *   material.
 * - `"solid"`: the `vllnt/material/solid` values (opaque card tint, border
 *   colour hairline, no blur). A solid element makes its whole subtree solid.
 *
 * The browser and the app also switch glass to solid without this prop:
 * `prefers-reduced-transparency`, `prefers-contrast: more`, `forced-colors`,
 * no `backdrop-filter` support and `html[data-glass="off"]`.
 */
export type Material = "glass" | "solid";

/** The `material` prop every glass-capable component accepts. */
export type MaterialProps = {
  /** Surface material. Defaults to `"glass"`, which is glass inside a glass scope and solid elsewhere; `"solid"` opts out of glass. */
  material?: Material;
};

// ---- inlined from reg/sticky-metric/vllnt-resolve-labels.ts ----
/**
 * Merges caller overrides over their defaults, one key at a time. A key the
 * caller sets to `undefined` (or `null`) keeps its default, where an object
 * spread would erase it, for example leaving an empty accessible name. Fits
 * any per-key defaults: labels, icons, or a look of class strings.
 *
 * @param defaults - Every key, with its default value.
 * @param labels - Optional overrides from the caller.
 * @returns The defaults with each set override applied.
 *
 * @example
 * ```ts
 * resolveLabels({ stop: "Stop" }, { stop: undefined }); // { stop: "Stop" }
 * ```
 *
 * @public
 */
export function resolveLabels<TLabels extends object>(
  defaults: NoInfer<Readonly<Required<TLabels>>>,
  labels?: TLabels,
): Required<TLabels> {
  const overrides = Object.entries(labels ?? {}).filter(
    ([, value]) => value !== undefined && value !== null,
  );
  return { ...defaults, ...Object.fromEntries(overrides) };
}

/**
 * Tone of the metric — drives the dot color.
 *
 * Prefer `"warning"`. The older `"warn"` still renders the same tone.
 *
 * @public
 */
export type StickyMetricTone =
  | "danger"
  | "neutral"
  | "success"
  | "warn"
  | "warning";

/**
 * Anchor corner relative to the canvas object the metric sticks to.
 *
 * @public
 */
export type StickyMetricAnchor =
  | "bottom-left"
  | "bottom-right"
  | "top-left"
  | "top-right";

const TONE_DOT: Record<StickyMetricTone, string> = {
  danger: "bg-red-500",
  neutral: "bg-muted-foreground",
  success: "bg-emerald-500",
  warn: "bg-amber-500",
  warning: "bg-amber-500",
};

const ANCHOR_OFFSET: Record<StickyMetricAnchor, { transform: string }> = {
  "bottom-left": { transform: "translate(-100%, 100%)" },
  "bottom-right": { transform: "translate(0%, 100%)" },
  "top-left": { transform: "translate(-100%, -100%)" },
  "top-right": { transform: "translate(0%, -100%)" },
};

/**
 * Localizable strings.
 *
 * @public
 */
export type StickyMetricLabels = {
  /** Aria-label override. Defaults to `"Sticky metric"`. */
  region?: string;
};

const DEFAULT_LABELS = {
  region: "Sticky metric",
} as const satisfies Required<StickyMetricLabels>;

/**
 * Props for {@link StickyMetric}.
 *
 * @public
 */
export type StickyMetricProps = {
  /** Anchor corner. Defaults to `"top-right"`. */
  anchor?: StickyMetricAnchor;
  /** Optional secondary slot rendered after the value (delta, unit). */
  detail?: ReactNode;
  /** Short metric label (e.g. `"errs/min"`). */
  label: ReactNode;
  /** Localizable strings. */
  labels?: StickyMetricLabels;
  /** Tone for the leading dot. Defaults to `"neutral"`. */
  tone?: StickyMetricTone;
  /** Display value (already formatted by host). */
  value: ReactNode;
  /** Anchor X in canvas pixels. */
  x: number;
  /** Anchor Y in canvas pixels. */
  y: number;
} & MaterialProps &
  ComponentPropsWithoutRef<"div">;

/**
 * Pinned metric pill that sticks to a canvas object's corner. Use to
 * overlay a single live value (errors / min, p95 latency, queue depth)
 * on a runtime object without consuming card real-estate. Pure
 * presentation; the host computes the anchor coords from the object's
 * bounding box and the value from the runtime stream.
 *
 * The wrapper is `pointer-events: none` — host gestures pass through.
 *
 * @example
 * ```tsx
 * <div className="relative h-screen w-screen">
 *   <Canvas />
 *   <StickyMetric
 *     x={420} y={180}
 *     anchor="top-right"
 *     label="errs / min"
 *     value="14"
 *     tone="danger"
 *   />
 * </div>
 * ```
 *
 * @public
 */
export const StickyMetric = /* @__PURE__ */ named(
  "StickyMetric",
  ({
    ref,
    ...props
  }: StickyMetricProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const {
      anchor = "top-right",
      className,
      detail,
      label,
      labels,
      material = "glass",
      tone = "neutral",
      value,
      x,
      y,
      ...rest
    } = props;
    const resolvedLabels = resolveLabels(DEFAULT_LABELS, labels);
    return (
      <div
        aria-label={resolvedLabels.region}
        className={cn(
          "vllnt-glass vllnt-glass-dense pointer-events-none absolute z-20 inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px]",
          className,
        )}
        data-material={material}
        data-sticky-anchor={anchor}
        data-sticky-metric
        data-sticky-tone={tone}
        ref={ref}
        role="status"
        style={{
          left: x,
          top: y,
          transform: ANCHOR_OFFSET[anchor].transform,
        }}
        {...rest}
      >
        <span
          aria-hidden="true"
          className={cn("size-1.5 rounded-full", TONE_DOT[tone])}
          data-sticky-metric-dot
        />
        <span className="font-medium text-muted-foreground">{label}</span>
        <span className="font-semibold text-foreground">{value}</span>
        {detail ? (
          <span
            className="text-[10px] text-muted-foreground"
            data-sticky-metric-detail
          >
            {detail}
          </span>
        ) : null}
      </div>
    );
  },
);

function named<TComponent extends object>(
  displayName: string,
  component: TComponent,
): TComponent & { displayName: string };
function named<TComponent extends object, TStatics extends object>(
  displayName: string,
  component: TComponent,
  statics: () => TStatics,
): TComponent & TStatics & { displayName: string };
function named(
  displayName: string,
  component: object,
  statics?: () => object,
): object {
  return Object.assign(component, statics?.(), { displayName });
}

export default StickyMetric
