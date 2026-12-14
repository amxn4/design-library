"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView as useMotionInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
  type SpringOptions,
  type Transition,
} from "motion/react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

/** Reads the reduced-motion preference after hydration to avoid SSR mismatches. */
function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const DEFAULT_SPRING: SpringOptions = {
  stiffness: 200,
  damping: 20,
  mass: 0.4,
};

const ROLL_MASK =
  "linear-gradient(to bottom, transparent 0%, #000 8%, #000 92%, transparent 100%)";

function Digit({
  position,
  digit,
  reduce,
}: {
  position: MotionValue<number>;
  digit: number;
  reduce: boolean;
}) {
  const offset = useTransform(position, (latest) => {
    const current = ((latest % 10) + 10) % 10;
    let distance = (digit - current) % 10;
    if (distance > 5) distance -= 10;
    else if (distance < -5) distance += 10;
    return distance;
  });
  const transform = useTransform(
    offset,
    (distance) => `translateY(${distance * 100}%)`,
  );
  const opacity = useTransform(offset, (distance) =>
    Math.max(0.15, 1 - Math.abs(distance) * 0.28),
  );
  const filter = useTransform(
    offset,
    (distance) => `blur(${Math.min(1.8, Math.abs(distance) * 0.55)}px)`,
  );

  return (
    <motion.span
      data-slot="sliding-number-digit"
      aria-hidden="true"
      style={reduce ? { transform } : { transform, opacity, filter }}
      className="absolute inset-0 flex items-center justify-center will-change-transform"
    >
      {digit}
    </motion.span>
  );
}

function Roller({
  display,
  place,
  spring,
  reduce,
  className,
}: {
  display: MotionValue<number>;
  place: number;
  spring: SpringOptions;
  reduce: boolean;
  className?: string;
}) {
  const target = useTransform(display, (latest) =>
    Math.floor(Math.abs(latest) / place),
  );
  const animated = useSpring(target, spring);
  const position = reduce ? target : animated;

  return (
    <span
      data-slot="sliding-number-roller"
      className={cn(
        "relative inline-block w-[1ch] overflow-hidden align-bottom leading-none",
        className,
      )}
      style={{
        WebkitMaskImage: ROLL_MASK,
        maskImage: ROLL_MASK,
      }}
    >
      <span className="invisible" aria-hidden="true">
        0
      </span>
      {Array.from({ length: 10 }, (_, digit) => (
        <Digit key={digit} position={position} digit={digit} reduce={reduce} />
      ))}
    </span>
  );
}

export type SlidingNumberVariant = "roll" | "flip";

export type SlidingNumberFlipDirection = "up" | "down";

