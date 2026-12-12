import * as React from "react";
import { createParts, usePart, usePrimitive } from "@ui-sdk/react/primitive";
import { LayoutGroup, motion } from "motion/react";

import { cn } from "@/lib/utils";

import {
    type RovingToolbarOptions,
    type RovingToolbarState,
    rovingToolbarPrimitive,
} from "./roving-toolbar-primitive";

export * from "./roving-toolbar-primitive";

const parts = createParts(rovingToolbarPrimitive, {
    root: "div",
    item: "button",
});

const INDICATOR_SPRING = {
    type: "spring" as const,
    stiffness: 420,
    damping: 28,
    mass: 0.8,
};

interface RovingToolbarContextValue {
    state: RovingToolbarState;
    api: ReturnType<typeof rovingToolbarPrimitive>["api"];
    hoveredKey: string | null;
    setHoveredKey: React.Dispatch<React.SetStateAction<string | null>>;
    indicatorId: string;
    hoverId: string;
}

const RovingToolbarContext = React.createContext<RovingToolbarContextValue | null>(null);

export function useRovingToolbar() {
    const context = React.useContext(RovingToolbarContext);
    if (!context) {
        throw new Error("useRovingToolbar must be used within a RovingToolbar");
    }
    return context;
}

export interface RovingToolbarProps
    extends RovingToolbarOptions,
        Omit<React.HTMLAttributes<HTMLDivElement>, keyof RovingToolbarOptions> {
    children: React.ReactNode;
    className?: string;
}

export function RovingToolbar({
    children,
    className,
    value,
    defaultValue,
    onValueChange,
    multiple,
    orientation,
    loop,
    onMouseLeave,
    ...props
}: RovingToolbarProps) {
    const handle = usePrimitive(rovingToolbarPrimitive, {
        value,
        defaultValue,
        onValueChange,
        multiple,
        orientation,
        loop,
    });

    const state = React.useSyncExternalStore(
        handle.instance.subscribe,
        () => handle.instance.get(),
        () => handle.instance.get()
    );

    const [hoveredKey, setHoveredKey] = React.useState<string | null>(null);
    const baseId = React.useId();
    const indicatorId = `roving-toolbar-indicator-${baseId}`;
    const hoverId = `roving-toolbar-hover-${baseId}`;

    const root = usePart(
        handle,
        "root",
        {},
        {
            ...props,
            onMouseLeave: (event: React.MouseEvent<HTMLDivElement>) => {
                setHoveredKey(null);
                onMouseLeave?.(event);
            },
            className: cn(
                "relative items-center gap-1 rounded-md bg-muted p-1",
                state.orientation === "vertical"
                    ? "inline-flex flex-col items-stretch"
                    : "flex w-full flex-row flex-wrap sm:flex-nowrap justify-start",
                className
            ),
            children: <LayoutGroup id={baseId}>{children}</LayoutGroup>,
        },
        "div"
    );

    return (
        <RovingToolbarContext.Provider
            value={{
                state,
                api: handle.api,
                hoveredKey,
                setHoveredKey,
                indicatorId,
                hoverId,
            }}
        >
            {root}
        </RovingToolbarContext.Provider>
    );
}

export interface RovingToolbarItemProps {
    value: string;
    disabled?: boolean;
    children: React.ReactNode;
    className?: string;
}

export function RovingToolbarItem({
    value,
    disabled = false,
    children,
    className,
}: RovingToolbarItemProps) {
    const { state, hoveredKey, setHoveredKey, indicatorId, hoverId } =
        useRovingToolbar();
    const isSelected = state.value.includes(value);
    const isHovered = hoveredKey === value && !disabled;

    const handlePointerLeave = () => {
        setHoveredKey((prev) => (prev === value ? null : prev));
    };

    const handleClick = (
        event: React.MouseEvent<HTMLButtonElement>,
        primitiveOnClick?: React.MouseEventHandler<HTMLButtonElement>
    ) => {
        if (disabled) {
            event.preventDefault();
            return;
        }
        primitiveOnClick?.(event);
    };

    return (
        <parts.Item
            value={value}
            disabled={disabled}
            render={({
                children: itemChildren,
                className: itemClassName,
                onClick: primitiveOnClick,
                ...itemProps
            }) => (
                <button
                    {...itemProps}
                    onPointerEnter={() => {
                        if (!disabled) setHoveredKey(value);
                    }}
                    onPointerLeave={handlePointerLeave}
                    onClick={(event) => handleClick(event, primitiveOnClick)}
                    className={cn(
                        "relative inline-flex h-8 select-none items-center gap-1.5 rounded-md px-3 text-sm font-medium outline-none transition-colors",
                        state.orientation === "horizontal"
                            ? "flex-1 justify-center"
                            : "justify-start",
                        disabled
                            ? "cursor-not-allowed opacity-45"
                            : "cursor-pointer",
                        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-muted",
                        typeof itemClassName === "string" ? itemClassName : undefined,
                        className
                    )}
                >
                    {isHovered && !isSelected && (
                        <motion.span
                            layoutId={hoverId}
                            transition={INDICATOR_SPRING}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-md bg-background/55"
                        />
                    )}

                    {isSelected && (
                        <motion.span
                            layoutId={state.multiple ? undefined : indicatorId}
                            initial={state.multiple ? { scale: 0.94, opacity: 0 } : false}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={INDICATOR_SPRING}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-md bg-background"
                        />
                    )}

                    <span className="relative z-10 inline-flex items-center gap-1.5">
                        {itemChildren}
                    </span>
                </button>
            )}
        >
            {children}
        </parts.Item>
    );
}
