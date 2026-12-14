"use client";

import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CSSProperties } from "react";
import * as React from "react";

// lib/utils.ts
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}


// registry/gooseui/ui/sliding-number.tsx
interface SlidingNumberProps {
    value: number;
    /** Ready-made text, e.g. "$1,250.00". Digits slide, other characters stay as they are */
    text?: string;
    className?: string;
    padStart?: number;
    decimalSeparator?: string;
    /** CSS transition for the digit columns, e.g. "transform 300ms ease-out" */
    transition?: string;
}
// Each digit is a column 0..9 shifted by --d. When the value prop changes,
// React only updates --d and the CSS transition slides the column.
// linear() approximates a spring with a small overshoot.
const sliding_number_css = `
.gooseui-sn-col {
  transform: translateY(calc(var(--d) * -10%));
  transition: transform 600ms
    linear(0, 0.2 6%, 0.55 13%, 0.85 21%, 1.03 30%, 1.07 37%, 1.05 45%, 1.01 56%, 0.995 70%, 1);
}
@media (prefers-reduced-motion: reduce) {
  .gooseui-sn-col {
    transition: none;
  }
}
`;
const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
function SlidingDigit({ digit, transition, }: {
    digit: number;
    transition?: string;
}) {
    return (<span className="relative inline-flex h-[1em] w-[0.65em] justify-center overflow-hidden leading-none">
      <span className="gooseui-sn-col absolute top-0 left-0 flex w-full flex-col items-center" style={{ "--d": digit, transition } as CSSProperties}>
        {DIGITS.map((d) => (<span key={d} className="flex h-[1em] items-center">
            {d}
          </span>))}
      </span>
    </span>);
}
function SlidingNumber({ value, text, className, padStart = 0, decimalSeparator = ".", transition, }: SlidingNumberProps) {
    const str = value.toString();
    const formatted = text ?? (padStart > 0 ? str.padStart(padStart, "0") : str);
    const chars = formatted.split("");
    return (<span className={cn("inline-flex items-center tabular-nums font-medium", className)}>
      <style href="gooseui-sliding-number" precedence="default">
        {sliding_number_css}
      </style>
      <span className="sr-only">{formatted}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        {chars.map((char, index) => {
            const isDigit = /\d/.test(char);
            const isSeparator = char === decimalSeparator || char === ",";
            // Key from the right, so the ones column keeps its node
            // when the number grows by a digit
            const key = `${chars.length - index}-${isDigit ? "d" : "s"}`;
            if (isSeparator) {
                return (<span key={key} className="w-[0.25em]">
                {char}
              </span>);
            }
            if (isDigit) {
                return (<SlidingDigit key={key} digit={Number(char)} transition={transition}/>);
            }
            return (<span key={key} className="inline-flex whitespace-pre">
              {char}
            </span>);
        })}
      </span>
    </span>);
}