function FlipDigit({
  display,
  place,
  reduce,
  direction,
  className,
}: {
  display: MotionValue<number>;
  place: number;
  reduce: boolean;
  direction: SlidingNumberFlipDirection;
  className?: string;
}) {
  const read = React.useCallback(
    (latest: number) => Math.floor(Math.abs(latest) / place) % 10,
    [place],
  );
  const [digit, setDigit] = React.useState(() => read(display.get()));

  React.useEffect(
    () => display.on("change", (latest) => setDigit(read(latest))),
    [display, read],
  );

  const sign = direction === "up" ? -1 : 1;

  return (
    <span
      data-slot="sliding-number-digit"
      aria-hidden="true"
      className={cn(
        "relative inline-flex h-[1.16em] w-[0.74em] items-center justify-center overflow-hidden rounded-[0.16em] border border-border bg-card text-card-foreground shadow-sm",
        className,
      )}
      style={{ perspective: "640px" }}
    >
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-foreground/[0.04] via-transparent to-foreground/[0.06]" />
      <span className="pointer-events-none absolute inset-x-0 top-1/2 z-[1] h-px -translate-y-1/2 bg-border/80" />
      <AnimatePresence initial={false}>
        <motion.span
          key={digit}
          initial={reduce ? false : { rotateX: sign * 92, opacity: 0 }}
          animate={{ rotateX: 0, opacity: 1 }}
          exit={
            reduce
              ? { opacity: 0, transition: { duration: 0 } }
              : { rotateX: sign * -92, opacity: 0 }
          }
          transition={{ duration: reduce ? 0 : 0.34, ease: [0.25, 0.1, 0.35, 1] }}
          className="absolute inset-0 flex items-center justify-center will-change-transform"
        >
          {digit}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function DigitCell({
  display,
  place,
  spring,
  reduce,
  variant,
  flipDirection,
  className,
}: {
  display: MotionValue<number>;
  place: number;
  spring: SpringOptions;
  reduce: boolean;
  variant: SlidingNumberVariant;
  flipDirection: SlidingNumberFlipDirection;
  className?: string;
}) {
  return variant === "flip" ? (
    <FlipDigit
      display={display}
      place={place}
      reduce={reduce}
      direction={flipDirection}
      className={className}
    />
  ) : (
    <Roller
      display={display}
      place={place}
      spring={spring}
      reduce={reduce}
      className={className}
    />
  );
}

export type SlidingNumberSignDisplay = "auto" | "always" | "exceptZero" | "never";

type NumberFormat = {
  decimals: number;
  decimalSeparator: string;
  thousandSeparator?: string;
  signDisplay: SlidingNumberSignDisplay;
};

function resolveSign(
  value: number,
  fixed: string,
  signDisplay: SlidingNumberSignDisplay,
) {
  const numeric = Number(fixed);
  if (signDisplay === "never") return "";
  if (numeric === 0) return signDisplay === "always" ? "+" : "";
  if (value < 0) return "-";
  return signDisplay === "auto" ? "" : "+";
}

function formatNumber(value: number, options: NumberFormat) {
  const { decimals, decimalSeparator, thousandSeparator, signDisplay } = options;
  const fixed = Math.abs(value).toFixed(decimals);
  const sign = resolveSign(value, fixed, signDisplay);
  const [integer = "0", fraction] = fixed.split(".");
  const int =
    thousandSeparator === undefined
      ? integer
      : integer.replace(/\B(?=(\d{3})+(?!\d))/g, thousandSeparator);
  return fraction
    ? `${sign}${int}${decimalSeparator}${fraction}`
    : `${sign}${int}`;
}

export type SlidingNumberProps = Omit<
  React.ComponentProps<"span">,
  "children"
> & {
  /** Target value to display. Non-finite values render as `0`. */
  number: number;
  /** When set, the component counts up from this value to `number` on mount. */
  fromNumber?: number;
  /** Keep the integer width equal to the target value so it does not jump. */
  padStart?: boolean;
  /** Number of fractional digits to render, clamped to 0–6. @default 0 */
  decimalPlaces?: number;
  /** Character placed between the integer and fractional parts. @default "." */
  decimalSeparator?: string;
  /** Character placed every three integer digits, e.g. `","`. */
  thousandSeparator?: string;
  /**
   * Visual treatment: `roll` slides digits like an odometer, `flip` renders
   * split-flap tiles that flip as each digit changes. @default "roll"
   */
  variant?: SlidingNumberVariant;
  /**
   * Direction the split-flap tiles rotate in `flip` mode. @default "up"
   */
  flipDirection?: SlidingNumberFlipDirection;
  /** Extra classes applied to every digit cell (roller window or flip tile). */
  digitClassName?: string;
  /** Extra classes applied to the grouping and decimal separators. */
  separatorClassName?: string;
  /** Controls when a `+` or `-` sign is rendered. @default "auto" */
  signDisplay?: SlidingNumberSignDisplay;
  /** Rendered before the rolling digits, e.g. `"$"`. */
  prefix?: string;
  /** Rendered after the rolling digits, e.g. `" USD"` or `"%"`. */
  suffix?: string;
  /** Extra classes applied to both the prefix and suffix. */
  affixClassName?: string;
  /** Wait for the element to enter the viewport before animating. @default false */
  inView?: boolean;
  /** Only animate the first time the element enters the viewport. @default true */
  inViewOnce?: boolean;
  /** Delay before the animation starts, in milliseconds. @default 0 */
  delay?: number;
  /** Start at the target value instead of `fromNumber`/`0`. @default false */
  initiallyStable?: boolean;
  /** Spring config shared by every digit roller. */
  transition?: SpringOptions;
  /** Called with the currently displayed value as it changes. */
  onNumberChange?: (value: number) => void;
  /** Called when the animation finishes. */
  onCompleted?: () => void;
  /**
   * Announce value changes to assistive technology through a polite live
   * region. Disable it for rapidly updating tickers. @default true
   */
  announce?: boolean;
  /** Overrides the text exposed to assistive technology. */
  ariaLabel?: string;
};

/**
 * Odometer-style number available in two treatments: `roll` slides every digit
 * independently with spring physics and blurs at the wheel edges, `flip`
 * renders split-flap tiles that can rotate up or down. Both support currency
 * prefixes, suffixes, decimals, grouping, signed values and per-digit styling.
 * Values are announced to assistive technology as a single formatted number,
 * and animation is disabled when `prefers-reduced-motion` is set.
 *
 * @requires react, motion/react
 */
export function SlidingNumber({
  number,
  fromNumber,
  padStart = false,
  decimalPlaces = 0,
  decimalSeparator = ".",
  thousandSeparator,
  variant = "roll",
  flipDirection = "up",
  digitClassName,
  separatorClassName,
  signDisplay = "auto",
  prefix,
  suffix,
  affixClassName,
  inView = false,
  inViewOnce = true,
  delay = 0,
  initiallyStable = false,
  transition,
  onNumberChange,
  onCompleted,
  announce = true,
  ariaLabel,
  className,
  ...props
}: SlidingNumberProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduce = useHydratedReducedMotion();
  const seen = useMotionInView(ref, { once: inViewOnce, amount: 0.35 });
  const visible = inView ? seen : true;

  const target = Number.isFinite(number) ? number : 0;
  const decimals = Math.min(6, Math.max(0, Math.floor(decimalPlaces)));
  const factor = Math.pow(10, decimals);
  const spring = transition ?? DEFAULT_SPRING;

  const counting = fromNumber !== undefined;
  const startValue =
    fromNumber !== undefined && Number.isFinite(fromNumber)
      ? fromNumber
      : target;
  const initial = initiallyStable ? target : startValue;
  const initialUnits = Math.round(initial * factor);
  const targetUnits = Math.round(target * factor);

  const [start] = React.useState(() => initialUnits);
  const display = useMotionValue(start);
  const [layout, setLayout] = React.useState(() => ({
    length: Math.max(1, Math.floor(Math.abs(initial)).toString().length),
    negative: start < 0,
    zero: start === 0,
  }));

  const onNumberChangeRef = React.useRef(onNumberChange);
  onNumberChangeRef.current = onNumberChange;
  const onCompletedRef = React.useRef(onCompleted);
  onCompletedRef.current = onCompleted;
  const springRef = React.useRef(spring);
  springRef.current = spring;

  React.useEffect(() => {
    return display.on("change", (latest) => {
      const rounded = Math.round(latest);
      const value = rounded / factor || 0;
      const length = Math.max(
        1,
        Math.floor(Math.abs(value)).toString().length,
      );
      const negative = rounded < 0;
      const zero = rounded === 0;
      setLayout((current) =>
        current.length === length &&
        current.negative === negative &&
        current.zero === zero
          ? current
          : { length, negative, zero },
      );
      onNumberChangeRef.current?.(value);
    });
  }, [display, factor]);

  React.useEffect(() => {
    if (!visible) {
      if (counting) display.jump(Math.round(startValue * factor));
      return;
    }
    if (reduce) {
      display.jump(targetUnits);
      onCompletedRef.current?.();
      return;
    }
    let controls: ReturnType<typeof animate> | undefined;
    const timer = window.setTimeout(() => {
      controls = animate(display, targetUnits, {
        type: "spring",
        ...springRef.current,
        onComplete: () => onCompletedRef.current?.(),
      } as Transition);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      controls?.stop();
    };
  }, [counting, delay, display, factor, reduce, startValue, targetUnits, visible]);

  const shownLength = padStart
    ? Math.max(
        1,
        Math.floor(Math.abs(target)).toString().length,
        layout.length,
      )
    : layout.length;

  const intPlaces = Array.from(
    { length: Math.max(1, shownLength) },
    (_, index) => Math.pow(10, shownLength - index - 1) * factor,
  );
  const fractionPlaces = Array.from({ length: decimals }, (_, index) =>
    Math.pow(10, decimals - index - 1),
  );

  const formatted = `${prefix ?? ""}${formatNumber(target, {
    decimals,
    decimalSeparator,
    thousandSeparator,
    signDisplay,
  })}${suffix ?? ""}`;
  const visualSign =
    signDisplay === "never"
      ? ""
      : layout.negative
        ? "-"
        : signDisplay === "always" ||
            (signDisplay === "exceptZero" && !layout.zero)
          ? "+"
          : "";

  return (
    <span
      ref={ref}
      data-slot="sliding-number"
      className={cn("relative inline-flex items-center tabular-nums", className)}
      {...props}
    >
      <span
        className="sr-only"
        aria-live={announce ? "polite" : "off"}
        aria-atomic="true"
      >
        {ariaLabel ?? formatted}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex items-center",
          variant === "flip" && "gap-[0.06em]",
        )}
      >
        {prefix ? (
          <span className={cn("mr-[0.12em]", affixClassName)}>{prefix}</span>
        ) : null}
        {visualSign ? (
          <span className="mr-[0.06em]">{visualSign}</span>
        ) : null}
        {intPlaces.map((place, index) => {
          const right = intPlaces.length - index - 1;
          const separator =
            thousandSeparator !== undefined && right > 0 && right % 3 === 0;
          return (
            <React.Fragment key={`int-${place}`}>
              <DigitCell
                display={display}
                place={place}
                spring={spring}
                reduce={reduce}
                variant={variant}
                flipDirection={flipDirection}
                className={digitClassName}
              />
              {separator ? (
                <span
                  className={cn(
                    variant === "flip" ? "px-[0.04em]" : undefined,
                    separatorClassName,
                  )}
                >
                  {thousandSeparator}
                </span>
              ) : null}
            </React.Fragment>
          );
        })}
        {decimals > 0 ? (
          <>
            <span
              className={cn(
                variant === "flip" ? "px-[0.04em]" : undefined,
                separatorClassName,
              )}
            >
              {decimalSeparator}
            </span>
            {fractionPlaces.map((place) => (
              <DigitCell
                key={`dec-${place}`}
                display={display}
                place={place}
                spring={spring}
                reduce={reduce}
                variant={variant}
                flipDirection={flipDirection}
                className={digitClassName}
              />
            ))}
          </>
        ) : null}
        {suffix ? (
          <span className={cn("ml-[0.12em]", affixClassName)}>{suffix}</span>
        ) : null}
      </span>
    </span>
  );
}

export default SlidingNumber;
