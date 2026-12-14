"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionStyle,
} from "motion/react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------------------------------
 * Motion tokens — measured frame-by-frame from the reference recording (60 fps, 6 beats).
 * Times are seconds from the tap. Scale is relative to the resting heart.
 * -----------------------------------------------------------------------------------------------*/
type Bezier = [number, number, number, number];
type Beat = {
  duration: number;
  scale: { values: number[]; times: number[]; ease: Bezier[] };
  lift: { values: string[]; times: number[]; ease: Bezier[] };
  tilt: { peak: number; times: number[] };
  turn: { degrees: number; end: number; ease: Bezier | "linear" };
};

const BEATS: Record<"single" | "double", Beat> = {
  single: {
    duration: 0.825,
    // 0 → 1.67 @0.317s → 0.925 @0.588s → 1 @0.825s
    scale: {
      values: [0, 1.67, 0.925, 1],
      times: [0, 0.384, 0.713, 1],
      ease: [
        [0.39, 0.27, 0, 0.62],
        [0.74, 0.11, 0.61, 1.03],
        [0.34, 0.03, 0.66, 0.92],
      ],
    },
    // −52px lift then +24px dip on a 201px heart (expressed as % of the icon box)
    lift: {
      values: ["0%", "-16.6%", "-17.3%", "8.9%", "0%"],
      times: [0, 0.206, 0.384, 0.713, 1],
      ease: [
        [0.45, 0, 0.55, 1],
        [0.3, 0, 0.7, 1],
        [0.74, 0.11, 0.61, 1.03],
        [0.34, 0.03, 0.66, 0.92],
      ],
    },
    // tilt toward the tapped side: 19.5° @0.30s, back to 0 @0.56s
    tilt: { peak: 19.5, times: [0, 0.364, 0.679, 1] },
    // half turn around Y, edge-on at ~0.15s
    turn: { degrees: 180, end: 0.364, ease: [0.42, 0, 0.58, 1] },
  },
  double: {
    duration: 0.81,
    // 0 → 1.79 @0.29s → 0.897 @0.55s → 1 @0.81s
    scale: {
      values: [0, 1.79, 0.897, 1],
      times: [0, 0.358, 0.679, 1],
      ease: [
        [0.42, 0.38, 0, 0.53],
        [0.55, 0.15, 0.42, 0.81],
        [0.29, 0.36, 1, 1.13],
      ],
    },
    lift: {
      values: ["0%", "-22.5%", "-23.5%", "-18.5%", "8.6%", "0%"],
      times: [0, 0.226, 0.358, 0.494, 0.71, 1],
      ease: [
        [0.45, 0, 0.55, 1],
        [0.3, 0, 0.7, 1],
        [0.4, 0, 0.6, 1],
        [0.55, 0, 0.45, 1],
        [0.29, 0.36, 1, 1.13],
      ],
    },
    tilt: { peak: 10, times: [0, 0.358, 0.679, 1] },
    // full turn, edge-on at ~0.15s and ~0.45s
    turn: { degrees: 360, end: 0.74, ease: "linear" },
  },
};

const HEART_THEME = {
  "--heart-accent": "#fa1576", // ≈ oklch(0.638 0.249 5.4)
  "--heart-hover-ms": "130ms",
} as React.CSSProperties;

const HEART_PATH =
  "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.5 5.5 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5";

const HEART_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='${HEART_PATH}' fill='black'/></svg>`,
)}")`;

/* -------------------------------------------------------------------------------------------------
 * Variants
 * -----------------------------------------------------------------------------------------------*/
