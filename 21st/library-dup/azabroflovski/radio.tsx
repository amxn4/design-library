"use client";

import { useId } from "react";

/** `hint` is a line of explanation under an option. */
export interface RadioItem<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
  disabled?: boolean;
}

export interface RadioProps<T extends string = string> extends Omit<
  React.FieldsetHTMLAttributes<HTMLFieldSetElement>,
  "disabled" | "onChange"
> {
  /** `hint` is a line of explanation under an option. */
  items: readonly RadioItem<T>[];
  /** The question the options answer. Without it, give the group an `aria-label`. */
  label?: string;
  disabled?: boolean;
  /** Controlled selected value (React equivalent of the original `v-model`). */
  value?: T;
  onChange?: (value: T) => void;
}

export default function Radio<T extends string = string>({
  items,
  label,
  disabled,
  value,
  onChange,
  className,
  ...rest
}: RadioProps<T>) {
  // one name makes the inputs a group: arrow keys move between them
  const name = useId();

  return (
    <fieldset
      className={["o-radio", className].filter(Boolean).join(" ")}
      disabled={disabled}
      {...rest}
    >
      {label ? <legend className="o-radio__legend">{label}</legend> : null}
      {items.map((item) => (
        <label key={item.value} className="o-radio__option">
          <input
            type="radio"
            className="o-radio__input"
            name={name}
            value={item.value}
            checked={value === item.value}
            disabled={item.disabled}
            onChange={() => onChange?.(item.value)}
          />
          <span className="o-radio__dot" aria-hidden="true" />
          <span className="o-radio__text">
            {item.label}
            {item.hint ? (
              <span className="o-radio__hint">{item.hint}</span>
            ) : null}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