// slider.tsx
interface SliderProps {
    /** Current value */
    value?: number;
    /** Default value */
    defaultValue?: number;
    /** Minimum value */
    min?: number;
    /** Maximum value */
    max?: number;
    /** Step increment */
    step?: number;
    /** Callback when value changes */
    onValueChange?: (value: number) => void;
    /** Disabled state */
    disabled?: boolean;
    /** Show value label */
    showValue?: boolean;
    /** Animate value with sliding numbers */
    animateValue?: boolean;
    /** Value formatter for display */
    formatValue?: (value: number) => string;
    /** Size variant */
    size?: "sm" | "md" | "lg";
    /** Label for accessibility */
    label?: string;
    /** Field name, so the value goes to FormData */
    name?: string;
    className?: string;
}
// The filled part of the track is painted by the thumb itself: its
// border-image stretches 100vw to the left at track height, and the input
// clips it with overflow: hidden. Firefox has ::-moz-range-progress.
// No JavaScript keeps the fill in sync, it follows the thumb natively.
const css = `
.gooseui-slider {
  --track-h: 6px;
  --thumb: 16px;
  --fill: var(--slider-fill, var(--primary));
  appearance: none;
  display: block;
  width: 100%;
  height: calc(var(--thumb) + 8px);
  margin: 0;
  overflow: hidden;
  background: transparent;
  cursor: pointer;
  outline: none;
}
.gooseui-slider[data-size="sm"] { --track-h: 4px; --thumb: 12px; }
.gooseui-slider[data-size="lg"] { --track-h: 8px; --thumb: 20px; }
.gooseui-slider:disabled { cursor: not-allowed; opacity: 0.5; }
.gooseui-slider:not(:disabled):active::-webkit-slider-thumb { cursor: grabbing; }
.gooseui-slider:not(:disabled):active::-moz-range-thumb { cursor: grabbing; }
.gooseui-slider:disabled::-webkit-slider-thumb { cursor: not-allowed; }
.gooseui-slider:disabled::-moz-range-thumb { cursor: not-allowed; }
.gooseui-slider::-webkit-slider-runnable-track {
  height: var(--track-h);
  border-radius: 9999px;
  background: var(--slider-track, var(--muted));
}
.gooseui-slider::-webkit-slider-thumb {
  appearance: none;
  cursor: grab;
  width: var(--thumb);
  height: var(--thumb);
  margin-top: calc((var(--track-h) - var(--thumb)) / 2);
  border-radius: 50%;
  background: var(--slider-thumb, var(--primary));
  box-shadow: 0 0 0 2px var(--background);
  border-image: linear-gradient(90deg, var(--fill) 50%, transparent 0) 0 1 /
    calc(50% - var(--track-h) / 2) 100vw / 0 100vw;
  transition: box-shadow 0.15s;
}
.gooseui-slider::-moz-range-track {
  height: var(--track-h);
  border-radius: 9999px;
  background: var(--slider-track, var(--muted));
}
.gooseui-slider::-moz-range-progress {
  height: var(--track-h);
  border-radius: 9999px;
  background: var(--fill);
}
.gooseui-slider::-moz-range-thumb {
  cursor: grab;
  width: var(--thumb);
  height: var(--thumb);
  border: 2px solid var(--background);
  border-radius: 50%;
  background: var(--slider-thumb, var(--primary));
  transition: box-shadow 0.15s;
}
.gooseui-slider:not(:disabled):hover::-webkit-slider-thumb {
  box-shadow: 0 0 0 2px var(--background), 0 0 0 4px color-mix(in oklab, var(--primary) 25%, transparent);
}
.gooseui-slider:not(:disabled):hover::-moz-range-thumb {
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--primary) 25%, transparent);
}
.gooseui-slider:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ring);
}
.gooseui-slider:focus-visible::-moz-range-thumb {
  box-shadow: 0 0 0 2px var(--ring);
}
@media (prefers-reduced-motion: reduce) {
  .gooseui-slider::-webkit-slider-thumb,
  .gooseui-slider::-moz-range-thumb {
    transition: none;
  }
}
`;
/**
 * Helper component to render SlidingNumber with prefix/suffix from formatValue
 */
function FormattedSlidingNumber({ value, formatValue, }: {
    value: number;
    formatValue: (v: number) => string;
}) {
    const formatted = formatValue(value);
    const valueStr = String(value);
    const numberIndex = formatted.indexOf(valueStr);
    if (numberIndex === -1)
        return <>{formatted}</>;
    return (<>
      {formatted.slice(0, numberIndex)}
      <SlidingNumber value={value}/>
      {formatted.slice(numberIndex + valueStr.length)}
    </>);
}
const defaultFormat = (v: number) => String(v);
/**
 * Slider
 *
 * Native <input type="range"> with styled track, thumb and fill.
 * The fill is pure CSS, the client part only mirrors the value for
 * the label and onValueChange.
 */
export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(({ value, defaultValue = 50, min = 0, max = 100, step = 1, onValueChange, disabled = false, showValue = false, animateValue = false, formatValue = defaultFormat, size = "md", label, name, className, }, ref) => {
    const [internalValue, setInternalValue] = React.useState(value ?? defaultValue);
    const currentValue = value ?? internalValue;
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const next = Number(e.target.value);
        setInternalValue(next);
        onValueChange?.(next);
    };
    return (<div className={cn("flex items-center gap-3", className)}>
        <style href="gooseui-slider" precedence="default">
          {css}
        </style>
        <input ref={ref} type="range" name={name} min={min} max={max} step={step} value={currentValue} onChange={handleChange} disabled={disabled} aria-valuetext={formatValue(currentValue)} aria-label={label} data-size={size} className="gooseui-slider"/>
        {showValue && (<span className="min-w-[3ch] text-sm font-medium tabular-nums text-muted-foreground">
            {animateValue ? (<FormattedSlidingNumber value={currentValue} formatValue={formatValue}/>) : (formatValue(currentValue))}
          </span>)}
      </div>);
});
Slider.displayName = "Slider";

