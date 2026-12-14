"use client";

import * as React from "react";

export interface PinInputProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  /** How many characters the code has. */
  length?: number;
  /** `numeric` takes digits only and brings up the number pad on a phone. */
  type?: "numeric" | "text";
  /** Splits the cells into groups of this many, for a code written as 123 456. */
  group?: number;
  /** Hides what is typed, like a password. */
  mask?: boolean;
  /** A danger ring. Set this when the code just checked turned out to be wrong. */
  invalid?: boolean;
  disabled?: boolean;
  /** The code; shorter than `length` while it is being typed. */
  value?: string;
  defaultValue?: string;
  /** Called with the new code whenever a cell changes. */
  onValueChange?: (value: string) => void;
  /** Every cell is filled. */
  onComplete?: (value: string) => void;
  /** Put on the first cell, so a label's `for` can target it. */
  id?: string;
}

/**
 * A short code typed one character per cell: a confirmation code from an email or a text
 * message, a PIN.
 *
 * Ported from oyna-ui's Vue `OPinInput` component (https://oyna-ui.org) by azabroflovski, MIT
 * licensed. The original is built on Reka UI's PinInput (Vue-only); the cell navigation below
 * (paste-fill, backspace, arrow keys) is a plain-React re-implementation of the same behaviour.
 */
export default function PinInput({
  length = 6,
  type = "numeric",
  group,
  mask = false,
  invalid = false,
  disabled = false,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  id,
  className,
  ...rest
}: PinInputProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const isControlled = value !== undefined;
  const code = isControlled ? value! : uncontrolled;
  const cells = React.useMemo(
    () => Array.from({ length }, (_, i) => code[i] ?? ""),
    [code, length],
  );
  const inputsRef = React.useRef<(HTMLInputElement | null)[]>([]);

  const isValidChar = React.useCallback(
    (char: string) =>
      type === "numeric" ? /^[0-9]$/.test(char) : char.length === 1,
    [type],
  );

  const commit = (nextCells: string[]) => {
    const next = nextCells.join("");
    if (!isControlled) setUncontrolled(next);
    onValueChange?.(next);
    if (next.length === length) onComplete?.(next);
  };

  const focusCell = (index: number) => {
    const el = inputsRef.current[index];
    if (el) {
      el.focus();
      el.select();
    }
  };

  const handleChange = (index: number, raw: string) => {
    if (disabled) return;
    if (raw.length > 1) {
      // a code pasted into a cell, or offered from a text message (otp autofill)
      const chars = raw.split("").filter(isValidChar).slice(0, length);
      const nextCells = Array.from({ length }, (_, i) => chars[i] ?? "");
      commit(nextCells);
      focusCell(Math.min(chars.length, length - 1));
      return;
    }
    const char = raw;
    if (char && !isValidChar(char)) return;
    const nextCells = [...cells];
    nextCells[index] = char;
    commit(nextCells);
    if (char && index < length - 1) focusCell(index + 1);
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (disabled) return;
    if (e.key === "Backspace") {
      if (!cells[index] && index > 0) {
        e.preventDefault();
        const nextCells = [...cells];
        nextCells[index - 1] = "";
        commit(nextCells);
        focusCell(index - 1);
      }
      return;
    }
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      focusCell(index - 1);
      return;
    }
    if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      focusCell(index + 1);
    }
  };

  const isInvalid = invalid || undefined;

  return (
    <div
      className={["o-pin-input", className].filter(Boolean).join(" ")}
      role="group"
      {...rest}
    >
      {Array.from({ length }, (_, i) => i).map((i) => (
        <input
          key={i}
          id={i === 0 ? id : undefined}
          ref={(el) => {
            inputsRef.current[i] = el;
          }}
          className={[
            "o-pin-input__cell",
            group && i > 0 && i % group === 0 ? "o-pin-input__cell--gap" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          type={mask ? "password" : "text"}
          inputMode={type === "numeric" ? "numeric" : "text"}
          pattern={type === "numeric" ? "[0-9]*" : undefined}
          autoComplete="one-time-code"
          value={cells[i]}
          disabled={disabled}
          aria-label={`Character ${i + 1} of ${length}`}
          aria-invalid={isInvalid}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}
