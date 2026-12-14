"use client"

import * as React from "react"
import { useState } from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

// ---- inlined from registry/default/lib/utils.ts ----
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ---- inlined from registry/default/ui/input.tsx ----
export type InputProps = Omit<
  InputPrimitive.Props & React.RefAttributes<HTMLInputElement>,
  "size"
> & {
  size?: "sm" | "default" | "lg" | number;
  unstyled?: boolean;
  nativeInput?: boolean;
};

export function Input({
  className,
  size = "default",
  style,
  unstyled = false,
  nativeInput = false,
  ...props
}: InputProps): React.ReactElement {
  const nativeStyle = typeof style === "function" ? undefined : style;
  const inputClassName = cn(
    "h-8.5 w-full min-w-0 rounded-[inherit] px-[calc(--spacing(3)-1px)] leading-8.5 outline-none [transition:background-color_5000000s_ease-in-out_0s] placeholder:text-muted-foreground/72 sm:h-7.5 sm:leading-7.5",
    size === "sm" &&
      "h-7.5 px-[calc(--spacing(2.5)-1px)] leading-7.5 sm:h-6.5 sm:leading-6.5",
    size === "lg" && "h-9.5 leading-9.5 sm:h-8.5 sm:leading-8.5",
    props.type === "search" &&
      "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
    props.type === "file" &&
      "text-muted-foreground file:me-3 file:bg-transparent file:font-medium file:text-foreground file:text-sm",
  );

  return (
    <span
      className={
        cn(
          !unstyled &&
            "relative inline-flex w-full rounded-lg border border-input bg-background not-dark:bg-clip-padding text-base text-foreground shadow-xs/5 ring-ring/24 transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] has-focus-visible:has-aria-invalid:border-destructive/64 has-focus-visible:has-aria-invalid:ring-destructive/16 has-aria-invalid:border-destructive/36 has-focus-visible:border-ring has-autofill:bg-foreground/4 has-disabled:opacity-64 has-[:disabled,:focus-visible,[aria-invalid]]:shadow-none has-focus-visible:ring-[3px] sm:text-sm dark:bg-input/32 dark:has-autofill:bg-foreground/8 dark:has-aria-invalid:ring-destructive/24 dark:not-has-disabled:not-has-focus-visible:not-has-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)]",
          className,
        ) || undefined
      }
      data-size={size}
      data-slot="input-control"
    >
      {nativeInput ? (
        <input
          className={inputClassName}
          data-slot="input"
          size={typeof size === "number" ? size : undefined}
          style={nativeStyle}
          {...(props as React.ComponentPropsWithoutRef<"input">)}
        />
      ) : (
        <InputPrimitive
          className={inputClassName}
          data-slot="input"
          size={typeof size === "number" ? size : undefined}
          {...props}
        />
      )}
    </span>
  );
}

export { InputPrimitive };

