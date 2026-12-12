import * as React from "react";

import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card";
import { AnimatePresence, type Transition, motion } from "motion/react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

interface HoverCardItemData {
    content: React.ReactNode;
    side?: PreviewCardPrimitive.Positioner.Props["side"];
    sideOffset?: PreviewCardPrimitive.Positioner.Props["sideOffset"];
    align?: PreviewCardPrimitive.Positioner.Props["align"];
    alignOffset?: PreviewCardPrimitive.Positioner.Props["alignOffset"];
    className?: any;
}

interface HoverCardProviderContextValue {
    activeId: string | null;
    openHoverCard: (id: string, element: HTMLElement, data?: HoverCardItemData | null) => void;
    closeHoverCard: (id: string, immediate?: boolean) => void;
    cancelClose: () => void;
    updateHoverCardData: (id: string, data: HoverCardItemData) => void;
}

const HoverCardProviderContext = React.createContext<HoverCardProviderContextValue | null>(null);

const HoverCardItemContext = React.createContext<{
    id: string;
    triggerRef: React.RefObject<HTMLElement | null>;
    dataRef: React.RefObject<HoverCardItemData>;
} | null>(null);

export interface HoverCardProviderProps {
    delay?: number;
    closeDelay?: number;
    transition?: Transition;
    children?: React.ReactNode;
}

const contentVariants = {
    initial: (offset: { x: number; y: number }) => {
        if (offset.x === 0 && offset.y === 0) {
            return {
                opacity: 0,
                scale: 0.95,
                filter: "blur(4px)",
                x: 0,
                y: 6,
            };
        }
        return {
            opacity: 0,
            filter: "blur(4px)",
            x: offset.x * 0.5,
            y: offset.y * 0.5,
            scale: 0.98,
        };
    },
    animate: {
        opacity: 1,
        filter: "blur(0px)",
        x: 0,
        y: 0,
        scale: 1,
    },
    exit: (offset: { x: number; y: number }) => {
        if (offset.x === 0 && offset.y === 0) {
            return {
                opacity: 0,
                scale: 0.95,
                filter: "blur(4px)",
                y: -6,
            };
        }
        return {
            opacity: 0,
            filter: "blur(4px)",
            x: -offset.x * 0.5,
            y: -offset.y * 0.5,
            scale: 0.98,
        };
    },
};

