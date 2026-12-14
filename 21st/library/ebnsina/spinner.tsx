import * as React from "react";

export interface SpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Diameter in px. */
  size?: number;
  /** What's loading ("Loading manuscripts"). Without it the spinner is decoration beside your own text. */
  label?: string;
  /** ms before it appears, so quick loads never flash it. */
  delay?: number;
}

// Indeterminate progress, as React Aria's ProgressCircle: no value, just a name.
export default function Spinner({
  size = 16,
  label,
  delay = 0,
  className,
  style,
  ...props
}: SpinnerProps) {
  return (
    <span
      className={["spinner", className].filter(Boolean).join(" ")}
      role={label ? "progressbar" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : "true"}
      style={
        {
          ...style,
          "--size": `${size}px`,
          "--delay": `${delay}ms`,
        } as React.CSSProperties
      }
      {...props}
    />
  );
}
