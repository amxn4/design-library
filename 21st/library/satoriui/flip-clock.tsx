"use client";

import { MotionConfigContext } from "motion/react";
import { cn } from "@/lib/utils";
import { cva, VariantProps } from "class-variance-authority";
import {
  FC,
  HTMLAttributes,
  type ComponentProps,
  memo,
  ReactNode,
  useEffect,
  useState,
  useSyncExternalStore,
  useContext,
} from "react";

/**
 * "user" (the default) follows a surrounding <MotionConfig reducedMotion>,
 * then the visitor's "reduce motion" device setting. "always" and "never"
 * force the calm or the full version.
 */
export type ReducedMotion = "user" | "always" | "never";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// The prop wins, then MotionConfig, then the device setting. The device is
// read as "no" while server rendering, so hydration always matches.
function useShouldReduceMotion(mode: ReducedMotion = "user") {
  const device = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
  const config = useContext(MotionConfigContext).reducedMotion;
  if (mode !== "user") return mode === "always";
  if (config === "always" || config === "never") return config === "always";
  return device;
}

const flipUnitVariants = cva(
  "relative subpixel-antialiased perspective-[1000px] rounded-md overflow-hidden",
  {
    variants: {
      size: {
        sm: "w-10 min-w-10 h-14 text-3xl", // Small (Compact UI)
        md: "w-14 min-w-14 h-20 text-5xl", // Medium (Standard sidebar/header)
        lg: "w-17 min-w-17 h-24 text-6xl", // Large (Focus/Hero)
        xl: "w-22 min-w-22 h-32 text-8xl", // Extra Large (Dashboard/Landing)
      },
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "border border-input bg-background text-foreground",
        muted: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: {
      size: "md",
      variant: "default",
    },
  },
);

interface FlipUnitProps
  extends
    HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof flipUnitVariants> {
  digit: number | string;
  /** Change digits in place instead of flipping (set by FlipClock). */
  reduce?: boolean;
}

const commonCardStyle = cn(
  "absolute inset-x-0 overflow-hidden h-1/2 bg-inherit text-inherit",
);

const FlipUnit: FC<FlipUnitProps> = memo(function FlipUnit({
  digit,
  size,
  variant,
  className,
  reduce = false,
}: FlipUnitProps) {
  const [prevDigit, setPrevDigit] = useState(digit);
  // A card flips while the shown digit lags the real one. Reduced motion
  // shows the real digit on every half, so nothing flips.
  const flipping = !reduce && digit !== prevDigit;
  const oldDigit = reduce ? digit : prevDigit;

  useEffect(() => {
    if (digit === prevDigit) return;
    // Catch up once the flip (0.3s top + 0.3s bottom) has played.
    const timer = setTimeout(() => setPrevDigit(digit), reduce ? 0 : 550);
    return () => clearTimeout(timer);
  }, [digit, prevDigit, reduce]);

  return (
    <div aria-hidden="true" className={cn(flipUnitVariants({ size, variant }), className)}>
      {/* 1. Background Top (The NEW digit waiting) */}
      <div className={cn(commonCardStyle, "rounded-t-lg top-0")}>
        <DigitSpan position="top">{digit}</DigitSpan>
      </div>

      {/* 2. Background Bottom (The OLD digit staying) */}
      <div className={cn(commonCardStyle, "rounded-b-lg translate-y-full")}>
        <DigitSpan position="bottom">{oldDigit}</DigitSpan>
      </div>

      {/* 3. Top Flap (The OLD digit falling down) */}
      <div
        className={cn(
          commonCardStyle,
          "z-20 origin-bottom backface-hidden rounded-t-lg",
          flipping && "animate-flip-top",
        )}
      >
        <DigitSpan position="top">{oldDigit}</DigitSpan>
      </div>

      {/* 4. Bottom Flap (The NEW digit appearing) */}
      <div
        className={cn(
          commonCardStyle,
          "z-10 origin-top backface-hidden rounded-b-lg translate-y-full",
          flipping && "animate-flip-bottom",
        )}
        style={{ transform: "rotateX(90deg)" }}
      >
        <DigitSpan position="bottom">{digit}</DigitSpan>
      </div>

      {/* Center Divider Shadow */}
      <div className="absolute top-1/2 left-0 w-full h-px -translate-y-1/2 bg-background/50 z-30" />
    </div>
  );
});

interface DigitSpanProps {
  children: ReactNode;
  position?: "top" | "bottom";
}

function DigitSpan({ children, position }: DigitSpanProps) {
  return (
    <span
      className={cn(
        "absolute left-0 right-0 w-full flex items-center justify-center",
        // The span should be the full height of the PARENT FlipUnit (200% of the half-card)
        "h-[200%]",
      )}
      style={{
        // If it's the top half, align the full span to the top
        // If it's the bottom half, shift the full span up so its bottom half shows
        top: position === "top" ? "0%" : "-100%",
      }}
    >
      {children}
    </span>
  );
}

const flipClockVariants = cva(
  "relative flex justify-center items-center font-mono font-medium",
  {
    variants: {
      /** Digit size, from 30px ("sm") to 96px ("xl"). */
      size: {
        sm: "text-3xl space-x-1",
        md: "text-5xl space-x-2",
        lg: "text-6xl space-x-2",
        xl: "text-8xl space-x-3",
      },
      /** Card colours, from your shadcn theme tokens. */
      variant: {
        default: "",
        secondary: "",
        destructive: "",
        outline: "",
        muted: "",
      },
    },
    defaultVariants: {
      size: "md",
      variant: "default",
    },
  },
);

interface FlipClockProps
  extends
    VariantProps<typeof flipClockVariants>,
    ComponentProps<"div"> {
  /** Count down to targetDate instead of showing the current time. */
  countdown?: boolean;
  /** The moment to count down to. Used only when countdown is true. The clock stops at zero. */
  targetDate?: Date;
  /** When to show a days column in a countdown. "auto" shows it while at least a day is left. */
  showDays?: "auto" | "always" | "never";
  /**
   * "user" follows a surrounding MotionConfig, then the visitor's reduce-motion setting.
   * "always" and "never" force the calm or the full version.
   */
  reducedMotion?: ReducedMotion;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

type FlipClockSize = NonNullable<
  VariantProps<typeof flipClockVariants>["size"]
>;

const heightMap: Record<FlipClockSize, string> = {
  sm: "text-4xl",
  md: "text-5xl",
  lg: "text-6xl",
  xl: "text-8xl",
};

function ClockSeparator({ size }: { size?: FlipClockSize }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "text-center -translate-y-[8%]",
        size ? heightMap[size] : heightMap["md"],
      )}
    >
      :
    </span>
  );
}

