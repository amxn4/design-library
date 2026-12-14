import React, { useState, useRef, useId } from "react";
import { Sun, Moon } from "lucide-react";

export interface LiquidGlassThemeToggleProps {
  theme?: "light" | "dark";
  onThemeChange?: (theme: "light" | "dark") => void;
  ariaLabel?: string;
}

export function LiquidGlassThemeToggle({
  theme: controlledTheme,
  onThemeChange,
  ariaLabel = "Toggle color theme",
}: LiquidGlassThemeToggleProps) {
  const [internalTheme, setInternalTheme] = useState<"light" | "dark">("light");
  const [isPressed, setIsPressed] = useState(false);
  const [dragProgress, setDragProgress] = useState<number | null>(null);
  const trackRef = useRef<HTMLButtonElement>(null);
  const didDragRef = useRef(false);
  const filterId = useId().replace(/:/g, "");

  const currentTheme =
    controlledTheme !== undefined ? controlledTheme : internalTheme;
  const isDark = currentTheme === "dark";

  const progress = dragProgress !== null ? dragProgress : isDark ? 1 : 0;
  const maxTravel = 36;

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const usable = rect.width - 52;
    const raw = (clientX - rect.left - 26) / Math.max(usable, 1);
    setDragProgress(Math.min(1, Math.max(0, raw)));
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

  const handlePointerUp = () => {
    if (!isPressed) return;
    setIsPressed(false);

    const nextIsDark =
      didDragRef.current && dragProgress !== null
        ? dragProgress >= 0.5
        : !isDark;

    const nextTheme = nextIsDark ? "dark" : "light";
    setDragProgress(null);
    if (controlledTheme === undefined) setInternalTheme(nextTheme);
    onThemeChange?.(nextTheme);
  };

  const r = Math.round(228 + (24 - 228) * progress);
  const g = Math.round(228 + (24 - 228) * progress);
  const b = Math.round(231 + (27 - 231) * progress);
  const trackColor = `rgb(${r}, ${g}, ${b})`;

  const translateX = progress * maxTravel;

  return (
    <div className="relative inline-flex items-center justify-center select-none">
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter
            id={`theme-liquid-lens-${filterId}`}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.015 0.03"
              numOctaves="1"
              seed="3"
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
        role="switch"
        aria-checked={isDark}
        aria-label={ariaLabel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative inline-flex h-[38px] w-[88px] cursor-pointer touch-none items-center rounded-full p-[3px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
        style={{
          backgroundColor: trackColor,
          boxShadow:
            progress > 0.5
              ? "inset 0 1px 2px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.12)"
              : "inset 0 1px 2px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(0, 0, 0, 0.05)",
          transition:
            dragProgress !== null
              ? "none"
              : "background-color 0.3s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.3s ease",
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 flex items-center justify-between px-3.5"
        >
          <Sun
            className="h-3.5 w-3.5 transition-all duration-300"
            style={{
              color: progress > 0.5 ? "#71717a" : "#f59e0b",
              opacity: progress > 0.5 ? 0.55 : 0,
              transform: `scale(${progress > 0.5 ? 0.9 : 0.75})`,
            }}
          />
          <Moon
            className="h-3.5 w-3.5 transition-all duration-300"
            style={{
              color: progress > 0.5 ? "#e4e4e7" : "#71717a",
              opacity: progress > 0.5 ? 0 : 0.6,
              transform: `scale(${progress > 0.5 ? 0.75 : 0.9})`,
            }}
          />
        </span>

        <span
          aria-hidden="true"
          className="pointer-events-none relative flex h-[32px] w-[46px] items-center justify-center rounded-full"
          style={{
            transform: `translateX(${translateX}px) scale(${
              isPressed ? 1.24 : 1
            }, ${isPressed ? 1.3 : 1})`,
            transition:
              dragProgress !== null
                ? "transform 0.12s cubic-bezier(0.2, 0.9, 0.3, 1), background-color 0.14s ease, box-shadow 0.14s ease"
                : "transform 0.34s cubic-bezier(0.32, 1.35, 0.55, 1), background-color 0.22s ease, box-shadow 0.22s ease",
            backgroundColor: isPressed
              ? "rgba(255, 255, 255, 0.04)"
              : progress > 0.5
              ? "#27272a"
              : "#ffffff",
            backdropFilter: isPressed
              ? `url(#theme-liquid-lens-${filterId}) contrast(1.06)`
              : "none",
            WebkitBackdropFilter: isPressed
              ? `url(#theme-liquid-lens-${filterId}) contrast(1.06)`
              : "none",
            boxShadow: isPressed
              ? [
                  progress > 0.5
                    ? "0 0 0 1px rgba(255, 255, 255, 0.28)"
                    : "0 0 0 1px rgba(0, 0, 0, 0.18)",
                  "inset 0 1.5px 1.5px rgba(255, 255, 255, 0.95)",
                  "inset 0 -1.5px 1.5px rgba(255, 255, 255, 0.65)",
                  "inset 2px 0 2px rgba(255, 255, 255, 0.45)",
                  "inset -2px 0 2px rgba(255, 255, 255, 0.45)",
                ].join(", ")
              : progress > 0.5
              ? "0 1px 4px rgba(0, 0, 0, 0.4), inset 0 1px 0.5px rgba(255, 255, 255, 0.15)"
              : "0 1px 4px rgba(0, 0, 0, 0.12), 0 0 0 0.5px rgba(0, 0, 0, 0.04)",
          }}
        >
          <span className="relative flex h-4 w-4 items-center justify-center">
            <Sun
              className="absolute h-4 w-4 text-amber-500 transition-all duration-300"
              style={{
                opacity: progress > 0.5 ? 0 : 1,
                transform: `rotate(${progress * 90}deg) scale(${
                  progress > 0.5 ? 0.5 : 1
                })`,
              }}
            />
            <Moon
              className="absolute h-3.5 w-3.5 text-zinc-100 transition-all duration-300"
              style={{
                opacity: progress > 0.5 ? 1 : 0,
                transform: `rotate(${(progress - 1) * 90}deg) scale(${
                  progress > 0.5 ? 1 : 0.5
                })`,
              }}
            />
          </span>
        </span>
      </button>
    </div>
  );
}

export default LiquidGlassThemeToggle;