"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const DEFAULT_COLORS = ["#22d3ee", "#a855f7", "#f472b6", "#f59e0b", "#34d399"];

export type ParticleBurstTrigger = "auto" | "hover" | "click" | "manual";

export type ParticleBurstShape = "circle" | "square" | "spark" | "star";

export type ParticleBurstDirection = "radial" | "up";

export type ParticleBurstPoint = { x: number; y: number };

export type ParticleBurstProps = React.ComponentProps<"div"> & {
  /** Number of particles in one burst. @default 42 */
  count?: number;
  /** Distance travelled by the particles, in pixels. @default 180 */
  radius?: number;
  /** Diameter of every particle, in pixels. @default 6 */
  particleSize?: number;
  /** Palette cycled across particles. */
  colors?: string[];
  /** Burst duration in seconds. @default 1.4 */
  duration?: number;
  /** Pause between two automatic bursts in seconds. @default 0.9 */
  repeatDelay?: number;
  /** Stagger between two consecutive particles in seconds. @default 0.018 */
  stagger?: number;
  /** Number of expanding rings. @default 3 */
  rings?: number;
  /** Freeze the effect on a composed frame. @default false */
  paused?: boolean;
  /** Render the luminous core at the centre. @default true */
  showCore?: boolean;
  /** Render the deterministic static halo behind the particles. @default true */
  showHalo?: boolean;
  /** Opacity of the static halo, between 0 and 1. @default 1 */
  haloOpacity?: number;
  /** How a burst starts: automatically, on hover, on click, or with `burstKey`. @default "auto" */
  trigger?: ParticleBurstTrigger;
  /** Increment this value to fire a burst when `trigger` is `"manual"`. */
  burstKey?: number;
  /** Shape of the moving particles. @default "circle" */
  shape?: ParticleBurstShape;
  /** Mixed sequence of shapes, cycled across the particles and the halo. */
  shapes?: ParticleBurstShape[];
  /** Emit in every direction, or as an upward fountain. @default "radial" */
  direction?: ParticleBurstDirection;
  /** Extra downward travel, in pixels, applied to each particle. @default 0 */
  gravity?: number;
  /** Horizontal drift, in pixels, applied to each particle. @default 0 */
  wind?: number;
  /** Multiplier applied to the glow shadows around particles. @default 1 */
  glow?: number;
  /** Emitter position as percentages of the frame. @default { x: 50, y: 50 } */
  origin?: ParticleBurstPoint;
  /** Called every time a burst starts. */
  onBurst?: () => void;
};

type HaloDot = {
  x: number;
  y: number;
  size: number;
  color: string;
  opacity: number;
  rotation: number;
  shape: ParticleBurstShape;
};

type Particle = {
  tx: number;
  ty: number;
  midX: number;
  midY: number;
  color: string;
  delay: number;
  size: number;
  rotation: number;
  shape: ParticleBurstShape;
};

function particleStyle(
  shape: ParticleBurstShape,
  color: string,
  size: number,
  rotation: number,
  glow: number,
): React.CSSProperties {
  const bloom = Math.max(0, glow);
  if (shape === "star") {
    return {
      background: color,
      clipPath:
        "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
      filter:
        bloom > 0
          ? `drop-shadow(0 0 ${Math.max(3, size) * bloom}px ${color})`
          : undefined,
    };
  }
  if (shape === "square") {
    return {
      background: color,
      borderRadius: Math.max(2, size * 0.24),
      boxShadow: bloom > 0 ? `0 0 ${size * 2.4 * bloom}px ${color}` : undefined,
    };
  }
  if (shape === "spark") {
    return {
      background: color,
      borderRadius: 9999,
      boxShadow: bloom > 0 ? `0 0 ${size * 2.6 * bloom}px ${color}` : undefined,
      transform: `rotate(${rotation}deg)`,
    };
  }
  return {
    background: color,
    borderRadius: 9999,
    boxShadow: bloom > 0 ? `0 0 ${size * 2.6 * bloom}px ${color}` : undefined,
  };
}

/**
 * A reusable celebration burst: glowing particles, expanding rings and a
 * deterministic halo around any content. Fire it automatically, on hover, on
 * click, or imperatively with `burstKey`. Particles can be circles, squares,
 * sparks or stars, travel radially or like a fountain, and fall with `gravity`.
 * The static halo keeps the composition readable in a screenshot as well as
 * under `prefers-reduced-motion`.
 *
 * @requires react, motion/react
 */
