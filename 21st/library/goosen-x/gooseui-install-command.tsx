"use client";

import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useCallback } from "react";
import { useEffect } from "react";
import { useRef } from "react";
import { useState } from "react";
import * as React from "react";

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


// registry/gooseui/ui/tabs.tsx
type Orientation = "horizontal" | "vertical";
type Variant = "default" | "underline";
const Context = React.createContext<{
    name: string;
    value: string;
    setValue: (value: string) => void;
    orientation: Orientation;
} | null>(null);
const VariantContext = React.createContext<Variant>("default");
// Per variant and orientation. Without anchor positioning (the supports-
// variants switch off) the active tab draws its own pill or line instead.
const triggerStyles = {
    "default-horizontal": "data-[state=active]:bg-background data-[state=active]:shadow-sm supports-[anchor-name:--a]:data-[state=active]:bg-transparent supports-[anchor-name:--a]:data-[state=active]:shadow-none",
    "default-vertical": "h-8 flex-none justify-start data-[state=active]:bg-background data-[state=active]:shadow-sm supports-[anchor-name:--a]:data-[state=active]:bg-transparent supports-[anchor-name:--a]:data-[state=active]:shadow-none",
    "underline-horizontal": "flex-none rounded-b-none px-3 data-[state=active]:shadow-[inset_0_-2px_0_0_var(--foreground)] supports-[anchor-name:--a]:data-[state=active]:shadow-none",
    "underline-vertical": "h-9 flex-none justify-start rounded-l-none px-3 data-[state=active]:shadow-[inset_2px_0_0_0_var(--foreground)] supports-[anchor-name:--a]:data-[state=active]:shadow-none",
} as const;
function useTabs() {
    const value = React.useContext(Context);
    if (!value)
        throw new Error("Tabs components require Tabs");
    return value;
}
/**
 * The active tab is marked with a CSS anchor and a single indicator element
 * glides to it: left, top, width and height are transitioned, so the pill (or
 * the underline) follows the tab and takes its width. No JavaScript measures
 * anything. Where anchor positioning is missing the indicator stays hidden and
 * the active tab paints its own background, the switch is instant there.
 */
const css = `
[data-slot="tabs-indicator"] {
  display: none;
}
@supports (anchor-name: --gooseui-tab) {
  [data-slot="tabs-list"] {
    anchor-scope: --gooseui-tab;
  }
  [data-slot="tabs-trigger"][data-state="active"] {
    anchor-name: --gooseui-tab;
  }
  [data-slot="tabs-indicator"] {
    display: block;
    position: absolute;
    pointer-events: none;
    position-anchor: --gooseui-tab;
    left: anchor(left, 0px);
    top: anchor(top, 0px);
    width: anchor-size(width, 0px);
    height: anchor-size(height, 0px);
    transition-property: left, top, width, height;
    transition-duration: 220ms;
    transition-timing-function: cubic-bezier(0.32, 0.72, 0, 1);
  }
  [data-slot="tabs-list"][data-variant="underline"][data-orientation="horizontal"] > [data-slot="tabs-indicator"] {
    top: calc(anchor(bottom, 0px) - 1px);
    height: 2px;
  }
  [data-slot="tabs-list"][data-variant="underline"][data-orientation="vertical"] > [data-slot="tabs-indicator"] {
    left: calc(anchor(left, 0px) - 1px);
    width: 2px;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="tabs-indicator"] {
    transition: none !important;
  }
}
`;
function Tabs({ value, defaultValue = "", onValueChange, orientation = "horizontal", className, children, ...props }: React.ComponentProps<"div"> & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    orientation?: Orientation;
}) {
    const name = React.useId();
    const [internal, setInternal] = React.useState(defaultValue);
    const setValue = (next: string) => {
        if (value === undefined)
            setInternal(next);
        onValueChange?.(next);
    };
    return (<Context.Provider value={{ name, value: value ?? internal, setValue, orientation }}>
      <div data-slot="tabs" data-orientation={orientation} className={cn("flex gap-2", orientation === "vertical" ? "flex-row gap-4" : "flex-col", className)} {...props}>
        {children}
      </div>
    </Context.Provider>);
}
function TabsList({ variant = "default", indicatorClassName, className, children, ...props }: React.ComponentProps<"div"> & {
    variant?: Variant;
    indicatorClassName?: string;
}) {
    const { orientation } = useTabs();
    const vertical = orientation === "vertical";
    return (<div role="radiogroup" aria-orientation={orientation} data-slot="tabs-list" data-variant={variant} data-orientation={orientation} className={cn("relative inline-flex w-fit text-foreground/70", vertical ? "flex-col items-stretch" : "items-center justify-center", variant === "default" &&
            cn("bg-muted rounded-lg p-[0.1875rem]", !vertical && "h-9"), variant === "underline" &&
            (vertical ? "gap-0.5 self-start border-l"
                : "h-10 w-full justify-start gap-1 border-b"), className)} {...props}>
      <span aria-hidden="true" data-slot="tabs-indicator" className={cn(variant === "default"
            ? "rounded-md bg-background shadow-sm"
            : "rounded-full bg-foreground", indicatorClassName)}/>
      <VariantContext.Provider value={variant}>
        {children}
      </VariantContext.Provider>
      <style href="gooseui-tabs" precedence="default">
        {css}
      </style>
    </div>);
}
function TabsTrigger({ value, className, children, disabled, ...props }: Omit<React.ComponentProps<"input">, "value" | "size" | "type"> & {
    value: string;
}) {
    const context = useTabs();
    const variant = React.useContext(VariantContext);
    const kind = `${variant}-${context.orientation}` as const;
    const active = context.value === value;
    return (<label data-state={active ? "active" : "inactive"} data-slot="tabs-trigger" className={cn("relative cursor-pointer select-none inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-[color,background-color,box-shadow] duration-200 motion-reduce:transition-none", "data-[state=active]:text-foreground data-[state=inactive]:hover:bg-foreground/10 data-[state=inactive]:hover:text-foreground", "has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 has-[:disabled]:pointer-events-none has-[:disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", triggerStyles[kind], className)}>
      <input {...props} type="radio" className="sr-only" name={context.name} value={value} checked={active} onChange={() => context.setValue(value)} disabled={disabled}/>
      {children}
    </label>);
}
function TabsContent({ value, className, ...props }: React.ComponentProps<"div"> & {
    value: string;
}) {
    const context = useTabs();
    if (context.value !== value)
        return null;
    return (<div data-slot="tabs-content" className={cn("flex-1 outline-none transition-[opacity,translate] duration-200 ease-out starting:translate-y-1.5 starting:opacity-0 motion-reduce:transition-none", className)} {...props}/>);
}


