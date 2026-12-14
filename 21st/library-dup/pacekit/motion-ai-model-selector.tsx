import * as React from "react";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { CheckIcon, ChevronRightIcon } from "lucide-react";
import { AnimatePresence, type Transition, motion } from "motion/react";

import { cn } from "@/lib/utils";

interface DropdownMenuHighlightContextType {
    highlightLayoutId: string;
    activeItemId: string | null;
    setActiveItem: (id: string) => void;
    clearActiveItemWithDelay: () => void;
}

const DropdownMenuHighlightContext = React.createContext<DropdownMenuHighlightContextType | null>(null);

export interface DropdownMenuProps extends MenuPrimitive.Root.Props {}

function DropdownMenu({ ...props }: DropdownMenuProps) {
    return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
}

function DropdownMenuPortal({ ...props }: MenuPrimitive.Portal.Props) {
    return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />;
}

function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props) {
    return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}

export interface DropdownMenuContentProps
    extends
        MenuPrimitive.Popup.Props,
        Pick<MenuPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> {
    transition?: Transition;
}

function DropdownMenuContent({
    align = "start",
    alignOffset = 0,
    side = "bottom",
    sideOffset = 4,
    transition = { type: "spring", stiffness: 380, damping: 26, mass: 0.8 },
    className,
    children,
    ...props
}: DropdownMenuContentProps) {
    const parentHighlightContext = React.useContext(DropdownMenuHighlightContext);

    const generatedLayoutId = React.useId();
    const highlightLayoutId = parentHighlightContext?.highlightLayoutId ?? generatedLayoutId;

    const [localActiveItemId, setLocalActiveItemId] = React.useState<string | null>(null);
    const timeoutRef = React.useRef<any>(null);

    const setActiveItem =
        parentHighlightContext?.setActiveItem ??
        React.useCallback((id: string) => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            setLocalActiveItemId(id);
        }, []);

    const clearActiveItemWithDelay =
        parentHighlightContext?.clearActiveItemWithDelay ??
        React.useCallback(() => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            timeoutRef.current = setTimeout(() => {
                setLocalActiveItemId(null);
            }, 180);
        }, []);

    const activeItemId = parentHighlightContext ? parentHighlightContext.activeItemId : localActiveItemId;

    const highlightValue: DropdownMenuHighlightContextType = parentHighlightContext ?? {
        highlightLayoutId,
        activeItemId,
        setActiveItem,
        clearActiveItemWithDelay,
    };

    return (
        <MenuPrimitive.Portal keepMounted>
            <MenuPrimitive.Positioner
                className="isolate z-500 outline-none"
                align={align}
                alignOffset={alignOffset}
                side={side}
                sideOffset={sideOffset}>
                <MenuPrimitive.Popup
                    data-slot="dropdown-menu-content"
                    {...props}
                    render={(popupProps, state) => (
                        <AnimatePresence initial={false}>
                            {state.open && (
                                <motion.div
                                    {...popupProps}
                                    key="dropdown-menu-content"
                                    initial={{
                                        opacity: 0,
                                        scale: 0.94,
                                        y: side === "bottom" ? -8 : side === "top" ? 8 : 0,
                                        x: side === "right" ? -12 : side === "left" ? 12 : 0,
                                    }}
                                    animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
                                    exit={{
                                        opacity: 0,
                                        scale: 0.94,
                                        y: side === "bottom" ? -6 : side === "top" ? 6 : 0,
                                        x: side === "right" ? -8 : side === "left" ? 8 : 0,
                                    }}
                                    transition={transition}
                                    className={cn(
                                        "ring-foreground/10 bg-popover text-popover-foreground z-50 flex max-h-(--available-height) w-(--anchor-width) min-w-32 origin-(--transform-origin) flex-col gap-px overflow-x-hidden overflow-y-auto rounded-md p-1 shadow-md ring-1 outline-none",
                                        className,
                                    )}>
                                    <DropdownMenuHighlightContext.Provider value={highlightValue}>
                                        <div onPointerLeave={clearActiveItemWithDelay} className="flex flex-col gap-px">
                                            {children}
                                        </div>
                                    </DropdownMenuHighlightContext.Provider>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    )}
                />
            </MenuPrimitive.Positioner>
        </MenuPrimitive.Portal>
    );
}

function DropdownMenuGroup({ className, ...props }: MenuPrimitive.Group.Props) {
    return <MenuPrimitive.Group data-slot="dropdown-menu-group" className={cn("flex flex-col gap-px", className)} {...props} />;
}

function DropdownMenuLabel({
    className,
    inset,
    ...props
}: MenuPrimitive.GroupLabel.Props & {
    inset?: boolean;
}) {
    return (
        <MenuPrimitive.Group>
            <MenuPrimitive.GroupLabel
                data-slot="dropdown-menu-label"
                data-inset={inset}
                className={cn("text-muted-foreground px-2 py-1.5 text-xs font-medium data-inset:pl-8", className)}
                {...props}
            />
        </MenuPrimitive.Group>
    );
}

export interface DropdownMenuItemProps extends MenuPrimitive.Item.Props {
    inset?: boolean;
    variant?: "default" | "destructive";
}

function DropdownMenuItem({
    className,
    inset,
    variant = "default",
    children,
    render: customRender,
    ...props
}: DropdownMenuItemProps) {
    const highlightContext = React.useContext(DropdownMenuHighlightContext);
    const itemId = React.useId();

    return (
        <MenuPrimitive.Item
            data-slot="dropdown-menu-item"
            data-inset={inset}
            data-variant={variant}
            {...props}
            render={(itemProps, state) => {
                const isCurrentActive = highlightContext?.activeItemId === itemId;

                const innerContent = (
                    <>
                        {isCurrentActive && highlightContext?.highlightLayoutId && (
                            <motion.div
                                layoutId={highlightContext.highlightLayoutId}
                                className={cn(
                                    "pointer-events-none absolute inset-0 z-0 rounded-sm",
                                    variant === "destructive"
                                        ? "bg-destructive/10 dark:bg-destructive/20"
                                        : "bg-accent",
                                )}
                                transition={{ type: "spring", stiffness: 450, damping: 32 }}
                            />
                        )}
                        <span className="relative z-10 flex w-full items-center gap-2">
                            {React.isValidElement(customRender) && customRender.props.children
                                ? customRender.props.children
                                : children}
                        </span>
                    </>
                );

                const itemClassName = cn(
                    "group/dropdown-menu-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-inset:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                    (state.highlighted || isCurrentActive) &&
                        (variant === "destructive" ? "text-destructive" : "text-accent-foreground"),
                    className,
                    React.isValidElement(customRender) && (customRender.props as any).className,
                );

                if (React.isValidElement(customRender)) {
                    return React.cloneElement(customRender as React.ReactElement<any>, {
                        ...itemProps,
                        ...(customRender.props as any),
                        onPointerEnter: (e: any) => {
                            itemProps.onPointerEnter?.(e);
                            (customRender.props as any).onPointerEnter?.(e);
                            highlightContext?.setActiveItem(itemId);
                        },
                        onFocus: (e: any) => {
                            itemProps.onFocus?.(e);
                            (customRender.props as any).onFocus?.(e);
                            highlightContext?.setActiveItem(itemId);
                        },
                        className: itemClassName,
                        children: innerContent,
                    });
                }

                return (
                    <motion.div
                        {...itemProps}
                        onPointerEnter={(e: any) => {
                            itemProps.onPointerEnter?.(e);
                            highlightContext?.setActiveItem(itemId);
                        }}
                        onFocus={(e: any) => {
                            itemProps.onFocus?.(e);
                            highlightContext?.setActiveItem(itemId);
                        }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        className={itemClassName}>
                        {innerContent}
                    </motion.div>
                );
            }}
        />
    );
}

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
    return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />;
}

export interface DropdownMenuSubTriggerProps extends MenuPrimitive.SubmenuTrigger.Props {
    inset?: boolean;
}

function DropdownMenuSubTrigger({ className, inset, children, ...props }: DropdownMenuSubTriggerProps) {
    const highlightContext = React.useContext(DropdownMenuHighlightContext);
    const itemId = React.useId();

    return (
        <MenuPrimitive.SubmenuTrigger
            data-slot="dropdown-menu-sub-trigger"
            data-inset={inset}
            {...props}
            render={(triggerProps, state) => {
                const isCurrentActive = highlightContext?.activeItemId === itemId;

                return (
                    <motion.div
                        {...triggerProps}
                        onPointerEnter={(e: any) => {
                            triggerProps.onPointerEnter?.(e);
                            highlightContext?.setActiveItem(itemId);
                        }}
                        onFocus={(e: any) => {
                            triggerProps.onFocus?.(e);
                            highlightContext?.setActiveItem(itemId);
                        }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        className={cn(
                            "group/dropdown-menu-sub-trigger relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-inset:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                            (state.highlighted || state.open || isCurrentActive) && "text-accent-foreground",
                            className,
                        )}>
                        {isCurrentActive && highlightContext?.highlightLayoutId ? (
                            <motion.div
                                layoutId={highlightContext.highlightLayoutId}
                                className="bg-accent pointer-events-none absolute inset-0 z-0 rounded-sm"
                                transition={{ type: "spring", stiffness: 450, damping: 32 }}
                            />
                        ) : state.open ? (
                            <div className="bg-accent/60 pointer-events-none absolute inset-0 z-0 rounded-sm" />
                        ) : null}
                        <span className="relative z-10 flex w-full items-center gap-2">{children}</span>
                        <ChevronRightIcon className="relative z-10 ml-auto" />
                    </motion.div>
                );
            }}
        />
    );
}

function DropdownMenuSubContent({
    align = "start",
    alignOffset = -3,
    side = "right",
    sideOffset = 4,
    className,
    ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
    return (
        <DropdownMenuContent
            data-slot="dropdown-menu-sub-content"
            className={cn("w-auto min-w-[120px] shadow-lg", className)}
            align={align}
            alignOffset={alignOffset}
            side={side}
            sideOffset={sideOffset}
            {...props}
        />
    );
}

export interface DropdownMenuCheckboxItemProps extends MenuPrimitive.CheckboxItem.Props {}

function DropdownMenuCheckboxItem({ className, children, checked, ...props }: DropdownMenuCheckboxItemProps) {
    const highlightContext = React.useContext(DropdownMenuHighlightContext);
    const itemId = React.useId();

    return (
        <MenuPrimitive.CheckboxItem
            data-slot="dropdown-menu-checkbox-item"
            className={cn(
                "group/dropdown-menu-checkbox-item relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                className,
            )}
            checked={checked}
            {...props}
            render={(itemProps, state) => {
                const isCurrentActive = highlightContext?.activeItemId === itemId;

                return (
                    <motion.div
                        {...itemProps}
                        onPointerEnter={(e: any) => {
                            itemProps.onPointerEnter?.(e);
                            highlightContext?.setActiveItem(itemId);
                        }}
                        onFocus={(e: any) => {
                            itemProps.onFocus?.(e);
                            highlightContext?.setActiveItem(itemId);
                        }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        className={cn(
                            "group/dropdown-menu-checkbox-item relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                            (state.highlighted || isCurrentActive) && "text-accent-foreground",
                            className,
                        )}>
                        {isCurrentActive && highlightContext?.highlightLayoutId && (
                            <motion.div
                                layoutId={highlightContext.highlightLayoutId}
                                className="bg-accent pointer-events-none absolute inset-0 z-0 rounded-sm"
                                transition={{ type: "spring", stiffness: 450, damping: 32 }}
                            />
                        )}
                        <span className="relative z-10 flex items-center gap-2">{children}</span>
                        <span
                            className="pointer-events-none absolute right-2 z-10 flex items-center justify-center"
                            data-slot="dropdown-menu-checkbox-item-indicator">
                            <MenuPrimitive.CheckboxItemIndicator>
                                <motion.span
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0, opacity: 0 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 22 }}
                                    className="flex items-center justify-center">
                                    <CheckIcon />
                                </motion.span>
                            </MenuPrimitive.CheckboxItemIndicator>
                        </span>
                    </motion.div>
                );
            }}
        />
    );
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
    return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

export interface DropdownMenuRadioItemProps extends MenuPrimitive.RadioItem.Props {}

function DropdownMenuRadioItem({ className, children, ...props }: DropdownMenuRadioItemProps) {
    const highlightContext = React.useContext(DropdownMenuHighlightContext);
    const itemId = React.useId();

    return (
        <MenuPrimitive.RadioItem
            data-slot="dropdown-menu-radio-item"
            className={cn(
                "group/dropdown-menu-radio-item relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                className,
            )}
            {...props}
            render={(itemProps, state) => {
                const isCurrentActive = highlightContext?.activeItemId === itemId;

                return (
                    <motion.div
                        {...itemProps}
                        onPointerEnter={(e: any) => {
                            itemProps.onPointerEnter?.(e);
                            highlightContext?.setActiveItem(itemId);
                        }}
                        onFocus={(e: any) => {
                            itemProps.onFocus?.(e);
                            highlightContext?.setActiveItem(itemId);
                        }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        className={cn(
                            "group/dropdown-menu-radio-item relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                            (state.highlighted || isCurrentActive) && "text-accent-foreground",
                            className,
                        )}>
                        {isCurrentActive && highlightContext?.highlightLayoutId && (
                            <motion.div
                                layoutId={highlightContext.highlightLayoutId}
                                className="bg-accent pointer-events-none absolute inset-0 z-0 rounded-sm"
                                transition={{ type: "spring", stiffness: 450, damping: 32 }}
                            />
                        )}
                        <span className="relative z-10 flex items-center gap-2">{children}</span>
                        <span
                            className="pointer-events-none absolute right-2 z-10 flex items-center justify-center"
                            data-slot="dropdown-menu-radio-item-indicator">
                            <MenuPrimitive.RadioItemIndicator>
                                <motion.span
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0, opacity: 0 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 22 }}
                                    className="flex items-center justify-center">
                                    <CheckIcon />
                                </motion.span>
                            </MenuPrimitive.RadioItemIndicator>
                        </span>
                    </motion.div>
                );
            }}
        />
    );
}

function DropdownMenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
    return (
        <MenuPrimitive.Separator
            data-slot="dropdown-menu-separator"
            className={cn("bg-border -mx-1 my-1 h-px", className)}
            {...props}
        />
    );
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
    return (
        <span
            data-slot="dropdown-menu-shortcut"
            className={cn(
                "text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground ml-auto text-xs tracking-widest",
                className,
            )}
            {...props}
        />
    );
}

export {
    DropdownMenu,
    DropdownMenuPortal,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuItem,
    DropdownMenuCheckboxItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
};
