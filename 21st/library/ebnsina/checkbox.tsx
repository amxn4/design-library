"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { MinusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";

// Native checkbox: keyboard, forms, reset and label clicks with no extra code.
export interface CheckboxProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "children"
> {
  /** "Some but not all": shows a dash and is announced as mixed. Cleared by the next click. */
  indeterminate?: boolean;
  /** Visible label. Without it, pass aria-label. */
  children?: React.ReactNode;
  /** Secondary text under the label, read out as the description. */
  hint?: string;
  /** Error message; marks it invalid and is read out with it. */
  error?: string;
}

export default function Checkbox({
  checked,
  indeterminate = false,
  children,
  hint,
  error,
  id,
  className,
  onChange,
  ...rest
}: CheckboxProps) {
  const uid = React.useId();
  const inputId = id ?? uid;
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Mirrors Svelte's bind:checked — controlled when a `checked` prop is supplied, otherwise the
  // component keeps its own state so it still works without any wiring.
  const isControlled = checked !== undefined;
  const [internalChecked, setInternalChecked] = React.useState<boolean>(
    Boolean(checked),
  );
  const currentChecked = isControlled ? Boolean(checked) : internalChecked;

  // `indeterminate` is a DOM property, not an HTML attribute — set it directly, same as bind:indeterminate.
  React.useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) setInternalChecked(e.target.checked);
    onChange?.(e);
  };

  const describedBy =
    [hint && `${inputId}-hint`, error && `${inputId}-error`]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={["checkbox", className].filter(Boolean).join(" ")}>
      <span className="control">
        <input
          ref={inputRef}
          type="checkbox"
          id={inputId}
          checked={currentChecked}
          onChange={handleChange}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...rest}
        />
        <span className="box" aria-hidden="true">
          <span className="mark tick">
            <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.5} />
          </span>
          <span className="mark dash">
            <HugeiconsIcon icon={MinusSignIcon} size={14} strokeWidth={2.5} />
          </span>
        </span>
      </span>
      {(children || hint || error) && (
        <span className="text">
          {children && <label htmlFor={inputId}>{children}</label>}
          {hint && (
            <span id={`${inputId}-hint`} className="hint">
              {hint}
            </span>
          )}
          {error && (
            <span id={`${inputId}-error`} className="error">
              {error}
            </span>
          )}
        </span>
      )}
    </div>
  );
}
