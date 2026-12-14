"use client";

import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useCallback } from "react";
import { useEffect } from "react";
import { useRef } from "react";
import { useState } from "react";
import type * as React from "react";

// lib/utils.ts
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}


// registry/gooseui/hooks/use-copy-to-clipboard.ts
type UseCopyToClipboardOptions = {
    /** How long `copied` stays true, in ms. `0` keeps it until the next copy. */
    timeout?: number;
    onCopy?: (text: string) => void;
    onError?: (error: Error) => void;
};
type UseCopyToClipboardReturn = {
    copy: (text: string) => Promise<boolean>;
    copied: boolean;
    copiedText: string | null;
    error: Error | null;
    reset: () => void;
};
// Works over plain http and in old browsers where the async Clipboard API is missing.
function copyWithTextarea(text: string): boolean {
    const active = document.activeElement as HTMLElement | null;
    const selection = document.getSelection();
    const range = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
        ok = document.execCommand("copy");
    }
    finally {
        document.body.removeChild(textarea);
        if (range && selection) {
            selection.removeAllRanges();
            selection.addRange(range);
        }
        active?.focus({ preventScroll: true });
    }
    return ok;
}
async function writeText(text: string): Promise<void> {
    if (window.isSecureContext && navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(text);
            return;
        }
        catch {
            // Permission denied or document not focused: try the legacy path below.
        }
    }
    if (!copyWithTextarea(text)) {
        throw new Error("Copy to clipboard is not supported");
    }
}
function useCopyToClipboard(options: UseCopyToClipboardOptions = {}): UseCopyToClipboardReturn {
    const { timeout = 2000 } = options;
    const [copiedText, setCopiedText] = useState<string | null>(null);
    const [error, setError] = useState<Error | null>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const optionsRef = useRef(options);
    useEffect(() => {
        optionsRef.current = options;
    });
    const clearTimer = useCallback(() => {
        if (timerRef.current !== null) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);
    useEffect(() => clearTimer, [clearTimer]);
    const reset = useCallback(() => {
        clearTimer();
        setCopiedText(null);
        setError(null);
    }, [clearTimer]);
    const copy = useCallback(async (text: string) => {
        clearTimer();
        try {
            await writeText(text);
            setError(null);
            setCopiedText(text);
            optionsRef.current.onCopy?.(text);
            // An overlapping copy may have set its own timer while this one awaited.
            clearTimer();
            if (timeout > 0) {
                timerRef.current = setTimeout(() => {
                    timerRef.current = null;
                    setCopiedText(null);
                }, timeout);
            }
            return true;
        }
        catch (cause) {
            const err = cause instanceof Error ? cause : new Error(String(cause));
            setCopiedText(null);
            setError(err);
            optionsRef.current.onError?.(err);
            return false;
        }
    }, [clearTimer, timeout]);
    return { copy, copied: copiedText !== null, copiedText, error, reset };
}


// registry/gooseui/ui/copy-button.tsx
type CopyButtonLabels = {
    /** Visible text (label variant) and accessible name before copying. */
    copy: string;
    /** Visible text (label variant) and accessible name after copying. */
    copied: string;
};
type CopyButtonProps = Omit<React.ComponentProps<"button">, "value" | "onCopy" | "children"> & {
    /** Text to copy. A function is called on click, handy for content that changes. */
    value: string | (() => string);
    /**
     * `icon` is a square icon button, `label` adds a text label, `inline` is a
     * small icon for the end of a field.
     */
    variant?: "icon" | "label" | "inline";
    size?: "sm" | "md";
    /** How long the check mark stays, in ms. */
    timeout?: number;
    labels?: Partial<CopyButtonLabels>;
    onCopy?: (value: string) => void;
    onCopyError?: (error: Error) => void;
};
const copy_button_DEFAULT_LABELS: CopyButtonLabels = { copy: "Copy", copied: "Copied" };
const ease = "ease-out motion-reduce:transition-none";
// Copy icon that turns into a check mark while copied, CSS only. Paths:
// Lucide (ISC). The back sheet slides onto the front one and merges with it,
// the outline of the front sheet flows into a tick (one path holds both
// shapes, the visible dash moves along it, like the GooseUI Checkbox), and
// the tick pops to the centre at 1.5x with the stroke width compensated.
// Back: the tick shrinks and flows back into the sheet, the back sheet slides
// out. The state comes from data-copied on the button.
const ON = `[data-slot="copy-button"][data-copied]`;
const ICON_STYLES = `
.gooseui-copy-back {
  transition:
    transform 320ms cubic-bezier(0.65, 0, 0.35, 1) 520ms,
    opacity 0s linear 520ms;
}
${ON} .gooseui-copy-back {
  transform: translate(6px, 6px);
  opacity: 0;
  transition:
    transform 320ms cubic-bezier(0.65, 0, 0.35, 1),
    opacity 0s linear 320ms;
}
.gooseui-copy-front {
  stroke-width: 2;
  stroke-dasharray: 52.57 999;
  stroke-dashoffset: 0;
  transition:
    stroke-dasharray 500ms ease-out 120ms,
    stroke-dashoffset 500ms ease-out 120ms,
    stroke-width 220ms ease-out;
}
${ON} .gooseui-copy-front {
  stroke-width: 1.3333;
  stroke-dasharray: 15.42 999;
  stroke-dashoffset: -56.94;
  transition:
    stroke-dasharray 500ms ease-out 280ms,
    stroke-dashoffset 500ms ease-out 280ms,
    stroke-width 420ms ease-out 620ms;
}
.gooseui-copy-pop {
  transform-box: view-box;
  transform-origin: 16.55px 15px;
  transition: transform 220ms cubic-bezier(0.4, 0, 0.2, 1);
}
${ON} .gooseui-copy-pop {
  transform: translate(-4.55px, -3.5px) scale(1.5);
  transition: transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1) 620ms;
}
@media (prefers-reduced-motion: reduce) {
  .gooseui-copy-back,
  .gooseui-copy-front,
  .gooseui-copy-pop {
    transition: none !important;
  }
}
`;
function CopyIcon({ className }: {
    className?: string;
}) {
    return (<>
      <style href="gooseui-copy-button" precedence="default">
        {ICON_STYLES}
      </style>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("shrink-0 overflow-visible", className)}>
        <path className="gooseui-copy-back" d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
        <g className="gooseui-copy-pop">
          <path className="gooseui-copy-front" d="M8 11.5V20a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2H10a2 2 0 0 0-2 2v1.5l7 7 7-7"/>
        </g>
      </svg>
    </>);
}
/**
 * Copies `value` on click. Copying goes through `useCopyToClipboard`, so
 * `onCopy` / `onCopyError` fire once per click and nothing else shows a toast.
 */
