"use client";

import { useId, useRef, useState } from "react";

export interface MatteAmountInputProps {
  id?: string;
  name?: string;
  label?: string;
  currencySymbol?: string;
  currencyCode?: string;
  helperText?: string;
  invalidHelperText?: string;
  defaultValue?: string;
  locale?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  className?: string;
  onAmountChange?: (amount: number) => void;
}

function parseAmount(value: string): number {
  const normalized = value.replace(/\s/g, "").replace(/,/g, "");
  if (!normalized || !/^-?(?:\d+\.?\d*|\.\d+)$/.test(normalized))
    return Number.NaN;
  return Number(normalized);
}

export default function MatteAmountInput({
  id,
  name,
  label = "Amount",
  currencySymbol = "$",
  currencyCode = "USD",
  helperText = "Formatting is applied when you leave the field.",
  invalidHelperText = "Enter a valid numeric amount.",
  defaultValue = "1,250",
  locale = "en-US",
  minimumFractionDigits = 0,
  maximumFractionDigits = 2,
  className,
  onAmountChange,
}: MatteAmountInputProps) {
  const autoId = useId();
  const inputId = id ?? `amount-${autoId}`;
  const helpId = `${inputId}-help`;
  const inputRef = useRef<HTMLInputElement>(null);

  const [amountState, setAmountState] = useState<
    "formatted" | "editing" | "invalid"
  >("formatted");
  const [helper, setHelper] = useState(helperText);
  const [invalid, setInvalid] = useState(false);

  const formatterRef = useRef(
    new Intl.NumberFormat(locale, {
      useGrouping: true,
      minimumFractionDigits,
      maximumFractionDigits,
    }),
  );

  function handleFocus() {
    const input = inputRef.current;
    if (!input) return;
    const amount = parseAmount(input.value);
    if (Number.isFinite(amount)) input.value = String(amount);
    setAmountState("editing");
    setInvalid(false);
    setHelper(helperText);
    queueMicrotask(() => input.select());
  }

  function handleChange() {
    setAmountState("editing");
    setInvalid(false);
    setHelper(helperText);
  }

  function handleBlur() {
    const input = inputRef.current;
    if (!input) return;
    const amount = parseAmount(input.value);
    if (!Number.isFinite(amount)) {
      setAmountState("invalid");
      setInvalid(true);
      setHelper(invalidHelperText);
      return;
    }
    input.value = formatterRef.current.format(amount);
    setAmountState("formatted");
    setInvalid(false);
    setHelper(helperText);
    onAmountChange?.(amount);
  }

  return (
    <div
      className={`sl-field sl-field--amount${className ? ` ${className}` : ""}`}
      data-amount-state={amountState}
    >
      <div className="sl-field__control">
        <span className="sl-field__currency" aria-hidden="true">
          {currencySymbol}
        </span>
        <input
          ref={inputRef}
          className="sl-field__input"
          id={inputId}
          name={name}
          type="text"
          placeholder=" "
          defaultValue={defaultValue}
          autoComplete="off"
          inputMode="decimal"
          aria-describedby={helpId}
          aria-invalid={invalid}
          onFocus={handleFocus}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        <label className="sl-field__label" htmlFor={inputId}>
          {label}
        </label>
        <span className="sl-field__currency-code" aria-hidden="true">
          {currencyCode}
        </span>
      </div>
      <p
        className="sl-field__helper"
        id={helpId}
        role="status"
        aria-live="polite"
      >
        {helper}
      </p>
    </div>
  );
}
