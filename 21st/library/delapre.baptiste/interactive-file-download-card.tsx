"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface CodeLineSegment {
  widthClass: string;
  color: "#CBD5E1" | "#93C5FD";
}

export interface CodeLine {
  indentClass?: string;
  segments: CodeLineSegment[];
}

export interface FileVariant {
  id: "css" | "html" | "js";
  fileName: string;
  extension: string;
  fileSize: string;
  lines: CodeLine[];
}

export interface MacDownloadCardProps {
  variants?: FileVariant[];
  className?: string;
  onDownload?: (currentVariant: FileVariant) => void;
}

type DownloadStatus = "idle" | "pressing" | "filling" | "completed";

const DEFAULT_VARIANTS: FileVariant[] = [
  {
    id: "css",
    fileName: "index.css",
    extension: ".css",
    fileSize: "12 Ko",
    lines: [
      {
        segments: [
          { widthClass: "w-5", color: "#93C5FD" },
          { widthClass: "w-2", color: "#CBD5E1" },
        ],
      },
      {
        indentClass: "pl-2",
        segments: [
          { widthClass: "w-3.5", color: "#CBD5E1" },
          { widthClass: "w-3.5", color: "#93C5FD" },
        ],
      },
      {
        indentClass: "pl-2",
        segments: [
          { widthClass: "w-4", color: "#CBD5E1" },
          { widthClass: "w-3", color: "#CBD5E1" },
        ],
      },
      {
        indentClass: "pl-2",
        segments: [
          { widthClass: "w-3", color: "#93C5FD" },
          { widthClass: "w-3.5", color: "#CBD5E1" },
        ],
      },
      {
        segments: [{ widthClass: "w-2.5", color: "#CBD5E1" }],
      },
    ],
  },
  {
    id: "html",
    fileName: "index.html",
    extension: ".html",
    fileSize: "8 Ko",
    lines: [
      {
        segments: [
          { widthClass: "w-6", color: "#93C5FD" },
          { widthClass: "w-4", color: "#CBD5E1" },
        ],
      },
      {
        indentClass: "pl-1.5",
        segments: [
          { widthClass: "w-4.5", color: "#CBD5E1" },
          { widthClass: "w-5", color: "#93C5FD" },
        ],
      },
      {
        indentClass: "pl-3",
        segments: [
          { widthClass: "w-5.5", color: "#CBD5E1" },
          { widthClass: "w-3", color: "#93C5FD" },
        ],
      },
      {
        indentClass: "pl-1.5",
        segments: [
          { widthClass: "w-5", color: "#93C5FD" },
          { widthClass: "w-4", color: "#CBD5E1" },
        ],
      },
      {
        segments: [{ widthClass: "w-5.5", color: "#CBD5E1" }],
      },
    ],
  },
  {
    id: "js",
    fileName: "app.js",
    extension: ".js",
    fileSize: "24 Ko",
    lines: [
      {
        segments: [{ widthClass: "w-3.5", color: "#93C5FD" }],
      },
      {
        indentClass: "pl-2",
        segments: [
          { widthClass: "w-6", color: "#CBD5E1" },
          { widthClass: "w-3.5", color: "#93C5FD" },
        ],
      },
      {
        indentClass: "pl-2",
        segments: [{ widthClass: "w-3", color: "#93C5FD" }],
      },
      {
        indentClass: "pl-2",
        segments: [
          { widthClass: "w-4", color: "#CBD5E1" },
          { widthClass: "w-5.5", color: "#CBD5E1" },
        ],
      },
      {
        segments: [{ widthClass: "w-2", color: "#CBD5E1" }],
      },
    ],
  },
];

