/**
 * Progress - a linear determinate/indeterminate bar, plus a circular Spinner.
 *
 * <Progress value={0..100} /> fills an accent bar; omit `value` (or pass
 * `indeterminate`) for a looping sweep when the amount is unknown. <Spinner /> is
 * a rotating accent ring for inline "loading" states.
 *
 * Colour comes from --progress-accent / --progress-track CSS variables (set in
 * global.css for light + dark) instead of the original kit's private
 * @rukin/tokens package, which is workspace-only and not published to npm.
 * The radius + the two keyframes used here are otherwise identical to the
 * source (packages/ui/src/Progress.tsx + styles.ts in alexander-rukin/ui-kit).
 *
 * Accessibility: the bar is role="progressbar" with aria-valuemin/max/now (absent
 * when indeterminate); the spinner is role="status" with an aria-label. Animation
 * is disabled under prefers-reduced-motion (see global.css).
 */
import type { CSSProperties } from "react";

// radius.pill from the kit's design tokens (packages/tokens/tokens/primitive/dimension.json).
const PILL_RADIUS = "999px";

// The two keyframes Progress/Spinner use, verbatim from the kit's shared
// styles.ts (these two are hardcoded strings there, not templated from tokens).
const keyframes = `
  @keyframes spin { to { transform: rotate(360deg) } }
  @keyframes progressSlide { from { left: -40% } to { left: 100% } }
`;

const ANIM = {
  spin: "spin 0.7s linear infinite",
  progressSlide: "progressSlide 1.1s cubic-bezier(0.4, 0, 0.2, 1) infinite",
};

export type ProgressProps = {
  /** 0-100. Omit (or set indeterminate) for the looping sweep. */
  value?: number;
  indeterminate?: boolean;
  /** Bar thickness in px (default 8). */
  height?: number;
  /** Accessible label. */
  ariaLabel?: string;
  style?: CSSProperties;
};

export function Progress({
  value,
  indeterminate,
  height = 8,
  ariaLabel = "Progress",
  style,
}: ProgressProps) {
  const isIndeterminate = indeterminate || value === undefined;
  const pct = Math.max(0, Math.min(100, value ?? 0));

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={isIndeterminate ? undefined : 0}
      aria-valuemax={isIndeterminate ? undefined : 100}
      aria-valuenow={isIndeterminate ? undefined : Math.round(pct)}
      style={{
        position: "relative",
        width: "100%",
        height,
        borderRadius: PILL_RADIUS,
        background: "var(--progress-track)",
        overflow: "hidden",
        ...style,
      }}
    >
      <style>{keyframes}</style>
      {isIndeterminate ? (
        <span
          data-anim="true"
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: "40%",
            borderRadius: PILL_RADIUS,
            background: "var(--progress-accent)",
            animation: ANIM.progressSlide,
          }}
        />
      ) : (
        <span
          style={{
            display: "block",
            width: `${pct}%`,
            height: "100%",
            borderRadius: PILL_RADIUS,
            background: "var(--progress-accent)",
            transition: "width .3s ease",
          }}
        />
      )}
    </div>
  );
}

export type SpinnerProps = {
  /** Diameter in px (default 24). */
  size?: number;
  /** Ring thickness in px (default size/8). */
  thickness?: number;
  /** Ring colour; defaults to the theme accent. */
  color?: string;
  ariaLabel?: string;
  style?: CSSProperties;
};

export function Spinner({
  size = 24,
  thickness,
  color,
  ariaLabel = "Loading",
  style,
}: SpinnerProps) {
  const bw = thickness ?? Math.max(2, Math.round(size / 8));
  return (
    <span
      role="status"
      aria-label={ariaLabel}
      style={{ display: "inline-flex", ...style }}
    >
      <style>{keyframes}</style>
      <span
        data-anim="true"
        style={{
          display: "block",
          width: size,
          height: size,
          borderRadius: PILL_RADIUS,
          border: `${bw}px solid var(--progress-track)`,
          borderTopColor: color ?? "var(--progress-accent)",
          animation: ANIM.spin,
        }}
      />
    </span>
  );
}

export default Progress;
