"use client";

import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import * as React from "react";

// lib/utils.ts
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}


// registry/gooseui/ui/toggle.tsx
const toggleVariants = cva("cursor-pointer select-none inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium hover:bg-muted hover:text-muted-foreground disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-[color-mix(in_oklab,var(--primary)_94%,black)] dark:data-[state=on]:hover:bg-[color-mix(in_oklab,var(--primary)_84%,var(--foreground))] data-[state=on]:hover:text-primary-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] outline-none transition-[color,background-color,box-shadow] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive whitespace-nowrap", {
    variants: {
        variant: {
            default: "bg-transparent",
            outline: "border border-input bg-transparent shadow-xs hover:bg-accent hover:text-accent-foreground",
        },
        size: {
            default: "h-9 px-2 min-w-9",
            sm: "h-8 px-1.5 min-w-8",
            lg: "h-10 px-2.5 min-w-10",
            icon: "size-9 p-0",
        },
    },
    defaultVariants: {
        variant: "default",
        size: "default",
    },
});
function Toggle({ className, variant, size, pressed, defaultPressed = false, onPressedChange, onClick, ...props }: Omit<React.ComponentProps<"button">, "onChange"> & {
    pressed?: boolean;
    defaultPressed?: boolean;
    onPressedChange?: (pressed: boolean) => void;
} & VariantProps<typeof toggleVariants>) {
    const [internal, setInternal] = React.useState(defaultPressed);
    const active = pressed ?? internal;
    return (<button type="button" aria-pressed={active} data-state={active ? "on" : "off"} onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented) {
                if (pressed === undefined)
                    setInternal(!active);
                onPressedChange?.(!active);
            }
        }} data-slot="toggle" className={cn(toggleVariants({ variant, size, className }))} {...props}/>);
}


// components/ui/toggle.tsx


// toggle-group.tsx
type Size = VariantProps<typeof toggleVariants>["size"];
type GroupVariant = "default" | "outline" | "ghost";
type Variants = {
    variant?: GroupVariant;
    size?: Size;
};
const Context = React.createContext<{
    name: string;
    multiple: boolean;
    value: string[];
    setValue: (value: string, checked: boolean) => void;
    variant?: Variants["variant"];
    size?: Variants["size"];
    spacing: number;
} | null>(null);
type ToggleGroupProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & Variants & {
    spacing?: number;
} & ({
    type: "single";
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
} | {
    type: "multiple";
    value?: string[];
    defaultValue?: string[];
    onValueChange?: (value: string[]) => void;
});
function ToggleGroup({ type, value, defaultValue, onValueChange, variant, size, spacing = 0, children, className, ...props }: ToggleGroupProps) {
    const name = React.useId();
    const multiple = type === "multiple";
    const toArray = (v?: string | string[]) => v === undefined ? undefined : Array.isArray(v) ? v : v ? [v] : [];
    const [internal, setInternal] = React.useState<string[]>(toArray(defaultValue) ?? []);
    const current = toArray(value) ?? internal;
    const setValue = (item: string, checked: boolean) => {
        const next = multiple ? checked ? [...current, item]
            : current.filter((v) => v !== item)
            : [item];
        if (value === undefined)
            setInternal(next);
        if (multiple)
            (onValueChange as ((v: string[]) => void) | undefined)?.(next);
        else
            (onValueChange as ((v: string) => void) | undefined)?.(item);
    };
    return (<Context.Provider value={{
            name,
            multiple,
            value: current,
            setValue,
            variant,
            size,
            spacing,
        }}>
      <div role={multiple ? "group" : "radiogroup"} data-slot="toggle-group" data-variant={variant ?? "default"} className={cn("flex w-fit items-center", (variant ?? "default") === "default" &&
            "rounded-lg bg-muted p-1 dark:bg-input/40", variant === "outline" &&
            "overflow-hidden rounded-md border border-input shadow-xs", variant === "ghost" && "rounded-md", className)} style={{ gap: `${spacing * 0.25}rem`, ...props.style }} {...props}>
        {children}
      </div>
    </Context.Provider>);
}
function ToggleGroupItem({ value, variant, size, className, children, disabled, ...props }: Omit<React.ComponentProps<"input">, "size" | "type" | "value"> & Variants & {
    value: string;
}) {
    const context = React.useContext(Context);
    if (!context)
        throw new Error("ToggleGroupItem requires ToggleGroup");
    return (<label className={cn(toggleVariants({ variant: "default", size: size ?? context.size }), "relative cursor-pointer select-none min-w-0 shrink-0 has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:checked]:hover:bg-[color-mix(in_oklab,var(--primary)_94%,black)] dark:has-[:checked]:hover:bg-[color-mix(in_oklab,var(--primary)_84%,var(--foreground))] has-[:checked]:hover:text-primary-foreground has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 has-[:disabled]:pointer-events-none has-[:disabled]:opacity-50", (size ?? context.size) === "icon" ? "w-9 px-0" : "w-auto px-3", (variant ?? context.variant ?? "default") === "default" &&
            "rounded-md hover:bg-foreground/10 hover:text-foreground has-[:checked]:shadow-sm", (variant ?? context.variant) === "outline" &&
            "rounded-none hover:bg-accent hover:text-accent-foreground not-first:border-l not-first:border-input", (variant ?? context.variant) === "ghost" &&
            context.spacing === 0 &&
            "rounded-none first:rounded-l-md last:rounded-r-md", className)}>
      <input {...props} className="sr-only" type={context.multiple ? "checkbox" : "radio"} name={context.name} value={value} checked={context.value.includes(value)} onChange={(event) => context.setValue(value, event.target.checked)} disabled={disabled}/>
      {children}
    </label>);
}
export { ToggleGroup as ToggleGroup, ToggleGroupItem as ToggleGroupItem };

