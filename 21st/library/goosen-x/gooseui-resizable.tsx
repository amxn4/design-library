"use client";

import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import * as React from "react";
import { GripVertical } from "lucide-react";

// lib/utils.ts
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}


// registry/gooseui/ui/resizable.client.tsx
const KEY_STEP = 5;
/**
 * Client island of Resizable. Renders nothing. Panels are flex children whose
 * `flex-grow` is their size; dragging a separator moves size between its two
 * neighbours by rewriting those two values directly on the DOM (no React state,
 * no re-render). It also keeps the separator ARIA values in sync and handles
 * the keyboard.
 */
function ResizableController({ id }: {
    id: string;
}) {
    React.useEffect(() => {
        const group = document.getElementById(id);
        if (!group)
            return;
        const horizontal = group.dataset.direction !== "vertical";
        const panels = () => Array.from(group.querySelectorAll<HTMLElement>(':scope > [data-slot="resizable-panel"]'));
        const handles = () => Array.from(group.querySelectorAll<HTMLElement>(':scope > [data-slot="resizable-handle"]'));
        const grow = (el: HTMLElement) => Number.parseFloat(getComputedStyle(el).flexGrow) || 0;
        const total = () => panels().reduce((sum, p) => sum + grow(p), 0) || 1;
        const pct = (el: HTMLElement) => (grow(el) / total()) * 100;
        const bound = (el: HTMLElement, name: "minSize" | "maxSize", d: number) => {
            const value = Number.parseFloat(el.dataset[name] ?? "");
            return Number.isNaN(value) ? d : value;
        };
        const neighbours = (handle: HTMLElement) => {
            // Events from a nested group bubble up here too: only own handles count
            if (handle.parentElement !== group)
                return null;
            const a = handle.previousElementSibling as HTMLElement | null;
            const b = handle.nextElementSibling as HTMLElement | null;
            if (a?.dataset.slot !== "resizable-panel" ||
                b?.dataset.slot !== "resizable-panel")
                return null;
            return { a, b };
        };
        /** Allowed size of the first panel, percent of the whole group */
        const limits = (a: HTMLElement, b: HTMLElement) => {
            const pair = pct(a) + pct(b);
            return {
                min: Math.max(bound(a, "minSize", 0), pair - bound(b, "maxSize", 100)),
                max: Math.min(bound(a, "maxSize", 100), pair - bound(b, "minSize", 0)),
            };
        };
        const sync = () => {
            for (const handle of handles()) {
                const pair = neighbours(handle);
                if (!pair)
                    continue;
                const { min, max } = limits(pair.a, pair.b);
                handle.setAttribute("aria-valuenow", String(Math.round(pct(pair.a))));
                handle.setAttribute("aria-valuemin", String(Math.round(min)));
                handle.setAttribute("aria-valuemax", String(Math.round(max)));
                handle.setAttribute("aria-orientation", horizontal ? "vertical" : "horizontal");
            }
        };
        /** Sets the first panel of the pair to `size` percent, the second takes the rest */
        const resize = (handle: HTMLElement, size: number) => {
            const pair = neighbours(handle);
            if (!pair)
                return;
            const { a, b } = pair;
            const { min, max } = limits(a, b);
            const next = Math.min(Math.max(size, min), Math.max(min, max));
            const sum = total();
            const both = grow(a) + grow(b);
            const growA = (next / 100) * sum;
            a.style.flexGrow = String(growA);
            b.style.flexGrow = String(both - growA);
            sync();
        };
        const onPointerDown = (event: PointerEvent) => {
            const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-slot="resizable-handle"]');
            if (!handle || event.button !== 0 || !neighbours(handle))
                return;
            const pair = neighbours(handle);
            if (!pair)
                return;
            event.preventDefault();
            handle.focus({ preventScroll: true });
            handle.setPointerCapture(event.pointerId);
            const rect = group.getBoundingClientRect();
            const handleSpace = handles().reduce((sum, h) => sum + (horizontal ? h.offsetWidth : h.offsetHeight), 0);
            const available = Math.max(1, (horizontal ? rect.width : rect.height) - handleSpace);
            const flip = horizontal && getComputedStyle(group).direction === "rtl";
            const start = horizontal ? event.clientX : event.clientY;
            const startSize = pct(pair.a);
            handle.dataset.dragging = "";
            group.dataset.resizing = "";
            const move = (e: PointerEvent) => {
                const delta = (horizontal ? e.clientX : e.clientY) - start;
                resize(handle, startSize + ((flip ? -delta : delta) / available) * 100);
            };
            const end = () => {
                handle.removeEventListener("pointermove", move);
                handle.removeEventListener("pointerup", end);
                handle.removeEventListener("pointercancel", end);
                delete handle.dataset.dragging;
                delete group.dataset.resizing;
            };
            handle.addEventListener("pointermove", move);
            handle.addEventListener("pointerup", end);
            handle.addEventListener("pointercancel", end);
        };
        const onKeyDown = (event: KeyboardEvent) => {
            const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-slot="resizable-handle"]');
            const pair = handle && neighbours(handle);
            if (!handle || !pair)
                return;
            const back = horizontal ? "ArrowLeft" : "ArrowUp";
            const forward = horizontal ? "ArrowRight" : "ArrowDown";
            const step = event.shiftKey ? KEY_STEP * 2 : KEY_STEP;
            const rtl = horizontal && getComputedStyle(group).direction === "rtl";
            const { min, max } = limits(pair.a, pair.b);
            let size: number | null = null;
            if (event.key === back)
                size = pct(pair.a) - (rtl ? -step : step);
            else if (event.key === forward)
                size = pct(pair.a) + (rtl ? -step : step);
            else if (event.key === "Home")
                size = min;
            else if (event.key === "End")
                size = max;
            if (size === null)
                return;
            event.preventDefault();
            resize(handle, size);
        };
        sync();
        group.addEventListener("pointerdown", onPointerDown);
        group.addEventListener("keydown", onKeyDown);
        return () => {
            group.removeEventListener("pointerdown", onPointerDown);
            group.removeEventListener("keydown", onKeyDown);
        };
    }, [id]);
    return null;
}


