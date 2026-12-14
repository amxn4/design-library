"use client";

import * as React from "react";

export interface MatteTextareaInputProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "id" | "rows"
> {
  id?: string;
  label?: string;
  helperText?: string;
  rows?: number;
}

export default function MatteTextareaInput({
  id,
  label = "Project notes",
  helperText = "Add a short note for your team.",
  maxLength = 180,
  placeholder = " ",
  className,
  defaultValue,
  value,
  onChange,
  rows = 1,
  ...props
}: MatteTextareaInputProps) {
  const generatedId = React.useId();
  const textareaId = id ?? `matte-textarea-${generatedId}`;
  const helperId = `${textareaId}-help`;

  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const controlRef = React.useRef<HTMLDivElement>(null);
  const initialHelperRef = React.useRef(helperText);
  const [count, setCount] = React.useState(0);
  const [displayHelper, setDisplayHelper] = React.useState(helperText);

  React.useEffect(() => {
    initialHelperRef.current = helperText;
  }, [helperText]);

  // Mirrors buttons.js resize(): grow the control between 60px and 180px,
  // based on the textarea's scrollHeight, then switch to scroll past that.
  const resize = React.useCallback(() => {
    const input = textareaRef.current;
    const control = controlRef.current;
    if (!input || !control) return;
    input.style.height = "0px";
    const contentHeight = input.scrollHeight;
    const height = input.value
      ? Math.max(60, Math.min(180, contentHeight))
      : 60;
    input.style.height = "100%";
    input.style.overflowY = contentHeight > 180 ? "auto" : "hidden";
    control.style.height = `${height}px`;
  }, []);

  // Mirrors buttons.js update(): recompute the character count and swap the
  // helper text once the configured max length is reached, then resize.
  const update = React.useCallback(() => {
    const input = textareaRef.current;
    if (!input) return;
    const length = [...input.value].length;
    setCount(length);
    setDisplayHelper(
      typeof maxLength === "number" && maxLength > 0 && length >= maxLength
        ? `Character limit reached: ${maxLength}.`
        : initialHelperRef.current,
    );
    resize();
  }, [maxLength, resize]);

  React.useEffect(() => {
    update();
    const handleResize = () => resize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mirrors buttons.js form 'reset' handling: resync the counter/helper once
  // the native reset has restored the textarea's defaultValue.
  React.useEffect(() => {
    const input = textareaRef.current;
    const form = input?.form;
    if (!form) return;
    const handleReset = (event: Event) => {
      queueMicrotask(() => {
        if (!event.defaultPrevented) update();
      });
    };
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, [update]);

  const handleInput = (event: React.FormEvent<HTMLTextAreaElement>) => {
    const native = event.nativeEvent as InputEvent;
    if (!native?.isComposing) update();
  };

  const handleCompositionEnd = () => update();

  return (
    <div
      className={["sl-field", "sl-field--textarea", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="sl-field__control" ref={controlRef}>
        <textarea
          ref={textareaRef}
          className="sl-field__input"
          id={textareaId}
          placeholder={placeholder}
          maxLength={maxLength}
          rows={rows}
          aria-describedby={helperId}
          defaultValue={defaultValue}
          value={value}
          onInput={handleInput}
          onChange={onChange}
          onCompositionEnd={handleCompositionEnd}
          {...props}
        />
        <label className="sl-field__label" htmlFor={textareaId}>
          {label}
        </label>
        <span className="sl-field__counter" aria-hidden="true">
          <span data-count>{count}</span>
          <span>/{maxLength}</span>
        </span>
      </div>
      <p
        className="sl-field__helper"
        id={helperId}
        role="status"
        aria-live="polite"
      >
        {displayHelper}
      </p>
    </div>
  );
}
