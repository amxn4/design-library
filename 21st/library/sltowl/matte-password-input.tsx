"use client";

import * as React from "react";

export interface MattePasswordInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "id"
> {
  id?: string;
  label?: string;
  helperText?: string;
  wrapperClassName?: string;
}

export default function MattePasswordInput({
  id = "demo-password",
  label = "Demo password",
  helperText = "Sample text only. There is no sign-in.",
  wrapperClassName,
  className,
  disabled,
  defaultValue,
  value,
  autoComplete = "off",
  spellCheck = false,
  autoCapitalize = "off",
  ...props
}: MattePasswordInputProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [visible, setVisibleState] = React.useState(false);

  const setVisible = React.useCallback((next: boolean) => {
    const input = inputRef.current;
    if (!input) return;
    const doc = input.ownerDocument;
    const focused = doc.activeElement === input;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const direction = input.selectionDirection;
    const scroll = input.scrollLeft;
    setVisibleState(next);
    requestAnimationFrame(() => {
      if (focused) input.focus({ preventScroll: true });
      if (start !== null && end !== null) {
        try {
          input.setSelectionRange(start, end, direction ?? undefined);
        } catch {}
      }
      input.scrollLeft = scroll;
    });
  }, []);

  React.useEffect(() => {
    const input = inputRef.current;
    const form = input?.form;
    if (!form) return;
    const handleReset = (event: Event) => {
      if (!event.defaultPrevented) {
        queueMicrotask(() => setVisibleState(false));
      }
    };
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, []);

  const helpId = `${id}-help`;
  const valueProps =
    value !== undefined
      ? { value }
      : { defaultValue: defaultValue ?? "sample-word" };

  return (
    <div
      className={`sl-field sl-field--password${wrapperClassName ? ` ${wrapperClassName}` : ""}`}
      data-visible={visible}
    >
      <div className="sl-field__control">
        <input
          ref={inputRef}
          id={id}
          className={`sl-field__input${className ? ` ${className}` : ""}`}
          type={visible ? "text" : "password"}
          placeholder=" "
          autoComplete={autoComplete}
          spellCheck={spellCheck}
          autoCapitalize={autoCapitalize}
          data-1p-ignore
          data-lpignore="true"
          data-bwignore
          aria-describedby={helpId}
          disabled={disabled}
          {...valueProps}
          {...props}
        />
        <label className="sl-field__label" htmlFor={id}>
          {label}
        </label>
        <button
          type="button"
          className="sl-field__action sl-field__reveal"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          aria-controls={id}
          disabled={disabled}
          onPointerDown={(event) => {
            if (
              event.button === 0 &&
              document.activeElement === inputRef.current
            ) {
              event.preventDefault();
            }
          }}
          onClick={() => {
            if (!disabled) setVisible(!visible);
          }}
        >
          <svg
            className="sl-field__eyes"
            viewBox="0 0 32 24"
            fill="none"
            aria-hidden="true"
          >
            <g className="sl-field__eyes-open">
              <path d="M2.5 12s2.2-3.5 6-3.5 6 3.5 6 3.5-2.2 3.5-6 3.5-6-3.5-6-3.5Zm15 0s2.2-3.5 6-3.5 6 3.5 6 3.5-2.2 3.5-6 3.5-6-3.5-6-3.5Z" />
              <circle cx="8.5" cy="12" r="1.5" />
              <circle cx="23.5" cy="12" r="1.5" />
            </g>
            <g className="sl-field__eyes-closed">
              <path d="M2.5 12.5c1.7 2.7 4 3.7 6 3.7s4.3-1 6-3.7M17.5 12.5c1.7 2.7 4 3.7 6 3.7s4.3-1 6-3.7" />
            </g>
          </svg>
        </button>
      </div>
      {helperText ? (
        <p className="sl-field__helper" id={helpId}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
