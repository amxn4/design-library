import * as React from "react";

import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";
import { cva } from "class-variance-authority";
import { ChevronDownIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

interface NavigationMenuHighlightContextType {
    highlightLayoutId: string;
    activeTriggerId: string | null;
    openItemValue: any;
    hasActiveTrigger: boolean;
    isScrolling: boolean;
    setActiveTrigger: (id: string) => void;
    clearActiveTriggerWithDelay: () => void;
    closeMenu: () => void;
}

const NavigationMenuHighlightContext = React.createContext<NavigationMenuHighlightContextType | null>(null);

export const useNavigationMenu = () => React.useContext(NavigationMenuHighlightContext);

export interface NavigationMenuProps extends NavigationMenuPrimitive.Root.Props {
    positionerProps?: NavigationMenuPositionerProps;
    closeOnScroll?: boolean;
}

function NavigationMenu({
    className,
    children,
    positionerProps,
    onValueChange,
    closeOnScroll = true,
    value: controlledValue,
    ...props
}: NavigationMenuProps) {
    const generatedLayoutId = React.useId();
    const [uncontrolledValue, setUncontrolledValue] = React.useState<any>(null);
    const isControlled = controlledValue !== undefined;
    const openItemValue = isControlled ? controlledValue : uncontrolledValue;

    const [activeTriggerId, setActiveTriggerId] = React.useState<string | null>(null);
    const [isScrolling, setIsScrolling] = React.useState(false);
    const isScrollingRef = React.useRef(false);
    const timeoutRef = React.useRef<any>(null);
    const scrollTimeoutRef = React.useRef<any>(null);

    const closeMenu = React.useCallback(() => {
        if (!isControlled) {
            setUncontrolledValue(null);
        }
        setActiveTriggerId(null);
        if (isControlled && onValueChange) {
            onValueChange(null, { reason: "none" } as any);
        }
    }, [isControlled, onValueChange]);

    const handleValueChange = React.useCallback(
        (value: any, eventDetails: any) => {
            if (isScrollingRef.current && value) {
                return;
            }
            if (!isControlled) {
                setUncontrolledValue(value);
            }
            onValueChange?.(value, eventDetails);
            if (!value) {
                if (timeoutRef.current) clearTimeout(timeoutRef.current);
                timeoutRef.current = setTimeout(() => {
                    setActiveTriggerId(null);
                }, 150);
            }
        },
        [isControlled, onValueChange],
    );

    const setActiveTrigger = React.useCallback((id: string) => {
        if (isScrollingRef.current) return;
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setActiveTriggerId(id);
    }, []);

    const clearActiveTriggerWithDelay = React.useCallback(() => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            if (!openItemValue) {
                setActiveTriggerId(null);
            }
        }, 150);
    }, [openItemValue]);

    React.useEffect(() => {
        if (!closeOnScroll) return;

        const handleScroll = (event: Event) => {
            const target = event.target as Node | null;
            if (target && target instanceof Element) {
                if (target.closest('[data-slot="navigation-menu-popup"]')) {
                    return;
                }
            }

            closeMenu();

            isScrollingRef.current = true;
            setIsScrolling(true);

            if (scrollTimeoutRef.current) {
                clearTimeout(scrollTimeoutRef.current);
            }
            scrollTimeoutRef.current = setTimeout(() => {
                isScrollingRef.current = false;
                setIsScrolling(false);
            }, 150);
        };

        window.addEventListener("scroll", handleScroll, { passive: true, capture: true });

        return () => {
            window.removeEventListener("scroll", handleScroll, { capture: true });
            if (scrollTimeoutRef.current) {
                clearTimeout(scrollTimeoutRef.current);
            }
        };
    }, [closeOnScroll, closeMenu]);

    const hasActiveTrigger = Boolean(activeTriggerId || openItemValue);

    const highlightValue = React.useMemo(
        () => ({
            highlightLayoutId: generatedLayoutId,
            activeTriggerId,
            openItemValue,
            hasActiveTrigger,
            isScrolling,
            setActiveTrigger,
            clearActiveTriggerWithDelay,
            closeMenu,
        }),
        [
            generatedLayoutId,
            activeTriggerId,
            openItemValue,
            hasActiveTrigger,
            isScrolling,
            setActiveTrigger,
            clearActiveTriggerWithDelay,
            closeMenu,
        ],
    );

    return (
        <NavigationMenuHighlightContext.Provider value={highlightValue}>
            <NavigationMenuPrimitive.Root
                data-slot="navigation-menu"
                className={cn(
                    "group/navigation-menu relative flex max-w-max flex-1 items-center justify-center",
                    isScrolling && "pointer-events-none",
                    className,
                )}
                value={openItemValue}
                onValueChange={handleValueChange}
                onPointerLeave={clearActiveTriggerWithDelay}
                {...props}>
                {children}
                <NavigationMenuPositioner {...positionerProps} />
            </NavigationMenuPrimitive.Root>
        </NavigationMenuHighlightContext.Provider>
    );
}

