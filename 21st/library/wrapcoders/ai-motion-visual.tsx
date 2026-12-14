"use client";

import { useEffect, useRef } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type AIMotionState = "idle" | "listening" | "thinking" | "speaking";
export type AIMotionColorPreset =
  | "cosmic"
  | "aurora"
  | "solaris"
  | "electric"
  | "monochrome";

export const TWENTY_FIRST_REFERRAL_URL = "#";

export interface AIMotionVisualProps {
  /**
   * Operational activity state of the visualizer.
   * @default "idle"
   */
  state?: AIMotionState;
  /**
   * Built-in curated color gradient presets.
   * @default "cosmic"
   */
  colorPreset?: AIMotionColorPreset;
  /**
   * Optional custom hex color array for particles. Overrides colorPreset if provided.
   * Order: [rimColor, waveBody, accentWave, focalPinch]
   */
  customColors?: string[];
  /**
   * Base animation cycle speed multiplier.
   * @default 1.0
   */
  speed?: number;
  /**
   * Wave amplitude and motion energy multiplier.
   * @default 1.0
   */
  intensity?: number;
  /**
   * External audio amplitude normalized between 0.0 and 1.0.
   */
  audioLevel?: number;
  /**
   * Enables subtle 3D rotational tilt tracking mouse position.
   * @default true
   */
  interactive?: boolean;
  /**
   * Renders ambient radial backlight glow behind the orb.
   * @default true
   */
  glow?: boolean;
  /**
   * Shows subtle spherical glass boundary ring.
   * @default true
   */
  showGlassSphere?: boolean;
  /**
   * Visual canvas diameter in pixels.
   * @default 340
   */
  size?: number;
  /**
   * Optional class name applied to container.
   */
  className?: string;
  /**
   * Optional click or state interaction callback.
   */
  onStateChange?: (state: AIMotionState) => void;
}

interface PaletteDefinition {
  rim: string;
  cyanAccent: string;
  violetBody: string;
  goldPinch: string;
  glow: string;
}

const PRESET_PALETTES: Record<AIMotionColorPreset, PaletteDefinition> = {
  cosmic: {
    rim: "rgba(139, 92, 246, 0.42)",
    cyanAccent: "#38bdf8",
    violetBody: "#818cf8",
    goldPinch: "#fef08a",
    glow: "rgba(99, 102, 241, 0.16)",
  },
  aurora: {
    rim: "rgba(16, 185, 129, 0.42)",
    cyanAccent: "#34d399",
    violetBody: "#06b6d4",
    goldPinch: "#a7f3d0",
    glow: "rgba(16, 185, 129, 0.16)",
  },
  solaris: {
    rim: "rgba(244, 63, 94, 0.42)",
    cyanAccent: "#fb923c",
    violetBody: "#e11d48",
    goldPinch: "#fef08a",
    glow: "rgba(244, 63, 94, 0.16)",
  },
  electric: {
    rim: "rgba(59, 130, 246, 0.42)",
    cyanAccent: "#60a5fa",
    violetBody: "#a855f7",
    goldPinch: "#e0e7ff",
    glow: "rgba(59, 130, 246, 0.16)",
  },
  monochrome: {
    rim: "rgba(148, 163, 184, 0.35)",
    cyanAccent: "#cbd5e1",
    violetBody: "#94a3b8",
    goldPinch: "#ffffff",
    glow: "rgba(148, 163, 184, 0.12)",
  },
};