// resizable.tsx
/**
 * Split panes with draggable separators. Server component plus a tiny client
 * island (resizable.client.tsx) that handles pointer events and the keyboard.
 *
 * Panels are flex children: a panel's size is its `flex-grow` (`defaultSize` is
 * only a ratio, usually written as percent). The layout and the initial sizes
 * are plain CSS, so the panes are correct before hydration; only dragging needs
 * the script. Separators follow the ARIA window splitter pattern:
 * `role="separator"`, `aria-valuenow` (size of the panel before it, percent),
 * focusable, arrow keys resize, Home and End jump to the limits.
 *
 * Give the group a size along its direction (`h-64`, `h-full`, a fixed width).
 */
export type ResizablePanelGroupProps = React.ComponentProps<"div"> & {
    /** `horizontal` puts panels side by side, `vertical` stacks them */
    direction?: "horizontal" | "vertical";
};
function ResizablePanelGroup({ direction = "horizontal", className, id, ...props }: ResizablePanelGroupProps) {
    const generated = `resizable-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const groupId = id ?? generated;
    return (<>
      <style href="gooseui-resizable" precedence="default">
        {`@layer components {
[data-slot=resizable-group][data-resizing] { user-select: none; cursor: col-resize; }
[data-slot=resizable-group][data-resizing][data-direction=vertical] { cursor: row-resize; }
[data-slot=resizable-group][data-resizing] > [data-slot=resizable-panel] { pointer-events: none; }
/* Direct-child selectors: a nested group must not inherit the outer direction */
[data-slot=resizable-group] > [data-slot=resizable-handle] { width: 1px; cursor: col-resize; }
[data-slot=resizable-group] > [data-slot=resizable-handle]::after { content: ""; position: absolute; top: 0; bottom: 0; left: 50%; width: .5rem; translate: -50% 0; }
[data-slot=resizable-group][data-direction=vertical] > [data-slot=resizable-handle] { width: auto; height: 1px; cursor: row-resize; }
[data-slot=resizable-group][data-direction=vertical] > [data-slot=resizable-handle]::after { top: 50%; bottom: auto; left: 0; right: 0; width: auto; height: .5rem; translate: 0 -50%; }
[data-slot=resizable-group][data-direction=vertical] > [data-slot=resizable-handle] > [data-slot=resizable-grip] { rotate: 90deg; }
}
`}
      </style>
      <div data-slot="resizable-group" data-direction={direction} {...props} id={groupId} className={cn("group/resizable flex size-full data-[direction=vertical]:flex-col", className)}/>
      <ResizableController id={groupId}/>
    </>);
}
export type ResizablePanelProps = React.ComponentProps<"div"> & {
    /** Initial size as a ratio, usually percent (30 and 70). Set it on all panels or on none */
    defaultSize?: number;
    /** Smallest size, percent of the group */
    minSize?: number;
    /** Largest size, percent of the group */
    maxSize?: number;
};
function ResizablePanel({ defaultSize, minSize, maxSize, className, style, ...props }: ResizablePanelProps) {
    return (<div data-slot="resizable-panel" data-min-size={minSize} data-max-size={maxSize} className={cn("min-h-0 min-w-0 overflow-auto", className)} style={{ flex: `${defaultSize ?? 1} 1 0%`, ...style }} {...props}/>);
}
export type ResizableHandleProps = React.ComponentProps<"div"> & {
    /** Show a grip in the middle of the separator */
    withHandle?: boolean;
};
/** Goes between two ResizablePanel elements, as a direct child of the group */
function ResizableHandle({ withHandle = false, className, "aria-label": ariaLabel = "Resize", ...props }: ResizableHandleProps) {
    return (<div role="separator" tabIndex={0} aria-label={ariaLabel} data-slot="resizable-handle" className={cn("relative flex shrink-0 touch-none items-center justify-center bg-border outline-hidden transition-colors hover:bg-ring/60 focus-visible:bg-ring data-[dragging]:bg-ring", className)} {...props}>
      {withHandle && (<div data-slot="resizable-grip" className="z-10 flex h-4 w-3 items-center justify-center rounded-xs border bg-border">
          <GripVertical className="size-2.5" aria-hidden="true"/>
        </div>)}
    </div>);
}
export { ResizablePanelGroup as ResizablePanelGroup, ResizablePanel as ResizablePanel, ResizableHandle as ResizableHandle };