// install-command.tsx
export type PackageManager = "npm" | "pnpm" | "yarn" | "bun";
export const PACKAGE_MANAGERS: PackageManager[] = ["npm", "pnpm", "yarn", "bun"];
export type InstallCommandLabels = {
    /** Accessible name of the package manager switch. */
    tabs: string;
    copy: string;
    copied: string;
};
const DEFAULT_LABELS: InstallCommandLabels = {
    tabs: "Package manager",
    copy: "Copy command",
    copied: "Copied",
};
const EXEC: Record<PackageManager, string> = {
    npm: "npx",
    pnpm: "pnpm dlx",
    yarn: "yarn dlx",
    bun: "bunx --bun",
};
/** The `shadcn add` command for one package manager. */
export function getInstallCommand(packageName: string, manager: PackageManager): string {
    return `${EXEC[manager]} shadcn@latest add ${packageName}`;
}
// Every block with the same storage key, in every open tab, follows one value.
const EVENT = "gooseui:package-manager";
const isManager = (value: unknown): value is PackageManager => PACKAGE_MANAGERS.includes(value as PackageManager);
/**
 * Every command is in the HTML and the radios inside Tabs are native, so
 * before hydration the checked radio still decides the visible command and
 * where the pill sits (it is re-anchored to :checked instead of data-state).
 * Commands share one grid cell and cross-fade, so the height never changes.
 * `data-restoring` turns the motion off while a saved choice is applied.
 */