export interface NavigationMenuListProps extends NavigationMenuPrimitive.List.Props {}

function NavigationMenuList({ className, children, ...props }: NavigationMenuListProps) {
    return (
        <NavigationMenuPrimitive.List
            data-slot="navigation-menu-list"
            className={cn("group flex flex-1 list-none items-center justify-center gap-0", className)}
            {...props}>
            {children}
        </NavigationMenuPrimitive.List>
    );
}

export interface NavigationMenuItemProps extends NavigationMenuPrimitive.Item.Props {}

function NavigationMenuItem({ className, ...props }: NavigationMenuItemProps) {
    return (
        <NavigationMenuPrimitive.Item
            data-slot="navigation-menu-item"
            className={cn("relative", className)}
            {...props}
        />
    );
}

const navigationMenuTriggerStyle = cva(
    "bg-background hover:bg-muted focus:bg-muted data-open:hover:bg-muted data-open:focus:bg-muted data-open:bg-muted/50 focus-visible:ring-ring/50 data-popup-open:bg-muted/50 data-popup-open:hover:bg-muted rounded-md px-3.5 py-1.5 text-sm font-medium transition-all focus-visible:ring-[3px] focus-visible:outline-1 disabled:opacity-50 group/navigation-menu-trigger inline-flex h-8.5 w-max items-center justify-center disabled:pointer-events-none outline-none",
);

export interface NavigationMenuTriggerProps extends NavigationMenuPrimitive.Trigger.Props {
    hideArrow?: boolean;
    isActive?: boolean;
}

function NavigationMenuTrigger({
    className,
    children,
    hideArrow = false,
    isActive = false,
    ...props
}: NavigationMenuTriggerProps) {
    const highlightContext = React.useContext(NavigationMenuHighlightContext);
    const triggerId = React.useId();

    return (
        <NavigationMenuPrimitive.Trigger
            data-slot="navigation-menu-trigger"
            nativeButton={false}
            {...props}
            render={(triggerProps, state) => {
                const isHovered = highlightContext?.activeTriggerId === triggerId;
                const isOpen = state.open;
                const isItemActive = isHovered || isOpen;
                const isCurrentActive = isItemActive || (!highlightContext?.hasActiveTrigger && isActive);

                const {
                    onPointerDown: _onPointerDown,
                    onMouseDown: _onMouseDown,
                    onClick: _onClick,
                    ...cleanTriggerProps
                } = triggerProps;

                return (
                    <div
                        {...(cleanTriggerProps as any)}
                        ref={(triggerProps as any).ref}
                        onPointerEnter={(e: any) => {
                            if (highlightContext?.isScrolling) return;
                            triggerProps.onPointerEnter?.(e);
                            highlightContext?.setActiveTrigger(triggerId);
                        }}
                        onFocus={(e: any) => {
                            if (highlightContext?.isScrolling) return;
                            triggerProps.onFocus?.(e);
                            highlightContext?.setActiveTrigger(triggerId);
                        }}
                        onClick={(e: any) => {
                            props.onClick?.(e);
                        }}
                        className={cn(
                            "group/navigation-menu-trigger relative inline-flex h-8.5 w-max cursor-default items-center justify-center rounded-md px-3.5 py-1.5 text-sm font-medium outline-none select-none disabled:pointer-events-none disabled:opacity-50",
                            highlightContext?.isScrolling && "pointer-events-none",
                            className,
                        )}>
                        {isCurrentActive && highlightContext?.highlightLayoutId && (
                            <motion.div
                                layoutId={highlightContext.highlightLayoutId}
                                className="bg-muted pointer-events-none absolute inset-0 z-0 rounded-md"
                                transition={{ duration: 0.18, ease: "easeInOut" }}
                            />
                        )}
                        <span className="relative z-10 flex items-center justify-center">
                            {children}
                            {!hideArrow && (
                                <ChevronDownIcon
                                    className={cn(
                                        "relative top-px ml-1 size-3 transition-transform duration-200 ease-out",
                                        state.open && "rotate-180",
                                    )}
                                    aria-hidden="true"
                                />
                            )}
                        </span>
                    </div>
                );
            }}
        />
    );
}

