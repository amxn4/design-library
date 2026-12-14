"use client";

import * as React from "react";
import type { ChartDefinition } from "@tanstack/charts/react";
import { Chart as TanStackChart } from "@tanstack/charts/react";
import {
  Chart as TanStackTooltipChart,
  type ChartTooltipBodyRenderContext,
} from "@tanstack/charts/react/tooltip";

/**
 * Runs once the returned ref's element scrolls into view; a React port of Sina UI's
 * `{@attach inView(fn)}` Svelte attachment (src/lib/ui/in-view.ts), used here to defer mounting
 * the live chart until it's on screen so its entrance animation is seen.
 */
function useInView(options: IntersectionObserverInit = {}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = React.useState(false);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      setInView(true);
    }, options);
    io.observe(node);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { ref, inView };
}

export interface ChartProps<TDatum = unknown> {
  /** Shown above the chart and read as its name. */
  title: string;
  /** One sentence on what it shows or the takeaway; shown and read with it. */
  description?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  definition: ChartDefinition<TDatum, any, any>;
  /** Width ÷ height; the space is reserved before the chart draws, so nothing shifts. */
  aspectRatio?: number;
  height?: number;
  /** Drawn in the middle of the plot: a donut's total, a gauge's reading. */
  center?: React.ReactNode;
  /** Your own tooltip content, in place of the standard one. */
  tooltipBody?: (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    context: ChartTooltipBodyRenderContext<TDatum, any, any>,
  ) => React.ReactNode;
  className?: string;
}

/**
 * Chart — a themed card around TanStack Charts: a title and one-line takeaway, a plot that draws
 * itself in (bars grow, lines draw, slices sweep) the first time it's scrolled into view, and an
 * optional center overlay or custom tooltip body.
 *
 * Ported from Sina UI's Chart.svelte (Svelte 5) at github.com/ebnsina/sinaui, MIT licensed,
 * by ebnsina. The original wires TanStack Charts' low-level, Svelte-only renderer adapter by
 * hand (manual prerender/mount/update/destroy); this port uses the library's own official React
 * adapter (`@tanstack/charts/react`) to the same end, keeping the original markup, class names,
 * CSS custom properties and copy.
 */
export default function Chart<TDatum = unknown>({
  title,
  description,
  definition,
  aspectRatio = 16 / 9,
  height,
  center,
  tooltipBody,
  className,
}: ChartProps<TDatum>) {
  const reactId = React.useId();
  const id = reactId.replace(/[^a-zA-Z0-9_-]/g, "");
  // Charts further down the page wait until they're scrolled to, so their entrance is seen.
  const { ref: surfaceRef, inView } = useInView({ threshold: 0.3 });

  const commonProps = {
    definition,
    ariaLabel: title,
    ariaDescription: description,
    aspectRatio,
    height,
    idPrefix: `ts-chart-${id}`,
  };

  return (
    <figure
      className={["chart", className].filter(Boolean).join(" ")}
      aria-labelledby={`${reactId}-title`}
    >
      <figcaption>
        <span id={`${reactId}-title`} className="title">
          {title}
        </span>
        {description ? (
          <span className="description">{description}</span>
        ) : null}
      </figcaption>
      <div
        className={["plot", inView && "live"].filter(Boolean).join(" ")}
        style={{
          aspectRatio: height ? undefined : aspectRatio,
          blockSize: height ? `${height}px` : undefined,
        }}
      >
        <div ref={surfaceRef} className="ts-chart-surface surface">
          {inView ? (
            tooltipBody ? (
              <TanStackTooltipChart
                {...commonProps}
                renderTooltipBody={tooltipBody}
              />
            ) : (
              <TanStackChart {...commonProps} />
            )
          ) : null}
        </div>
        {center ? <div className="center">{center}</div> : null}
      </div>
    </figure>
  );
}
