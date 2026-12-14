"use client";
import * as React from "react";

export interface BalanceSliderProps {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  id?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  formatValue?: (value: number) => string;
  onChange?: (value: number) => void;
}

function formatBalance(value: number) {
  return value === 0
    ? "Center"
    : `${Math.abs(value)}% ${value < 0 ? "L" : "R"}`;
}

export default function BalanceSlider({
  value,
  defaultValue = 0,
  min = -100,
  max = 100,
  step = 1,
  label = "Balance",
  id = "next-balance",
  name = "balance",
  disabled,
  className,
  formatValue,
  onChange,
}: BalanceSliderProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const current = value !== undefined ? value : internalValue;

  const format = formatValue ?? formatBalance;
  const percent = ((current - min) / (max - min)) * 100;
  const center = ((0 - min) / (max - min)) * 100;
  const low = Math.min(percent, center);
  const high = Math.max(percent, center);
  const fraction = (current - min) / (max - min);
  const outputText = format(current);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.valueAsNumber;
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
  };

  return (
    <div
      className={["sl-slider", "slider-bipolar", className]
        .filter(Boolean)
        .join(" ")}
      data-slider="balance"
      data-format="balance"
      data-centered=""
      data-zero={String(percent === 0)}
      data-quiet={String(percent <= 50)}
      style={
        {
          "--low": `${low}%`,
          "--high": `${high}%`,
          "--position": `${percent}%`,
          "--fraction": String(fraction),
          "--zoom": String(current / 100),
          "--preview-value": `${current}px`,
        } as React.CSSProperties
      }
    >
      <div className="slider-header">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} data-output>
          {outputText}
        </output>
      </div>
      <div className="balance-symbol" aria-hidden="true">
        <span>L</span>
        <i></i>
        <span>R</span>
      </div>
      <div className="slider-track">
        <span className="slider-rail" aria-hidden="true">
          <span className="slider-fill"></span>
        </span>
        <input
          className="slider-input"
          id={id}
          name={name}
          type="range"
          min={min}
          max={max}
          step={step}
          value={current}
          disabled={disabled}
          aria-valuetext={outputText}
          onChange={handleChange}
        />
      </div>
      <div className="slider-ends">
        <span>Left</span>
        <span>Right</span>
      </div>
    </div>
  );
}