function HoverCardProvider({
    delay = 150,
    closeDelay = 250,
    transition = { type: "spring", stiffness: 380, damping: 28, mass: 0.7 },
    children,
}: HoverCardProviderProps) {
    const [activeId, setActiveId] = React.useState<string | null>(null);
    const [activeRect, setActiveRect] = React.useState<DOMRect | null>(null);
    const [activeData, setActiveData] = React.useState<HoverCardItemData | null>(null);
    const [offset, setOffset] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [isMounted, setIsMounted] = React.useState(false);

    const itemsDataRef = React.useRef<Map<string, HoverCardItemData>>(new Map());
    const triggerElementsRef = React.useRef<Map<string, HTMLElement>>(new Map());
    const activeRectRef = React.useRef<DOMRect | null>(null);
    const closeTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const openTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

    React.useEffect(() => {
        setIsMounted(true);
    }, []);

    const updatePosition = React.useCallback(() => {
        if (!activeId) return;
        const el = triggerElementsRef.current.get(activeId);
        if (el) {
            const rect = el.getBoundingClientRect();
            setActiveRect(rect);
            activeRectRef.current = rect;
        }
    }, [activeId]);

    React.useEffect(() => {
        if (!activeId) return;
        window.addEventListener("scroll", updatePosition, true);
        window.addEventListener("resize", updatePosition);
        return () => {
            window.removeEventListener("scroll", updatePosition, true);
            window.removeEventListener("resize", updatePosition);
        };
    }, [activeId, updatePosition]);

    const openHoverCard = React.useCallback(
        (id: string, element: HTMLElement, directData?: HoverCardItemData | null) => {
            if (closeTimeoutRef.current) {
                clearTimeout(closeTimeoutRef.current);
                closeTimeoutRef.current = null;
            }

            triggerElementsRef.current.set(id, element);
            if (directData) {
                itemsDataRef.current.set(id, directData);
            }

            const data = directData || itemsDataRef.current.get(id) || null;
            const isAlreadyOpen = Boolean(activeId);
            const newRect = element.getBoundingClientRect();

            if (isAlreadyOpen && activeRectRef.current) {
                const prevCenterX = activeRectRef.current.left + activeRectRef.current.width / 2;
                const prevCenterY = activeRectRef.current.top + activeRectRef.current.height / 2;
                const newCenterX = newRect.left + newRect.width / 2;
                const newCenterY = newRect.top + newRect.height / 2;

                const dx = prevCenterX - newCenterX;
                const dy = prevCenterY - newCenterY;

                const clampedX = Math.max(Math.min(dx, 80), -80);
                const clampedY = Math.max(Math.min(dy, 40), -40);
                setOffset({ x: clampedX, y: clampedY });
            } else {
                setOffset({ x: 0, y: 0 });
            }

            activeRectRef.current = newRect;

            if (isAlreadyOpen || delay <= 0) {
                setActiveId(id);
                setActiveRect(newRect);
                if (data) setActiveData(data);
            } else {
                if (openTimeoutRef.current) clearTimeout(openTimeoutRef.current);
                openTimeoutRef.current = setTimeout(() => {
                    setActiveId(id);
                    const rect = element.getBoundingClientRect();
                    setActiveRect(rect);
                    activeRectRef.current = rect;
                    const latestData = itemsDataRef.current.get(id) || directData || null;
                    if (latestData) setActiveData(latestData);
                }, delay);
            }
        },
        [activeId, delay],
    );

    const cancelClose = React.useCallback(() => {
        if (closeTimeoutRef.current) {
            clearTimeout(closeTimeoutRef.current);
            closeTimeoutRef.current = null;
        }
    }, []);

    const closeHoverCard = React.useCallback(
        (id: string, immediate = false) => {
            if (openTimeoutRef.current) {
                clearTimeout(openTimeoutRef.current);
                openTimeoutRef.current = null;
            }

            if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);

            const performClose = () => {
                setActiveId((current) => {
                    if (current === id) {
                        setActiveRect(null);
                        activeRectRef.current = null;
                        setActiveData(null);
                        setOffset({ x: 0, y: 0 });
                        return null;
                    }
                    return current;
                });
            };

            if (immediate) {
                performClose();
            } else {
                closeTimeoutRef.current = setTimeout(performClose, closeDelay);
            }
        },
        [closeDelay],
    );

    const updateHoverCardData = React.useCallback((id: string, data: HoverCardItemData) => {
        itemsDataRef.current.set(id, data);
    }, []);

    const side = activeData?.side ?? "bottom";
    const sideOffset = typeof activeData?.sideOffset === "number" ? activeData.sideOffset : 6;
    const align = activeData?.align ?? "center";
    const alignOffset = typeof activeData?.alignOffset === "number" ? activeData.alignOffset : 0;

    let targetX = 0;
    let targetY = 0;
    let translateX = "-50%";
    let translateY = "0%";

    if (activeRect) {
        if (side === "top") {
            targetX =
                align === "start"
                    ? activeRect.left + alignOffset
                    : align === "end"
                      ? activeRect.right + alignOffset
                      : activeRect.left + activeRect.width / 2 + alignOffset;
            targetY = activeRect.top - sideOffset;
            translateX = align === "start" ? "0%" : align === "end" ? "-100%" : "-50%";
            translateY = "-100%";
        } else if (side === "bottom") {
            targetX =
                align === "start"
                    ? activeRect.left + alignOffset
                    : align === "end"
                      ? activeRect.right + alignOffset
                      : activeRect.left + activeRect.width / 2 + alignOffset;
            targetY = activeRect.bottom + sideOffset;
            translateX = align === "start" ? "0%" : align === "end" ? "-100%" : "-50%";
            translateY = "0%";
        } else if (side === "left") {
            targetX = activeRect.left - sideOffset;
            targetY =
                align === "start"
                    ? activeRect.top + alignOffset
                    : align === "end"
                      ? activeRect.bottom + alignOffset
                      : activeRect.top + activeRect.height / 2 + alignOffset;
            translateX = "-100%";
            translateY = align === "start" ? "0%" : align === "end" ? "-100%" : "-50%";
        } else if (side === "right") {
            targetX = activeRect.right + sideOffset;
            targetY =
                align === "start"
                    ? activeRect.top + alignOffset
                    : align === "end"
                      ? activeRect.bottom + alignOffset
                      : activeRect.top + activeRect.height / 2 + alignOffset;
            translateX = "0%";
            translateY = align === "start" ? "0%" : align === "end" ? "-100%" : "-50%";
        }
    }

    return (
        <HoverCardProviderContext.Provider
            value={{
                activeId,
                openHoverCard,
                closeHoverCard,
                cancelClose,
                updateHoverCardData,
            }}>
            {children}
            {isMounted &&
                createPortal(
                    <AnimatePresence>
                        {activeId && activeRect && activeData && activeData.content && (
                            <motion.div
                                key="shared-hovercard-wrapper"
                                initial={{
                                    opacity: 0,
                                    scale: 0.95,
                                    filter: "blur(4px)",
                                    x: targetX,
                                    y: targetY,
                                }}
                                animate={{
                                    opacity: 1,
                                    scale: 1,
                                    filter: "blur(0px)",
                                    x: targetX,
                                    y: targetY,
                                }}
                                exit={{
                                    opacity: 0,
                                    scale: 0.95,
                                    filter: "blur(4px)",
                                }}
                                transition={transition}
                                style={{
                                    position: "fixed",
                                    left: 0,
                                    top: 0,
                                    pointerEvents: "none",
                                    zIndex: 99999,
                                }}>
                                <div
                                    style={{
                                        transform: `translate(${translateX}, ${translateY})`,
                                        pointerEvents: "auto",
                                    }}
                                    onMouseEnter={cancelClose}
                                    onMouseLeave={() => {
                                        if (activeId) closeHoverCard(activeId);
                                    }}>
                                    <motion.div
                                        layout
                                        transition={transition}
                                        className={cn(
                                            "bg-popover text-popover-foreground ring-foreground/10 z-50 w-fit max-w-sm origin-(--transform-origin) overflow-hidden rounded-md p-4 text-sm shadow-md ring-1 outline-hidden",
                                            activeData.className,
                                        )}>
                                        <div className="relative w-full overflow-hidden">
                                            <AnimatePresence mode="popLayout" custom={offset} initial={false}>
                                                <motion.div
                                                    key={activeId}
                                                    custom={offset}
                                                    variants={contentVariants}
                                                    initial="initial"
                                                    animate="animate"
                                                    exit="exit"
                                                    transition={transition}
                                                    className="w-full">
                                                    {activeData.content}
                                                </motion.div>
                                            </AnimatePresence>
                                        </div>
                                    </motion.div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>,
                    document.body,
                )}
        </HoverCardProviderContext.Provider>
    );
}

export interface HoverCardProps extends PreviewCardPrimitive.Root.Props {
    id?: string;
    delay?: number;
    closeDelay?: number;
}

function HoverCard({ id: propId, delay, closeDelay, children, ...props }: HoverCardProps) {
    const parentProvider = React.useContext(HoverCardProviderContext);
    const generatedId = React.useId();
    const id = propId ?? generatedId;
    const triggerRef = React.useRef<HTMLElement | null>(null);
    const dataRef = React.useRef<HoverCardItemData>({ content: null });

    if (!parentProvider) {
        return (
            <HoverCardProvider delay={delay} closeDelay={closeDelay}>
                <HoverCardItemContext.Provider value={{ id, triggerRef, dataRef }}>
                    <PreviewCardPrimitive.Root data-slot="hover-card" {...props}>
                        {children}
                    </PreviewCardPrimitive.Root>
                </HoverCardItemContext.Provider>
            </HoverCardProvider>
        );
    }

    return (
        <HoverCardItemContext.Provider value={{ id, triggerRef, dataRef }}>
            <PreviewCardPrimitive.Root data-slot="hover-card" {...props}>
                {children}
            </PreviewCardPrimitive.Root>
        </HoverCardItemContext.Provider>
    );
}

export interface HoverCardTriggerProps extends PreviewCardPrimitive.Trigger.Props {}

function HoverCardTrigger({
    className,
    onMouseEnter,
    onMouseLeave,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...props
}: HoverCardTriggerProps) {
    const itemContext = React.useContext(HoverCardItemContext);
    const providerContext = React.useContext(HoverCardProviderContext);
    const localRef = React.useRef<HTMLElement | null>(null);

    const handleOpen = (e: any) => {
        if (itemContext && providerContext) {
            const el = (e.currentTarget || itemContext.triggerRef.current || localRef.current) as HTMLElement;
            if (el) {
                providerContext.openHoverCard(itemContext.id, el, itemContext.dataRef.current);
            }
        }
    };

    const handleClose = () => {
        if (itemContext && providerContext) {
            providerContext.closeHoverCard(itemContext.id);
        }
    };

    const isOpen = providerContext ? providerContext.activeId === itemContext?.id : undefined;

    return (
        <PreviewCardPrimitive.Trigger
            data-slot="hover-card-trigger"
            data-state={isOpen ? "open" : isOpen === false ? "closed" : undefined}
            data-open={isOpen ? "" : undefined}
            ref={(node: any) => {
                localRef.current = node;
                if (itemContext) {
                    itemContext.triggerRef.current = node;
                }
            }}
            onMouseEnter={(e: any) => {
                onMouseEnter?.(e);
                handleOpen(e);
            }}
            onMouseLeave={(e: any) => {
                onMouseLeave?.(e);
                handleClose();
            }}
            onPointerEnter={(e: any) => {
                onPointerEnter?.(e);
                handleOpen(e);
            }}
            onPointerLeave={(e: any) => {
                onPointerLeave?.(e);
                handleClose();
            }}
            onFocus={(e: any) => {
                onFocus?.(e);
                handleOpen(e);
            }}
            onBlur={(e: any) => {
                onBlur?.(e);
                handleClose();
            }}
            className={className}
            {...props}
        />
    );
}

export interface HoverCardContentProps
    extends
        PreviewCardPrimitive.Popup.Props,
        Pick<PreviewCardPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> {
    transition?: Transition;
}

function HoverCardContent({
    className,
    side = "bottom",
    sideOffset = 6,
    align = "center",
    alignOffset = 0,
    children,
    ...props
}: HoverCardContentProps) {
    const itemContext = React.useContext(HoverCardItemContext);
    const providerContext = React.useContext(HoverCardProviderContext);

    const data: HoverCardItemData = {
        content: children,
        side,
        sideOffset,
        align,
        alignOffset,
        className,
    };

    if (itemContext) {
        itemContext.dataRef.current = data;
    }

    React.useEffect(() => {
        if (itemContext && providerContext) {
            providerContext.updateHoverCardData(itemContext.id, data);
        }
    }, [itemContext, providerContext, children, side, sideOffset, align, alignOffset, className]);

    if (providerContext) {
        return null;
    }

    return (
        <PreviewCardPrimitive.Portal data-slot="hover-card-portal">
            <PreviewCardPrimitive.Positioner
                align={align}
                alignOffset={alignOffset}
                side={side}
                sideOffset={sideOffset}
                className="isolate z-50">
                <PreviewCardPrimitive.Popup
                    data-slot="hover-card-content"
                    className={cn(
                        "bg-popover text-popover-foreground data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 z-50 w-64 origin-(--transform-origin) rounded-md p-4 text-sm duration-100",
                        className,
                    )}
                    {...props}>
                    {children}
                </PreviewCardPrimitive.Popup>
            </PreviewCardPrimitive.Positioner>
        </PreviewCardPrimitive.Portal>
    );
}

function HoverCardArrow({ className, ...props }: PreviewCardPrimitive.Arrow.Props) {
    return (
        <PreviewCardPrimitive.Arrow
            data-slot="hover-card-arrow"
            className={cn("fill-popover stroke-foreground/10", className)}
            {...props}
        />
    );
}

export function useHoverCardProvider() {
    return React.useContext(HoverCardProviderContext);
}

export function useHoverCardItem() {
    return React.useContext(HoverCardItemContext);
}

export { HoverCard, HoverCardTrigger, HoverCardContent, HoverCardArrow, HoverCardProvider };