function CopyButton({ value, variant = "icon", size = "md", timeout = 2000, labels, onCopy, onCopyError, onClick, className, type = "button", ...props }: CopyButtonProps) {
    const text = { ...copy_button_DEFAULT_LABELS, ...labels };
    const { copy, copied } = useCopyToClipboard({
        timeout,
        onCopy,
        onError: onCopyError,
    });
    const withLabel = variant === "label";
    const name = copied ? text.copied : text.copy;
    return (<>
      <button type={type} aria-label={withLabel ? undefined : name} title={withLabel ? undefined : name} data-slot="copy-button" data-variant={variant} data-copied={copied ? "" : undefined} onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented)
                return;
            void copy(typeof value === "function" ? value() : value);
        }} className={cn("group/copy inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md text-sm font-medium outline-none transition-colors", "focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50", variant === "icon" &&
            "text-muted-foreground hover:bg-accent hover:text-accent-foreground", variant === "icon" && (size === "sm" ? "size-7" : "size-8"), variant === "inline" &&
            "size-6 rounded-sm text-muted-foreground hover:text-foreground", withLabel &&
            "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground", withLabel && (size === "sm" ? "h-7 px-2.5 text-xs" : "h-8 px-3"), className)} {...props}>
        <CopyIcon className={size === "sm" || variant === "inline" ? "size-3.5" : "size-4"}/>
        {withLabel && (
        // Both labels share one grid cell, so the width does not jump.
        <span className="grid overflow-hidden">
            <span className={cn("col-start-1 row-start-1 transition-[opacity,translate] duration-200", ease, "group-data-copied/copy:-translate-y-full group-data-copied/copy:opacity-0")}>
              {text.copy}
            </span>
            <span aria-hidden="true" className={cn("col-start-1 row-start-1 translate-y-full opacity-0 transition-[opacity,translate] duration-200", ease, "group-data-copied/copy:translate-y-0 group-data-copied/copy:opacity-100")}>
              {text.copied}
            </span>
          </span>)}
      </button>
      {/* Announced outside the button: live regions inside controls are unreliable. */}
      <span className="sr-only" aria-live="polite">
        {copied ? text.copied : ""}
      </span>
    </>);
}


// copy-field.tsx
export type CopyFieldLabels = CopyButtonLabels;
export type CopyFieldProps = Omit<React.ComponentProps<"div">, "onCopy" | "children"> & {
    label: string;
    value: string;
    /** Text shown instead of the raw value, e.g. a masked token. Copying still uses `value`. */
    displayValue?: React.ReactNode;
    mono?: boolean;
    /** Cut long values to one line; the full text goes to the tooltip. */
    truncate?: boolean;
    timeout?: number;
    labels?: Partial<CopyFieldLabels>;
    labelClassName?: string;
    valueClassName?: string;
    onCopy?: (value: string) => void;
    onCopyError?: (error: Error) => void;
};
const DEFAULT_LABELS: CopyFieldLabels = { copy: "Copy", copied: "Copied" };
/**
 * A “label: value” row with a read-only field and an inline `CopyButton`.
 * All copying, the check mark and the announcements come from CopyButton.
 */
export function CopyField({ label, value, displayValue, mono = false, truncate = true, timeout, labels, labelClassName, valueClassName, onCopy, onCopyError, className, ...props }: CopyFieldProps) {
    const text = { ...DEFAULT_LABELS, ...labels };
    return (<div data-slot="copy-field" className={cn("flex min-w-0 items-center gap-3 text-sm", className)} {...props}>
      <span className={cn("shrink-0 text-muted-foreground", labelClassName)}>
        {label}
      </span>
      <div className="flex min-w-0 flex-1 items-center justify-between gap-1 rounded-md border bg-background py-1 pr-1 pl-2.5">
        <span title={truncate ? value : undefined} className={cn("min-w-0 text-foreground", truncate ? "truncate" : "[overflow-wrap:anywhere]", mono && "font-mono text-[0.92em]", valueClassName)}>
          {displayValue ?? value}
        </span>
        <CopyButton variant="inline" value={value} timeout={timeout} labels={{
            copy: `${text.copy}: ${label}`,
            copied: `${text.copied}: ${label}`,
        }} onCopy={onCopy} onCopyError={onCopyError}/>
      </div>
    </div>);
}