export interface NavigationMenuContentProps extends NavigationMenuPrimitive.Content.Props {}

function NavigationMenuContent({ className, ...props }: NavigationMenuContentProps) {
    return (
        <NavigationMenuPrimitive.Content
            data-slot="navigation-menu-content"
            className={cn(
                "h-full w-max max-w-[calc(100vw-32px)] p-1 outline-none",
                "[transform:translateX(0)] [transition:opacity_240ms_ease,transform_300ms_cubic-bezier(0.16,1,0.3,1)]",
                "data-ending-style:opacity-0 data-starting-style:opacity-0",
                "data-starting-style:data-[activation-direction*=left]:[transform:translateX(-40%)] data-starting-style:data-[activation-direction*=right]:[transform:translateX(40%)]",
                "data-ending-style:data-[activation-direction*=left]:[transform:translateX(40%)] data-ending-style:data-[activation-direction*=right]:[transform:translateX(-40%)]",
                "group-data-[activation-direction*=left]:data-starting-style:[transform:translateX(-40%)] group-data-[activation-direction*=right]:data-starting-style:[transform:translateX(40%)]",
                "group-data-[activation-direction*=left]:data-ending-style:[transform:translateX(40%)] group-data-[activation-direction*=right]:data-ending-style:[transform:translateX(-40%)]",
                "group-data-[viewport=false]/navigation-menu:bg-popover group-data-[viewport=false]/navigation-menu:text-popover-foreground group-data-[viewport=false]/navigation-menu:ring-foreground/10 group-data-[viewport=false]/navigation-menu:rounded-md group-data-[viewport=false]/navigation-menu:shadow group-data-[viewport=false]/navigation-menu:ring-1 **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none",
                className,
            )}
            {...props}
        />
    );
}

export interface NavigationMenuPositionerProps extends NavigationMenuPrimitive.Positioner.Props {
    popupClassName?: string;
}

function NavigationMenuPositioner({
    className,
    side = "bottom",
    sideOffset = 6,
    align = "start",
    alignOffset = 0,
    popupClassName,
    ...props
}: NavigationMenuPositionerProps) {
    return (
        <NavigationMenuPrimitive.Portal>
            <NavigationMenuPrimitive.Positioner
                data-slot="navigation-menu-positioner"
                side={side}
                sideOffset={sideOffset}
                align={align}
                alignOffset={alignOffset}
                className={cn(
                    "isolate z-50 h-[var(--positioner-height)] w-[var(--positioner-width)] max-w-[var(--available-width)] transition-[top,left,right,bottom] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-instant:transition-none data-[side=bottom]:before:absolute data-[side=bottom]:before:inset-x-0 data-[side=bottom]:before:-top-3.5 data-[side=bottom]:before:h-3.5 data-[side=bottom]:before:content-['']",
                    className,
                )}
                {...props}>
                <NavigationMenuPrimitive.Popup
                    data-slot="navigation-menu-popup"
                    className={cn(
                        "bg-popover text-popover-foreground ring-foreground/10 relative h-[var(--popup-height)] w-[var(--popup-width)] origin-[var(--transform-origin)] rounded-md shadow-md ring-1 transition-[width,height,opacity,transform,translate,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none data-ending-style:-translate-y-1.5 data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:-translate-y-1.5 data-starting-style:scale-96 data-starting-style:opacity-0",
                        popupClassName,
                    )}>
                    <NavigationMenuPrimitive.Viewport
                        data-slot="navigation-menu-viewport"
                        className="relative h-full w-full overflow-hidden"
                    />
                </NavigationMenuPrimitive.Popup>
            </NavigationMenuPrimitive.Positioner>
        </NavigationMenuPrimitive.Portal>
    );
}

