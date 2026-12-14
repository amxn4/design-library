import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import * as React from "react";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

// lib/utils.ts
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}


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


// registry/gooseui/ui/button.tsx
const buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all cursor-pointer select-none touch-manipulation [-webkit-tap-highlight-color:transparent] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive hover:scale-[1.02] active:scale-[0.98]", {
    variants: {
        variant: {
            default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
            destructive: "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
            outline: "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
            secondary: "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
            ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
            link: "text-primary underline-offset-4 hover:underline",
        },
        size: {
            default: "h-9 px-4 py-2 has-[>svg]:px-3",
            sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
            lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
            icon: "size-9",
        },
    },
    defaultVariants: {
        variant: "default",
        size: "default",
    },
});
function Button({ className, variant, size, asChild = false, squircle = false, style, ...props }: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Apply iOS-style squircle corners (Chrome 139+, fallback to rounded) */
    squircle?: boolean;
}) {
    const Comp = asChild ? Slot : "button";
    return (<Comp data-slot="button" className={cn(buttonVariants({ variant, size }), 
        // Squircle: larger radius only where corner-shape is supported,
        // otherwise the regular rounded-2xl stays
        squircle &&
            "rounded-2xl [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[2rem]", className)} style={style} {...props}/>);
}


// input-group.tsx
/**
 * Field with a prefix or suffix: icon, text or button. Server component, no
 * JavaScript. The group draws the border and the focus ring (:focus-within),
 * the inner input has none. Order in the DOM is the order on screen.
 *
 *   <InputGroup>
 *     <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
 *     <InputGroupInput placeholder="example.com" />
 *     <InputGroupAddon><InputGroupButton>Copy</InputGroupButton></InputGroupAddon>
 *   </InputGroup>
 */
// The native clear button of type="search" differs in every browser. Replace
// it with a muted X icon (lucide "x" as a mask), so it follows the theme.
const STYLES = `
[data-slot="input-group-control"]::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
  width: 1rem;
  height: 1rem;
  margin-inline-start: 0.5rem;
  background-color: var(--muted-foreground);
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 6 6 18M6 6l12 12'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 6 6 18M6 6l12 12'/%3E%3C/svg%3E") center / contain no-repeat;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 150ms, background-color 150ms;
}
[data-slot="input-group-control"]::-webkit-search-cancel-button:hover {
  opacity: 1;
  background-color: var(--foreground);
}
/* CSS-only clear feedback: the X pops in, the placeholder fades back in */
@keyframes gooseui-input-group-pop {
  from { opacity: 0; scale: 0.4; }
}
@keyframes gooseui-input-group-placeholder {
  from { opacity: 0; translate: 0.5rem 0; }
}
[data-slot="input-group-control"]::-webkit-search-cancel-button {
  animation: gooseui-input-group-pop 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
[data-slot="input-group-control"]:placeholder-shown::placeholder {
  animation: gooseui-input-group-placeholder 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="input-group-control"]::-webkit-search-cancel-button,
  [data-slot="input-group-control"]:placeholder-shown::placeholder {
    transition: none;
    animation: none;
  }
}
`;
function InputGroup({ className, children, ...props }: React.ComponentProps<"div">) {
    return (<div role="group" data-slot="input-group" className={cn("flex h-9 w-full min-w-0 items-center rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow] dark:bg-input/30", "focus-within:border-ring focus-within:ring-[5px] focus-within:ring-ring/30 focus-within:ring-offset-2 focus-within:ring-offset-background", "has-[:user-invalid]:border-destructive has-[[aria-invalid=true]]:border-destructive has-[:user-invalid]:focus-within:ring-destructive/30 has-[[aria-invalid=true]]:focus-within:ring-destructive/30", "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50", className)} {...props}>
      <style href="gooseui-input-group" precedence="default">
        {STYLES}
      </style>
      {children}
    </div>);
}
function InputGroupAddon({ className, ...props }: React.ComponentProps<"div">) {
    return (<div data-slot="input-group-addon" className={cn("flex shrink-0 items-center gap-2 px-3 text-sm text-muted-foreground select-none has-[>button]:px-1.5 [&>svg:not([class*='size-'])]:size-4", className)} {...props}/>);
}
function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
    return (<span data-slot="input-group-text" className={cn("flex items-center gap-2 whitespace-nowrap", className)} {...props}/>);
}
function InputGroupInput({ className, type, ...props }: React.ComponentProps<"input">) {
    const inputProps = {
        type,
        "data-slot": "input-group-control",
        className: cn("h-full min-w-0 flex-1 bg-transparent px-3 py-1 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed", "[[data-slot=input-group-addon]+&]:pl-0 [&:has(+[data-slot=input-group-addon])]:pr-0", className),
        ...props,
    };
    return <input {...inputProps}/>;
}
function InputGroupButton({ className, variant = "ghost", size = "sm", type = "button", ...props }: React.ComponentProps<typeof Button>) {
    return (<Button type={type} variant={variant} size={size} data-slot="input-group-button" className={cn("h-6 px-2 text-xs", className)} {...props}/>);
}
export { InputGroup as InputGroup, InputGroupAddon as InputGroupAddon, InputGroupText as InputGroupText, InputGroupInput as InputGroupInput, InputGroupButton as InputGroupButton };

