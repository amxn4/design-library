import { forwardRef } from "react";
import type { HTMLAttributes } from "react";

/** `className` as a plain string, or derived from component state, mirroring
 * React Aria's styling API so CSS can react to state without extra JS.
 * (Inlined from kernel-ui's shared utils/polymorphic.ts — a tiny, non-demoable
 * helper with no UI surface of its own.) */
type ClassNameValue<TState> = string | ((state: TState) => string) | undefined;

function resolveClassName<TState>(
  value: ClassNameValue<TState>,
  state: TState,
): string | undefined {
  return typeof value === "function" ? value(state) : value;
}

export interface SkeletonProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "className"
> {
  className?: ClassNameValue<Record<string, never>>;
}

/**
 * A loading placeholder, `aria-hidden="true"` by default: there's no content
 * here yet, so assistive tech should skip it entirely rather than announce an
 * empty, decorative box. Size it with `style` or your own class to match the
 * real content it stands in for.
 */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  function Skeleton({ className, ...rest }, ref) {
    return (
      <div
        {...rest}
        ref={ref}
        aria-hidden="true"
        className={["kernel-skeleton-root", resolveClassName(className, {})]
          .filter(Boolean)
          .join(" ")}
      />
    );
  },
);

export default Skeleton;