export function ParticleBurst({
  count = 42,
  radius = 180,
  particleSize = 6,
  colors = DEFAULT_COLORS,
  duration = 1.4,
  repeatDelay = 0.9,
  stagger = 0.018,
  rings = 3,
  paused = false,
  showCore = true,
  showHalo = true,
  haloOpacity = 1,
  trigger = "auto",
  burstKey = 0,
  shape = "circle",
  shapes,
  direction = "radial",
  gravity = 0,
  wind = 0,
  glow = 1,
  origin = { x: 50, y: 50 },
  onBurst,
  className,
  children,
  onPointerEnter,
  onClick,
  onKeyDown,
  role,
  tabIndex,
  ...props
}: ParticleBurstProps) {
  const reduce = useHydratedReducedMotion();
  const palette = colors.length > 0 ? colors : DEFAULT_COLORS;
  const shapeList = React.useMemo<ParticleBurstShape[]>(
    () => (shapes && shapes.length > 0 ? shapes : [shape]),
    [shape, shapes],
  );
  const total = Math.max(1, Math.round(count));
  const ringCount = Math.max(0, Math.round(rings));
  const playing = !paused && !reduce;
  const [cycle, setCycle] = React.useState(() =>
    trigger === "auto" && playing ? 1 : 0,
  );

  const fire = React.useCallback(() => {
    setCycle((value) => value + 1);
    onBurst?.();
  }, [onBurst]);

  React.useEffect(() => {
    if (trigger !== "auto" || paused || reduce) return;
    const particleSpan = duration + stagger * Math.max(0, total - 1);
    const ringSpan =
      ringCount > 0 ? duration * 1.25 + (ringCount - 1) * 0.22 : 0;
    const period =
      Math.max(0.25, Math.max(particleSpan, ringSpan) + repeatDelay) * 1000;
    const timer = window.setInterval(fire, period);
    return () => window.clearInterval(timer);
  }, [
    duration,
    fire,
    paused,
    reduce,
    repeatDelay,
    ringCount,
    stagger,
    total,
    trigger,
  ]);

  const lastKey = React.useRef(burstKey);
  React.useEffect(() => {
    if (trigger !== "manual") {
      lastKey.current = burstKey;
      return;
    }
    if (lastKey.current === burstKey) return;
    lastKey.current = burstKey;
    fire();
  }, [burstKey, fire, trigger]);

  const particles = React.useMemo<Particle[]>(
    () =>
      Array.from({ length: total }, (_, index) => {
        const base = total === 1 ? 0.5 : index / total;
        const angle =
          direction === "up"
            ? -Math.PI * 0.82 + base * Math.PI * 0.64
            : (index / total) * Math.PI * 2;
        const spread = 0.72 + ((index * 37) % 23) / 80;
        const distance = radius * spread;
        const drift = wind * (0.7 + ((index * 17) % 13) / 20);
        const tx = Math.cos(angle) * distance + drift;
        const baseY = Math.sin(angle) * distance;
        const fall =
          Math.max(0, gravity) * (0.7 + ((index * 7) % 11) / 10);
        return {
          tx,
          ty: baseY + fall,
          midX: tx * 0.55,
          midY: baseY * 0.55,
          color: palette[index % palette.length] ?? DEFAULT_COLORS[0]!,
          delay: index * stagger,
          size: particleSize * (0.72 + ((index * 13) % 11) / 24),
          rotation: (angle * 180) / Math.PI + (direction === "up" ? 0 : 90),
          shape: shapeList[index % shapeList.length] ?? "circle",
        };
      }),
    [direction, gravity, palette, particleSize, radius, shapeList, stagger, total, wind],
  );

  const halo = React.useMemo<HaloDot[]>(() => {
    const dots: HaloDot[] = [];
    const bands = [
      { fraction: 0.52, amount: 18, scale: 0.6, opacity: 0.32 },
      { fraction: 0.76, amount: 24, scale: 0.9, opacity: 0.24 },
      { fraction: 0.97, amount: 30, scale: 1.15, opacity: 0.18 },
    ];
    let index = 0;
    for (const band of bands) {
      for (let item = 0; item < band.amount; item++) {
        const angle = (item / band.amount) * Math.PI * 2 + index * 0.13;
        const drift = 0.92 + ((index * 11) % 9) / 100;
        dots.push({
          x: Math.cos(angle) * radius * band.fraction * drift,
          y: Math.sin(angle) * radius * band.fraction * drift,
          size: particleSize * band.scale,
          color: palette[index % palette.length] ?? DEFAULT_COLORS[0]!,
          opacity: band.opacity,
          rotation: (angle * 180) / Math.PI + 90,
          shape: shapeList[index % shapeList.length] ?? "circle",
        });
        index++;
      }
    }
    return dots;
  }, [palette, particleSize, radius, shapeList]);

  const haloGlow = Math.min(1, Math.max(0, haloOpacity));
  const bursts = playing && cycle > 0;

  return (
    <div
      {...props}
      data-slot="particle-burst"
      data-trigger={trigger}
      role={trigger === "click" ? (role ?? "button") : role}
      tabIndex={trigger === "click" ? (tabIndex ?? 0) : tabIndex}
      className={cn(
        "relative inline-flex items-center justify-center",
        trigger === "click" && "cursor-pointer",
        className,
      )}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (trigger === "hover" && playing) fire();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (trigger === "click" && playing) fire();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (trigger !== "click" || !playing) return;
        if (
          event.key === "Enter" ||
          event.key === " " ||
          event.key === "Spacebar"
        ) {
          event.preventDefault();
          fire();
        }
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-10"
        style={{
          left: `${Math.min(100, Math.max(0, origin.x))}%`,
          top: `${Math.min(100, Math.max(0, origin.y))}%`,
          width: 0,
          height: 0,
        }}
      >
        {showHalo
          ? halo.map((dot, index) => (
              <span
                key={`halo-${index}`}
                className="absolute"
                style={{
                  left: -dot.size / 2,
                  top: -dot.size / 2,
                  width: dot.size,
                  height: dot.size,
                  opacity: dot.opacity * haloGlow,
                  ...particleStyle(
                    dot.shape,
                    dot.color,
                    dot.size,
                    dot.rotation,
                    glow,
                  ),
                }}
              />
            ))
          : null}

        {bursts
          ? particles.map((particle, index) => {
              const spark = particle.shape === "spark";
              const width = spark
                ? Math.max(2, particle.size * 0.42)
                : particle.size;
              const height = spark
                ? Math.max(4, particle.size * 2.1)
                : particle.size;
              return (
                <motion.span
                  key={`particle-${cycle}-${index}`}
                  className="absolute"
                  style={{
                    left: -width / 2,
                    top: -height / 2,
                    width,
                    height,
                  }}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                  animate={{
                    x: [0, particle.midX, particle.tx],
                    y: [0, particle.midY, particle.ty],
                    scale: [0, 1, 0],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration,
                    delay: particle.delay,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <span
                    className="block h-full w-full"
                    style={particleStyle(
                      particle.shape,
                      particle.color,
                      particle.size,
                      particle.rotation,
                      glow,
                    )}
                  />
                </motion.span>
              );
            })
          : null}

        {bursts
          ? Array.from({ length: ringCount }, (_, index) => (
              <motion.span
                key={`ring-${cycle}-${index}`}
                className="absolute rounded-full border"
                style={{
                  left: -radius,
                  top: -radius,
                  width: radius * 2,
                  height: radius * 2,
                  borderColor:
                    palette[(index + 1) % palette.length] ??
                    DEFAULT_COLORS[0]!,
                }}
                initial={{ scale: 0.1, opacity: 0 }}
                animate={{ scale: [0.1, 1.05, 1.25], opacity: [0, 0.5, 0] }}
                transition={{
                  duration: duration * 1.25,
                  delay: index * 0.22,
                  ease: "easeOut",
                }}
              />
            ))
          : null}

        {showCore ? (
          <motion.span
            className="absolute rounded-full bg-white"
            style={{
              left: -6,
              top: -6,
              width: 12,
              height: 12,
              boxShadow:
                "0 0 24px 6px rgba(255,255,255,0.55), 0 0 60px 18px rgba(34,211,238,0.35)",
            }}
            animate={
              playing
                ? { scale: [1, 1.18, 1], opacity: [0.9, 1, 0.9] }
                : undefined
            }
            transition={
              playing
                ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
                : undefined
            }
          />
        ) : null}
      </div>

      {children ? <div className="relative z-20">{children}</div> : null}
    </div>
  );
}

export default ParticleBurst;
