"use client";

import * as React from "react";
import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// lib/slot.tsx
type AnyProps = Record<string, unknown>;
function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
    if (typeof ref === "function")
        ref(value);
    else if (ref)
        (ref as React.RefObject<T | null>).current = value;
}
function mergeProps(slotProps: AnyProps, childProps: AnyProps): AnyProps {
    const merged: AnyProps = { ...slotProps, ...childProps };
    for (const key of Object.keys(slotProps)) {
        const slotValue = slotProps[key];
        const childValue = childProps[key];
        if (/^on[A-Z]/.test(key)) {
            if (typeof slotValue === "function" && typeof childValue === "function") {
                merged[key] = (...args: unknown[]) => {
                    childValue(...args);
                    slotValue(...args);
                };
            }
            else if (typeof slotValue === "function") {
                merged[key] = slotValue;
            }
        }
        else if (key === "style") {
            merged[key] = { ...(slotValue as object), ...(childValue as object) };
        }
        else if (key === "className") {
            merged[key] = [slotValue, childValue].filter(Boolean).join(" ");
        }
    }
    return merged;
}
/**
 * Renders its only child with the Slot's props merged in (the `asChild` pattern).
 * Handlers are chained (child first), `style` and `className` are combined.
 */
function Slot({ children, ref, ...props }: React.HTMLAttributes<HTMLElement> & {
    children?: React.ReactNode;
    ref?: React.Ref<HTMLElement>;
}) {
    if (!React.isValidElement(children)) {
        return React.Children.count(children) > 1 ? React.Children.only(null) : null;
    }
    const child = children as React.ReactElement<AnyProps> & {
        props: AnyProps & {
            ref?: React.Ref<HTMLElement>;
        };
    };
    const childRef = child.props.ref;
    const merged = mergeProps(props as AnyProps, child.props);
    // Attach a ref only when someone provided one, so Slot also works in Server Components
    if (ref || childRef) {
        merged.ref = (node: HTMLElement | null) => {
            setRef(ref, node);
            setRef(childRef, node);
        };
    }
    return React.cloneElement(child, merged);
}


// lib/utils.ts
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}


// registry/gooseui/ui/drawer.client.tsx
const CLOSE_DISTANCE = 100;
const CLOSE_VELOCITY = 0.5;
/**
 * Client island of Drawer. Renders nothing. Opening, closing, Escape and the
 * backdrop click (closedby="any") stay native; this adds the swipe down on the
 * handle and the header, reports the state, applies the controlled `open` prop
 * and, only in browsers without Invoker Commands or `closedby`, wires the
 * trigger, the close buttons and the backdrop click.
 */
function DrawerController({ id, open, defaultOpen, onOpenChange, }: {
    id: string;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
}) {
    const report = React.useRef(onOpenChange);
    React.useEffect(() => {
        report.current = onOpenChange;
    });
    React.useEffect(() => {
        const dialog = document.getElementById(id);
        if (!(dialog instanceof HTMLDialogElement))
            return;
        // The open attribute changes for showModal() and close() alike
        let wasOpen = dialog.open;
        const observer = new MutationObserver(() => {
            if (dialog.open === wasOpen)
                return;
            wasOpen = dialog.open;
            report.current?.(dialog.open);
        });
        observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });
        // Fallbacks for Invoker Commands and closedby
        const nativeCommands = "commandForElement" in HTMLButtonElement.prototype;
        const nativeClosedBy = "closedBy" in HTMLDialogElement.prototype;
        const onClick = (event: MouseEvent) => {
            if (event.defaultPrevented)
                return;
            const target = event.target as Element | null;
            if (!nativeClosedBy && target === dialog) {
                const rect = dialog.getBoundingClientRect();
                const outside = event.clientX < rect.left ||
                    event.clientX > rect.right ||
                    event.clientY < rect.top ||
                    event.clientY > rect.bottom;
                if (outside)
                    dialog.close();
                return;
            }
            if (nativeCommands)
                return;
            const button = target?.closest<HTMLElement>("button[command]");
            if (!button || button.getAttribute("commandfor") !== id)
                return;
            const command = button.getAttribute("command");
            if (command === "show-modal" && !dialog.open)
                dialog.showModal();
            else if (command === "close" && dialog.open)
                dialog.close();
        };
        document.addEventListener("click", onClick);
        // Swipe down on the handle and the header
        let startY = 0;
        let lastY = 0;
        let lastTime = 0;
        let velocity = 0;
        let dragging = false;
        const onPointerDown = (event: PointerEvent) => {
            if (event.pointerType === "mouse" && event.button !== 0)
                return;
            const zone = (event.target as Element).closest("[data-drawer-drag]");
            if (!zone || !dialog.contains(zone))
                return;
            // Leave buttons, links and fields inside the header to themselves
            if ((event.target as Element).closest("a, button, input, select, textarea"))
                return;
            dragging = true;
            startY = lastY = event.clientY;
            lastTime = event.timeStamp;
            velocity = 0;
            dialog.style.transition = "none";
            (event.target as Element).setPointerCapture?.(event.pointerId);
        };
        const onPointerMove = (event: PointerEvent) => {
            if (!dragging)
                return;
            const dy = Math.max(0, event.clientY - startY);
            const dt = event.timeStamp - lastTime;
            if (dt > 0)
                velocity = (event.clientY - lastY) / dt;
            lastY = event.clientY;
            lastTime = event.timeStamp;
            dialog.style.translate = `0 ${dy}px`;
        };
        const end = (event: PointerEvent) => {
            if (!dragging)
                return;
            dragging = false;
            const dy = Math.max(0, event.clientY - startY);
            const close = dy > CLOSE_DISTANCE || velocity > CLOSE_VELOCITY;
            // Hand the current offset over to the CSS transition: back to 0 or down to 100%
            dialog.style.transition = "";
            dialog.style.translate = "";
            if (close && event.type === "pointerup")
                dialog.close();
        };
        dialog.addEventListener("pointerdown", onPointerDown);
        dialog.addEventListener("pointermove", onPointerMove);
        dialog.addEventListener("pointerup", end);
        dialog.addEventListener("pointercancel", end);
        return () => {
            observer.disconnect();
            document.removeEventListener("click", onClick);
            dialog.removeEventListener("pointerdown", onPointerDown);
            dialog.removeEventListener("pointermove", onPointerMove);
            dialog.removeEventListener("pointerup", end);
            dialog.removeEventListener("pointercancel", end);
        };
    }, [id]);
    // Controlled and initial state
    const initial = React.useRef(defaultOpen);
    React.useEffect(() => {
        const dialog = document.getElementById(id);
        const wanted = open ?? initial.current;
        initial.current = undefined;
        if (!(dialog instanceof HTMLDialogElement) || wanted === undefined)
            return;
        if (wanted && !dialog.open)
            dialog.showModal();
        else if (!wanted && dialog.open)
            dialog.close();
    }, [id, open]);
    return null;
}


