export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps {
  /** What is being waited for. Default "Loading". */
  label?: string;
  size?: SpinnerSize;
}

/**
 * Busy, with no amount to report. A status with a name: without the role a
 * spinner is only a picture. Track and arc are glyphs — masks of an SVG
 * circle — so the ring's centre is the viewBox's and does not wobble under
 * rotation at a fractional pixel ratio, which a border ring does.
 *
 * Faithful port of GGary's Spinner (github.com/keshon/ggary, MIT, by
 * Innokentiy Sokolov): the original splits this across a headless
 * `connect()` + anatomy in `@ggary/core/spinner`, a React prop normalizer in
 * `@ggary/core`, and glyph/theme CSS in `@ggary/structure` +
 * `@ggary/theme-ggarry` / `@ggary/icons` — none published to npm. Resolved
 * here into one self-contained component with the same DOM contract
 * (data-scope/data-part, role=status, aria-label, data-size), same API and
 * same visual result; styling lives in global.css.
 */
export default function Spinner({
  label = "Loading",
  size = "md",
}: SpinnerProps) {
  return (
    <span
      data-scope="spinner"
      data-part="root"
      role="status"
      aria-label={label}
      data-size={size}
    >
      <span
        data-scope="spinner"
        data-part="track"
        data-icon="spinner-track"
        aria-hidden="true"
      />
      <span
        data-scope="spinner"
        data-part="arc"
        data-icon="spinner-arc"
        aria-hidden="true"
      />
    </span>
  );
}
