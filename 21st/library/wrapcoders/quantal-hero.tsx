"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ArrowRight, ChevronRight } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*                                Utility: cn                                 */
/* -------------------------------------------------------------------------- */

/**
 * Merges Tailwind CSS class names safely.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/* -------------------------------------------------------------------------- */
/*                                Types & Props                               */
/* -------------------------------------------------------------------------- */

/** Supported 3D target geometries for the particle morphing canvas. */
export type ParticleShape = "torus" | "screen" | "diamond" | "ribbon";

/** Action button configuration for hero CTAs. */
export interface HeroCta {
  label: string;
  href?: string;
  onClick?: () => void;
}

/** Announcement pill configuration displayed above the hero headline. */
export interface HeroBadge {
  text: string;
  href?: string;
  external?: boolean;
}

/** Props for the standalone QuantalParticleHero component. */
export interface QuantalHeroProps {
  /** Announcement pill rendered above the main heading */
  badge?: HeroBadge;
  /** Main display heading */
  title?: React.ReactNode;
  /** Concise supporting subtitle below the heading */
  subtitle?: React.ReactNode;
  /** Primary call to action button */
  primaryCta?: HeroCta;
  /** Secondary call to action button */
  secondaryCta?: HeroCta;
  /** Total number of 3D particles rendered on the canvas */
  particleCount?: number;
  /** Optional explicit color override for canvas particles */
  particleColor?: string;
  /** Initial 3D geometric target shape */
  initialShape?: ParticleShape;
  /** Automatically cycle through shapes on an interval */
  autoCycleShapes?: boolean;
  /** Seconds between automatic shape transitions */
  shapeCycleInterval?: number;
  /** Enable mouse parallax rotation and hover repulsion physics */
  interactive?: boolean;
  /** Additional classes for the outer hero container */
  className?: string;
}

/* -------------------------------------------------------------------------- */
/*                               Shape Constants                              */
/* -------------------------------------------------------------------------- */

const PARTICLE_SHAPES: { id: ParticleShape; label: string }[] = [
  { id: "torus", label: "Torus" },
  { id: "screen", label: "Screen" },
  { id: "diamond", label: "Diamond" },
  { id: "ribbon", label: "Ribbon" },
];

/* -------------------------------------------------------------------------- */
/*                       3D Mathematical Particle Canvas                      */
/* -------------------------------------------------------------------------- */

interface Particle3D {
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  alpha: number;
  sparkleSpeed: number;
  sparkleOffset: number;
  seed: number;
  isAmbient?: boolean;
}

interface ParticleCanvasProps {
  particleCount?: number;
  activeShape: ParticleShape;
  interactive?: boolean;
  particleColor?: string;
  prefersReducedMotion: boolean;
  className?: string;
}