// drawer.tsx
/**
 * Bottom drawer on a native <dialog>.
 *
 * Server component. The trigger is a button with `command="show-modal"` and
 * `commandfor` (Invoker Commands), DrawerClose is a `command="close"` button,
 * and the dialog has `closedby="any"`, so Escape and a click on the backdrop
 * close it natively. The top layer, the backdrop, inert page content and focus
 * return come from the browser.
 *
 * A small client island (drawer.client.tsx) adds the swipe down on the handle
 * and the header, reports the open state and, only in browsers without Invoker
 * Commands or `closedby`, wires the trigger, the close buttons and the backdrop.
 *
 * Parts are linked without React context (so they stay server components):
 * Drawer walks its JSX children and hands the generated id to every part.
 */
type DrawerScope = {
    id: string;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
};
/** Filled in by Drawer, never passed by hand */
type ScopeProp = {
    __drawer?: DrawerScope;
};
export type DrawerProps = {
    children?: React.ReactNode;
    /** Controlled open state. Client components only */
    open?: boolean;
    /** Open after hydration */
    defaultOpen?: boolean;
    /** Called when the drawer opens or closes. Client components only: functions cannot cross the server boundary */
    onOpenChange?: (open: boolean) => void;
    /** id of the dialog element. Generated when omitted */
    id?: string;
};
const STYLES = `@layer components {
dialog[data-slot=drawer-content] {
  translate: 0 100%;
  transition: translate .3s ease-out, display .3s allow-discrete, overlay .3s allow-discrete;
}
dialog[data-slot=drawer-content][open] { translate: 0 0; }
dialog[data-slot=drawer-content]::backdrop {
  background: rgb(0 0 0 / .5);
  opacity: 0;
  transition: opacity .3s, display .3s allow-discrete, overlay .3s allow-discrete;
}
dialog[data-slot=drawer-content][open]::backdrop { opacity: 1; }
@starting-style {
  dialog[data-slot=drawer-content][open] { translate: 0 100%; }
  dialog[data-slot=drawer-content][open]::backdrop { opacity: 0; }
}
dialog[data-slot=drawer-content] { overscroll-behavior: contain; }
[data-drawer-drag] { touch-action: none; }
body:has(dialog[data-slot=drawer-content][open]) { overflow: hidden; }
@media (prefers-reduced-motion: reduce) {
  dialog[data-slot=drawer-content], dialog[data-slot=drawer-content]::backdrop { transition: none; }
}
}
`;
const PARTS = new Set<unknown>();
/** Hands the scope to every part in the tree, stops at nested Drawers */
function link(children: React.ReactNode, scope: DrawerScope): React.ReactNode {
    // A single child stays a single element, so asChild parts get exactly one child
    if (!Array.isArray(children))
        return linkOne(children, scope);
    return React.Children.map(children, (child) => linkOne(child, scope));
}
function linkOne(child: React.ReactNode, scope: DrawerScope): React.ReactNode {
    if (!React.isValidElement(child) || child.type === Drawer)
        return child;
    const props = child.props as {
        children?: React.ReactNode;
    };
    const inner = props.children != null &&
        typeof props.children === "object" &&
        typeof props.children !== "function"
        ? link(props.children, scope)
        : undefined;
    const isPart = PARTS.has(child.type);
    if (!isPart && inner === undefined)
        return child;
    return React.cloneElement(child as React.ReactElement<ScopeProp & {
        children?: React.ReactNode;
    }>, {
        ...(isPart ? { __drawer: scope } : null),
        ...(inner !== undefined ? { children: inner } : null),
    });
}
function Drawer({ children, open, defaultOpen, onOpenChange, id, }: DrawerProps) {
    const generated = `drawer-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const scope: DrawerScope = {
        id: id ?? generated,
        open,
        defaultOpen,
        onOpenChange,
    };
    return <>{link(children, scope)}</>;
}
type AsChild = {
    /** Merge the props into the only child, e.g. a Button */
    asChild?: boolean;
};
/** Invoker Commands attributes. React's types do not know them yet */
function invoke(command: "show-modal" | "close", id: string | undefined) {
    return { command, commandfor: id } as Record<string, string | undefined>;
}
export type DrawerTriggerProps = React.ComponentProps<"button"> & AsChild;
function DrawerTrigger({ asChild = false, className, __drawer: scope, ...props }: DrawerTriggerProps & ScopeProp) {
    const Comp = asChild ? Slot : "button";
    return (<Comp type={asChild ? undefined : "button"} data-slot="drawer-trigger" aria-haspopup="dialog" aria-controls={scope?.id} className={cn("cursor-pointer", className)} {...invoke("show-modal", scope?.id)} {...(props as React.HTMLAttributes<HTMLElement>)}/>);
}
export type DrawerContentProps = React.ComponentProps<"dialog"> & {
    /** Show the grab handle at the top. The swipe works on the handle and on DrawerHeader */
    showHandle?: boolean;
};
function DrawerContent({ className, children, showHandle = true, __drawer: scope, ...props }: DrawerContentProps & ScopeProp) {
    const id = scope?.id ?? props.id;
    return (<>
      <style href="gooseui-drawer" precedence="default">
        {STYLES}
      </style>
      <dialog aria-labelledby={id ? `${id}-title` : undefined} aria-describedby={id ? `${id}-description` : undefined} closedby="any" {...props} id={id} data-slot="drawer-content" className={cn("fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none flex-col overflow-y-auto rounded-t-xl border-t bg-background p-0 text-foreground shadow-lg outline-none open:flex", className)}>
        {showHandle && (<div data-slot="drawer-handle" data-drawer-drag="" aria-hidden="true" className="flex shrink-0 cursor-grab justify-center pt-3 pb-1 active:cursor-grabbing">
            <div className="h-1.5 w-12 rounded-full bg-muted"/>
          </div>)}
        {children}
      </dialog>
      {id && (<DrawerController id={id} open={scope?.open} defaultOpen={scope?.defaultOpen} onOpenChange={scope?.onOpenChange}/>)}
    </>);
}
function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
    return (<div data-slot="drawer-header" data-drawer-drag="" className={cn("flex flex-col gap-1.5 p-4 text-center sm:text-left", className)} {...props}/>);
}
function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
    return (<div data-slot="drawer-footer" className={cn("mt-auto flex flex-col gap-2 p-4", className)} {...props}/>);
}
function DrawerTitle({ className, __drawer: scope, ...props }: React.ComponentProps<"h2"> & ScopeProp) {
    return (<h2 data-slot="drawer-title" id={scope ? `${scope.id}-title` : undefined} className={cn("font-semibold leading-none", className)} {...props}/>);
}
function DrawerDescription({ className, __drawer: scope, ...props }: React.ComponentProps<"p"> & ScopeProp) {
    return (<p data-slot="drawer-description" id={scope ? `${scope.id}-description` : undefined} className={cn("text-muted-foreground text-sm", className)} {...props}/>);
}
export type DrawerCloseProps = React.ComponentProps<"button"> & AsChild;
/** Closes the drawer. A native command="close" button */
function DrawerClose({ asChild = false, className, __drawer: scope, ...props }: DrawerCloseProps & ScopeProp) {
    const Comp = asChild ? Slot : "button";
    return (<Comp type={asChild ? undefined : "button"} data-slot="drawer-close" className={cn("cursor-pointer", className)} {...invoke("close", scope?.id)} {...(props as React.HTMLAttributes<HTMLElement>)}/>);
}
PARTS.add(DrawerTrigger);
PARTS.add(DrawerContent);
PARTS.add(DrawerTitle);
PARTS.add(DrawerDescription);
PARTS.add(DrawerClose);
export { Drawer as Drawer, DrawerTrigger as DrawerTrigger, DrawerContent as DrawerContent, DrawerHeader as DrawerHeader, DrawerFooter as DrawerFooter, DrawerTitle as DrawerTitle, DrawerDescription as DrawerDescription, DrawerClose as DrawerClose };

