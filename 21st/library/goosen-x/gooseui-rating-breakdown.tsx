import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import * as React from "react";
import type { CSSProperties } from "react";

// lib/utils.ts
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}


// registry/gooseui/ui/rating.tsx
type RatingShape = "star" | "sparkle";
type RatingSize = "sm" | "md" | "lg";
type RatingLabels = {
    /** Accessible name of the whole rating */
    group: string;
    /** Accessible name of a single option in interactive mode */
    item: (value: number, max: number) => string;
    /** Screen reader text in read-only mode */
    summary: (value: number, max: number) => string;
    /** Accessible name of the "no rating" option added by allowClear */
    clear: string;
};
type RatingProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
    value?: number | null;
    defaultValue?: number | null;
    /**
     * Called with the new score, or null after clearing.
     * Works when Rating is rendered inside a client component.
     */
    onValueChange?: (value: number | null) => void;
    max?: number;
    size?: RatingSize;
    shape?: RatingShape;
    readOnly?: boolean;
    disabled?: boolean;
    /** Name of the radio group, so the score is sent with a form */
    name?: string;
    /** The form must have a score before it can be sent */
    required?: boolean;
    /** Clicking the selected star again clears the rating */
    allowClear?: boolean;
    labels?: Partial<RatingLabels>;
};
const rating_defaultLabels: RatingLabels = {
    group: "Rating",
    item: (value, max) => `${value} of ${max}`,
    summary: (value, max) => `Rated ${Number(value.toFixed(1))} out of ${max}`,
    clear: "No rating",
};
const sizeClass: Record<RatingSize, string> = {
    sm: "size-4",
    md: "size-6",
    lg: "size-8",
};
// Star polygon centred in a 24×24 box with the first point facing up.
function polygon(points: number, outer: number, inner: number) {
    const coords: string[] = [];
    for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const angle = (Math.PI / points) * i - Math.PI / 2;
        coords.push(`${(12 + r * Math.cos(angle)).toFixed(2)},${(12 + r * Math.sin(angle)).toFixed(2)}`);
    }
    return coords.join(" ");
}
const SHAPES: Record<RatingShape, string> = {
    star: polygon(5, 10.5, 4.4),
    sparkle: polygon(8, 10.5, 5),
};
// One keyframes name per score: switching 3 → 4 changes the name on every
// lit star, which restarts the flash without any JavaScript.
const POP_NAMES = 10;
const popFrames = "0%{scale:1}35%{scale:1.35}65%{scale:.9}100%{scale:1}";
const R = ".gooseui-rating";
// :where keeps specificity low, so the hover preview below can override it
const lit = (state: string) => `${R} :where(.gr-cell:has(${state}),.gr-cell:has(~ .gr-cell ${state}))`;
const rating_styles = `
${Array.from({ length: POP_NAMES }, (_, i) => `@keyframes gooseui-rating-pop-${i + 1}{${popFrames}}`).join("\n")}
@keyframes gooseui-rating-ring{0%{scale:.4;opacity:.7;stroke-width:5px}100%{scale:1.7;opacity:0;stroke-width:0}}
${R}{--gr-pop:gooseui-rating-pop-1}
${Array.from({ length: POP_NAMES }, (_, i) => `${R}:has(input[value="${i + 1}"]:checked){--gr-pop:gooseui-rating-pop-${i + 1}}`).join("\n")}
${R} .gr-star{color:color-mix(in oklab,var(--muted-foreground) 40%,transparent);transition:color 150ms,opacity 150ms}
${R} .gr-shape,${R} .gr-ring{transform-box:fill-box;transform-origin:center}
${R} .gr-shape{fill:transparent;transition:fill 150ms}
${R} .gr-ring{display:none}
${lit(":checked")} .gr-star{color:inherit}
${lit(":checked")} .gr-shape{fill:currentColor}
${R} .gr-star:has(:focus-visible){outline:2px solid var(--ring);outline-offset:1px}
${R}:has(.gr-clear:focus-visible){outline:2px solid var(--ring);outline-offset:2px;border-radius:4px}
${R} .gr-unset{display:none}
${R} .gr-cell:has(:checked) .gr-unset{display:block}
@media (hover:hover){
  ${R}:not([data-disabled]):hover .gr-star{color:color-mix(in oklab,var(--muted-foreground) 40%,transparent)}
  ${R}:not([data-disabled]):hover .gr-shape{fill:transparent}
  ${R}:not([data-disabled]):hover .gr-cell:is(:hover,:has(~ .gr-cell:hover)) .gr-star{color:inherit;opacity:.8}
  ${R}:not([data-disabled]):hover .gr-cell:is(:hover,:has(~ .gr-cell:hover)) .gr-shape{fill:currentColor}
}
@media (prefers-reduced-motion:no-preference){
  ${lit(":checked:user-valid")} .gr-shape{animation:var(--gr-pop) 450ms ease-out both;animation-delay:calc(var(--gr-i) * 60ms)}
  ${R} .gr-cell:has(:checked:user-valid) .gr-ring{display:block;animation:gooseui-rating-ring 700ms ease-out both;animation-delay:calc(var(--gr-i) * 60ms)}
}
`;
function ShapeIcon({ shape, className, filled, }: {
    shape: RatingShape;
    className?: string;
    filled: boolean;
}) {
    return (<svg viewBox="0 0 24 24" aria-hidden="true" className={cn("overflow-visible", className)}>
      <polygon points={SHAPES[shape]} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round"/>
    </svg>);
}
function ReadOnlyRating({ value, max, size, shape, labels, className, ...rest }: Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
    value: number;
    max: number;
    size: RatingSize;
    shape: RatingShape;
    labels: RatingLabels;
}) {
    const clamped = Math.max(0, Math.min(max, value));
    return (<div role="img" aria-label={labels.summary(clamped, max)} className={cn("inline-flex items-center gap-0.5 text-primary", className)} {...rest}>
      {Array.from({ length: max }, (_, i) => {
            const fraction = Math.max(0, Math.min(1, clamped - i));
            return (<span key={i} className={cn("relative inline-block", sizeClass[size])}>
            <ShapeIcon shape={shape} filled={false} className="absolute inset-0 size-full text-muted-foreground/40"/>
            <span className="absolute inset-y-0 left-0 overflow-hidden motion-safe:transition-[width] motion-safe:duration-500 motion-safe:ease-out" style={{ width: `${fraction * 100}%` }}>
              <ShapeIcon shape={shape} filled className={cn("block", sizeClass[size])}/>
            </span>
          </span>);
        })}
    </div>);
}
/**
 * Star rating on native radio inputs. Hover preview, fill and the flash on
 * selection are plain CSS, so it works in Server Components and without JS.
 */