function ParticleCanvas({
  particleCount = 2800,
  activeShape,
  interactive = true,
  particleColor,
  prefersReducedMotion,
  className,
}: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const primarySwatchRef = useRef<HTMLSpanElement | null>(null);
  const coreSwatchRef = useRef<HTMLSpanElement | null>(null);

  const particlesRef = useRef<Particle3D[]>([]);
  const anglesRef = useRef({ rotX: 0.15, rotY: 0, targetX: 0.15, targetY: 0 });
  const isVisibleRef = useRef(true);
  const initializedRef = useRef(false);

  const pointerRef = useRef({
    x: -9999,
    y: -9999,
    active: false,
  });

  const calculateTarget = useCallback(
    (index: number, total: number, shape: ParticleShape) => {
      const i = index;
      const n = total;

      switch (shape) {
        case "screen": {
          const aspect = 1.48;
          const width = 820;
          const height = width / aspect;
          const u = Math.random();
          const v = Math.random();

          const isBorder = i < n * 0.8;
          if (isBorder) {
            const perimeterPos = (i / (n * 0.8)) * (2 * (width + height));
            let px = 0;
            let py = 0;
            if (perimeterPos < width) {
              px = perimeterPos - width / 2;
              py = -height / 2;
            } else if (perimeterPos < width + height) {
              px = width / 2;
              py = perimeterPos - width - height / 2;
            } else if (perimeterPos < 2 * width + height) {
              px = width / 2 - (perimeterPos - (width + height));
              py = height / 2;
            } else {
              px = -width / 2;
              py = height / 2 - (perimeterPos - (2 * width + height));
            }
            const jitter = (Math.random() - 0.5) * 28;
            return {
              x: px + jitter,
              y: py + jitter,
              z: (Math.random() - 0.5) * 60,
            };
          }

          return {
            x: (u - 0.5) * width * 0.95,
            y: (v - 0.5) * height * 0.95,
            z: (Math.random() - 0.5) * 40,
          };
        }

        case "diamond": {
          const theta = (i / n) * Math.PI * 2 * 6;
          const phi = Math.acos(2 * (i / n) - 1);
          const radius = 500 + (Math.random() - 0.5) * 55;

          const rawX = radius * Math.sin(phi) * Math.cos(theta);
          const rawY = radius * Math.sin(phi) * Math.sin(theta);
          const rawZ = radius * Math.cos(phi);

          const dist = Math.abs(rawX) + Math.abs(rawY) + Math.abs(rawZ);
          const factor = radius / (dist + 0.001);

          return {
            x: rawX * factor * 1.35,
            y: rawY * factor * 0.95,
            z: rawZ * factor * 1.15,
          };
        }

        case "ribbon": {
          const t = (i / n) * Math.PI * 2 * 3;
          const scale = 190;
          const kx = scale * (Math.sin(t) + 2 * Math.sin(2 * t));
          const ky = scale * (Math.cos(t) - 2 * Math.cos(2 * t)) * 0.75;
          const kz = scale * -Math.sin(3 * t) * 1.3;

          const jitter = (Math.random() - 0.5) * 36;
          return {
            x: kx + jitter,
            y: ky + jitter,
            z: kz + jitter,
          };
        }

        case "torus":
        default: {
          if (i >= total * 0.82) {
            const ambientAngle = Math.random() * Math.PI * 2;
            const ambientDist = 280 + Math.random() * 440;
            const ax = Math.cos(ambientAngle) * ambientDist;
            const ay =
              Math.sin(ambientAngle) * (ambientDist * 0.68) +
              120 +
              (Math.random() - 0.5) * 160;
            const az = (Math.random() - 0.5) * 260;
            return { x: ax, y: ay, z: az };
          }

          const u = Math.random() * Math.PI * 2;
          const v = Math.random() * Math.PI * 2;
          const rx = 540;
          const ry = 330;
          const r = 75 + (Math.random() - 0.5) * 35;

          const x = (rx + r * Math.cos(u)) * Math.cos(v);
          const y = (ry + r * Math.cos(u)) * Math.sin(v) * 0.76;
          const z = r * Math.sin(u) * 1.35;

          return { x, y, z };
        }
      }
    },
    []
  );

  // Initialize particle array when particleCount changes
  useEffect(() => {
    const list: Particle3D[] = [];
    const ambientThreshold = Math.floor(particleCount * 0.82);

    for (let i = 0; i < particleCount; i++) {
      const isAmbient = i >= ambientThreshold;
      const target = calculateTarget(i, particleCount, activeShape);
      list.push({
        x: target.x,
        y: target.y,
        z: target.z,
        tx: target.x,
        ty: target.y,
        tz: target.z,
        vx: 0,
        vy: 0,
        vz: 0,
        size: isAmbient ? Math.random() * 1.3 + 0.8 : Math.random() * 1.8 + 1.1,
        alpha: isAmbient ? Math.random() * 0.35 + 0.25 : Math.random() * 0.5 + 0.5,
        sparkleSpeed: Math.random() * 0.05 + 0.02,
        sparkleOffset: Math.random() * Math.PI * 2,
        seed: Math.random(),
        isAmbient,
      });
    }

    particlesRef.current = list;
    initializedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [particleCount, calculateTarget]);

  // Update target positions on shape change
  useEffect(() => {
    const list = particlesRef.current;
    if (list.length === 0 || !initializedRef.current) return;

    for (let i = 0; i < list.length; i++) {
      if (list[i].isAmbient) continue;
      const target = calculateTarget(i, list.length, activeShape);
      list[i].tx = target.x;
      list[i].ty = target.y;
      list[i].tz = target.z;

      if (prefersReducedMotion) {
        list[i].x = target.x;
        list[i].y = target.y;
        list[i].z = target.z;
        list[i].vx = 0;
        list[i].vy = 0;
        list[i].vz = 0;
      } else {
        const scatterAngle = Math.random() * Math.PI * 2;
        const scatterForce = Math.random() * 4.5 + 1.5;
        list[i].vx += Math.cos(scatterAngle) * scatterForce;
        list[i].vy += Math.sin(scatterAngle) * scatterForce;
        list[i].vz += (Math.random() - 0.5) * scatterForce * 1.5;
      }
    }
  }, [activeShape, calculateTarget, prefersReducedMotion]);

  // Visibility and pointer listeners
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0].isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    if (prefersReducedMotion || !interactive) {
      pointerRef.current.active = false;
      pointerRef.current.x = -9999;
      pointerRef.current.y = -9999;
      anglesRef.current.targetX = 0.15;
      anglesRef.current.targetY = 0;
      return () => {
        observer.disconnect();
      };
    }

    const handlePointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      const isInside =
        px >= -60 &&
        px <= rect.width + 60 &&
        py >= -60 &&
        py <= rect.height + 60;

      if (isInside) {
        pointerRef.current.x = px;
        pointerRef.current.y = py;
        pointerRef.current.active = true;

        const nx = px / rect.width - 0.5;
        const ny = py / rect.height - 0.5;
        anglesRef.current.targetY = nx * 0.65;
        anglesRef.current.targetX = -ny * 0.45 + 0.15;
      } else {
        pointerRef.current.active = false;
        pointerRef.current.x = -9999;
        pointerRef.current.y = -9999;
        anglesRef.current.targetY = 0;
        anglesRef.current.targetX = 0.15;
      }
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
      pointerRef.current.x = -9999;
      pointerRef.current.y = -9999;
      anglesRef.current.targetY = 0;
      anglesRef.current.targetX = 0.15;
    };

    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    window.addEventListener("mouseleave", handlePointerLeave, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, [interactive, prefersReducedMotion]);

  // Render loop (continuous RAF when animated, single static frame under reduced motion)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const drawFrame = (time: number, animatePhysics: boolean) => {
      const angles = anglesRef.current;
      if (animatePhysics) {
        angles.rotX += (angles.targetX - angles.rotX) * 0.05;
        angles.rotY += (angles.targetY - angles.rotY) * 0.05;
      } else {
        angles.rotX = 0.15;
        angles.rotY = 0;
      }

      const currentRotY = animatePhysics ? angles.rotY + time * 0.12 : 0.22;
      const currentRotX = angles.rotX;

      const cosY = Math.cos(currentRotY);
      const sinY = Math.sin(currentRotY);
      const cosX = Math.cos(currentRotX);
      const sinX = Math.sin(currentRotX);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width === 0 || height === 0) return;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const focalLength = 680;

      const particles = particlesRef.current;
      const mouse = pointerRef.current;
      const hoverRadius = 190;
      const hoverRadiusSq = hoverRadius * hoverRadius;

      const springK = 0.042;
      const damping = 0.86;

      if (animatePhysics) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          const waveX = Math.sin(time * 2.0 + p.seed * 11) * (p.isAmbient ? 3.0 : 1.8);
          const waveY = Math.cos(time * 1.8 + p.seed * 8) * (p.isAmbient ? 3.0 : 1.8);
          const waveZ = Math.sin(time * 2.2 + p.seed * 14) * (p.isAmbient ? 4.0 : 2.2);

          const targetX = p.tx + waveX;
          const targetY = p.ty + waveY;
          const targetZ = p.tz + waveZ;

          p.vx += (targetX - p.x) * springK;
          p.vy += (targetY - p.y) * springK;
          p.vz += (targetZ - p.z) * springK;

          const x1 = p.x * cosY - p.z * sinY;
          const z1 = p.x * sinY + p.z * cosY;

          const y2 = p.y * cosX - z1 * sinX;
          const z2 = p.y * sinX + z1 * cosX;

          const scale = focalLength / (focalLength + z2 + 340);
          if (scale > 0 && mouse.active) {
            const screenX = cx + x1 * scale;
            const screenY = cy + y2 * scale;

            const dx = screenX - mouse.x;
            const dy = screenY - mouse.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < hoverRadiusSq) {
              const dist = Math.sqrt(distSq) || 1;
              const factor = Math.pow(1 - dist / hoverRadius, 1.8);
              const pushMag = 18 * factor;

              const radialX = (dx / dist) * pushMag;
              const radialY = (dy / dist) * pushMag;

              const curl = 0.28;
              const swirlX = -radialY * curl;
              const swirlY = radialX * curl;

              p.vx += (radialX + swirlX) * 1.35;
              p.vy += (radialY + swirlY) * 1.35;
              p.vz += (Math.random() - 0.5) * pushMag * 1.6;
            }
          }

          p.vx *= damping;
          p.vy *= damping;
          p.vz *= damping;

          p.x += p.vx;
          p.y += p.vy;
          p.z += p.vz;
        }
      }

      // Resolve theme colors once per frame from DOM swatches
      const activeColor =
        particleColor ||
        (primarySwatchRef.current
          ? getComputedStyle(primarySwatchRef.current).color
          : "currentColor");
      const specularColor = coreSwatchRef.current
        ? getComputedStyle(coreSwatchRef.current).color
        : activeColor;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;

        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const scale = focalLength / (focalLength + z2 + 340);
        if (scale <= 0) continue;

        const screenX = cx + x1 * scale;
        const screenY = cy + y2 * scale;

        let hoverFactor = 0;
        if (animatePhysics && mouse.active) {
          const mdx = screenX - mouse.x;
          const mdy = screenY - mouse.y;
          const mDistSq = mdx * mdx + mdy * mdy;
          if (mDistSq < hoverRadiusSq) {
            hoverFactor = Math.pow(1 - Math.sqrt(mDistSq) / hoverRadius, 1.6);
          }
        }

        const depthAlpha = Math.max(0.35, Math.min(1.0, (z2 + 400) / 800));
        const sparkle = animatePhysics
          ? Math.sin(time * 3 * p.sparkleSpeed * 60 + p.sparkleOffset) * 0.2 + 0.8
          : 0.9;
        const alpha = Math.min(
          1.0,
          (p.alpha * depthAlpha * sparkle + hoverFactor * 0.55) * 1.25
        );
        const radius = Math.max(0.9, p.size * scale * (1.35 + hoverFactor * 0.65));

        ctx.globalAlpha = alpha * (p.isAmbient ? 0.18 : 0.28);
        ctx.fillStyle = activeColor;
        ctx.beginPath();
        ctx.arc(screenX, screenY, radius * 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = activeColor;
        ctx.beginPath();
        ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
        ctx.fill();

        if (depthAlpha > 0.48 || hoverFactor > 0.18) {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = specularColor;
          ctx.beginPath();
          ctx.arc(
            screenX,
            screenY,
            radius * (hoverFactor > 0.18 ? 0.6 : 0.45),
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      ctx.restore();
    };

    if (prefersReducedMotion) {
      drawFrame(0, false);

      const handleResize = () => drawFrame(0, false);
      window.addEventListener("resize", handleResize);

      const themeObserver = new MutationObserver(() => drawFrame(0, false));
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });

      return () => {
        window.removeEventListener("resize", handleResize);
        themeObserver.disconnect();
      };
    }

    let animId = 0;
    let time = 0;

    const render = () => {
      animId = requestAnimationFrame(render);
      if (!isVisibleRef.current) return;
      time += 0.016;
      drawFrame(time, true);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [activeShape, particleColor, particleCount, prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden",
        className
      )}
      aria-hidden="true"
    >
      <span ref={primarySwatchRef} className="sr-only text-primary" />
      <span ref={coreSwatchRef} className="sr-only text-foreground" />
      <div className="pointer-events-none absolute h-72 w-full max-w-xl rounded-full bg-primary/10 blur-[110px] sm:h-96" />
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                            Hero Action Helper                              */
/* -------------------------------------------------------------------------- */