const heartButtonVariants = cva(
  [
    "group/heart relative inline-grid shrink-0 select-none place-items-center rounded-full",
    "cursor-pointer touch-manipulation outline-none [-webkit-tap-highlight-color:transparent]",
    "transition-[background-color,box-shadow] duration-200",
    "focus-visible:ring-[3px] focus-visible:ring-ring/50",
    "disabled:pointer-events-none disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        ghost: "bg-transparent",
        soft: "bg-muted/60 hover:bg-muted",
        outline: "border border-border bg-background hover:bg-muted/60",
      },
      size: {
        sm: "size-8 [--heart-size:18px]",
        md: "size-10 [--heart-size:22px]",
        lg: "size-12 [--heart-size:28px]",
        xl: "size-16 [--heart-size:40px]",
        hero: "size-52 [--heart-size:160px]",
      },
    },
    defaultVariants: { variant: "ghost", size: "md" },
  },
);

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/
export type HeartSide = "left" | "right";
export interface HeartLikeMeta {
  /** Side of the button that was tapped (keyboard presses alternate). */
  side: HeartSide;
  /** True when the like came from a double tap (bigger beat, full turn). */
  double: boolean;
}

export interface HeartLikeButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange">,
    VariantProps<typeof heartButtonVariants> {
  /** Controlled liked state. */
  liked?: boolean;
  /** Initial liked state when uncontrolled. */
  defaultLiked?: boolean;
  /** Fires when the user toggles the heart. */
  onLikedChange?: (liked: boolean, meta: HeartLikeMeta) => void;
  /** Liked colour. Any CSS colour or var(). Default #fa1576. */
  accent?: string;
  /** 3D Y-turn during the pop. Default true. */
  spin?: boolean;
  /** Number of stacked layers used for the puffy 3D body. Default 24. */
  depth?: number;
  /** Max delay (ms) between two taps to count as a double tap. Default 320. */
  doubleTapWindow?: number;
}

/* -------------------------------------------------------------------------------------------------
 * Component
 * -----------------------------------------------------------------------------------------------*/