export function Component({
  variants = DEFAULT_VARIANTS,
  className,
  onDownload,
}: MacDownloadCardProps) {
  const [variantIndex, setVariantIndex] = useState(0);
  const [status, setStatus] = useState<DownloadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [backSheetConfirm, setBackSheetConfirm] = useState(false);

  const rafRef = useRef<number | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const cycleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentVariant = variants[variantIndex % variants.length];

  const clearAllTimers = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearAllTimers();
      if (cycleTimerRef.current) clearTimeout(cycleTimerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (cycleTimerRef.current) {
      clearTimeout(cycleTimerRef.current);
      cycleTimerRef.current = null;
    }
  };

  const handleMouseLeave = () => {
    if (status !== "idle") return;
    if (cycleTimerRef.current) clearTimeout(cycleTimerRef.current);

    cycleTimerRef.current = setTimeout(() => {
      setVariantIndex((prev) => (prev + 1) % variants.length);
    }, 300);
  };

  const handleClick = () => {
    if (status !== "idle") return;

    if (cycleTimerRef.current) {
      clearTimeout(cycleTimerRef.current);
      cycleTimerRef.current = null;
    }

    clearAllTimers();
    setProgress(0);
    setStatus("pressing");
    onDownload?.(currentVariant);

    const startFillTimer = setTimeout(() => {
      setStatus("filling");
      const startTime = performance.now();
      const fillDuration = 1000;

      const animateFill = (now: number) => {
        const elapsed = now - startTime;
        const rawProgress = Math.min(elapsed / fillDuration, 1);
        const easedProgress =
          rawProgress < 0.5
            ? 2 * rawProgress * rawProgress
            : 1 - Math.pow(-2 * rawProgress + 2, 2) / 2;

        const currentPercent = Math.round(easedProgress * 100);
        setProgress(currentPercent);

        if (rawProgress < 1) {
          rafRef.current = requestAnimationFrame(animateFill);
        } else {
          setProgress(100);
          setStatus("completed");
          setBackSheetConfirm(true);

          const confirmPulseTimer = setTimeout(() => {
            setBackSheetConfirm(false);
          }, 350);

          const resetTimer = setTimeout(() => {
            setStatus("idle");
            setProgress(0);
          }, 2500);

          timersRef.current.push(confirmPulseTimer, resetTimer);
        }
      };

      rafRef.current = requestAnimationFrame(animateFill);
    }, 150);

    timersRef.current.push(startFillTimer);
  };

  const isBusy = status !== "idle";

  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label={`Télécharger ${currentVariant.fileName} (${currentVariant.fileSize})`}
      className={cn(
        "group relative inline-flex items-center justify-center w-60 h-48 cursor-pointer select-none focus:outline-none font-sans",
        className
      )}
    >
      {/* Feuille 2 : Arrière-plan monochrome (.css -> .html -> .js) */}
      <div
        className={cn(
          "absolute w-[136px] h-[160px] rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] shadow-[0_4px_12px_rgba(15,23,42,0.06)] transition-all duration-300 ease-out overflow-hidden",
          backSheetConfirm
            ? "translate-x-[52px] -translate-y-[4px] rotate-[13deg]"
            : isBusy
              ? "translate-x-[46px] -translate-y-[2px] rotate-[8deg]"
              : "translate-x-0 -translate-y-[4px] rotate-0 group-hover:translate-x-[46px] group-hover:-translate-y-[2px] group-hover:rotate-[8deg]"
        )}
      >
        <div
          aria-hidden="true"
          className="absolute top-5 right-2.5 w-[52px] flex flex-col gap-2"
        >
          {currentVariant.lines.map((line, lineIdx) => (
            <div
              key={lineIdx}
              className={cn("flex items-center gap-1", line.indentClass)}
            >
              {line.segments.map((seg, segIdx) => (
                <span
                  key={segIdx}
                  style={{ backgroundColor: seg.color }}
                  className={cn("h-[4px] rounded-full", seg.widthClass)}
                />
              ))}
            </div>
          ))}
        </div>

        <div className="absolute bottom-2.5 right-2.5">
          <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#EFF6FF] border border-[#DBEAFE] font-mono text-[11px] font-semibold leading-none text-[#2563EB]">
            {currentVariant.extension}
          </span>
        </div>
      </div>

      {/* Feuille 1 : Premier plan (blanche avec coin plié) */}
      <div
        className={cn(
          "relative z-10 w-[136px] h-[160px] transition-all duration-300 ease-out [filter:drop-shadow(0_4px_12px_rgba(15,23,42,0.06))]",
          isBusy
            ? "-translate-x-[16px] translate-y-[2px] -rotate-[4deg]"
            : "translate-x-0 translate-y-0 rotate-0 group-hover:-translate-x-[16px] group-hover:translate-y-[2px] group-hover:-rotate-[4deg]"
        )}
      >
        <svg
          viewBox="0 0 136 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <path
            d="M12 0.5H98L135.5 38V148C135.5 154.351 130.351 159.5 124 159.5H12C5.64873 159.5 0.5 154.351 0.5 148V12C0.5 5.64873 5.64873 0.5 12 0.5Z"
            fill="#FFFFFF"
            stroke={status === "completed" ? "#10B981" : "#E2E8F0"}
            strokeWidth="1"
            className="transition-colors duration-300 ease-out"
          />
          <path
            d="M98 0.5L135.5 38H106C101.582 38 98 34.4183 98 30V0.5Z"
            fill="#F8FAFC"
            stroke={status === "completed" ? "#10B981" : "#E2E8F0"}
            strokeWidth="1"
            className="transition-colors duration-300 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pt-5 pb-3 px-3">
          <div
            className={cn(
              "relative overflow-hidden flex items-center justify-center w-[48px] h-[48px] rounded-[12px] shadow-none select-none",
              status === "pressing" &&
                "bg-[#EFF6FF] scale-[0.92] transition-transform duration-150 ease-out",
              status === "filling" &&
                "bg-[#EFF6FF] scale-100 transition-transform duration-150 ease-out",
              status === "completed" &&
                "bg-[#10B981] text-white animate-[liquid-pop_0.4s_cubic-bezier(0.34,1.56,0.64,1)_forwards]",
              status === "idle" &&
                "bg-[#EFF6FF] text-[#2563EB] scale-100 transition-all duration-300 ease-out group-hover:bg-[#2563EB] group-hover:text-white group-hover:shadow-[0_4px_10px_rgba(0,0,0,0.08)]"
            )}
          >
            {(status === "pressing" || status === "filling") && (
              <div
                className="absolute inset-x-0 bottom-0 bg-[#2563EB] pointer-events-none"
                style={{
                  height: `${progress}%`,
                }}
              >
                <div className="absolute -top-[5px] left-0 w-[96px] h-[6px] overflow-hidden">
                  <svg
                    viewBox="0 0 96 6"
                    preserveAspectRatio="none"
                    className="w-full h-full animate-[liquid-wave_0.75s_linear_infinite]"
                  >
                    <path
                      d="M0 3 Q 12 0, 24 3 T 48 3 T 72 3 T 96 3 V 6 H 0 Z"
                      fill="#2563EB"
                    />
                  </svg>
                </div>
              </div>
            )}

            {status === "completed" ? (
              <svg
                className="relative z-10 w-5 h-5 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : status === "pressing" || status === "filling" ? (
              <div
                className={cn(
                  "relative z-10 w-5 h-5",
                  status === "filling" &&
                    "animate-[arrow-bounce_0.5s_ease-in-out_infinite]"
                )}
              >
                <svg
                  className="w-5 h-5 text-[#2563EB]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>

                <div
                  className="absolute inset-x-0 bottom-0 overflow-hidden"
                  style={{ height: `${progress}%` }}
                >
                  <svg
                    className="absolute bottom-0 left-0 w-5 h-5 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </div>
              </div>
            ) : (
              <svg
                className="relative z-10 w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            )}
          </div>

          <div className="mt-3 flex flex-col items-center text-center leading-tight">
            <span
              className={cn(
                "text-[14px] font-semibold tracking-[-0.01em] transition-colors duration-300 ease-out",
                status === "completed"
                  ? "text-[#10B981]"
                  : isBusy
                    ? "text-[#2563EB]"
                    : "text-[#0F172A] group-hover:text-[#2563EB]"
              )}
            >
              {status === "completed" ? "Téléchargé !" : "Télécharger"}
            </span>
            <span
              className={cn(
                "mt-1 text-[12px] tabular-nums transition-colors duration-200",
                status === "completed"
                  ? "font-medium text-[#10B981]"
                  : status === "pressing" || status === "filling"
                    ? "font-semibold text-[#2563EB]"
                    : "font-normal text-[#64748B]"
              )}
            >
              {status === "completed"
                ? "Terminé"
                : status === "pressing" || status === "filling"
                  ? `${progress} %`
                  : currentVariant.fileSize}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

export default Component;