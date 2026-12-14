"use client";

import * as React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// Ported to React from the Starbase (zweiundeins) web component `sb-sparkline`
// (components/sparkline/sparkline.js, MIT licence). Same public options, same
// canvas paint algorithm and the same colour tokens; no features added.

const H = 24;

export type SparklineTone = "brand" | "ok" | "warn" | "danger" | "accent";

export interface SparklineProps {
  /** Initial data points. */
  values?: number[];
  /** Push mode: every change appends a point. */
  value?: number;
  /** Points kept (older ones scroll off). Clamped 4-200. */
  length?: number;
  /** auto fits the data; fixed uses min and max. */
  scale?: "auto" | "fixed";
  /** Bottom of the fixed scale. */
  min?: number;
  /** Top of the fixed scale. */
  max?: number;
  /** Line colour (theme token). */
  tone?: SparklineTone;
  /** Show the latest value next to the line. */
  showValue?: boolean;
  /** Unit after the shown value. */
  unit?: string;
  /** Decimals of the shown value. Clamped 0-4. */
  decimals?: number;
  /** What the chart shows, named first in its accessible label. */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

const TONE_VAR: Record<SparklineTone, string> = {
  brand: "var(--sb-brand-light, #B09AFF)",
  ok: "var(--sb-ok, #6EF59A)",
  warn: "var(--sb-warn, #F5C451)",
  danger: "var(--sb-danger, #F2777A)",
  accent: "var(--sb-accent, #65BFFF)",
};

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

function trim(arr: number[], length: number) {
  return arr.length > length ? arr.slice(arr.length - length) : arr;
}

// Sparkline — a tiny stepped pixel chart that grows with every pushed value.
export default function Sparkline({
  values = [],
  value,
  length = 40,
  scale = "auto",
  min = 0,
  max = 100,
  tone = "brand",
  showValue = false,
  unit = "",
  decimals = 0,
  label = "",
  className,
  style,
}: SparklineProps) {
  const kept = clamp(length, 4, 200);
  const dec = clamp(decimals, 0, 4);

  const [data, setData] = useState<number[]>(() => trim([...values], kept));
  const servedRef = useRef<number | undefined>(undefined);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Push mode: every change of `value` appends a point. A starting `value`
  // is the latest point, after any history in `values`.
  useEffect(() => {
    if (value === undefined || !Number.isFinite(value)) return;
    if (servedRef.current !== undefined && value === servedRef.current) return;
    servedRef.current = value;
    setData((d) => (value === d[d.length - 1] ? d : trim([...d, value], kept)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // Keep only the last `length` points when `length` shrinks.
  useEffect(() => {
    setData((d) => trim(d, kept));
  }, [kept]);

  const fmt = useCallback(
    (v: number) => Number(v).toFixed(dec) + unit,
    [dec, unit],
  );

  const paint = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const n = data.length;
    // Setting .width resets the bitmap (clears any previous paint).
    const w = (c.width = Math.round((H * c.clientWidth) / c.clientHeight) || H);
    ctx.fillStyle = getComputedStyle(c).color;
    let lo = min;
    let hi = max;
    if (scale === "auto" && n) {
      lo = Math.min(...data);
      hi = Math.max(...data);
      if (hi - lo < 1e-9) {
        lo -= 1;
        hi += 1;
      }
    }
    let px = 0;
    let py: number | undefined;
    data.forEach((v, i) => {
      // Fewer than `length` points spread across the width; once full, the
      // line scrolls with the newest point at the right.
      const x = 1 + Math.round((i * (w - 3)) / Math.max(1, n - 1));
      const y = Math.round(
        H - 3 - ((clamp(v, lo, hi) - lo) / (hi - lo || 1)) * (H - 4),
      );
      py ??= y;
      ctx.globalAlpha = 0.18;
      ctx.fillRect(px + 1, py + 1, x - px, H); // area under the step
      ctx.globalAlpha = 1;
      ctx.fillRect(px + 1, py, x - px, 1); // step: flat…
      ctx.fillRect(x, Math.min(py, y), 1, Math.abs(py - y) + 1); // …then vertical
      px = x;
      py = y;
    });
    if (n && py !== undefined) ctx.fillRect(px - 1, py - 1, 3, 3);
  }, [data, min, max, scale]);

  useEffect(() => {
    paint();
  }, [paint]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ro = new ResizeObserver(() => paint());
    ro.observe(c);
    return () => ro.disconnect();
  }, [paint]);

  const n = data.length;
  const latest = n ? fmt(data[n - 1]) : "";
  const accessibleLabel = useMemo(() => {
    const prefix = label ? label + ": " : "";
    if (!n) return prefix + "No data yet";
    return (
      prefix +
      `Trend of ${n} points: latest ${latest}, low ${fmt(Math.min(...data))}, high ${fmt(Math.max(...data))}`
    );
  }, [label, n, latest, data, fmt]);

  return (
    <div
      className={className}
      style={
        {
          display: "inline-flex",
          alignItems: "center",
          gap: "0.75rem",
          width: "var(--sb-sparkline-width, 12rem)",
          maxWidth: "100%",
          verticalAlign: "middle",
          ["--_c" as any]: TONE_VAR[tone],
          ...style,
        } as React.CSSProperties
      }
    >
      <canvas
        ref={canvasRef}
        height={H}
        role="img"
        aria-label={accessibleLabel}
        onTransitionEnd={paint}
        style={{
          flex: 1,
          minWidth: 0,
          height: "var(--sb-sparkline-height, 2.25rem)",
          imageRendering: "pixelated",
          color: "var(--_c)",
          transition: "color 1ms",
        }}
      />
      <span
        aria-hidden="true"
        style={{
          display: showValue ? undefined : "none",
          color: "var(--sb-text-1, #F3F4FA)",
          fontVariantNumeric: "tabular-nums",
          fontWeight: 700,
          fontSize: "0.875rem",
          whiteSpace: "nowrap",
        }}
      >
        {latest}
      </span>
    </div>
  );
}
