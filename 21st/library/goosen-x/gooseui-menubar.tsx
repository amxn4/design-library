"use client";

import * as React from "react";
import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Check } from "lucide-react";
import { Circle } from "lucide-react";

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


// registry/gooseui/ui/menubar.client.tsx
const ITEM = '[role^="menuitem"]:not(:disabled):not([aria-disabled="true"])';
const GAP = 8;
/**
 * Client island of Menubar. Renders nothing. Opening and closing of every menu
 * stay native (popover="auto" + popovertarget); this adds what the browser does
 * not: arrow-key movement between menus and items, hover switching while a
 * menu is open, typeahead, checkbox and radio state, roving tab stop,
 * aria-expanded, focus return, and placement in browsers without anchor
 * positioning.
 */
function MenubarController({ id }: {
    id: string;
}) {
    React.useEffect(() => {
        const bar = document.getElementById(id);
        if (!bar)
            return;
        const native = CSS.supports("anchor-name: --a");
        let keyboard = false;
        let from: "first" | "last" = "first";
        let typed = "";
        let typedAt = 0;
        const triggers = () => Array.from(bar.querySelectorAll<HTMLElement>('[data-slot="menubar-trigger"]'));
        const menuOf = (trigger: Element | null) => {
            const target = trigger?.getAttribute("popovertarget");
            return target ? document.getElementById(target) : null;
        };
        const triggerOf = (menu: Element | null) => menu ? (triggers().find((t) => t.getAttribute("popovertarget") === menu.id) ?? null)
            : null;
        const items = (menu: Element) => Array.from(menu.querySelectorAll<HTMLElement>(ITEM));
        const anyOpen = () => bar.querySelector(":popover-open") !== null;
        const focus = (el: HTMLElement | undefined | null) => el?.focus({ preventScroll: true });
        const setStop = (active: HTMLElement | null) => {
            for (const t of triggers())
                t.tabIndex = t === active ? 0 : -1;
        };
        setStop(triggers()[0] ?? null);
        const open = (trigger: HTMLElement, where: "first" | "last" | null) => {
            const menu = menuOf(trigger);
            if (!menu)
                return;
            keyboard = where !== null;
            from = where ?? "first";
            if (!menu.matches(":popover-open"))
                menu.showPopover();
            else if (where) {
                const list = items(menu);
                focus(where === "last" ? list.at(-1) : list[0]);
            }
        };
        const step = (list: HTMLElement[], current: Element | null, by: number) => {
            const index = current ? list.indexOf(current as HTMLElement) : -1;
            if (index === -1)
                return by > 0 ? list[0] : list.at(-1);
            return list[(index + by + list.length) % list.length];
        };
        const place = (menu: HTMLElement) => {
            if (native)
                return;
            const trigger = triggerOf(menu);
            if (!trigger)
                return;
            const a = trigger.getBoundingClientRect();
            const w = menu.offsetWidth;
            const h = menu.offsetHeight;
            const below = innerHeight - a.bottom;
            const top = below < h + GAP && a.top > below ? a.top - h - 4 : a.bottom + 4;
            const left = Math.max(GAP, Math.min(a.left, innerWidth - w - GAP));
            Object.assign(menu.style, {
                position: "fixed",
                inset: "auto",
                margin: "0",
                left: `${left}px`,
                top: `${Math.max(GAP, top)}px`,
            });
        };
        const onToggle = (event: Event) => {
            const menu = event.target as HTMLElement;
            if (menu.dataset.slot !== "menubar-content")
                return;
            const trigger = triggerOf(menu);
            const isOpen = (event as ToggleEvent).newState === "open";
            trigger?.setAttribute("aria-expanded", String(isOpen));
            if (isOpen) {
                place(menu);
                menu.style.visibility = "";
                if (trigger)
                    setStop(trigger);
                if (keyboard) {
                    const list = items(menu);
                    focus(from === "last" ? list.at(-1) : list[0]);
                }
                else
                    focus(menu);
            }
            else {
                const active = document.activeElement;
                if (!anyOpen() &&
                    (!active || active === document.body || menu.contains(active)))
                    focus(trigger);
            }
        };
        const onBeforeToggle = (event: Event) => {
            const menu = event.target as HTMLElement;
            if (!native &&
                menu.dataset.slot === "menubar-content" &&
                (event as ToggleEvent).newState === "open")
                menu.style.visibility = "hidden";
        };
        const onKeyDown = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement;
            const { key } = event;
            const trigger = target.closest<HTMLElement>('[data-slot="menubar-trigger"]');
            const menu = target.closest<HTMLElement>('[data-slot="menubar-content"]');
            keyboard = true;
            if (trigger) {
                const list = triggers();
                const wasOpen = menuOf(trigger)?.matches(":popover-open");
                if (key === "ArrowRight" || key === "ArrowLeft") {
                    event.preventDefault();
                    const next = step(list, trigger, key === "ArrowRight" ? 1 : -1);
                    if (!next)
                        return;
                    focus(next);
                    if (wasOpen)
                        open(next, "first");
                }
                else if (key === "Home" || key === "End") {
                    event.preventDefault();
                    focus(key === "Home" ? list[0] : list.at(-1));
                }
                else if (key === "ArrowDown" || key === "ArrowUp") {
                    event.preventDefault();
                    open(trigger, key === "ArrowDown" ? "first" : "last");
                }
                return;
            }
            if (!menu)
                return;
            const list = items(menu);
            const current = target.closest<HTMLElement>('[role^="menuitem"]');
            if (key === "ArrowDown" || key === "ArrowUp") {
                event.preventDefault();
                focus(step(list, current, key === "ArrowDown" ? 1 : -1));
            }
            else if (key === "Home" || key === "End") {
                event.preventDefault();
                focus(key === "Home" ? list[0] : list.at(-1));
            }
            else if (key === "ArrowRight" || key === "ArrowLeft") {
                event.preventDefault();
                const all = triggers();
                const next = step(all, triggerOf(menu), key === "ArrowRight" ? 1 : -1);
                if (next)
                    open(next, "first");
            }
            else if (key === "Tab") {
                menu.hidePopover();
            }
            else if (key.length === 1 && !event.metaKey && !event.ctrlKey) {
                const now = Date.now();
                typed = now - typedAt > 700 ? key : typed + key;
                typedAt = now;
                const text = typed.toLowerCase();
                const ordered = [
                    ...list.slice(current ? list.indexOf(current) + 1 : 0),
                    ...list,
                ];
                focus(ordered.find((el) => (el.textContent ?? "").trim().toLowerCase().startsWith(text)));
            }
        };
        const onPointerDown = () => {
            keyboard = false;
        };
        const onPointerOver = (event: PointerEvent) => {
            const target = event.target as HTMLElement;
            const trigger = target.closest<HTMLElement>('[data-slot="menubar-trigger"]');
            if (trigger) {
                const menu = menuOf(trigger);
                if (anyOpen() && menu && !menu.matches(":popover-open")) {
                    keyboard = false;
                    open(trigger, null);
                }
                return;
            }
            const item = target.closest<HTMLElement>(ITEM);
            if (item && document.activeElement !== item)
                focus(item);
        };
        const onClick = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            const item = target.closest<HTMLElement>('[role^="menuitem"]');
            const menu = item?.closest<HTMLElement>('[data-slot="menubar-content"]');
            if (!item || !menu || item.matches(":disabled, [aria-disabled='true']"))
                return;
            const role = item.getAttribute("role");
            if (role === "menuitemcheckbox") {
                const next = item.getAttribute("aria-checked") !== "true";
                item.setAttribute("aria-checked", String(next));
            }
            else if (role === "menuitemradio") {
                const group = item.closest('[role="group"]') ?? menu;
                for (const radio of group.querySelectorAll('[role="menuitemradio"]'))
                    radio.setAttribute("aria-checked", String(radio === item));
            }
            if (item.dataset.keepOpen === undefined) {
                menu.hidePopover();
                if (!anyOpen())
                    focus(triggerOf(menu));
            }
        };
        const onFocusIn = (event: FocusEvent) => {
            const trigger = (event.target as HTMLElement).closest<HTMLElement>('[data-slot="menubar-trigger"]');
            if (trigger)
                setStop(trigger);
        };
        const onFocusOut = (event: FocusEvent) => {
            const menu = (event.target as HTMLElement).closest<HTMLElement>('[data-slot="menubar-content"]');
            const next = event.relatedTarget as Node | null;
            if (!menu || !next || menu.contains(next))
                return;
            if (triggerOf(menu)?.contains(next))
                return;
            if (menu.matches(":popover-open") && !bar.contains(next))
                menu.hidePopover();
        };
        const onResize = () => {
            for (const m of bar.querySelectorAll<HTMLElement>(":popover-open"))
                place(m);
        };
        bar.addEventListener("toggle", onToggle, true);
        bar.addEventListener("beforetoggle", onBeforeToggle, true);
        bar.addEventListener("keydown", onKeyDown);
        bar.addEventListener("pointerdown", onPointerDown);
        bar.addEventListener("pointerover", onPointerOver);
        bar.addEventListener("click", onClick);
        bar.addEventListener("focusin", onFocusIn);
        bar.addEventListener("focusout", onFocusOut);
        window.addEventListener("resize", onResize);
        return () => {
            bar.removeEventListener("toggle", onToggle, true);
            bar.removeEventListener("beforetoggle", onBeforeToggle, true);
            bar.removeEventListener("keydown", onKeyDown);
            bar.removeEventListener("pointerdown", onPointerDown);
            bar.removeEventListener("pointerover", onPointerOver);
            bar.removeEventListener("click", onClick);
            bar.removeEventListener("focusin", onFocusIn);
            bar.removeEventListener("focusout", onFocusOut);
            window.removeEventListener("resize", onResize);
        };
    }, [id]);
    return null;
}