interface HeroActionProps {
  cta: HeroCta;
  variant: "primary" | "secondary";
  showArrow?: boolean;
}

function HeroAction({ cta, variant, showArrow = false }: HeroActionProps) {
  const classes = cn(
    "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    variant === "primary"
      ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
      : "border border-border bg-card text-foreground hover:bg-muted"
  );

  const content = (
    <>
      <span>{cta.label}</span>
      {showArrow && <ArrowRight className="h-4 w-4" />}
    </>
  );

  if (cta.href) {
    return (
      <a href={cta.href} onClick={cta.onClick} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={cta.onClick} className={classes}>
      {content}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                            Main Hero Component                             */
/* -------------------------------------------------------------------------- */

/**
 * Interactive 3D morphing particle hero section with theme-adaptive tokens
 * and a centered editorial copy stack.
 */
export function QuantalParticleHero({
  badge = {
    text: "Quantal v2 Mainnet is live",
    href: "#platform",
    external: false,
  },
  title = (
    <>
      Supercomputing for the{" "}
      <span className="whitespace-nowrap">on-chain</span>
      <br />
      economy.
    </>
  ),
  subtitle = (
    <>
      Quantal connects high-performance computing to decentralized finance.
      <br className="hidden sm:inline" /> Run heavy workloads and settle every
      result <span className="whitespace-nowrap">on-chain.</span>
    </>
  ),
  primaryCta = {
    label: "Get started",
    href: "#get-started",
  },
  secondaryCta = {
    label: "How it works",
    href: "#how-it-works",
  },
  particleCount = 2800,
  particleColor,
  initialShape = "torus",
  autoCycleShapes = true,
  shapeCycleInterval = 4.5,
  interactive = true,
  className,
}: QuantalHeroProps) {
  const [currentShape, setCurrentShape] = useState<ParticleShape>(initialShape);
  const [isAutoCycling, setIsAutoCycling] = useState<boolean>(autoCycleShapes);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    setCurrentShape(initialShape);
  }, [initialShape]);

  useEffect(() => {
    setIsAutoCycling(autoCycleShapes);
  }, [autoCycleShapes]);

  useEffect(() => {
    if (!isAutoCycling || prefersReducedMotion) return;

    const interval = setInterval(() => {
      setCurrentShape((prev) => {
        const currentIndex = PARTICLE_SHAPES.findIndex((item) => item.id === prev);
        const nextIndex = (currentIndex + 1) % PARTICLE_SHAPES.length;
        return PARTICLE_SHAPES[nextIndex].id;
      });
    }, shapeCycleInterval * 1000);

    return () => clearInterval(interval);
  }, [isAutoCycling, prefersReducedMotion, shapeCycleInterval]);

  return (
    <section
      className={cn(
        "relative flex min-h-[600px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-border bg-background px-6 py-16 font-sans text-foreground antialiased selection:bg-primary selection:text-primary-foreground sm:min-h-[640px] sm:py-20",
        className
      )}
    >
      {/* 3D particle canvas backdrop */}
      <ParticleCanvas
        particleCount={particleCount}
        activeShape={currentShape}
        interactive={interactive}
        particleColor={particleColor}
        prefersReducedMotion={prefersReducedMotion}
      />

      {/* Centered editorial stack with soft radial vignette for legibility */}
      <div className="relative z-10 mx-auto max-w-2xl space-y-6 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10 rounded-full bg-background/85 blur-2xl"
        />

        {/* Announcement pill */}
        {badge && (
          <div>
            {badge.href ? (
              <a
                href={badge.href}
                target={badge.external ? "_blank" : undefined}
                rel={badge.external ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3.5 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur-sm transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-primary motion-safe:animate-pulse" />
                <span>{badge.text}</span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/90 px-3.5 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-primary motion-safe:animate-pulse" />
                <span>{badge.text}</span>
              </span>
            )}
          </div>
        )}

        {/* Display heading */}
        <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          {title}
        </h1>

        {/* Concise subtitle */}
        <p className="mx-auto max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {subtitle}
        </p>

        {/* Dual CTA row */}
        {(primaryCta || secondaryCta) && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {primaryCta && <HeroAction cta={primaryCta} variant="primary" showArrow />}
            {secondaryCta && <HeroAction cta={secondaryCta} variant="secondary" />}
          </div>
        )}

        {/* Floating geometry dock */}
        <div className="pt-2">
          <div
            role="group"
            aria-label="Particle geometry selector"
            className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-border bg-card/90 p-1 shadow-sm backdrop-blur-sm"
          >
            {PARTICLE_SHAPES.map(({ id, label }) => {
              const isActive = currentShape === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setCurrentShape(id);
                    setIsAutoCycling(false);
                  }}
                  className={cn(
                    "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default QuantalParticleHero;