const HeartLikeButton = React.forwardRef<HTMLButtonElement, HeartLikeButtonProps>(
  (
    {
      className,
      style,
      variant,
      size,
      liked: likedProp,
      defaultLiked = false,
      onLikedChange,
      accent,
      spin = true,
      depth = 24,
      doubleTapWindow = 320,
      onClick,
      "aria-label": ariaLabel = "Like",
      type = "button",
      ...props
    },
    ref,
  ) => {
    const isControlled = likedProp !== undefined;
    const [likedState, setLikedState] = React.useState(defaultLiked);
    const liked = isControlled ? !!likedProp : likedState;
    const reduceMotion = useReducedMotion();

    // Motion values driving the 3D heart
    const scale = useMotionValue(1);
    const y = useMotionValue("0%");
    const rotate = useMotionValue(0);
    const rotateY = useMotionValue(0);
    const opacity = useMotionValue(1);
    // 0 when facing the viewer, 1 when edge-on: drives shading so the rest pose stays flat like the source.
    const turn = useTransform(rotateY, (v) => Math.abs(Math.sin((v * Math.PI) / 180)));
    const sheen = useTransform(turn, (t) => t * 0.6);
    const sideOpacity = useTransform(turn, [0.7, 0.92], [0, 1]);
    // Below ~5° of turn only the flat core heart is drawn, so the resting icon stays crisp.
    const bodyOpacity = useTransform(turn, [0.04, 0.12], [0, 1]);

    const controls = React.useRef<AnimationPlaybackControls[]>([]);
    const pending = React.useRef<HeartLikeMeta | null>(null);
    const lastLikeAt = React.useRef(0);
    const keyboardSide = React.useRef<HeartSide>("left");
    const mounted = React.useRef(false);

    const stop = React.useCallback(() => {
      controls.current.forEach((c) => c.stop());
      controls.current = [];
    }, []);

    const reset = React.useCallback(() => {
      stop();
      scale.jump(1);
      y.jump("0%");
      rotate.jump(0);
      rotateY.jump(0);
      opacity.jump(1);
    }, [stop, scale, y, rotate, rotateY, opacity]);

    const play = React.useCallback(
      ({ side, double }: HeartLikeMeta, startAt = 0) => {
        stop();
        if (reduceMotion) {
          reset();
          opacity.jump(0);
          controls.current = [animate(opacity, 1, { duration: 0.18, ease: "easeOut" })];
          return;
        }
        const b = BEATS[double ? "double" : "single"];
        const dir = side === "right" ? 1 : -1;
        const turnTo = spin ? b.turn.degrees * dir : 0;
        controls.current = [
          animate(scale, b.scale.values, {
            duration: b.duration,
            times: b.scale.times,
            ease: b.scale.ease,
          }),
          animate(y, b.lift.values, {
            duration: b.duration,
            times: b.lift.times,
            ease: b.lift.ease,
          }),
          animate(rotate, [0, b.tilt.peak * dir, 0, 0], {
            duration: b.duration,
            times: b.tilt.times,
            ease: ["easeOut", "easeInOut", "linear"],
          }),
          animate(rotateY, [0, turnTo, turnTo], {
            duration: b.duration,
            times: [0, b.turn.end, 1],
            ease: [b.turn.ease, "linear"],
            onComplete: () => rotateY.jump(0),
          }),
        ];
        // A double tap upgrades a beat already in flight: continue on the double curve
        // from the time of the first tap, so the motion stays continuous.
        if (startAt > 0) controls.current.forEach((c) => (c.time = Math.min(startAt, b.duration)));
      },
      [stop, reset, reduceMotion, spin, scale, y, rotate, rotateY, opacity],
    );

    // React to liked changes (works for controlled and uncontrolled usage)
    React.useEffect(() => {
      if (!mounted.current) {
        mounted.current = true;
        return;
      }
      if (liked) play(pending.current ?? { side: "right", double: false });
      else reset();
      pending.current = null;
    }, [liked]); // eslint-disable-line react-hooks/exhaustive-deps

    React.useEffect(() => stop, [stop]);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;

      let side: HeartSide;
      if (event.detail === 0) {
        keyboardSide.current = keyboardSide.current === "left" ? "right" : "left";
        side = keyboardSide.current;
      } else {
        const r = event.currentTarget.getBoundingClientRect();
        side = event.clientX < r.left + r.width / 2 ? "left" : "right";
      }

      const now = performance.now();
      // Second tap shortly after a like → upgrade to the double beat, stay liked.
      if (liked && now - lastLikeAt.current < doubleTapWindow) {
        const elapsed = (now - lastLikeAt.current) / 1000;
        lastLikeAt.current = 0;
        const meta = { side, double: true };
        play(meta, elapsed);
        onLikedChange?.(true, meta);
        return;
      }

      const next = !liked;
      const meta = { side, double: false };
      lastLikeAt.current = next ? now : 0;
      pending.current = next ? meta : null;
      if (!isControlled) setLikedState(next);
      onLikedChange?.(next, meta);
    };

    // Puffy body: a lens-shaped stack of layers scaled toward the tip, so the side view reads as a drop.
    const layers = React.useMemo(() => {
      const n = Math.max(2, Math.round(depth));
      return Array.from({ length: n }, (_, i) => {
        const u = (i / (n - 1)) * 2 - 1; // -1 (back) … 1 (front)
        const bulge = Math.sqrt(Math.max(0, 1 - u * u));
        return {
          z: u * 0.23, // thickness = 0.46 × heart size
          s: 0.3 + 0.7 * bulge, // lens profile: full-size core, small faces
          shade: Math.round(bulge * 24), // darker toward the core, only while turning
          face: i === 0 || i === n - 1,
        };
      });
    }, [depth]);

    // Side profile of the stack (y–z plane). Faces the viewer only when the heart is edge-on,
    // closing the gaps between layers so the side view reads as one smooth drop.
    const profile = React.useMemo(() => {
      const T = 0.46, top = 8.3, bottom = 93, o = 72; // % of the icon box
      const steps = 24;
      const pts: string[] = [];
      const ring = (u: number) => 0.3 + 0.7 * Math.sqrt(Math.max(0, 1 - u * u));
      for (let i = 0; i <= steps; i++) {
        const u = (i / steps) * 2 - 1;
        pts.push(`${(((u + 1) / 2) * 100).toFixed(2)},${(o - ring(u) * (o - top)).toFixed(2)}`);
      }
      for (let i = steps; i >= 0; i--) {
        const u = (i / steps) * 2 - 1;
        pts.push(`${(((u + 1) / 2) * 100).toFixed(2)},${(o + ring(u) * (bottom - o)).toFixed(2)}`);
      }
      return { width: T, points: pts.join(" ") };
    }, []);

    return (
      <button
        ref={ref}
        type={type}
        aria-pressed={liked}
        aria-label={ariaLabel}
        data-state={liked ? "on" : "off"}
        className={cn(heartButtonVariants({ variant, size }), className)}
        style={{ ...HEART_THEME, ...(accent ? { "--heart-accent": accent } : null), ...style } as React.CSSProperties}
        onClick={handleClick}
        {...props}
      >
        <span
          aria-hidden
          className="pointer-events-none relative block size-(--heart-size) [perspective:calc(var(--heart-size)*5)]"
        >
          {/* Outline (not liked): muted token, warms to the accent on hover/focus */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn(
              "absolute inset-0 size-full text-muted-foreground transition-colors ease-out [transition-duration:var(--heart-hover-ms)]",
              "group-hover/heart:text-(--heart-accent) group-focus-visible/heart:text-(--heart-accent)",
              liked && "invisible",
            )}
          >
            <path d={HEART_PATH} />
          </svg>

          {/* Liked: extruded 3D heart */}
          <motion.span
            className={cn("absolute inset-0 block [transform-style:preserve-3d]", !liked && "invisible")}
            style={{ scale, y, rotate, rotateY, opacity, transformOrigin: "50% 55%", ["--heart-turn" as string]: turn } as MotionStyle}
          >
            {/* Flat core heart: always visible, identical to the static liked icon */}
            <svg viewBox="0 0 24 24" className="absolute inset-0 block size-full overflow-visible">
              <path
                d={HEART_PATH}
                fill="color-mix(in oklab, var(--heart-accent), black calc(var(--heart-turn, 0) * 24%))"
                stroke="color-mix(in oklab, var(--heart-accent), black calc(var(--heart-turn, 0) * 24%))"
                strokeWidth={2}
                strokeLinejoin="round"
              />
            </svg>
            {spin &&
              layers.map((l, i) => (
                <motion.span
                  key={i}
                  className="absolute inset-0 block"
                  style={{
                    opacity: bodyOpacity,
                    transform: `translateZ(calc(var(--heart-size) * ${l.z.toFixed(4)})) scale(${l.s.toFixed(4)})`,
                    transformOrigin: "50% 72%",
                  }}
                >
                  <svg viewBox="0 0 24 24" className="block size-full overflow-visible">
                    <path
                      d={HEART_PATH}
                      fill={`color-mix(in oklab, var(--heart-accent), black calc(var(--heart-turn, 0) * ${l.shade}%))`}
                      stroke={`color-mix(in oklab, var(--heart-accent), black calc(var(--heart-turn, 0) * ${l.shade}%))`}
                      strokeWidth={2}
                      strokeLinejoin="round"
                    />
                  </svg>
                  {l.face && (
                    <motion.span
                      className="absolute inset-0 block [mask-position:center] [mask-repeat:no-repeat] [mask-size:100%_100%]"
                      style={{
                        opacity: sheen,
                        background:
                          "radial-gradient(60% 55% at 32% 30%, rgb(255 255 255 / 0.85), rgb(255 255 255 / 0) 70%)",
                        maskImage: HEART_MASK,
                      }}
                    />
                  )}
                </motion.span>
              ))}
            {spin && (
              <motion.span
                className="absolute inset-y-0 left-1/2 block"
                style={{
                  opacity: sideOpacity,
                  width: `calc(var(--heart-size) * ${profile.width})`,
                  transform: "translateX(-50%) rotateY(90deg)",
                }}
              >
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="block size-full">
                  <polygon
                    points={profile.points}
                    fill="color-mix(in oklab, var(--heart-accent), black calc(var(--heart-turn, 0) * 18%))"
                  />
                </svg>
              </motion.span>
            )}
          </motion.span>
        </span>
      </button>
    );
  },
);
HeartLikeButton.displayName = "HeartLikeButton";

export { HeartLikeButton, heartButtonVariants };