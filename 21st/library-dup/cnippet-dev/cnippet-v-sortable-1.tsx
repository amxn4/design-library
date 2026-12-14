"use client"

import * as React from "react"
import React, { useState } from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent, type UniqueIdentifier } from "@dnd-kit/core"
import { SortableContext, arrayMove, horizontalListSortingStrategy, rectSortingStrategy, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVerticalIcon } from "lucide-react"

// ---- inlined from registry/default/lib/utils.ts ----
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ---- inlined from registry/default/ui/badge.tsx ----
export const badgeVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-sm border border-transparent font-medium outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-64 [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-3.5 sm:[&_svg:not([class*='size-'])]:size-3 [&_svg]:pointer-events-none [&_svg]:shrink-0 [button&,a&]:cursor-pointer [button&,a&]:pointer-coarse:after:absolute [button&,a&]:pointer-coarse:after:size-full [button&,a&]:pointer-coarse:after:min-h-11 [button&,a&]:pointer-coarse:after:min-w-11",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default:
          "h-5.5 min-w-5.5 px-[calc(--spacing(1)-1px)] text-sm sm:h-4.5 sm:min-w-4.5 sm:text-xs",
        lg: "h-6.5 min-w-6.5 px-[calc(--spacing(1.5)-1px)] text-base sm:h-5.5 sm:min-w-5.5 sm:text-sm",
        sm: "h-5 min-w-5 rounded-[.25rem] px-[calc(--spacing(1)-1px)] text-xs sm:h-4 sm:min-w-4 sm:text-[.625rem]",
      },
      variant: {
        default:
          "bg-primary text-primary-foreground [button&,a&]:hover:bg-primary/90",
        destructive:
          "bg-destructive text-white [button&,a&]:hover:bg-destructive/90",
        error:
          "bg-destructive/8 text-destructive-foreground dark:bg-destructive/16",
        info: "bg-info/8 text-info-foreground dark:bg-info/16",
        outline:
          "border-input bg-background text-foreground dark:bg-input/32 [button&,a&]:hover:bg-accent/50 dark:[button&,a&]:hover:bg-input/48",
        secondary:
          "bg-secondary text-secondary-foreground [button&,a&]:hover:bg-secondary/90",
        success: "bg-success/8 text-success-foreground dark:bg-success/16",
        warning: "bg-warning/8 text-warning-foreground dark:bg-warning/16",
      },
    },
  },
);

export interface BadgeProps extends useRender.ComponentProps<"span"> {
  variant?: VariantProps<typeof badgeVariants>["variant"];
  size?: VariantProps<typeof badgeVariants>["size"];
}

export function Badge({
  className,
  variant,
  size,
  render,
  ...props
}: BadgeProps): React.ReactElement {
  const defaultProps = {
    className: cn(badgeVariants({ className, size, variant })),
    "data-slot": "badge",
  };

  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(defaultProps, props),
    render,
  });
}

// ---- inlined from registry/default/ui/checkbox.tsx ----
export function Checkbox({
  className,
  ...props
}: CheckboxPrimitive.Root.Props): React.ReactElement {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "relative inline-flex size-4.5 shrink-0 items-center justify-center rounded-lg border border-input bg-background not-dark:bg-clip-padding shadow-xs/5 outline-none ring-ring transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[3px] not-data-disabled:not-data-checked:not-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-background aria-invalid:border-destructive/36 focus-visible:aria-invalid:border-destructive/64 focus-visible:aria-invalid:ring-destructive/48 data-disabled:cursor-not-allowed data-disabled:opacity-64 sm:size-4 dark:not-data-checked:bg-input/32 dark:aria-invalid:ring-destructive/24 dark:not-data-disabled:not-data-checked:not-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)] [[data-disabled],[data-checked],[aria-invalid]]:shadow-none",
        className,
      )}
      data-slot="checkbox"
      {...props}
    >
      <CheckboxPrimitive.Indicator
        className="absolute -inset-px flex items-center justify-center rounded-lg text-primary-foreground data-unchecked:hidden data-checked:bg-primary data-indeterminate:text-foreground"
        data-slot="checkbox-indicator"
        render={(
          props: React.ComponentProps<"span">,
          state: CheckboxPrimitive.Indicator.State,
        ) => (
          <span {...props}>
            {state.indeterminate ? (
              <svg
                aria-hidden="true"
                className="size-3.5 sm:size-3"
                fill="none"
                height="24"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                viewBox="0 0 24 24"
                width="24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M5.252 12h13.496" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                className="size-3.5 sm:size-3"
                fill="none"
                height="24"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                viewBox="0 0 24 24"
                width="24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
              </svg>
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  );
}

export { CheckboxPrimitive };

// ---- inlined from registry/default/ui/sortable.tsx ----
const STRATEGIES = {
  grid: rectSortingStrategy,
  horizontal: horizontalListSortingStrategy,
  vertical: verticalListSortingStrategy,
};

/** Pointer and keyboard sensors; the small distance keeps clicks inside items working. */
export function useSortableSensors() {
  return useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
}

export interface SortableProps<T> {
  value: T[];
  onValueChange: (value: T[]) => void;
  /** A unique, stable id for each item. */
  getItemValue: (item: T) => UniqueIdentifier;
  orientation?: keyof typeof STRATEGIES;
  children: React.ReactNode;
}

export function Sortable<T>({
  value,
  onValueChange,
  getItemValue,
  orientation = "vertical",
  children,
}: SortableProps<T>): React.ReactElement {
  const sensors = useSortableSensors();
  const ids = value.map(getItemValue);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(active.id);
    const to = ids.indexOf(over.id);
    if (from !== -1 && to !== -1) onValueChange(arrayMove(value, from, to));
  };

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      sensors={sensors}
    >
      <SortableContext items={ids} strategy={STRATEGIES[orientation]}>
        {children}
      </SortableContext>
    </DndContext>
  );
}