export function AIMotionVisual({
  state = "idle",
  colorPreset = "cosmic",
  customColors,
  speed = 1.0,
  intensity = 1.0,
  audioLevel = 0,
  interactive = true,
  glow = true,
  showGlassSphere = true,
  size = 340,
  className,
  onStateChange,
}: AIMotionVisualProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const audioSmoothRef = useRef(0);
  const timeRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);

  const activePalette = PRESET_PALETTES[colorPreset] || PRESET_PALETTES.cosmic;
  const colors: PaletteDefinition =
    customColors && customColors.length >= 4
      ? {
          rim: customColors[0],
          cyanAccent: customColors[1],
          violetBody: customColors[2],
          goldPinch: customColors[3],
          glow: customColors[0],
        }
      : activePalette;

  useEffect(() => {
    if (!interactive) return;

    const handlePointerMove = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      mouseRef.current.targetX = Math.max(-1, Math.min(1, nx)) * 0.35;
      mouseRef.current.targetY = Math.max(-1, Math.min(1, ny)) * 0.35;
    };

    const handlePointerLeave = () => {
      mouseRef.current.targetX = 0;
      mouseRef.current.targetY = 0;
    };

    const node = containerRef.current;
    if (node) {
      node.addEventListener("pointermove", handlePointerMove);
      node.addEventListener("pointerleave", handlePointerLeave);
    }
    return () => {
      if (node) {
        node.removeEventListener("pointermove", handlePointerMove);
        node.removeEventListener("pointerleave", handlePointerLeave);
      }
    };
  }, [interactive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let isVisible = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    // Particle field resolution
    const rows = 68;
    const pointsPerRow = 140;
    const sphereRadiusFactor = 0.45;

    const render = (timestamp: number) => {
      if (!isVisible) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }
      const delta = Math.min((timestamp - lastTimeRef.current) / 1000, 0.064);
      lastTimeRef.current = timestamp;

      let stateSpeedMod = 1.0;
      let stateAmpMod = 1.0;
      let pinchEnergy = 1.0;

      if (state === "idle") {
        stateSpeedMod = 0.55;
        stateAmpMod = 0.85;
        pinchEnergy = 0.9;
      } else if (state === "listening") {
        stateSpeedMod = 0.85;
        stateAmpMod = 1.1 + audioLevel * 1.5;
        pinchEnergy = 1.15;
      } else if (state === "thinking") {
        stateSpeedMod = 1.45;
        stateAmpMod = 0.95;
        pinchEnergy = 1.4;
      } else if (state === "speaking") {
        stateSpeedMod = 1.15;
        const voicePulse = 0.22 + 0.38 * Math.sin(timestamp * 0.008) * Math.sin(timestamp * 0.0032 + 1.1);
        const dynamicVoice = audioLevel > 0.05 ? audioLevel : voicePulse;
        stateAmpMod = 1.05 + dynamicVoice * 1.6;
        pinchEnergy = 1.25;
      }

      audioSmoothRef.current += (audioLevel - audioSmoothRef.current) * 0.14;
      timeRef.current += delta * speed * stateSpeedMod;
      const t = timeRef.current;

      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.08;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.08;

      const dpr = window.devicePixelRatio || 1;
      const width = size;
      const height = size;
      const targetCanvasWidth = Math.round(width * dpr);
      const targetCanvasHeight = Math.round(height * dpr);

      if (canvas.width !== targetCanvasWidth || canvas.height !== targetCanvasHeight) {
        canvas.width = targetCanvasWidth;
        canvas.height = targetCanvasHeight;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const R = Math.min(width, height) * sphereRadiusFactor;

      // 3D rotation angles with gentle tumbling
      const rotY = t * 0.26 + mouseRef.current.x;
      const rotX = Math.sin(t * 0.16) * 0.2 + mouseRef.current.y;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const perspective = 520;

      // 1. Ambient sphere radial glow
      if (glow) {
        const bgGlow = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.35);
        bgGlow.addColorStop(0, colors.glow);
        bgGlow.addColorStop(0.7, "rgba(99, 102, 241, 0.03)");
        bgGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = bgGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Outer Spherical Glass Rim
      if (showGlassSphere) {
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.01, 0, Math.PI * 2);
        ctx.strokeStyle = colors.rim;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.005, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }

      ctx.globalCompositeOperation = "lighter";

      const focalPhase = (t * 0.48) % (Math.PI * 2);

      // Render 3D undulating particle sheet
      for (let rIdx = 0; rIdx < rows; rIdx++) {
        const wNorm = rIdx / (rows - 1);
        const wOffset = (wNorm - 0.5) * 2; // [-1, 1]

        const isCyanRail = wOffset < -0.65;
        const isVioletRail = wOffset > 0.65;

        for (let pIdx = 0; pIdx < pointsPerRow; pIdx++) {
          const u = (pIdx / pointsPerRow) * Math.PI * 2;

          const angleDiff = Math.atan2(Math.sin(u - focalPhase), Math.cos(u - focalPhase));
          const pinch = Math.exp(-((angleDiff * 3.2) ** 2)) * pinchEnergy;

          // Harmonic S-curve wave trajectory across latitude
          const theta = u + t * 0.18;
          const sCurve = 0.72 * Math.cos(u + t * 0.25) + 0.26 * Math.sin(2 * u - t * 0.38);
          const basePhi = Math.PI * 0.5 + sCurve * intensity * stateAmpMod;

          const spread =
            wOffset *
            0.4 *
            (0.35 + 0.65 * Math.sin(u + t * 0.28) ** 2) *
            (1.0 - pinch * 0.84) *
            intensity;

          const phi = basePhi + spread;
          const rDist = R * (0.95 - pinch * 0.26);

          // 3D Cartesian coordinates
          const x0 = rDist * Math.sin(phi) * Math.cos(theta);
          const y0 = rDist * Math.cos(phi);
          const z0 = rDist * Math.sin(phi) * Math.sin(theta);

          // 3D camera rotation
          const x1 = x0 * cosY + z0 * sinY;
          const z1 = -x0 * sinY + z0 * cosY;
          const y1 = y0 * cosX - z1 * sinX;
          const z2 = y0 * sinX + z1 * cosX;

          // Perspective projection
          const f = perspective / (perspective + z2);
          const px = cx + x1 * f;
          const py = cy + y1 * f;

          // Depth falloff
          const depthNorm = Math.max(0, Math.min(1, (z2 + 160) / 320));

          let pColor = colors.violetBody;
          let pAlpha = 0.16 + depthNorm * 0.32;
          let pSize = 0.95;

          if (pinch > 0.38) {
            pColor = colors.goldPinch;
            pAlpha = Math.min(1.0, 0.45 + pinch * 0.55);
            pSize = 1.35;
          } else if (isCyanRail) {
            pColor = colors.cyanAccent;
            pAlpha = 0.24 + depthNorm * 0.42;
            pSize = 1.05;
          } else if (isVioletRail) {
            pColor = colors.rim;
            pAlpha = 0.2 + depthNorm * 0.36;
            pSize = 0.95;
          }

          ctx.fillStyle = pColor;
          ctx.globalAlpha = pAlpha;
          ctx.fillRect(px - pSize / 2, py - pSize / 2, pSize, pSize);
        }
      }

      // 3. Focal Caustic Hotspot Bead (Sharp pinch flare)
      const fU = focalPhase;
      const fTheta = fU + t * 0.18;
      const fSCurve = 0.72 * Math.cos(fU + t * 0.25) + 0.26 * Math.sin(2 * fU - t * 0.38);
      const fPhi = Math.PI * 0.5 + fSCurve * intensity * stateAmpMod;
      const fR = R * 0.7;

      const fx0 = fR * Math.sin(fPhi) * Math.cos(fTheta);
      const fy0 = fR * Math.cos(fPhi);
      const fz0 = fR * Math.sin(fPhi) * Math.sin(fTheta);

      const fx1 = fx0 * cosY + fz0 * sinY;
      const fz1 = -fx0 * sinY + fz0 * cosY;
      const fy1 = fy0 * cosX - fz1 * sinX;
      const fz2 = fy0 * sinX + fz1 * cosX;

      const ff = perspective / (perspective + fz2);
      const fpx = cx + fx1 * ff;
      const fpy = cy + fy1 * ff;

      // Golden flare
      const flareR = R * 0.22 * intensity;
      const causticGlow = ctx.createRadialGradient(fpx, fpy, 0, fpx, fpy, flareR);
      causticGlow.addColorStop(0, colors.goldPinch);
      causticGlow.addColorStop(0.35, colors.cyanAccent);
      causticGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = causticGlow;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.arc(fpx, fpy, flareR, 0, Math.PI * 2);
      ctx.fill();

      // White hot pinch point
      const corePin = ctx.createRadialGradient(fpx, fpy, 0, fpx, fpy, R * 0.05);
      corePin.addColorStop(0, "#ffffff");
      corePin.addColorStop(0.6, colors.goldPinch);
      corePin.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = corePin;
      ctx.globalAlpha = 1.0;
      ctx.beginPath();
      ctx.arc(fpx, fpy, R * 0.05, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      observer.disconnect();
    };
  }, [state, colors, speed, intensity, audioLevel, size, glow, showGlassSphere]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex items-center justify-center select-none overflow-hidden touch-none",
        className
      )}
      style={{ width: size, height: size }}
      onClick={() => onStateChange?.(state)}
    >
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size }}
        className="block cursor-pointer transition-transform duration-300 ease-out"
      />
    </div>
  );
}
export default AIMotionVisual;
