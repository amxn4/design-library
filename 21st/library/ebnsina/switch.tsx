"use client";

import * as React from "react";

export interface SwitchProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "role" | "checked" | "children"
> {
  /** Current state. Omit to let the switch manage its own state (uncontrolled). */
  checked?: boolean;
  /** Initial state when uncontrolled. */
  defaultChecked?: boolean;
  /** Called whenever the state changes. */
  onCheckedChange?: (checked: boolean) => void;
  /** Visible label. Without it, pass aria-label. */
  children?: React.ReactNode;
}

// Native checkbox + role=switch: free keyboard, form submission, label click and reset.
const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  {
    checked,
    defaultChecked = false,
    onCheckedChange,
    onChange,
    children,
    className,
    ...rest
  },
  ref,
) {
  const [uncontrolledChecked, setUncontrolledChecked] =
    React.useState(defaultChecked);
  const isControlled = checked !== undefined;
  const isChecked = isControlled ? checked : uncontrolledChecked;

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    if (!isControlled) {
      setUncontrolledChecked(event.target.checked);
    }
    onChange?.(event);
    onCheckedChange?.(event.target.checked);
  }

  return (
    <label className={["switch", className].filter(Boolean).join(" ")}>
      <input
        ref={ref}
        type="checkbox"
        role="switch"
        checked={isChecked}
        onChange={handleChange}
        {...rest}
      />
      <span className="track" aria-hidden="true" />
      {children ? <span className="label">{children}</span> : null}
    </label>
  );
});

export default Switch;