export interface NavigationMenuLinkProps extends NavigationMenuPrimitive.Link.Props {}

function NavigationMenuLink({ className, ...props }: NavigationMenuLinkProps) {
    return (
        <NavigationMenuPrimitive.Link
            data-slot="navigation-menu-link"
            className={cn(
                "data-[active=true]:focus:bg-muted data-[active=true]:hover:bg-muted data-[active=true]:bg-muted/50 focus-visible:ring-ring/50 hover:bg-muted focus:bg-muted flex items-center gap-1.5 rounded-sm p-1.5 text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:outline-1 [&_svg:not([class*='size-'])]:size-4",
                className,
            )}
            {...props}
            render={(linkProps) => (
                <motion.div {...(linkProps as any)} transition={{ duration: 0.15, ease: "easeOut" }} />
            )}
        />
    );
}

export interface NavigationMenuIndicatorProps extends NavigationMenuPrimitive.Icon.Props {}

function NavigationMenuIndicator({ className, ...props }: NavigationMenuIndicatorProps) {
    return (
        <NavigationMenuPrimitive.Icon
            data-slot="navigation-menu-indicator"
            className={cn("top-full z-1 flex h-1.5 items-end justify-center overflow-hidden", className)}
            {...props}
            render={(iconProps, state) => (
                <AnimatePresence>
                    {state.open && (
                        <motion.div
                            {...(iconProps as any)}
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.18, ease: "easeOut" }}
                            className="top-full z-1 flex h-1.5 items-end justify-center overflow-hidden">
                            <div className="bg-border relative top-[60%] h-2 w-2 rotate-45 rounded-tl-sm shadow-md" />
                        </motion.div>
                    )}
                </AnimatePresence>
            )}
        />
    );
}

export interface NavigationMenuArrowProps extends NavigationMenuPrimitive.Arrow.Props {}

function NavigationMenuArrow({ className, ...props }: NavigationMenuArrowProps) {
    return (
        <NavigationMenuPrimitive.Arrow
            data-slot="navigation-menu-arrow"
            className={cn(
                "before:border-border before:bg-popover relative block h-1.5 w-3 overflow-clip transition-[left,right] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] before:absolute before:bottom-0 before:left-1/2 before:block before:h-[calc(6px*sqrt(2))] before:w-[calc(6px*sqrt(2))] before:-translate-x-1/2 before:translate-y-1/2 before:rotate-45 before:border before:content-[''] data-[side=bottom]:top-[-6px] data-[side=left]:right-[-9px] data-[side=left]:rotate-90 data-[side=right]:left-[-9px] data-[side=right]:-rotate-90 data-[side=top]:bottom-[-6px] data-[side=top]:rotate-180",
                className,
            )}
            {...props}
        />
    );
}

function NavigationMenuViewport({ className, ...props }: NavigationMenuPrimitive.Viewport.Props) {
    return (
        <NavigationMenuPrimitive.Viewport
            data-slot="navigation-menu-viewport"
            className={cn("relative size-full overflow-hidden", className)}
            {...props}
        />
    );
}

export {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuIndicator,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
    NavigationMenuPositioner,
    NavigationMenuArrow,
    NavigationMenuViewport,
};
