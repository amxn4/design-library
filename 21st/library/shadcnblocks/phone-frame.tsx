import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cn } from "cn";

/** Reference size the bezel proportions come from. */
const PHONE_W = 260;
const PHONE_H = 540;
const BEZEL = 9;
const OUTER_RADIUS = 46;
const INNER_RADIUS = 38;

const FINISHES = {
  dark: {
    body: "bg-[#17191b]",
    button: "bg-[#2a2c2f]",
  },
  light: {
    body: "bg-[#e4e2de] ring-1 ring-black/10 ring-inset",
    button: "bg-[#d2d0cb]",
  },
  titanium: {
    body: "bg-[#b9b4aa] ring-1 ring-black/10 ring-inset",
    button: "bg-[#a29d93]",
  },
};

export interface PhoneFrameProps extends Omit<ComponentProps<"div">, "children"> {
  /** Live UI rendered inside the screen. */
  children?: ReactNode;
  /**
   * Width of the phone in px. Portrait phones keep the 260 × 540 ratio and
   * landscape phones the 540 × 260 ratio. Default 260 (portrait) or 540 (landscape).
   */
  width?: number;
  /** Frame finish: near-black, pale aluminium or natural titanium. Default `dark`. */
  bezel?: "dark" | "light" | "titanium";
  /** Hold the phone upright or on its side. Default `portrait`. */
  orientation?: "portrait" | "landscape";
  /** Front camera cutout. Default `island`. */
  camera?: "island" | "notch" | "punch-hole" | "none";
  /** Show the status bar row with time and battery (portrait only). Default true. */
  statusBar?: boolean;
  /** Time shown at the left of the status bar. Default "9:41". */
  time?: string;
  /** @deprecated Use `camera="none"` instead. */
  island?: boolean;
  /** Show the home indicator bar at the bottom of the screen. Default false. */
  homeIndicator?: boolean;
  /** Show the side buttons. Default false. */
  buttons?: boolean;
  /**
   * Show only the top part of the phone, as if it rises from a bottom edge.
   * A number between 0 and 1 sets the visible fraction of the height.
   */
  peek?: number;
  /** Classes for the screen surface (background, text colour). */
  screenClassName?: string;
  /** Accessible name for the device. Default "Phone screen". */
  label?: string;
}

const StatusIcons = () => (
  <span className="flex items-center gap-1" aria-hidden="true">
    <svg viewBox="0 0 17 11" className="h-[0.7em] w-auto fill-current">
      <rect x="0" y="7" width="3" height="4" rx="0.8" />
      <rect x="4.6" y="5" width="3" height="6" rx="0.8" />
      <rect x="9.2" y="2.6" width="3" height="8.4" rx="0.8" />
      <rect x="13.8" y="0" width="3" height="11" rx="0.8" />
    </svg>
    <span className="relative flex h-[0.8em] w-[1.75em] items-center rounded-[0.28em] border border-current/40 p-px">
      <span className="h-full w-3/4 rounded-[0.16em] bg-current" />
      <span className="absolute top-1/2 -right-[0.18em] h-[0.3em] w-[0.1em] -translate-y-1/2 rounded-r-full bg-current/40" />
    </span>
  </span>
);

const Camera = ({
  type,
  landscape,
}: {
  type: "island" | "notch" | "punch-hole";
  landscape: boolean;
}) => {
  if (type === "notch") {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "absolute z-10 bg-black",
          landscape
            ? "top-1/2 left-0 h-[11em] w-[2.3em] -translate-y-1/2 rounded-r-[1.3em]"
            : "top-0 left-1/2 h-[2.3em] w-[11em] -translate-x-1/2 rounded-b-[1.3em]",
        )}
      />
    );
  }
  if (type === "punch-hole") {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "absolute z-10 size-[1.4em] rounded-full bg-black ring-[0.2em] ring-black/10",
          landscape
            ? "top-1/2 left-[1.1em] -translate-y-1/2"
            : "top-[1.15em] left-1/2 -translate-x-1/2",
        )}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute z-10 rounded-full bg-black",
        landscape
          ? "top-1/2 left-[1.1em] h-[6.4em] w-[1.8em] -translate-y-1/2"
          : "top-[1.1em] left-1/2 h-[1.8em] w-[6.4em] -translate-x-1/2",
      )}
    />
  );
};