type SortableItemContextValue = Pick<
  ReturnType<typeof useSortable>,
  "attributes" | "listeners" | "setActivatorNodeRef"
>;

const SortableItemContext =
  React.createContext<SortableItemContextValue | null>(null);

export function SortableItem({
  value,
  asHandle = false,
  disabled = false,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  value: UniqueIdentifier;
  /** Make the whole item draggable instead of only its handle. */
  asHandle?: boolean;
  disabled?: boolean;
}): React.ReactElement {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ disabled, id: value });

  return (
    <SortableItemContext.Provider
      value={{ attributes, listeners, setActivatorNodeRef }}
    >
      <div
        className={cn(
          "relative data-dragging:z-10 data-dragging:opacity-80 data-dragging:shadow-lg",
          asHandle &&
            "cursor-grab touch-none outline-none focus-visible:ring-2 focus-visible:ring-ring data-dragging:cursor-grabbing",
          className,
        )}
        data-dragging={isDragging || undefined}
        data-slot="sortable-item"
        ref={setNodeRef}
        style={{
          ...style,
          // Translate only: scaling would squash items of different sizes.
          transform: CSS.Translate.toString(transform),
          transition,
        }}
        {...(asHandle ? { ...attributes, ...listeners } : {})}
        {...props}
      >
        {children}
      </div>
    </SortableItemContext.Provider>
  );
}

export function SortableItemHandle({
  className,
  children,
  ...props
}: React.ComponentProps<"button">): React.ReactElement {
  const context = React.useContext(SortableItemContext);
  if (!context) {
    throw new Error("SortableItemHandle must be used within <SortableItem>.");
  }
  const { attributes, listeners, setActivatorNodeRef } = context;

  return (
    <button
      aria-label="Drag to reorder"
      className={cn(
        "flex shrink-0 cursor-grab in-data-dragging:cursor-grabbing touch-none items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      data-slot="sortable-item-handle"
      ref={setActivatorNodeRef}
      type="button"
      {...attributes}
      {...listeners}
      {...props}
    >
      {children ?? <GripVerticalIcon aria-hidden="true" />}
    </button>
  );
}

export { arrayMove };

// title: Task list with drag handles
"use client";

type Task = {
  id: string;
  title: string;
  done: boolean;
  label: "Bug" | "Feature" | "Docs";
};

const LABELS = {
  Bug: "error",
  Docs: "secondary",
  Feature: "info",
} as const;

const initial: Task[] = [
  { done: false, id: "t1", label: "Bug", title: "Fix focus ring on Select" },
  { done: true, id: "t2", label: "Feature", title: "Add Stepper component" },
  { done: false, id: "t3", label: "Docs", title: "Document Tag Input props" },
  { done: false, id: "t4", label: "Feature", title: "Ship File Upload" },
  { done: false, id: "t5", label: "Bug", title: "Toast stacks off-screen" },
];

export default function Particle() {
  const [tasks, setTasks] = useState(initial);

  return (
    <div className="w-full max-w-md">
      <div className="mb-2 flex items-baseline justify-between">
        <p className="font-medium text-sm">Sprint backlog</p>
        <p className="text-muted-foreground text-xs">
          Drag the handle, or focus it and use Space + arrow keys
        </p>
      </div>
      <Sortable
        getItemValue={(t) => t.id}
        onValueChange={setTasks}
        value={tasks}
      >
        <div className="flex flex-col gap-1.5">
          {tasks.map((task) => (
            <SortableItem
              className="flex items-center gap-3 rounded-lg border bg-background px-2 py-2"
              key={task.id}
              value={task.id}
            >
              <SortableItemHandle className="size-6" />
              <Checkbox
                aria-label={task.title}
                checked={task.done}
                onCheckedChange={(done) =>
                  setTasks((all) =>
                    all.map((t) =>
                      t.id === task.id ? { ...t, done: !!done } : t,
                    ),
                  )
                }
              />
              <span
                className={
                  task.done
                    ? "flex-1 truncate text-muted-foreground text-sm line-through"
                    : "flex-1 truncate text-sm"
                }
              >
                {task.title}
              </span>
              <Badge variant={LABELS[task.label]}>{task.label}</Badge>
            </SortableItem>
          ))}
        </div>
      </Sortable>
    </div>
  );
}
