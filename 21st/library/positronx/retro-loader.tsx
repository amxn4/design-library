"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface RetroLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  label?: string;
  stage?: string;
  stages?: string[];
  duration?: number;
  autoPlay?: boolean;
  loop?: boolean;
  hintText?: string;
  kbdText?: string;
  allowSkip?: boolean;
  sound?: boolean;
  onComplete?: () => void;
  className?: string;
}

const DEFAULT_STAGES = [
  "REGION 01 ▸ GENERATING MAP",
  "REGION 02 ▸ OVERWORLD",
  "REGION 03 ▸ LOADING ENTITIES",
  "REGION 04 ▸ WORLD READY",
];

export const RetroLoader = React.forwardRef<HTMLDivElement, RetroLoaderProps>(
  (
    {
      value,
      label = "LOADING",
      stage,
      stages = DEFAULT_STAGES,
      duration = 3200,
      autoPlay = true,
      loop = true,
      hintText = "Press",
      kbdText = "START",
      allowSkip = true,
      sound = false,
      onComplete,
      className,
      ...props
    },
    ref
  ) => {
    const isControlled = typeof value === "number";
    const [progress, setProgress] = useState(isControlled ? Math.min(100, Math.max(0, value)) : 0);
    const [isSkipped, setIsSkipped] = useState(false);
    const startTimeRef = useRef<number | null>(null);
    const animFrameRef = useRef<number | null>(null);

    const playChirp = useCallback(() => {
      if (!sound || typeof window === "undefined") return;
      try {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioContextClass) return;
        const ctx = new AudioContextClass();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(659.25, ctx.currentTime);
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      } catch {}
    }, [sound]);

    useEffect(() => {
      if (isControlled) {
        setProgress(Math.min(100, Math.max(0, value)));
      }
    }, [isControlled, value]);

    useEffect(() => {
      if (isControlled || !autoPlay) return;

      const animate = (timestamp: number) => {
        if (!startTimeRef.current) startTimeRef.current = timestamp;
        const elapsed = timestamp - startTimeRef.current;
        const rawProgress = (elapsed / duration) * 100;

        if (rawProgress >= 100) {
          setProgress(100);
          onComplete?.();
          if (loop) {
            setTimeout(() => {
              startTimeRef.current = null;
              setIsSkipped(false);
              setProgress(0);
              animFrameRef.current = requestAnimationFrame(animate);
            }, 800);
          }
        } else {
          setProgress(rawProgress);
          animFrameRef.current = requestAnimationFrame(animate);
        }
      };

      animFrameRef.current = requestAnimationFrame(animate);

      return () => {
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      };
    }, [isControlled, autoPlay, duration, loop, onComplete, isSkipped]);

    const handleSkip = (e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      if (!allowSkip || progress >= 100) return;
      setIsSkipped(true);
      playChirp();
      setProgress(100);
      onComplete?.();
    };

    useEffect(() => {
      if (!allowSkip) return;
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Enter" || e.code === "Space") {
          e.preventDefault();
          handleSkip();
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }, [allowSkip, progress]);

    const stageIndex = Math.min(
      stages.length - 1,
      Math.floor((progress / 100) * stages.length)
    );
    const activeStage = stage || stages[stageIndex];

    const getFillColor = () => {
      if (progress < 35) return "#e2522e";
      if (progress < 70) return "#2f6e4f";
      return "#2e5dd6";
    };

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className={cn(
          "w-full max-w-sm select-none font-sans",
          className
        )}
        {...props}
      >
        <div className="flex items-baseline justify-between gap-3 mb-2">
          <span
            className="font-bold text-xl sm:text-2xl text-[#161310] dark:text-[#f8fafc] leading-none tracking-wide"
            style={{ fontFamily: "'Pixelify Sans', 'VT323', monospace" }}
          >
            {label}
          </span>
          <span
            className="text-sm sm:text-base font-mono tracking-wider text-[#2e5dd6] dark:text-[#60a5fa] uppercase leading-none truncate max-w-[200px]"
            style={{ fontFamily: "'VT323', monospace" }}
          >
            {activeStage}
          </span>
        </div>

        <div className="relative h-7 w-full bg-[#f2ead6] dark:bg-[#1a1d24] border-2 border-[#161310] dark:border-[#383d47] shadow-[4px_4px_0px_0px_#161310] dark:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.85)] overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 border-r-2 border-[#161310] dark:border-[#383d47] transition-[width,background-color] duration-100 ease-linear"
            style={{
              width: `${progress}%`,
              backgroundColor: getFillColor(),
              backgroundImage:
                "repeating-linear-gradient(to right, rgba(255, 250, 239, 0.22) 0 6px, transparent 6px 12px)",
            }}
          />

          <div className="absolute inset-0 grid grid-cols-10 pointer-events-none" aria-hidden="true">
            <span className="border-r-2 border-[#161310]/25 dark:border-white/15" />
            <span className="border-r-2 border-[#161310]/25 dark:border-white/15" />
            <span className="border-r-2 border-[#161310]/25 dark:border-white/15" />
            <span className="border-r-2 border-[#161310]/25 dark:border-white/15" />
            <span className="border-r-2 border-[#161310]/25 dark:border-white/15" />
            <span className="border-r-2 border-[#161310]/25 dark:border-white/15" />
            <span className="border-r-2 border-[#161310]/25 dark:border-white/15" />
            <span className="border-r-2 border-[#161310]/25 dark:border-white/15" />
            <span className="border-r-2 border-[#161310]/25 dark:border-white/15" />
            <span />
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs sm:text-sm text-[#3a332a] dark:text-[#94a3b8] uppercase tracking-wider font-mono">
          <p className="m-0 leading-none">
            {hintText}{" "}
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center px-1.5 py-0.5 font-mono text-xs uppercase bg-[#fffaef] dark:bg-[#222733] text-[#161310] dark:text-white border-2 border-[#161310] dark:border-[#4b5563] shadow-[2px_2px_0px_0px_#161310] dark:shadow-[2px_2px_0px_0px_rgba(0,0,0,0.85)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-transform cursor-pointer"
              style={{ fontFamily: "'VT323', monospace", fontSize: "15px" }}
            >
              {kbdText}
            </button>{" "}
            to skip the cutscene.
          </p>

          <span
            className="font-bold text-[#161310] dark:text-[#f8fafc] text-sm leading-none ml-2"
            style={{ fontFamily: "'VT323', monospace", fontSize: "16px" }}
          >
            {Math.round(progress)}%
          </span>
        </div>
      </div>
    );
  }
);

RetroLoader.displayName = "RetroLoader";

export const Loader = RetroLoader;

export default RetroLoader;