// menubar.tsx
/**
 * Horizontal application menu bar (File, Edit, View) on the native Popover API.
 *
 * Server component. Every menu is a popover="auto" box opened by a
 * popovertarget button, so opening, closing on Escape or a click outside and
 * the top layer come from the browser; CSS anchor positioning places the box
 * under its trigger and flips it when there is no room. A tiny client island
 * (menubar.client.tsx) adds the keyboard model of a menubar: Left/Right move
 * between menus, Up/Down between items, Home/End, typeahead, hover switching
 * while a menu is open, checkbox and radio state.
 *
 * Trigger and content are linked without React context: MenubarMenu hands one
 * generated id to its direct MenubarTrigger and MenubarContent children.
 */
type MenuScope = {
    id: string;
    anchorName: string;
};
type ScopeProp = {
    __menu?: MenuScope;
};
const STYLES = `@layer components {
[data-slot=menubar-content] {
  opacity: 0;
  scale: .96;
  translate: 0 -4px;
  transition: opacity .15s, scale .15s, translate .15s, display .15s allow-discrete, overlay .15s allow-discrete;
}
[data-slot=menubar-content]:popover-open { opacity: 1; scale: 1; translate: 0 0; }
@starting-style {
  [data-slot=menubar-content]:popover-open { opacity: 0; scale: .96; translate: 0 -4px; }
}
[data-slot=menubar-indicator] { opacity: 0; }
[aria-checked=true] > [data-slot=menubar-indicator] { opacity: 1; }
@media (prefers-reduced-motion: reduce) {
  [data-slot=menubar-content] { transition: none; }
}
}
/* Placement is not layered: the content sits in the bar's DOM position, so
   parent utilities must not override its margins */
@supports (anchor-name: --a) {
  [data-slot=menubar-content] {
    position: fixed;
    inset: auto;
    margin: 4px 0 0;
    position-anchor: var(--menubar-anchor);
    position-area: bottom span-right;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
    max-width: calc(100vw - 16px);
  }
}
`;
export type MenubarProps = React.ComponentProps<"div">;
function Menubar({ className, id, ...props }: MenubarProps) {
    const generated = `menubar-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const barId = id ?? generated;
    return (<>
      <style href="gooseui-menubar" precedence="default">
        {STYLES}
      </style>
      <div role="menubar" data-slot="menubar" {...props} id={barId} className={cn("flex h-9 items-center gap-1 rounded-md border bg-background p-1 shadow-xs", className)}/>
      <MenubarController id={barId}/>
    </>);
}
const PARTS = new Set<unknown>();
export type MenubarMenuProps = {
    /** One MenubarTrigger and one MenubarContent, as direct children */
    children?: React.ReactNode;
    /** id of the content element. Generated when omitted */
    id?: string;
};
/** Links its direct MenubarTrigger and MenubarContent children by one id */
function MenubarMenu({ children, id }: MenubarMenuProps) {
    const generated = `menubar-menu-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const scope: MenuScope = {
        id: id ?? generated,
        anchorName: `--${generated}`,
    };
    return (<>
      {React.Children.map(children, (child) => React.isValidElement(child) && PARTS.has(child.type)
            ? React.cloneElement(child as React.ReactElement<ScopeProp>, {
                __menu: scope,
            })
            : child)}
    </>);
}
export type MenubarTriggerProps = React.ComponentProps<"button">;
function MenubarTrigger({ className, style, __menu: scope, ...props }: MenubarTriggerProps & ScopeProp) {
    return (<button type="button" role="menuitem" aria-haspopup="menu" aria-expanded="false" data-slot="menubar-trigger" popoverTarget={scope?.id} className={cn("flex cursor-pointer select-none items-center rounded-sm px-2 py-1 text-sm font-medium outline-hidden hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground", className)} style={{
            ...(scope ? { anchorName: scope.anchorName } : null),
            ...style,
        } as React.CSSProperties} {...props}/>);
}
export type MenubarContentProps = React.ComponentProps<"div">;
function MenubarContent({ className, style, __menu: scope, ...props }: MenubarContentProps & ScopeProp) {
    return (<div role="menu" tabIndex={-1} {...props} id={scope?.id ?? props.id} popover="auto" data-slot="menubar-content" className={cn("z-50 min-w-48 overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md outline-hidden", className)} style={{
            "--menubar-anchor": scope?.anchorName,
            ...style,
        } as React.CSSProperties}/>);
}
const itemClass = "relative flex w-full cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-hidden focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";
export type MenubarItemProps = React.ComponentProps<"button"> & {
    /** Render the only child (for example a link) instead of a button */
    asChild?: boolean;
    /** Indent the label to line up with items that have an indicator */
    inset?: boolean;
    variant?: "default" | "destructive";
    /** Keep the menu open after the item is chosen */
    keepOpen?: boolean;
};
function MenubarItem({ asChild = false, inset, variant = "default", keepOpen, className, ...props }: MenubarItemProps) {
    const Comp = asChild ? Slot : "button";
    return (<Comp type={asChild ? undefined : "button"} role="menuitem" tabIndex={-1} data-slot="menubar-item" data-inset={inset ? "" : undefined} data-variant={variant} data-keep-open={keepOpen ? "" : undefined} className={cn(itemClass, className)} {...(props as React.HTMLAttributes<HTMLElement>)}/>);
}
export type MenubarCheckboxItemProps = Omit<MenubarItemProps, "inset"> & {
    /** Initial state. The island toggles it on click */
    checked?: boolean;
};
function MenubarCheckboxItem({ checked = false, keepOpen, className, children, ...props }: MenubarCheckboxItemProps) {
    return (<button type="button" role="menuitemcheckbox" aria-checked={checked} tabIndex={-1} data-slot="menubar-checkbox-item" data-keep-open={keepOpen ? "" : undefined} className={cn(itemClass, "pl-8", className)} {...props}>
      <span data-slot="menubar-indicator" className="absolute left-2 flex size-4 items-center justify-center">
        <Check />
      </span>
      {children}
    </button>);
}
/** Wraps radio items so that choosing one clears the others */
function MenubarRadioGroup(props: React.ComponentProps<"div">) {
    return <div role="group" data-slot="menubar-radio-group" {...props}/>;
}
export type MenubarRadioItemProps = MenubarCheckboxItemProps;
function MenubarRadioItem({ checked = false, keepOpen, className, children, ...props }: MenubarRadioItemProps) {
    return (<button type="button" role="menuitemradio" aria-checked={checked} tabIndex={-1} data-slot="menubar-radio-item" data-keep-open={keepOpen ? "" : undefined} className={cn(itemClass, "pl-8", className)} {...props}>
      <span data-slot="menubar-indicator" className="absolute left-2 flex size-4 items-center justify-center">
        <Circle className="size-2! fill-current"/>
      </span>
      {children}
    </button>);
}
function MenubarLabel({ className, inset, ...props }: React.ComponentProps<"div"> & {
    inset?: boolean;
}) {
    return (<div role="presentation" data-slot="menubar-label" data-inset={inset ? "" : undefined} className={cn("px-2 py-1.5 text-sm font-medium data-[inset]:pl-8", className)} {...props}/>);
}
function MenubarSeparator({ className, ...props }: React.ComponentProps<"div">) {
    return (<div role="separator" data-slot="menubar-separator" className={cn("-mx-1 my-1 h-px bg-border", className)} {...props}/>);
}
function MenubarShortcut({ className, ...props }: React.ComponentProps<"span">) {
    return (<span data-slot="menubar-shortcut" className={cn("ml-auto pl-4 text-xs tracking-widest text-muted-foreground", className)} {...props}/>);
}
PARTS.add(MenubarTrigger);
PARTS.add(MenubarContent);
export { Menubar as Menubar, MenubarMenu as MenubarMenu, MenubarTrigger as MenubarTrigger, MenubarContent as MenubarContent, MenubarItem as MenubarItem, MenubarCheckboxItem as MenubarCheckboxItem, MenubarRadioGroup as MenubarRadioGroup, MenubarRadioItem as MenubarRadioItem, MenubarLabel as MenubarLabel, MenubarSeparator as MenubarSeparator, MenubarShortcut as MenubarShortcut };

