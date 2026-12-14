// WunderUI Motion (MIT) — https://wunderui.com/motion/spinner/converge
// Four points falling inward and back out. Each dot carries its own rotation,
// so the group never spins as a whole. Needs the .wm-converge rules (index.css).
import type { ComponentProps, CSSProperties } from "react"

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ")
}

type ConvergeSpinnerProps = Omit<ComponentProps<"span">, "children"> & {
  /** Accessible name announced to screen readers. */
  label?: string
  /** How far the dots travel from the centre, in px. */
  reach?: number
  /** Seconds for one full in-and-out pass. */
  duration?: number
}

export function ConvergeSpinner({ label = "Loading", reach = 15, duration = 1.6, className, style, ...props }: ConvergeSpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cx("wm wm-converge relative size-10 shrink-0", className)}
      style={{ "--wm-reach": `${reach}px`, "--wm-duration": `${duration}s`, ...style } as CSSProperties}
      {...props}
    >
      {[0, 1, 2, 3].map((index) => (
        <i key={index} aria-hidden className="block size-2 rounded-full bg-primary" />
      ))}
    </span>
  )
}
