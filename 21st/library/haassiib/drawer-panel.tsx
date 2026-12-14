"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  initialWidth = 460,
  anchorRef,
  backdrop = true,
  headerActions,
  maxWidth = 0.9,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  initialWidth?: number;
  anchorRef?: React.RefObject<HTMLElement | null>;
  backdrop?: boolean;
  headerActions?: React.ReactNode;
  maxWidth?: number;
}) {
  const [width, setWidth] = useState(initialWidth);
  const [isMobile, setIsMobile] = useState(false);
  const [box, setBox] = useState<{
    top: number;
    height: number;
    right: number;
  } | null>(null);
  const resizing = useRef(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (!open) return;
    setWidth(
      initialWidth <= 1
        ? Math.round(window.innerWidth * initialWidth)
        : initialWidth,
    );
  }, [open, initialWidth]);

  useEffect(() => {
    if (!open || !anchorRef) return;

    const measure = () => {
      const el = anchorRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setBox({
        top: r.top,
        height: r.height,
        right: window.innerWidth - r.right,
      });
    };
    measure();

    const ro = new ResizeObserver(measure);
    if (anchorRef.current) ro.observe(anchorRef.current);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, anchorRef]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (
        document.querySelector(
          '[data-overlay="popover"], [data-overlay="picker"]',
        )
      )
        return;
      onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!resizing.current) return;
    const next = window.innerWidth - e.clientX;
    if (next > 360 && next < window.innerWidth * maxWidth) setWidth(next);
  }, []);

  const onMouseUp = useCallback(() => {
    resizing.current = false;
    document.body.style.cursor = "";
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);
  }, [onMouseMove]);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    resizing.current = true;
    document.body.style.cursor = "col-resize";
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  if (!open) return null;

  const content = (
    <div
      className={
        backdrop
          ? "fixed inset-0 z-[200] bg-slate-900/40 backdrop-blur-sm animate-fade-in"
          : "fixed inset-0 z-[200] pointer-events-none"
      }
      onClick={backdrop ? onClose : undefined}
    >
      <div
        role="dialog"
        aria-modal={backdrop}
        aria-label={title}
        onClick={backdrop ? (e) => e.stopPropagation() : undefined}
        style={
          isMobile
            ? undefined
            : {
                width,
                ...(box
                  ? { top: box.top, height: box.height, right: box.right }
                  : {}),
              }
        }
        className={cn(
          "fixed right-0 top-0 h-full w-full flex flex-col bg-white dark:bg-slate-900 animate-slide-in-right",
          box && !isMobile
            ? "border border-slate-200 dark:border-slate-800 rounded-[1rem] overflow-hidden"
            : "border-l border-slate-200 dark:border-slate-800 shadow-2xl",
          !backdrop && "pointer-events-auto",
        )}
      >
        {!isMobile && (
          <div
            onMouseDown={startResize}
            className="absolute left-0 top-0 h-full w-1.5 cursor-col-resize hover:bg-indigo-500/30"
          />
        )}

        <div className="shrink-0 flex h-16 items-center justify-between gap-3 px-5 border-b border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <h2 className="text-sm font-bold leading-4 text-slate-800 dark:text-slate-100 truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {subtitle}
              </p>
            )}
          </div>
          <div className="shrink-0 flex items-center gap-3">
            {headerActions}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="shrink-0 inline-flex h-4 w-4 items-center justify-center rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto custom-scrollbar px-5 py-4">
          {children}
        </div>

        {footer && (
          <div className="shrink-0 px-5 py-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return typeof document === "undefined"
    ? content
    : createPortal(content, document.body);
}
