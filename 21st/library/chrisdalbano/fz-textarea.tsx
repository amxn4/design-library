"use client";

import * as React from "react";

export interface FzTextareaProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  | "value"
  | "onChange"
  | "rows"
  | "maxLength"
  | "disabled"
  | "placeholder"
  | "id"
> {
  /** Field label. */
  label: string;
  /** Current value (controlled). Mirrors the Vue component's v-model. */
  value: string;
  /** Called with the next value on every change. Mirrors update:modelValue. */
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  rows?: number;
  maxlength?: number;
  /** Grow with the content instead of scrolling. */
  autosize?: boolean;
  id?: string;
}

export default function FzTextarea({
  label,
  value,
  onChange,
  hint,
  error,
  placeholder,
  disabled,
  rows = 3,
  maxlength,
  autosize = true,
  id,
  className,
  ...rest
}: FzTextareaProps) {
  const generatedId = React.useId();
  const fieldId = id ?? generatedId;
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  // field-sizing handles growth natively where supported; measure elsewhere.
  const nativeRef = React.useRef(false);

  const usage = maxlength ? value.length / maxlength : 0;

  const resize = React.useCallback(() => {
    const el = textareaRef.current;
    if (!el || nativeRef.current || !autosize) return;
    el.style.height = "auto";
    el.style.height = el.scrollHeight + 2 + "px";
  }, [autosize]);

  React.useEffect(() => {
    nativeRef.current =
      typeof CSS !== "undefined" && CSS.supports("field-sizing", "content");
    resize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    resize();
  }, [value, resize]);

  const describedBy =
    [
      hint || error ? `${fieldId}-hint` : "",
      maxlength ? `${fieldId}-count` : "",
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const level = usage >= 1 ? "full" : usage >= 0.9 ? "near" : undefined;
  const message = error || hint;

  return (
    <div
      className={[
        "fz-textarea",
        error ? "is-invalid" : "",
        disabled ? "is-disabled" : "",
        autosize ? "is-autosize" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <label htmlFor={fieldId} className="field-label">
        {label}
      </label>
      <div className="field-control">
        <textarea
          id={fieldId}
          ref={textareaRef}
          className="fz-textarea-input"
          rows={rows}
          style={{ ["--rows" as any]: rows }}
          maxLength={maxlength}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          {...rest}
        />
      </div>
      <div className="field-footer">
        {message ? (
          <div
            id={`${fieldId}-hint`}
            className="field-message"
            aria-live={error ? "polite" : undefined}
          >
            <small className={error ? "error" : undefined}>{message}</small>
          </div>
        ) : null}
        {maxlength ? (
          <small
            id={`${fieldId}-count`}
            className="field-count"
            data-level={level}
          >
            <span className="count-value">
              {value.length}/{maxlength}
            </span>
            <span className="count-ring" aria-hidden="true">
              <svg viewBox="0 0 20 20">
                <circle cx="10" cy="10" r="8" />
                <circle
                  cx="10"
                  cy="10"
                  r="8"
                  pathLength={100}
                  style={{
                    strokeDashoffset: 100 - Math.min(1, usage) * 100,
                  }}
                />
              </svg>
            </span>
          </small>
        ) : null}
      </div>
    </div>
  );
}