function Rating({ value, defaultValue, onValueChange, max = 5, size = "md", shape = "star", readOnly = false, disabled = false, name, required, allowClear = false, labels: labelsProp, className, ...rest }: RatingProps) {
    const labels = { ...rating_defaultLabels, ...labelsProp };
    const id = React.useId();
    if (readOnly) {
        return (<ReadOnlyRating value={value ?? defaultValue ?? 0} max={max} size={size} shape={shape} labels={labels} className={className} {...rest}/>);
    }
    // Controlled only with a handler, otherwise value is just the start state
    const controlled = value !== undefined && onValueChange !== undefined;
    const initial = value !== undefined ? value : (defaultValue ?? null);
    const state = (n: number | null) => controlled ? { checked: value === n } : { defaultChecked: initial === n };
    const input = (n: number | null) => ({
        type: "radio" as const,
        name: name ?? `gooseui-rating${id}`,
        // Without a name the group stays out of any surrounding form
        form: name ? undefined : `${id}-none`,
        value: n ?? "",
        disabled,
        required,
        onChange: onValueChange ? () => onValueChange(n) : undefined,
        ...state(n),
    });
    const clearId = `${id}-clear`;
    return (<div role="radiogroup" aria-label={labels.group} aria-disabled={disabled || undefined} data-disabled={disabled ? "" : undefined} className={cn("gooseui-rating inline-flex items-center text-primary", disabled && "opacity-50", className)} {...rest}>
      <style href="gooseui-rating" precedence="default">
        {rating_styles}
      </style>
      {allowClear && (<input {...input(null)} id={clearId} aria-label={labels.clear} className="gr-clear sr-only"/>)}
      {Array.from({ length: max }, (_, i) => {
            const n = i + 1;
            return (<span key={n} className="gr-cell relative inline-flex" style={{ "--gr-i": i } as React.CSSProperties}>
            <label className={cn("gr-star inline-flex rounded-sm p-0.5", disabled ? "cursor-not-allowed" : "cursor-pointer")}>
              <input {...input(n)} aria-label={labels.item(n, max)} className="sr-only"/>
              <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("overflow-visible", sizeClass[size])}>
                <circle cx={12} cy={12} r={10} fill="none" stroke="currentColor" className="gr-ring"/>
                <polygon points={SHAPES[shape]} stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" className="gr-shape"/>
              </svg>
            </label>
            {allowClear && !disabled && (
                // Covers the selected star: a second click picks "no rating"
                <label htmlFor={clearId} aria-hidden="true" className="gr-unset absolute inset-0 cursor-pointer"/>)}
          </span>);
        })}
    </div>);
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
const css = `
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
        {css}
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


// rating-breakdown.tsx
/**
 * Vote counts per score. An array is ordered from the lowest score:
 * `[ones, twos, threes, fours, fives]`. An object is keyed by score.
 */
export type RatingCounts = number[] | Record<number, number>;
export type RatingBreakdownLabels = {
    /** Text under the average, e.g. "128 ratings" */
    total: (total: number) => string;
    /** Accessible description of one row */
    row: (score: number, count: number, percent: number) => string;
    /** Accessible name of the stars next to the average */
    summary: (average: number, max: number) => string;
};
export type RatingBreakdownProps = Omit<React.ComponentProps<"div">, "children"> & {
    counts: RatingCounts;
    /** Highest score. Defaults to the array length or 5 */
    max?: number;
    shape?: RatingShape;
    /** Formats the large average number */
    formatAverage?: (average: number) => string;
    /** Formats the vote count at the end of each row */
    formatCount?: (count: number) => string;
    /**
     * Grow the bars from zero once, when the block first renders. Where
     * @starting-style is unsupported, or with reduced motion, the bars are full.
     */
    animate?: boolean;
    labels?: Partial<RatingBreakdownLabels>;
};
const defaultLabels: RatingBreakdownLabels = {
    total: (total) => `${total.toLocaleString("en-US")} ${total === 1 ? "rating" : "ratings"}`,
    row: (score, count, percent) => `${score} stars: ${count} (${Math.round(percent)}%)`,
    summary: (average, max) => `Average ${average.toFixed(1)} out of ${max}`,
};
// Bars are full by default. On first paint they grow from 0 (@starting-style),
// each row a little later than the one above. No JS involved.
const styles = `
@media (prefers-reduced-motion:no-preference){
  .gooseui-rating-breakdown[data-animate] .gooseui-rating-breakdown-bar{
    transition:scale .6s cubic-bezier(.22,1,.36,1) calc(var(--rb-i) * 80ms),width .5s cubic-bezier(.3,.55,.35,1);
    @starting-style{scale:0 1}
  }
  .gooseui-rating-breakdown:not([data-animate]) .gooseui-rating-breakdown-bar{
    transition:width .5s cubic-bezier(.3,.55,.35,1);
  }
}
`;
function countFor(counts: RatingCounts, score: number) {
    const raw = Array.isArray(counts) ? counts[score - 1] : counts[score];
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
}
export function RatingBreakdown({ counts, max: maxProp, shape = "star", formatAverage = (average) => average.toFixed(1), formatCount = (count) => count.toLocaleString("en-US"), animate = true, labels: labelsProp, className, ...rest }: RatingBreakdownProps) {
    const labels = { ...defaultLabels, ...labelsProp };
    const max = maxProp ?? (Array.isArray(counts) ? counts.length : 5);
    const scores = Array.from({ length: max }, (_, i) => max - i);
    let total = 0;
    let sum = 0;
    for (const score of scores) {
        const count = countFor(counts, score);
        total += count;
        sum += count * score;
    }
    const average = total > 0 ? sum / total : 0;
    return (<div data-animate={animate ? "" : undefined} className={cn("gooseui-rating-breakdown", "flex w-full flex-col gap-6 sm:flex-row sm:items-center", className)} {...rest}>
      <style href="gooseui-rating-breakdown" precedence="default">
        {styles}
      </style>
      <div className="flex shrink-0 flex-col items-center gap-2 sm:w-40">
        <SlidingNumber value={average} text={formatAverage(average)} className="text-5xl font-semibold tracking-tight"/>
        <Rating readOnly value={average} max={max} shape={shape} size="sm" labels={{ summary: labels.summary }}/>
        <SlidingNumber value={total} text={labels.total(total)} className="text-sm font-normal text-muted-foreground"/>
      </div>

      <ul className="flex flex-1 flex-col gap-2">
        {scores.map((score, i) => {
            const count = countFor(counts, score);
            const percent = total > 0 ? (count / total) * 100 : 0;
            return (<li key={score} className="flex items-center gap-3 text-sm">
              <span className="sr-only">
                {labels.row(score, count, percent)}
              </span>
              <span aria-hidden="true" className="w-4 shrink-0 text-right font-medium tabular-nums">
                {score}
              </span>
              <span aria-hidden="true" className="relative h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <span className="gooseui-rating-breakdown-bar absolute inset-y-0 left-0 origin-left rounded-full bg-primary" style={{
                    width: `${percent}%`,
                    "--rb-i": i,
                } as React.CSSProperties}/>
              </span>
              <span aria-hidden="true" className="flex w-12 shrink-0 justify-end text-muted-foreground">
                <SlidingNumber value={count} text={formatCount(count)} className="font-normal"/>
              </span>
            </li>);
        })}
      </ul>
    </div>);
}