// ---- inlined from registry/default/ui/slider.tsx ----
export function Slider({
  className,
  children,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: SliderPrimitive.Root.Props): React.ReactElement {
  const _values = React.useMemo(() => {
    if (value !== undefined) {
      return Array.isArray(value) ? value : [value];
    }
    if (defaultValue !== undefined) {
      return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
    }
    return [min];
  }, [value, defaultValue, min]);

  return (
    <SliderPrimitive.Root
      className={cn("data-[orientation=horizontal]:w-full", className)}
      defaultValue={defaultValue}
      max={max}
      min={min}
      thumbAlignment="edge"
      value={value}
      {...props}
    >
      {children}
      <SliderPrimitive.Control
        className="flex touch-none select-none data-disabled:pointer-events-none data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=horizontal]:w-full data-[orientation=horizontal]:min-w-44 data-[orientation=vertical]:flex-col data-disabled:opacity-64"
        data-slot="slider-control"
      >
        <SliderPrimitive.Track
          className="relative grow select-none before:absolute before:rounded-full before:bg-input data-[orientation=horizontal]:h-1 data-[orientation=vertical]:h-full data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-1 data-[orientation=horizontal]:before:inset-x-0.5 data-[orientation=vertical]:before:inset-x-0 data-[orientation=horizontal]:before:inset-y-0 data-[orientation=vertical]:before:inset-y-0.5"
          data-slot="slider-track"
        >
          <SliderPrimitive.Indicator
            className="select-none rounded-full bg-primary data-[orientation=horizontal]:ms-0.5 data-[orientation=vertical]:mb-0.5"
            data-slot="slider-indicator"
          />
          {Array.from({ length: _values.length }, (_, index) => (
            <SliderPrimitive.Thumb
              className="block size-5 shrink-0 select-none rounded-full border border-input bg-white not-dark:bg-clip-padding shadow-xs/5 outline-none transition-[box-shadow,scale] before:absolute before:inset-0 before:rounded-full before:shadow-[0_1px_--theme(--color-black/4%)] has-focus-visible:ring-[3px] has-focus-visible:ring-ring/24 data-dragging:scale-120 sm:size-4 dark:border-background dark:has-focus-visible:ring-ring/48 [:has(*:focus-visible),[data-dragging]]:shadow-none"
              data-slot="slider-thumb"
              index={index}
              key={String(index)}
            />
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

export function SliderValue({
  className,
  ...props
}: SliderPrimitive.Value.Props): React.ReactElement {
  return (
    <SliderPrimitive.Value
      className={cn("flex justify-end text-sm", className)}
      data-slot="slider-value"
      {...props}
    />
  );
}

export { SliderPrimitive };

// ---- inlined from registry/default/ui/color-picker.tsx ----
type Hsv = { h: number; s: number; v: number };

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Parses "#rgb" or "#rrggbb" (the # is optional). Returns null when invalid. */
export function hexToHsv(hex: string): Hsv | null {
  const match = HEX_PATTERN.exec(hex.trim());
  if (!match?.[1]) return null;
  const digits =
    match[1].length === 3 ? [...match[1]].map((c) => c + c).join("") : match[1];
  const [r, g, b] = [0, 2, 4].map(
    (i) => Number.parseInt(digits.slice(i, i + 2), 16) / 255,
  ) as [number, number, number];
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d + 6) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return { h: h * 60, s: max ? d / max : 0, v: max };
}

/** Returns a lowercase "#rrggbb". */
export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    const c = v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`;
}

type ColorPickerContextValue = {
  hsv: Hsv;
  hex: string;
  disabled: boolean;
  setHsv: (hsv: Hsv) => void;
  setHex: (hex: string) => void;
};

const ColorPickerContext = React.createContext<ColorPickerContextValue | null>(
  null,
);

export function useColorPicker(): ColorPickerContextValue {
  const context = React.useContext(ColorPickerContext);
  if (!context) {
    throw new Error("ColorPicker parts must be used within <ColorPicker>.");
  }
  return context;
}

export function ColorPicker({
  value: valueProp,
  defaultValue = "#3b82f6",
  onValueChange,
  disabled = false,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue"> & {
  /** Hex colour, e.g. "#3b82f6". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
}): React.ReactElement {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const hex = (valueProp ?? internalValue).toLowerCase();
  // HSV is kept in state so the hue survives greys and black, which have no hue in hex.
  const [hsv, setHsvState] = React.useState<Hsv>(
    () => hexToHsv(hex) ?? { h: 0, s: 0, v: 0 },
  );
  if (hsvToHex(hsv) !== hex) {
    const next = hexToHsv(hex);
    if (next) setHsvState(next.s && next.v ? next : { ...next, h: hsv.h });
  }

  const commit = (nextHsv: Hsv) => {
    setHsvState(nextHsv);
    const nextHex = hsvToHex(nextHsv);
    if (nextHex === hex) return;
    if (valueProp === undefined) setInternalValue(nextHex);
    onValueChange?.(nextHex);
  };

  const setHex = (next: string) => {
    const parsed = hexToHsv(next);
    if (parsed) commit(parsed.s && parsed.v ? parsed : { ...parsed, h: hsv.h });
  };

  return (
    <ColorPickerContext.Provider
      value={{ disabled, hex, hsv, setHex, setHsv: commit }}
    >
      <div
        className={cn(
          "flex w-full flex-col gap-3 data-disabled:pointer-events-none data-disabled:opacity-64",
          className,
        )}
        data-disabled={disabled || undefined}
        data-slot="color-picker"
        {...props}
      />
    </ColorPickerContext.Provider>
  );
}

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);

/** Saturation (x) and brightness (y) for the current hue. Arrow keys move 1%, Shift moves 10%. */
export function ColorPickerArea({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  const { hsv, setHsv, disabled } = useColorPicker();
  const ref = React.useRef<HTMLDivElement>(null);

  const moveTo = (e: React.PointerEvent) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setHsv({
      h: hsv.h,
      s: clamp((e.clientX - rect.left) / rect.width),
      v: clamp(1 - (e.clientY - rect.top) / rect.height),
    });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const delta: Record<string, [number, number]> = {
      ArrowDown: [0, -step],
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, step],
    };
    const d = delta[e.key];
    if (!d) return;
    e.preventDefault();
    setHsv({ h: hsv.h, s: clamp(hsv.s + d[0]), v: clamp(hsv.v + d[1]) });
  };

  return (
    <div
      className={cn(
        "relative h-40 w-full touch-none select-none rounded-lg",
        className,
      )}
      data-slot="color-picker-area"
      onPointerDown={(e) => {
        if (disabled) return;
        // Stops the mousedown default from moving focus off the thumb we focus below.
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        moveTo(e);
        ref.current?.querySelector<HTMLElement>("[role=slider]")?.focus();
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) moveTo(e);
      }}
      ref={ref}
      style={{
        backgroundColor: `hsl(${hsv.h} 100% 50%)`,
        backgroundImage:
          "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
      }}
      {...props}
    >
      <div className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-black/8 ring-inset dark:ring-white/8" />
      <div
        aria-label="Saturation and brightness"
        aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
        className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.24),0_1px_3px_rgb(0_0_0/0.24)] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/48"
        onKeyDown={onKeyDown}
        role="slider"
        style={{
          backgroundColor: hsvToHex(hsv),
          left: `${hsv.s * 100}%`,
          top: `${(1 - hsv.v) * 100}%`,
        }}
        tabIndex={disabled ? -1 : 0}
      />
    </div>
  );
}

export function ColorPickerHue({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof Slider>,
  "value" | "defaultValue" | "onValueChange" | "min" | "max"
>): React.ReactElement {
  const { hsv, setHsv, disabled } = useColorPicker();
  return (
    <Slider
      aria-label="Hue"
      className={cn(
        "**:data-[slot=slider-track]:h-3 **:data-[slot=slider-indicator]:bg-transparent **:data-[slot=slider-track]:before:bg-[linear-gradient(to_right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)]",
        className,
      )}
      data-slot="color-picker-hue"
      disabled={disabled}
      max={360}
      min={0}
      onValueChange={(v) =>
        setHsv({ ...hsv, h: Array.isArray(v) ? (v[0] ?? 0) : v })
      }
      value={[Math.round(hsv.h)]}
      {...props}
    />
  );
}

/** Hex text field. Typed values apply once they parse, so half-typed input never jumps the colour. */
export function ColorPickerInput({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof Input>,
  "value" | "defaultValue" | "onChange"
>): React.ReactElement {
  const { hex, setHex, disabled } = useColorPicker();
  const [draft, setDraft] = React.useState(hex);
  const [focused, setFocused] = React.useState(false);

  return (
    <Input
      aria-label="Hex colour"
      className={cn("font-mono", className)}
      data-slot="color-picker-input"
      disabled={disabled}
      maxLength={7}
      onBlur={() => setFocused(false)}
      onChange={(e) => {
        setDraft(e.target.value);
        if (/^#?[0-9a-f]{6}$/i.test(e.target.value)) setHex(e.target.value);
      }}
      onFocus={() => {
        setDraft(hex);
        setFocused(true);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") setHex(draft);
      }}
      spellCheck={false}
      value={focused ? draft : hex}
      {...props}
    />
  );
}

export function ColorPickerSwatches({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn("flex flex-wrap gap-1.5", className)}
      data-slot="color-picker-swatches"
      {...props}
    />
  );
}

export function ColorPickerSwatch({
  value,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "value"> & {
  /** Hex colour this swatch selects. */
  value: string;
}): React.ReactElement {
  const { hex, setHex, disabled } = useColorPicker();
  const selected = hex === value.toLowerCase();

  return (
    <button
      aria-label={value}
      aria-pressed={selected}
      className={cn(
        "size-6 shrink-0 cursor-pointer rounded-md shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-background",
        className,
      )}
      data-slot="color-picker-swatch"
      disabled={disabled}
      onClick={() => setHex(value)}
      style={{ backgroundColor: value }}
      type="button"
      {...props}
    />
  );
}

// title: Label colour swatches with hex input
"use client";

// Label colours are deliberate, so they stay raw hex rather than theme tokens.
const LABEL_COLOURS = [
  "#6b7280",
  "#ef4444",
  "#f59e0b",
  "#10b981",
  "#0ea5e9",
  "#6366f1",
  "#a855f7",
  "#ec4899",
];

export default function Particle() {
  const [color, setColor] = useState("#6366f1");

  return (
    <div className="flex w-full max-w-xs flex-col gap-4 rounded-xl border p-4">
      <div className="flex items-center gap-2">
        <span
          className="rounded-full px-2 py-0.5 font-medium text-white text-xs"
          style={{ backgroundColor: color }}
        >
          design-review
        </span>
        <span className="text-muted-foreground text-xs">Label preview</span>
      </div>
      <ColorPicker onValueChange={setColor} value={color}>
        <ColorPickerSwatches className="gap-2">
          {LABEL_COLOURS.map((c) => (
            <ColorPickerSwatch
              className="size-7 rounded-full"
              key={c}
              value={c}
            />
          ))}
        </ColorPickerSwatches>
        <ColorPickerInput className="w-28" />
      </ColorPicker>
    </div>
  );
}
