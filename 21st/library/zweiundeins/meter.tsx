"use client";
import * as React from "react";

// Ported from the Datastar/Rocket web component `sb-meter`
// (github.com/zweiundeins/starbase, components/meter/meter.js), MIT licensed
// by zwei und eins gmbh and starbase contributors. Same public options
// (attributes become props), same visual result and behaviour.

export interface MeterProps {
  /** Current value. */
  value?: number;
  /** Minimum. */
  min?: number;
  /** Maximum. */
  max?: number;
  /** Number of blocks. */
  segments?: number;
  /** Warning threshold, in value units. Unset, it sits at 70% of the range. */
  warn?: number;
  /** Danger threshold, in value units. Unset, it sits at 90% of the range. */
  danger?: number;
  /** Caption, and the accessible name. */
  label?: string;
  /** Unit after the value. */
  unit?: string;
  /** Show the value. */
  showValue?: boolean;
  /** Decimals shown. */
  decimals?: number;
  className?: string;
  style?: React.CSSProperties;
}

export default function Meter({
  value = 0,
  min = 0,
  max = 100,
  segments = 12,
  warn,
  danger,
  label = "",
  unit = "",
  showValue = true,
  decimals = 0,
  className = "",
  style,
}: MeterProps) {
  const clampedSegments = Math.min(40, Math.max(2, Math.round(segments)));
  const clampedDecimals = Math.min(4, Math.max(0, Math.round(decimals)));

  // The nearest block, but any value above min lights one, and only max lights them all.
  const f = (value - min) / (max - min || 1);
  const lit = Math.min(
    clampedSegments - (f < 1 ? 1 : 0),
    Math.max(f > 0 ? 1 : 0, Math.round(f * clampedSegments)),
  );

  // The cascade runs from the edge that moves: blocks light up outwards from
  // the last fill and go dark from the far end. `from` holds the previous
  // render's lit count, committed after paint, matching the original's
  // `host._lit` persisted across renders.
  const fromRef = React.useRef(lit);
  const from = fromRef.current;
  React.useLayoutEffect(() => {
    fromRef.current = lit;
  }, [lit]);

  // Unset thresholds sit at 70% and 90% of the range (an explicit prop,
  // like an explicit attribute, always wins).
  const effectiveWarn = warn ?? min + (max - min) * 0.7;
  const effectiveDanger = danger ?? min + (max - min) * 0.9;

  const s = effectiveDanger < effectiveWarn ? -1 : 1;
  const tone =
    s * (value - effectiveDanger) >= 0
      ? "danger"
      : s * (value - effectiveWarn) >= 0
        ? "warn"
        : "ok";

  const shown = `${value.toFixed(clampedDecimals)}${unit}`;

  return (
    <div
      className={`sb-meter ${className}`.trim()}
      style={style}
      role="meter"
      aria-label={label || "Meter"}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.min(max, Math.max(min, value))}
      aria-valuetext={shown}
      data-tone={tone}
    >
      {(label || showValue) && (
        <div className="head" aria-hidden="true">
          <span className="label" data-part="label">
            {label}
          </span>
          {showValue && (
            <span className="value" data-part="value">
              {shown}
            </span>
          )}
        </div>
      )}
      <div className={`bar ${tone}`} data-part="bar">
        {Array.from({ length: clampedSegments }, (_, i) => (
          <span
            key={i}
            className={`segment${i < lit ? " lit" : ""}`}
            data-part={`segment${i < lit ? " lit" : ""}`}
            style={
              {
                "--i": lit > from ? i - from : from - 1 - i,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
