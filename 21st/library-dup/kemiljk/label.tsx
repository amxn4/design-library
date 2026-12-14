import { forwardRef } from "react";
import type { LabelHTMLAttributes } from "react";
import styles from "./label-utils/Label.module.css";

/** `className` as a plain string, or derived from component state, mirroring
 * React Aria's styling API so CSS can react to state without extra JS. */
type ClassNameValue<TState> = string | ((state: TState) => string) | undefined;

function resolveClassName<TState>(
  value: ClassNameValue<TState>,
  state: TState,
): string | undefined {
  return typeof value === "function" ? value(state) : value;
}

export interface LabelProps extends Omit<
  LabelHTMLAttributes<HTMLLabelElement>,
  "className"
> {
  required?: boolean;
  className?: ClassNameValue<Record<string, never>>;
}

/**
 * A standalone `<label>` for cases where a component doesn't build its
 * own (a custom control composed from several elements, for instance).
 * `TextField` and `Checkbox` already render their own, correctly linked,
 * label internally; reach for this one when they don't fit.
 */
export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(
  { required = false, children, className, ...rest },
  ref,
) {
  return (
    <label
      {...rest}
      ref={ref}
      className={[styles.root, resolveClassName(className, {})]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
      {required ? (
        <span className={styles.required} aria-hidden="true">
          *
        </span>
      ) : null}
    </label>
  );
});

export default Label;
