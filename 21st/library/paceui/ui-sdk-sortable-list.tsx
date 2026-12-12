import * as React from "react";
import { createParts, usePart, usePrimitive } from "@ui-sdk/react/primitive";
import { GripVerticalIcon } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";

import { cn } from "@/lib/utils";

import {
    type SortableListOptions,
    type SortableListState,
    sortableListPrimitive,
} from "./sortable-list-primitive";

export * from "./sortable-list-primitive";

const parts = createParts(sortableListPrimitive, {
    root: "div",
    item: "div",
});

interface SortableListContextValue {
    state: SortableListState;
    api: ReturnType<typeof sortableListPrimitive>["api"];
}

const SortableListContext = React.createContext<SortableListContextValue | null>(null);

export function useSortableList() {
    const context = React.useContext(SortableListContext);
    if (!context) {
        throw new Error("useSortableList must be used within a SortableList");
    }
    return context;
}

export interface SortableListProps
    extends SortableListOptions,
        Omit<React.HTMLAttributes<HTMLDivElement>, keyof SortableListOptions> {
    children: React.ReactNode;
    className?: string;
}

export function SortableList({
    children,
    className,
    defaultValue,
    value,
    onValueChange,
    defaultSelected,
    selected,
    onSelectedChange,
    ...props
}: SortableListProps) {
    const handle = usePrimitive(sortableListPrimitive, {
        value,
        defaultValue,
        onValueChange,
        selected,
        defaultSelected,
        onSelectedChange,
    });

    const state = React.useSyncExternalStore(
        handle.instance.subscribe,
        () => handle.instance.get(),
        () => handle.instance.get()
    );

    const currentOrder = state.moving?.order ?? state.value;

    const orderedChildren = React.useMemo(() => {
        const childArray = React.Children.toArray(children);
        if (!currentOrder || currentOrder.length === 0) {
            return childArray;
        }

        const childMap = new Map<string, React.ReactNode>();
        const others: React.ReactNode[] = [];

        for (const child of childArray) {
            if (
                React.isValidElement(child) &&
                typeof child.props === "object" &&
                child.props !== null &&
                "value" in child.props
            ) {
                childMap.set(String((child.props as { value: unknown }).value), child);
            } else {
                others.push(child);
            }
        }

        const sorted: React.ReactNode[] = [];
        for (const key of currentOrder) {
            const el = childMap.get(key);
            if (el) {
                sorted.push(el);
                childMap.delete(key);
            }
        }

        return [...sorted, ...childMap.values(), ...others];
    }, [children, currentOrder]);

    const root = usePart(
        handle,
        "root",
        {},
        {
            ...props,
            className: cn(
                "flex flex-col gap-1.5 focus-visible:outline-none",
                className
            ),
            children: (
                <LayoutGroup id="sortable-list-layout">{orderedChildren}</LayoutGroup>
            ),
        },
        "div"
    );

    return (
        <SortableListContext.Provider value={{ state, api: handle.api }}>
            {root}
        </SortableListContext.Provider>
    );
}

export interface SortableListItemProps {
    value: string;
    children: React.ReactNode;
    className?: string;
}

export function SortableListItem({ value, children, className }: SortableListItemProps) {
    const { state, api } = useSortableList();
    const isGrabbed = state.moving?.key === value || (state.moving?.keys.includes(value) ?? false);
    const isDragging = Boolean(state.moving?.pointer && isGrabbed);
    const isSelected = state.selected.includes(value);
    const itemRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        if (isGrabbed && itemRef.current) {
            if (document.activeElement !== itemRef.current && !itemRef.current.contains(document.activeElement)) {
                itemRef.current.focus();
            }
        }
    }, [isGrabbed, state.moving?.order]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            if (isGrabbed) {
                api.drop();
            } else {
                api.grab(value);
            }
            return;
        }

        if (e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            if (isGrabbed) {
                api.drop();
            } else {
                api.toggleSelect(value);
            }
            return;
        }

        if (isGrabbed) {
            const currentOrder = state.moving?.order ?? state.value;
            const currentIndex = currentOrder.indexOf(value);

            if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                e.preventDefault();
                e.stopPropagation();
                if (currentIndex >= 0 && currentIndex < currentOrder.length - 1) {
                    api.reorder.moveTo(currentIndex + 1);
                }
            } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                e.preventDefault();
                e.stopPropagation();
                if (currentIndex > 0) {
                    api.reorder.moveTo(currentIndex - 1);
                }
            } else if (e.key === "Home") {
                e.preventDefault();
                e.stopPropagation();
                api.reorder.moveTo(0);
            } else if (e.key === "End") {
                e.preventDefault();
                e.stopPropagation();
                api.reorder.moveTo(currentOrder.length - 1);
            } else if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                api.cancel();
            } else if (e.key === "Tab") {
                api.drop();
            }
        }
    };

    return (
        <parts.Item
            value={value}
            render={({ children: itemChildren, className: itemClassName, style, onKeyDown: primitiveOnKeyDown, ...itemProps }) => (
                <motion.div
                    ref={(node) => {
                        itemRef.current = node;
                        const primitiveRef = (itemProps as { ref?: React.Ref<HTMLDivElement> }).ref;
                        if (typeof primitiveRef === "function") {
                            primitiveRef(node);
                        } else if (primitiveRef && typeof primitiveRef === "object") {
                            (primitiveRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
                        }
                    }}
                    layout
                    transition={{
                        layout: isDragging
                            ? { duration: 0 }
                            : { duration: 0.22, ease: [0.4, 0, 0.2, 1] },
                    }}
                    style={style}
                    className={cn(
                        "group relative select-none cursor-pointer rounded-lg border bg-card px-3 py-2 text-sm transition-colors",
                        "hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                        isSelected && "bg-muted/60",
                        isGrabbed && "z-10 bg-muted/90 opacity-95",
                        isDragging && "z-20 [translate:var(--drag-x,0px)_var(--drag-y,0px)]",
                        itemClassName,
                        className
                    )}
                    onKeyDown={(e) => {
                        handleKeyDown(e);
                        if (!e.isDefaultPrevented() && primitiveOnKeyDown) {
                            primitiveOnKeyDown(e);
                        }
                    }}
                    {...itemProps}
                >
                    <div className="flex items-center gap-3">
                        <div className="min-w-0 flex-1">
                            {itemChildren}
                        </div>
                        <span
                            aria-hidden="true"
                            onPointerDown={(e) => {
                                e.stopPropagation();
                                api.reorder.pointerdown(e.nativeEvent, value);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className={cn(
                                "shrink-0 touch-none cursor-grab rounded p-0.5 text-muted-foreground transition-colors",
                                "hover:text-foreground active:cursor-grabbing active:text-foreground",
                                isDragging && "cursor-grabbing text-foreground"
                            )}
                        >
                            <GripVerticalIcon className="size-4" />
                        </span>
                    </div>
                </motion.div>
            )}
        >
            {children}
        </parts.Item>
    );
}