/**
 * A flat phone frame that wraps live UI: three finishes, portrait or
 * landscape, island, notch or punch-hole cameras, side buttons, a status bar,
 * a home indicator and a bottom-cropped "peek" mode.
 */
export const PhoneFrame = ({
  children,
  width,
  bezel = "dark",
  orientation = "portrait",
  camera,
  statusBar = true,
  time = "9:41",
  island = true,
  homeIndicator = false,
  buttons = false,
  peek,
  screenClassName,
  label = "Phone screen",
  className,
  style,
  ...props
}: PhoneFrameProps) => {
  const landscape = orientation === "landscape";
  const w = width ?? (landscape ? PHONE_H : PHONE_W);
  const k = w / (landscape ? PHONE_H : PHONE_W);
  const height = (landscape ? PHONE_W : PHONE_H) * k;
  const pad = BEZEL * k;
  const cam = camera ?? (island ? "island" : "none");
  const showStatus = statusBar && !landscape;
  const finish = FINISHES[bezel];
  const peekFraction =
    peek === undefined ? undefined : Math.min(Math.max(peek, 0.1), 1);

  // Side buttons as [side, start %, length %].
  const keys: ["a" | "b", number, number][] = [
    ["a", 17, 5],
    ["a", 26, 9.5],
    ["a", 38, 9.5],
    ["b", 28, 14],
  ];
  const keyThickness = Math.max(2, 3 * k);

  const phone = (
    <div
      className={cn("relative shrink-0 shadow-md", finish.body)}
      style={{
        width: w,
        height,
        padding: pad,
        borderRadius: OUTER_RADIUS * k,
      }}
    >
      {buttons &&
        keys.map(([side, start, length], i) => (
          <span
            key={i}
            aria-hidden="true"
            className={cn("absolute rounded-sm", finish.button)}
            style={
              landscape
                ? {
                    // Rotated a quarter turn clockwise: the left side becomes the top edge.
                    [side === "a" ? "top" : "bottom"]: -keyThickness + 0.5,
                    right: `${start}%`,
                    width: `${length}%`,
                    height: keyThickness,
                  }
                : {
                    [side === "a" ? "left" : "right"]: -keyThickness + 0.5,
                    top: `${start}%`,
                    height: `${length}%`,
                    width: keyThickness,
                  }
            }
          />
        ))}
      <div
        className={cn(
          "relative flex size-full flex-col overflow-hidden bg-background text-foreground",
          screenClassName,
        )}
        style={{ borderRadius: INNER_RADIUS * k, fontSize: 10 * k }}
      >
        {cam !== "none" && <Camera type={cam} landscape={landscape} />}
        {showStatus && (
          <div
            className={cn(
              "relative flex shrink-0 items-center justify-between pt-[1.2em] pb-[0.6em] font-semibold",
              cam === "notch" ? "px-[2em]" : "px-[2.2em]",
            )}
          >
            <span className="tabular-nums">{time}</span>
            <StatusIcons />
          </div>
        )}
        <div className="relative min-h-0 flex-1 text-sm">{children}</div>
        {homeIndicator && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[0.6em] left-1/2 z-10 h-[0.4em] w-[11em] -translate-x-1/2 rounded-full bg-current opacity-80"
          />
        )}
      </div>
    </div>
  );

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "relative shrink-0",
        peekFraction !== undefined && "overflow-hidden",
        className,
      )}
      style={
        {
          width: w,
          height: peekFraction !== undefined ? height * peekFraction : height,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {phone}
    </div>
  );
};
