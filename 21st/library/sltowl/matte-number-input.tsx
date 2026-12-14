"use client";

import * as React from "react";

export interface MatteNumberInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "id"
> {
  /** Element id for the input (and basis for the generated helper id). */
  id?: string;
  /** Floating label text. */
  label?: string;
  /** Helper text shown below the field while the value is valid. */
  helperText?: string;
  /** Override the message shown for each native validity failure. */
  invalidMessages?: {
    rangeUnderflow?: (min: string) => string;
    rangeOverflow?: (max: string) => string;
    stepMismatch?: (step: string) => string;
    fallback?: string;
  };
}

/**
 * Matte Number Input
 * A native number input constrained by min/max/step, with inline +/- step
 * buttons, a floating label, and helper text that reports native validity.
 * Ported from SLtowl's sl-ui-library (public/packages/number-input), MIT.
 */
export default function MatteNumberInput({
  id,
  label = "Quantity",
  helperText = "Choose 0 to 12 in steps of 1.",
  invalidMessages,
  className,
  min = 0,
  max = 12,
  step = 1,
  defaultValue = 3,
  value,
  required = true,
  disabled,
  readOnly,
  onInput,
  onChange,
  onBlur,
  onKeyDown,
  ...rest
}: MatteNumberInputProps) {
  const generatedId = React.useId();
  const inputId = id ?? `matte-number-${generatedId}`;
  const helperId = `${inputId}-help`;

  const inputRef = React.useRef<HTMLInputElement>(null);
  const downRef = React.useRef<HTMLButtonElement>(null);
  const upRef = React.useRef<HTMLButtonElement>(null);
  const stepAnimations = React.useRef(new Map<Element, Animation>());

  const [validation, setValidation] = React.useState<"neutral" | "invalid">(
    "neutral",
  );
  const [helperMessage, setHelperMessage] = React.useState(helperText);
  const [downDisabled, setDownDisabled] = React.useState(false);
  const [upDisabled, setUpDisabled] = React.useState(false);

  const settleSteps = React.useCallback(() => {
    stepAnimations.current.forEach((animation) => animation.cancel());
    stepAnimations.current.clear();
  }, []);

  const showStep = React.useCallback((direction: number) => {
    const button = direction > 0 ? upRef.current : downRef.current;
    const icon = button?.querySelector("svg");
    if (!icon || typeof window === "undefined") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !(icon as any).animate) return;
    const existing = stepAnimations.current.get(icon);
    if (existing?.playState === "running") return;
    // The value stays fixed. Repeated clicks never postpone the icon's return.
    const animation = (icon as SVGSVGElement).animate(
      [
        { transform: "scale(1)", easing: "ease-out" },
        {
          transform: "scale(.84)",
          offset: 0.25,
          easing: "cubic-bezier(.2, .7, .25, 1)",
        },
        { transform: "scale(1)" },
      ],
      { duration: 300 },
    );
    stepAnimations.current.set(icon, animation);
    animation.onfinish = () => {
      if (stepAnimations.current.get(icon) === animation) {
        animation.cancel();
        stepAnimations.current.delete(icon);
      }
    };
  }, []);

  const update = React.useCallback(() => {
    const input = inputRef.current;
    if (!input) return;
    const value = input.valueAsNumber;
    const blocked = input.disabled || input.readOnly;
    const minAttr = input.min;
    const maxAttr = input.max;
    setDownDisabled(
      blocked ||
        (minAttr !== "" && Number.isFinite(value) && value <= Number(minAttr)),
    );
    setUpDisabled(
      blocked ||
        (maxAttr !== "" && Number.isFinite(value) && value >= Number(maxAttr)),
    );
  }, []);

  const clear = React.useCallback(() => {
    setValidation("neutral");
    inputRef.current?.removeAttribute("aria-invalid");
    setHelperMessage(helperText);
    update();
  }, [helperText, update]);

  const validate = React.useCallback(() => {
    const input = inputRef.current;
    if (!input) return true;
    const valid = input.validity.valid;
    setValidation(valid ? "neutral" : "invalid");
    input.setAttribute("aria-invalid", String(!valid));
    if (valid) {
      setHelperMessage(helperText);
    } else if (input.validity.rangeUnderflow) {
      setHelperMessage(
        invalidMessages?.rangeUnderflow?.(input.min) ??
          `Enter ${input.min} or more.`,
      );
    } else if (input.validity.rangeOverflow) {
      setHelperMessage(
        invalidMessages?.rangeOverflow?.(input.max) ??
          `Enter ${input.max} or less.`,
      );
    } else if (input.validity.stepMismatch) {
      setHelperMessage(
        invalidMessages?.stepMismatch?.(input.step) ??
          `Use steps of ${input.step || "1"}.`,
      );
    } else {
      setHelperMessage(invalidMessages?.fallback ?? "Enter a number.");
    }
    update();
    return valid;
  }, [helperText, invalidMessages, update]);

  const stepValue = React.useCallback(
    (direction: number) => {
      const input = inputRef.current;
      if (!input || input.disabled || input.readOnly) return;
      const before = input.value;
      try {
        input.stepUp(direction);
      } catch {
        setHelperMessage("This field does not have a fixed step.");
        return;
      }
      if (before !== input.value) {
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
        showStep(direction);
      }
      validate();
    },
    [showStep, validate],
  );

  React.useEffect(() => {
    clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      if (motion.matches) settleSteps();
    };
    motion.addEventListener("change", onMotionChange);
    return () => motion.removeEventListener("change", onMotionChange);
  }, [settleSteps]);

  React.useEffect(() => {
    const input = inputRef.current;
    const form = input?.form;
    if (!form) return;
    const onReset = (event: Event) => {
      queueMicrotask(() => {
        if (!event.defaultPrevented) clear();
      });
    };
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [clear]);

  React.useEffect(() => () => settleSteps(), [settleSteps]);

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    const input = inputRef.current;
    if (event.button === 0 && document.activeElement === input)
      event.preventDefault();
  };

  const handleInput = (event: React.FormEvent<HTMLInputElement>) => {
    if ((event.nativeEvent as InputEvent).isTrusted) settleSteps();
    clear();
    onInput?.(event);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    update();
    onChange?.(event);
  };

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    validate();
    onBlur?.(event);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      !event.nativeEvent.isComposing &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      (event.key === "ArrowUp" || event.key === "ArrowDown")
    ) {
      event.preventDefault();
      stepValue(event.key === "ArrowUp" ? 1 : -1);
    }
    onKeyDown?.(event);
  };

  return (
    <div
      className={["sl-field", "sl-field--number", className]
        .filter(Boolean)
        .join(" ")}
      data-validation={validation}
    >
      <div className="sl-field__control">
        <input
          ref={inputRef}
          className="sl-field__input"
          id={inputId}
          type="number"
          placeholder=" "
          defaultValue={value === undefined ? defaultValue : undefined}
          value={value}
          min={min}
          max={max}
          step={step}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          inputMode="numeric"
          aria-describedby={helperId}
          onInput={handleInput}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          {...rest}
        />
        <label className="sl-field__label" htmlFor={inputId}>
          {label}
        </label>
        <div className="sl-field__steps">
          <button
            ref={downRef}
            className="sl-field__step"
            type="button"
            data-step="-1"
            aria-label="Decrease quantity"
            aria-controls={inputId}
            disabled={downDisabled}
            onPointerDown={handlePointerDown}
            onClick={() => stepValue(-1)}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 12h12" />
            </svg>
          </button>
          <button
            ref={upRef}
            className="sl-field__step"
            type="button"
            data-step="1"
            aria-label="Increase quantity"
            aria-controls={inputId}
            disabled={upDisabled}
            onPointerDown={handlePointerDown}
            onClick={() => stepValue(1)}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 12h12M12 6v12" />
            </svg>
          </button>
        </div>
      </div>
      <p
        className="sl-field__helper"
        id={helperId}
        role="status"
        aria-live="polite"
      >
        {helperMessage}
      </p>
    </div>
  );
}