const FlipClock = ({
  countdown = false,
  targetDate,
  size,
  variant,
  showDays = "auto",
  reducedMotion = "user",
  className,
  style,
  ...props
}: FlipClockProps) => {
  // Reduced motion changes digits in place instead of flipping the cards.
  const reduce = useShouldReduceMotion(reducedMotion);
  // null until mounted. The page may be rendered ahead of time, on a server
  // whose clock (and time zone) is not the visitor's, so the first digits
  // come from the browser. Until then the cards hold their space, hidden.
  const [timeOrNull, setTime] = useState<TimeLeft | null>(null);
  const time = timeOrNull ?? { days: 0, hours: 0, minutes: 0, seconds: 0 };
  // Part of each card's key, so the cards start afresh on the first real
  // time instead of flipping up from the placeholder zeros.
  const phase = timeOrNull ? "live" : "wait";

  useEffect(() => {
    const tick = () => {
      const nextTime = getTime(countdown, targetDate);
      // Only update when the time shown changes, to skip needless renders.
      setTime((prev) =>
        prev && prev.seconds === nextTime.seconds && prev.minutes === nextTime.minutes ? prev : nextTime,
      );
    };
    // The first tick straight after mount, then four checks a second, so a
    // second's rollover shows at once.
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 250);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [countdown, targetDate]);

  const daysStr = String(time.days).padStart(3, "0");
  const hoursStr = String(time.hours).padStart(2, "0");
  const minutesStr = String(time.minutes).padStart(2, "0");
  const secondsStr = String(time.seconds).padStart(2, "0");

  const shouldShowDays =
    countdown &&
    (showDays === "always" || (showDays === "auto" && time.days > 0));

  return (
    <div
      className={cn(flipClockVariants({ size, variant }), className)}
      role="timer"
      style={timeOrNull ? style : { ...style, visibility: "hidden" }}
      {...props}
    >
      {/* The digits are hidden from screen readers; this is what they read. */}
      <span className="sr-only absolute">
        {shouldShowDays
          ? `${time.days} days ${hoursStr}:${minutesStr}:${secondsStr}`
          : `${hoursStr}:${minutesStr}:${secondsStr}`}
      </span>

      {/* Days */}
      {shouldShowDays && (
        <>
          {daysStr.split("").map((digit, i) => (
            <FlipUnit
              key={`${phase}-d-${i}`}
              digit={digit}
              size={size}
              variant={variant}
              reduce={reduce}
            />
          ))}
          <ClockSeparator size={size!} />
        </>
      )}

      {/* Hours */}
      {hoursStr.split("").map((digit, index) => (
        <FlipUnit
          key={`${phase}-hour-${index}`}
          digit={digit}
          size={size}
          variant={variant}
          reduce={reduce}
        />
      ))}

      <ClockSeparator size={size!} />

      {/* Minutes */}
      {minutesStr.split("").map((digit, index) => (
        <FlipUnit
          key={`${phase}-minute-${index}`}
          digit={digit}
          size={size}
          variant={variant}
          reduce={reduce}
        />
      ))}

      <ClockSeparator size={size!} />

      {/* Seconds */}
      {secondsStr.split("").map((digit, index) => (
        <FlipUnit
          key={`${phase}-second-${index}`}
          digit={digit}
          size={size}
          variant={variant}
          reduce={reduce}
        />
      ))}

      {/* Injected Keyframes (The Shadcn "Cheat Code") */}
      <style>{`
        /* Use the same duration for both to keep them in sync */
        .animate-flip-top {
          animation: flip-top-anim 0.6s ease-in forwards;
        }
        .animate-flip-bottom {
          animation: flip-bottom-anim 0.6s ease-out forwards;
        }

        @keyframes flip-top-anim {
          0% {
            transform: rotateX(0deg);
            z-index: 30;
          }
          50%,
          100% {
            transform: rotateX(-90deg);
            z-index: 10;
          }
        }

        @keyframes flip-bottom-anim {
          0%,
          50% {
            transform: rotateX(90deg);
            z-index: 10;
          }
          100% {
            transform: rotateX(0deg);
            z-index: 30;
          }
        }
      `}</style>
    </div>
  );
};

function getTime(countdown: boolean, targetDate?: Date): TimeLeft {
  const now = new Date();

  // Real-time Clock Mode
  if (!countdown) {
    return {
      days: 0,
      hours: now.getHours(),
      minutes: now.getMinutes(),
      seconds: now.getSeconds(),
    };
  }

  // Countdown Mode
  if (!targetDate) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  const diff = Math.max(0, targetDate.getTime() - now.getTime());

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default FlipClock;
