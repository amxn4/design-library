/*
 * MIT License
 *
 * Copyright (c) 2026 Millai
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * Ported to React from Millai Studio's Millai UI (Vue 3) component
 * `MTextInput.vue`: https://github.com/MillaiStudio/millai-ui
 * src/lib/components/form/MTextInput.vue — same markup/class names, same
 * public options (props) and same behaviour as the original.
 */
"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MTextInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue"
> {
  /** Current value. Omit (together with `onChange`) to let the input manage its own state. */
  value?: string;
  /** Initial value when the input manages its own state. */
  defaultValue?: string;
  /** Shows a button that clears the value once the field has one. Default `true`. */
  clearable?: boolean;
  /** Accessible name for the clear button. Default `"Clear input"`. */
  clearLabel?: string;
}

/**
 * Single-line text input. Shows a clear button once the field has a value,
 * is editable (`!readOnly`) and is not `disabled`.
 *
 * `className`/`style` are applied to the outer wrapper; every other native
 * `<input>` attribute (`placeholder`, `autoComplete`, `id`, `aria-*`,
 * `required`, ...) is forwarded to the input itself.
 */
const MTextInput = React.forwardRef<HTMLInputElement, MTextInputProps>(
  (
    {
      type = "text",
      value,
      defaultValue = "",
      clearable = true,
      clearLabel = "Clear input",
      disabled = false,
      readOnly = false,
      className,
      style,
      onChange,
      ...rest
    },
    forwardedRef,
  ) => {
    const innerRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(
      forwardedRef,
      () => innerRef.current as HTMLInputElement,
    );

    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const currentValue = isControlled ? (value ?? "") : internalValue;

    const canClear =
      clearable && currentValue.length > 0 && !disabled && !readOnly;

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
      if (!isControlled) {
        setInternalValue(event.target.value);
      }
      onChange?.(event);
    };

    const clear = (): void => {
      if (!isControlled) {
        setInternalValue("");
      }

      if (isControlled && onChange) {
        const input = innerRef.current;
        const setter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          "value",
        )?.set;
        setter?.call(input, "");
        input?.dispatchEvent(new Event("input", { bubbles: true }));
      }

      innerRef.current?.focus();
    };

    return (
      <span className={cn("m-text-input", className)} style={style}>
        <input
          {...rest}
          ref={innerRef}
          type={type}
          value={isControlled ? currentValue : undefined}
          defaultValue={isControlled ? undefined : defaultValue}
          onChange={handleChange}
          disabled={disabled}
          readOnly={readOnly}
          className="m-field m-text-input__field"
        />
        {canClear && (
          <button
            type="button"
            className="m-text-input__clear"
            aria-label={clearLabel}
            onClick={clear}
          >
            <X aria-hidden="true" size={14} />
          </button>
        )}
      </span>
    );
  },
);

MTextInput.displayName = "MTextInput";

export default MTextInput;
