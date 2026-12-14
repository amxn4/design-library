import React, { useState, useRef, useId } from "react";
import { Smartphone, Monitor } from "lucide-react";

export type ViewportMode = "mobile" | "tablet" | "desktop";

export interface LiquidGlassViewportToggleProps {
  value?: ViewportMode;
  onChange?: (mode: ViewportMode) => void;
  ariaLabel?: string;
}

function TabletLandscapeIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <circle cx="18.5" cy="12" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

const MODES: ViewportMode[] = ["mobile", "tablet", "desktop"];

export function LiquidGlassViewportToggle({
  value: controlledValue,
  onChange,
  ariaLabel = "Switch viewport size",
}: LiquidGlassViewportToggleProps) {
  const [internalMode, setInternalMode] = useState<ViewportMode>("desktop");
  const [isPressed, setIsPressed] = useState(false);
  const [dragProgress, setDragProgress] = useState<number | null>(null);

  const trackRef = useRef<HTMLButtonElement>(null);
  const didDragRef = useRef(false);
  const filterId = useId().replace(/:/g, "");

  const currentMode =
    controlledValue !== undefined ? controlledValue : internalMode;
  const activeIndex = MODES.indexOf(currentMode);
  const targetProgress = activeIndex >= 0 ? activeIndex / 2 : 1;

  // 0 = mobile, 0.5 = tablet, 1 = desktop
  const progress = dragProgress !== null ? dragProgress : targetProgress;

  const maxTravel = 80;

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const thumbHalf = 24;
    const usable = rect.width - thumbHalf * 2;
    const raw = (clientX - rect.left - thumbHalf) / Math.max(usable, 1);
    setDragProgress(Math.min(1, Math.max(0, raw)));
  };

  const commitMode = (nextMode: ViewportMode) => {
    if (controlledValue === undefined) {
      setInternalMode(nextMode);
    }
    onChange?.(nextMode);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsPressed(true);
    didDragRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isPressed) return;
    didDragRef.current = true;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isPressed) return;
    setIsPressed(false);

    let nextMode: ViewportMode;

    if (didDragRef.current && dragProgress !== null) {
      if (dragProgress < 0.25) nextMode = "mobile";
      else if (dragProgress < 0.75) nextMode = "tablet";
      else nextMode = "desktop";
    } else {
      const el = trackRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        if (relX < 0.34) nextMode = "mobile";
        else if (relX < 0.67) nextMode = "tablet";
        else nextMode = "desktop";
      } else {
        nextMode = MODES[(activeIndex + 1) % MODES.length];
      }
    }

    setDragProgress(null);
    commitMode(nextMode);
  };

  const translateX = progress * maxTravel;
  const activeRatio = Math.max(0, 1 - Math.abs(progress - targetProgress) * 2);

  return (
    <div className="relative inline-flex items-center justify-center select-none">
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter
            id={`viewport-liquid-lens-${filterId}`}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.015 0.03"
              numOctaves="1"
              seed="5"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <button
        ref={trackRef}
        type="button"
        role="radiogroup"
        aria-label={ariaLabel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative inline-flex h-[38px] w-[128px] cursor-pointer touch-none items-center rounded-full bg-zinc-200/90 p-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 dark:bg-zinc-900 dark:focus-visible:ring-offset-zinc-950"
        style={{
          boxShadow:
            "inset 0 1px 2px rgba(0, 0, 0, 0.09), 0 0 0 1px rgba(0, 0, 0, 0.05)",
          transition:
            dragProgress !== null
              ? "none"
              : "background-color 0.28s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.28s ease",
        }}
      >
        {/* 3 posições da trilha: Mobile | Tablet | Desktop */}
        <span
          aria-hidden="true"
          className="pointer-events-none relative z-10 grid w-full grid-cols-3 items-center text-center"
        >
          <span className="flex items-center justify-center">
            <Smartphone
              className="h-3.5 w-3.5 transition-all duration-200"
              style={{
                opacity: progress < 0.25 ? 0 : 0.52,
                transform: `scale(${progress < 0.25 ? 0.8 : 1})`,
              }}
            />
          </span>
          <span className="flex items-center justify-center">
            <TabletLandscapeIcon
              className="h-3.5 w-3.5 transition-all duration-200"
            />
          </span>
          <span className="flex items-center justify-center">
            <Monitor
              className="h-3.5 w-3.5 transition-all duration-200"
              style={{
                opacity: progress > 0.75 ? 0 : 0.52,
                transform: `scale(${progress > 0.75 ? 0.8 : 1})`,
              }}
            />
          </span>
        </span>

        {/* Bolha de vidro líquido deslizante */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[3px] left-[3px] z-20 flex h-[32px] w-[42px] items-center justify-center rounded-full"
          style={{
            transform: `translateX(${translateX}px) scale(${
              isPressed ? 1.2 : 1
            }, ${isPressed ? 1.26 : 1})`,
            transition:
              dragProgress !== null
                ? "transform 0.1s cubic-bezier(0.2, 0.9, 0.3, 1), background-color 0.14s ease, box-shadow 0.14s ease"
                : "transform 0.34s cubic-bezier(0.32, 1.35, 0.55, 1), background-color 0.22s ease, box-shadow 0.22s ease",
            backgroundColor: isPressed
              ? "rgba(255, 255, 255, 0.06)"
              : "#ffffff",
            backdropFilter: isPressed
              ? `url(#viewport-liquid-lens-${filterId}) contrast(1.06)`
              : "none",
            WebkitBackdropFilter: isPressed
              ? `url(#viewport-liquid-lens-${filterId}) contrast(1.06)`
              : "none",
            boxShadow: isPressed
              ? [
                  "0 0 0 1px rgba(0, 0, 0, 0.16)",
                  "inset 0 1.5px 1.5px rgba(255, 255, 255, 0.95)",
                  "inset 0 -1.5px 1.5px rgba(255, 255, 255, 0.65)",
                  "inset 2px 0 2px rgba(255, 255, 255, 0.45)",
                  "inset -2px 0 2px rgba(255, 255, 255, 0.45)",
                ].join(", ")
              : "0 1px 4px rgba(0, 0, 0, 0.14), 0 0 0 0.5px rgba(0, 0, 0, 0.04)",
          }}
        >
          <span
            className="relative flex h-4 w-4 items-center justify-center text-zinc-900"
            style={{ opacity: 0.7 + activeRatio * 0.3 }}
          >
            <Smartphone
              className="absolute h-3.5 w-3.5 transition-all duration-200"
              style={{
                opacity: progress < 0.25 ? 1 : 0,
                transform: `scale(${progress < 0.25 ? 1 : 0.6})`,
              }}
            />
            <span
              className="absolute flex items-center justify-center transition-all duration-200"
              style={{
                opacity: progress >= 0.25 && progress <= 0.75 ? 1 : 0,
                transform: `scale(${
                  progress >= 0.25 && progress <= 0.75 ? 1 : 0.6
                })`,
              }}
            >
              <TabletLandscapeIcon className="h-3.5 w-3.5" />
            </span>
            <Monitor
              className="absolute h-3.5 w-3.5 transition-all duration-200"
              style={{
                opacity: progress > 0.75 ? 1 : 0,
                transform: `scale(${progress > 0.75 ? 1 : 0.6})`,
              }}
            />
          </span>
        </span>
      </button>
    </div>
  );
}

export const Component = LiquidGlassViewportToggle;
export default LiquidGlassViewportToggle;