const styles = `
.gooseui-install-command [data-slot="tabs-trigger"][data-state="active"]:not(:has(input:checked)){anchor-name:none}
.gooseui-install-command [data-slot="tabs-trigger"]:has(input:checked){anchor-name:--gooseui-tab}
.gooseui-install-command [data-pm]{grid-area:1/1;opacity:0;visibility:hidden;transition:opacity 150ms ease,visibility 0s linear 150ms}
${PACKAGE_MANAGERS.map((m) => `.gooseui-install-command:has(input[value="${m}"]:checked) [data-pm="${m}"]{opacity:1;visibility:visible;transition-delay:0s}`).join("\n")}
@media (prefers-reduced-motion:reduce){
.gooseui-install-command [data-pm]{transition:none}
}
.gooseui-install-command[data-restoring] *{transition:none!important}
`;
function TerminalIcon() {
    return (<div className="flex size-4 shrink-0 items-center justify-center rounded-[1px] bg-foreground opacity-70">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3 text-background">
        <polyline points="4 17 10 11 4 5"/>
        <line x1="12" x2="20" y1="19" y2="19"/>
      </svg>
    </div>);
}
const fade = {
    maskImage: "linear-gradient(to right, black calc(100% - 3rem), transparent)",
    WebkitMaskImage: "linear-gradient(to right, black calc(100% - 3rem), transparent)",
};
export type InstallCommandProps = Omit<React.ComponentProps<"div">, "children" | "onCopy"> & {
    /** The package or registry URL to add, e.g. `@gooseui/tabs`. */
    packageName: string;
    /** Exact commands that replace the generated ones. */
    commands?: Partial<Record<PackageManager, string>>;
    /** Manager shown until the user picks one. */
    defaultPm?: PackageManager;
    /**
     * localStorage key. When set, the choice is remembered and every block with
     * the same key stays in sync, in this page and in other tabs.
     */
    storageKey?: string;
    labels?: Partial<InstallCommandLabels>;
    /** Called after a copy. */
    onCopy?: (command: string, manager: PackageManager) => void;
    /** Called when the browser refuses to copy. */
    onCopyError?: (error: Error) => void;
};
/**
 * Install command with npm, pnpm, yarn and bun tabs. The pill glides between
 * tabs (see Tabs) and the command cross-fades.
 */
export function InstallCommand({ packageName, commands, defaultPm = "npm", storageKey, labels, onCopy, onCopyError, className, ...props }: InstallCommandProps) {
    const text = { ...DEFAULT_LABELS, ...labels };
    const root = React.useRef<HTMLDivElement>(null);
    const [active, setActive] = React.useState<PackageManager>(defaultPm);
    React.useEffect(() => {
        if (!storageKey)
            return;
        const apply = (manager: unknown) => {
            if (isManager(manager))
                setActive(manager);
        };
        const read = () => {
            try {
                apply(localStorage.getItem(storageKey));
            }
            catch { }
        };
        const onSync = (event: Event) => {
            const { key, manager } = (event as CustomEvent).detail;
            if (key === storageKey)
                apply(manager);
        };
        // The saved choice is applied without motion, so the pill does not slide on load
        const block = root.current;
        block?.setAttribute("data-restoring", "");
        read();
        let frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(() => block?.removeAttribute("data-restoring"));
        });
        addEventListener(EVENT, onSync);
        addEventListener("storage", read);
        return () => {
            cancelAnimationFrame(frame);
            block?.removeAttribute("data-restoring");
            removeEventListener(EVENT, onSync);
            removeEventListener("storage", read);
        };
    }, [storageKey]);
    const select = (manager: PackageManager) => {
        setActive(manager);
        if (!storageKey)
            return;
        try {
            localStorage.setItem(storageKey, manager);
        }
        catch { }
        dispatchEvent(new CustomEvent(EVENT, { detail: { key: storageKey, manager } }));
    };
    const getCommand = (manager: PackageManager) => commands?.[manager] ?? getInstallCommand(packageName, manager);
    return (<div ref={root} data-slot="install-command" className={cn("gooseui-install-command relative", className)} {...props}>
      <style href="gooseui-install-command" precedence="default">
        {styles}
      </style>
      <Tabs value={active} onValueChange={(value) => select(value as PackageManager)} className="gap-0">
        <div className="overflow-hidden rounded-lg border bg-muted/30">
          <div className="flex items-center gap-2 overflow-x-auto border-b border-border/50 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex shrink-0 items-center gap-2 pl-3">
              <TerminalIcon />
            </div>
            <TabsList aria-label={text.tabs} className="h-9 bg-transparent p-0 pr-3" indicatorClassName="border border-input bg-accent shadow-none">
              {PACKAGE_MANAGERS.map((manager) => (<TabsTrigger key={manager} value={manager} className="h-7 rounded-md border border-transparent px-2 pt-0.5 text-sm">
                  {manager}
                </TabsTrigger>))}
            </TabsList>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)]">
            {PACKAGE_MANAGERS.map((manager) => (<div key={manager} data-pm={manager} className="overflow-x-auto py-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={fade}>
                <pre className="inline-block min-w-full px-4">
                  <code className="relative font-mono text-sm leading-none whitespace-nowrap">
                    {getCommand(manager)}
                  </code>
                </pre>
              </div>))}
          </div>
        </div>
        <CopyButton size="sm" value={getCommand(active)} labels={{ copy: text.copy, copied: text.copied }} onCopy={onCopy ? (value) => onCopy(value, active) : undefined} onCopyError={onCopyError} className="absolute top-2 right-2 z-10"/>
      </Tabs>
    </div>);
}

