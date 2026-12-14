import * as React from "react";

export type PlayState = "running" | "paused";
/** How a rotating spinner moves through each turn. */
export type Easing = "linear" | "ease-in-out" | "stacked";
/** How the ends of a stroke are drawn. */
export type Cap = "round" | "flat";

/** Props the Arc spinner accepts. Extra attributes land on the root `<span>`. */
export interface ArcProps extends Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  "color"
> {
  /** Width and height in pixels. Defaults to `20`. */
  size?: number;
  /** Any CSS color. Defaults to `currentColor`. */
  color?: string;
  /** Length of one loop in milliseconds. Defaults to `800`. */
  duration?: number;
  /** Pauses or resumes the animation. Defaults to `running`. */
  playState?: PlayState;
  /** How it moves through each turn. Defaults to `linear`. */
  easing?: Easing;
  /** How the ends of the stroke are drawn. Defaults to `round`. */
  cap?: Cap;
}

const DEFAULT_SIZE = 20;
/** Default loop length of the arc spinner, in milliseconds. */
const DEFAULT_DURATION = 800;

/**
 * A single open stroke rotating in a circle.
 * Ported from loadsv (Svelte) by Pedro Lunet - https://loadsv.pedrolu.net
 */
export default function Arc({
  size = DEFAULT_SIZE,
  color,
  duration,
  playState,
  easing = "linear",
  cap = "round",
  className,
  style,
  ...rest
}: ArcProps) {
  const classes = ["lsv", "lsv-arc", className].filter(Boolean).join(" ");

  return (
    <span
      aria-hidden="true"
      {...rest}
      className={classes}
      style={{
        ["--lsv-size" as any]: `${size}px`,
        ["--_duration" as any]:
          duration === undefined
            ? `var(--lsv-duration, ${DEFAULT_DURATION}ms)`
            : `${duration}ms`,
        ["--_play-state" as any]: playState ?? "var(--lsv-play-state, running)",
        color,
        ...style,
      }}
    >
      <svg viewBox="0 0 24 24" fill="none" data-easing={easing}>
        <circle
          cx="12"
          cy="12"
          r="9.5"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="15 60"
          strokeLinecap={cap === "round" ? "round" : "butt"}
        />
      </svg>
    </span>
  );
}
