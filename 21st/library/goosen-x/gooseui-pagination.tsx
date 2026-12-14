import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import * as React from "react";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { ChevronLeft } from "lucide-react";
import { ChevronRight } from "lucide-react";
import { MoreHorizontal } from "lucide-react";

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


// pagination.tsx
/**
 * Page links. Server component, no JavaScript: every page is a real <a>,
 * so it works without hydration, is crawlable and opens in a new tab.
 *
 * `href` is a template with {page} ("/blog?page={page}") or a function
 * (page) => string.
 */
export type PaginationProps = Omit<React.ComponentProps<"nav">, "children"> & {
    /** Current page, 1-based */
    page: number;
    /** Total number of pages */
    pageCount: number;
    /** URL template with {page}, or a function that returns the URL of a page */
    href: string | ((page: number) => string);
    /** Pages shown on each side of the current one. Default: 1 */
    siblings?: number;
    /** Pages always shown at both ends. Default: 1 */
    boundary?: number;
    /** Text of the previous link. Default: "Previous" */
    previousLabel?: string;
    /** Text of the next link. Default: "Next" */
    nextLabel?: string;
    /** Accessible name of the nav landmark. Default: "Pagination" */
    label?: string;
    /** Builds the accessible name of a page link. Default: "Page N" */
    pageLabel?: (page: number) => string;
    /** Hide the Previous/Next text and keep only the chevrons */
    iconOnly?: boolean;
};
type Entry = number | "start-ellipsis" | "end-ellipsis";
function range(from: number, to: number) {
    return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
}
function getEntries(page: number, pageCount: number, siblings: number, boundary: number): Entry[] {
    const total = siblings * 2 + boundary * 2 + 3;
    if (pageCount <= total)
        return range(1, pageCount);
    const startPages = range(1, boundary);
    const endPages = range(pageCount - boundary + 1, pageCount);
    const left = Math.max(Math.min(page - siblings, pageCount - boundary - siblings * 2 - 1), boundary + 2);
    const right = Math.min(Math.max(page + siblings, boundary + siblings * 2 + 2), endPages[0] - 2);
    const entries: Entry[] = [...startPages];
    if (left > boundary + 2)
        entries.push("start-ellipsis");
    else if (boundary + 1 < pageCount - boundary)
        entries.push(boundary + 1);
    entries.push(...range(left, right));
    if (right < pageCount - boundary - 1)
        entries.push("end-ellipsis");
    else if (pageCount - boundary > boundary)
        entries.push(pageCount - boundary);
    entries.push(...endPages);
    return entries;
}
function Pagination({ page, pageCount, href, siblings = 1, boundary = 1, previousLabel = "Previous", nextLabel = "Next", label = "Pagination", pageLabel = (n) => `Page ${n}`, iconOnly = false, className, ...props }: PaginationProps) {
    const hrefOf = (n: number) => typeof href === "function" ? href(n) : href.replaceAll("{page}", String(n));
    const current = Math.min(Math.max(1, page), Math.max(1, pageCount));
    const entries = getEntries(current, pageCount, siblings, boundary);
    const edge = cn(buttonVariants({ variant: "ghost" }), "gap-1 px-2.5 sm:px-3");
    return (<nav aria-label={label} data-slot="pagination" className={cn("mx-auto flex w-full justify-center", className)} {...props}>
      <ul data-slot="pagination-content" className="flex items-center gap-1">
        <li>
          {current > 1 ? (<a href={hrefOf(current - 1)} rel="prev" aria-label={previousLabel} className={edge}>
              <ChevronLeft aria-hidden="true"/>
              <span className={cn(!iconOnly && "hidden sm:block", iconOnly && "sr-only")}>
                {previousLabel}
              </span>
            </a>) : (<span aria-disabled="true" aria-label={previousLabel} className={cn(edge, "pointer-events-none opacity-50")}>
              <ChevronLeft aria-hidden="true"/>
              <span className={cn(!iconOnly && "hidden sm:block", iconOnly && "sr-only")}>
                {previousLabel}
              </span>
            </span>)}
        </li>
        {entries.map((entry) => typeof entry === "number" ? (<li key={entry}>
              <a href={hrefOf(entry)} aria-label={pageLabel(entry)} aria-current={entry === current ? "page" : undefined} className={cn(buttonVariants({
                variant: entry === current ? "outline" : "ghost",
                size: "icon",
            }))}>
                {entry}
              </a>
            </li>) : (<li key={entry}>
              <span aria-hidden="true" data-slot="pagination-ellipsis" className="flex size-9 items-center justify-center text-muted-foreground">
                <MoreHorizontal className="size-4"/>
              </span>
            </li>))}
        <li>
          {current < pageCount ? (<a href={hrefOf(current + 1)} rel="next" aria-label={nextLabel} className={edge}>
              <span className={cn(!iconOnly && "hidden sm:block", iconOnly && "sr-only")}>
                {nextLabel}
              </span>
              <ChevronRight aria-hidden="true"/>
            </a>) : (<span aria-disabled="true" aria-label={nextLabel} className={cn(edge, "pointer-events-none opacity-50")}>
              <span className={cn(!iconOnly && "hidden sm:block", iconOnly && "sr-only")}>
                {nextLabel}
              </span>
              <ChevronRight aria-hidden="true"/>
            </span>)}
        </li>
      </ul>
    </nav>);
}
export { Pagination as Pagination };

