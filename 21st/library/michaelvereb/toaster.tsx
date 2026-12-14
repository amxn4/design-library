"use client";

import { useEffect, useRef } from "react";

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: "success" | "error" | "warning" | "info" | "default";
  duration?: number;
}

interface ToasterProps {
  className?: string;
}

const icons: Record<string, string> = {
  success:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>',
  error:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  warning:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  default:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
};

function createToast(stack: HTMLElement | null, opts: ToastOptions | string) {
  if (!stack) return;

  const title = typeof opts === "string" ? opts : opts.title;
  const variant = (typeof opts === "object" && opts.variant) || "success";
  const duration = (typeof opts === "object" && opts.duration) || 3200;

  const toast = document.createElement("div");
  toast.className = `ai-toast ai-toast-${variant}`;

  toast.innerHTML = `
    <span class="ai-toast-icon">${icons[variant] || icons.default}</span>
    <span class="ai-toast-title">${title}</span>
    <button type="button" class="ai-toast-close" aria-label="Dismiss">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>
  `;

  const closeBtn = toast.querySelector(".ai-toast-close");
  const dismiss = () => {
    toast.classList.add("removing");
    setTimeout(() => toast.remove(), 160);
  };

  closeBtn?.addEventListener("click", dismiss);
  setTimeout(dismiss, duration);

  stack.appendChild(toast);
}

/**
 * Toaster — ported from the Astro `Toaster.astro` component in
 * michaelvereb/ai-ui (MIT licensed, © 2026 Michael Vereb).
 *
 * Usage is identical to the original: render <Toaster /> once near the
 * root of your app, then trigger notifications imperatively from any
 * script/event handler via the global `window.aiToast` function:
 *
 *   window.aiToast({ title: 'Saved!', variant: 'success' });
 *   window.aiToast('Quick message'); // string shorthand
 */
export default function Toaster({ className = "" }: ToasterProps) {
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (window as any).aiToast = (opts: ToastOptions | string) =>
      createToast(stackRef.current, opts);

    return () => {
      delete (window as any).aiToast;
    };
  }, []);

  return (
    <div
      className={`ai-toaster-center ${className}`}
      data-toaster
      id="ai-toaster-container"
    >
      <div className="ai-toast-stack" data-toast-stack ref={stackRef} />
    </div>
  );
}
