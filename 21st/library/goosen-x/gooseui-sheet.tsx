"use client";

import * as React from "react";
import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { XIcon } from "lucide-react";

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


// components/ui/button.tsx


// registry/gooseui/ui/dialog.tsx
type DialogContextValue = {
    open: boolean;
    setOpen: (open: boolean) => void;
    titleId: string;
    descriptionId: string;
    triggerRef: React.RefObject<HTMLElement | null>;
};
const DialogContext = React.createContext<DialogContextValue | null>(null);
function useDialog() {
    const context = React.useContext(DialogContext);
    if (!context)
        throw new Error("Dialog components must be used inside Dialog");
    return context;
}
function Dialog({ children, open: controlledOpen, defaultOpen = false, onOpenChange, }: {
    children?: React.ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
}) {
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const open = controlledOpen ?? uncontrolledOpen;
    const triggerRef = React.useRef<HTMLElement | null>(null);
    const id = React.useId();
    const setOpen = React.useCallback((next: boolean) => {
        if (controlledOpen === undefined)
            setUncontrolledOpen(next);
        if (next !== open)
            onOpenChange?.(next);
    }, [controlledOpen, onOpenChange, open]);
    return (<DialogContext.Provider value={{
            open,
            setOpen,
            triggerRef,
            titleId: `${id}-title`,
            descriptionId: `${id}-description`,
        }}>
      {children}
    </DialogContext.Provider>);
}
type ActionProps = React.ComponentProps<"button"> & {
    asChild?: boolean;
};
function DialogAction({ asChild, children, onClick, action, ...props }: ActionProps & {
    action: "open" | "close";
}) {
    const { setOpen, triggerRef, open } = useDialog();
    const child = asChild ? (React.Children.only(children) as React.ReactElement<React.ComponentProps<"button">>)
        : null;
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        child?.props.onClick?.(event);
        onClick?.(event);
        if (!event.defaultPrevented) {
            if (action === "open")
                triggerRef.current = event.currentTarget;
            setOpen(action === "open");
        }
    };
    if (child)
        return React.cloneElement(child, {
            ...props,
            ...child.props,
            "aria-expanded": action === "open" ? open : undefined,
            onClick: handleClick,
            className: cn("cursor-pointer", props.className, child.props.className),
        });
    return (<button type="button" {...props} className={cn("cursor-pointer", props.className)} aria-expanded={action === "open" ? open : undefined} onClick={handleClick}>
      {children}
    </button>);
}
function DialogTrigger(props: ActionProps) {
    return <DialogAction {...props} action="open"/>;
}
function DialogClose(props: ActionProps) {
    return <DialogAction {...props} action="close"/>;
}
let locks = 0;
let previousOverflow = "";
function lockScroll() {
    if (locks++ === 0) {
        previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
    }
    return () => {
        if (--locks === 0)
            document.body.style.overflow = previousOverflow;
    };
}
function DialogContent({ className, children, showCloseButton = true, onCancel, onClose, onClick, ...props }: React.ComponentProps<"dialog"> & {
    showCloseButton?: boolean;
}) {
    const { open, setOpen, triggerRef, titleId, descriptionId } = useDialog();
    const ref = React.useRef<HTMLDialogElement>(null);
    const ignoreClose = React.useRef(0);
    React.useEffect(() => {
        const dialog = ref.current;
        if (!dialog)
            return;
        if (open && !dialog.open) {
            if (!triggerRef.current && document.activeElement instanceof HTMLElement)
                triggerRef.current = document.activeElement;
            dialog.showModal();
            const unlock = lockScroll();
            return () => {
                unlock();
                if (dialog.open) {
                    ignoreClose.current++;
                    dialog.close();
                }
                triggerRef.current?.focus();
            };
        }
    }, [open, triggerRef]);
    return (<>
      <style href="goose-dialog" precedence="default">{`
      dialog[data-goose-dialog] { display: none; opacity: 0; scale: .95; transition: opacity 200ms, scale 200ms, display 200ms allow-discrete, overlay 200ms allow-discrete; }
      dialog[data-goose-dialog][open] { display: grid; opacity: 1; scale: 1; }
      dialog[data-goose-dialog]::backdrop { background: rgb(0 0 0 / .5); opacity: 0; transition: opacity 200ms, display 200ms allow-discrete, overlay 200ms allow-discrete; }
      dialog[data-goose-dialog][open]::backdrop { opacity: 1; }
      @starting-style { dialog[data-goose-dialog][open] { opacity: 0; scale: .95; } dialog[data-goose-dialog][open]::backdrop { opacity: 0; } }
      @media (prefers-reduced-motion: reduce) { dialog[data-goose-dialog], dialog[data-goose-dialog]::backdrop { transition: none; } }
    `}</style>
      <dialog ref={ref} data-goose-dialog="" data-slot="dialog-content" aria-labelledby={titleId} aria-describedby={descriptionId} className={cn("fixed inset-0 m-auto grid w-full max-w-[calc(100%-2rem)] gap-4 rounded-lg border bg-background p-6 text-foreground shadow-lg outline-none sm:max-w-lg", className)} onCancel={(event) => {
            onCancel?.(event);
            if (!event.defaultPrevented) {
                event.preventDefault();
                setOpen(false);
            }
        }} onClose={(event) => {
            onClose?.(event);
            if (ignoreClose.current > 0)
                ignoreClose.current--;
            else
                setOpen(false);
        }} onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented || event.target !== event.currentTarget)
                return;
            const rect = event.currentTarget.getBoundingClientRect();
            if (event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom)
                setOpen(false);
        }} {...props}>
        {children}
        {showCloseButton && (<DialogClose asChild>
            <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 cursor-pointer opacity-70 hover:opacity-100">
              <XIcon />
              <span className="sr-only">Close</span>
            </Button>
          </DialogClose>)}
      </dialog>
    </>);
}
function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
    return (<div data-slot="dialog-header" className={cn("flex flex-col gap-2 text-center sm:text-left", className)} {...props}/>);
}
function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
    return (<div data-slot="dialog-footer" className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...props}/>);
}
function DialogTitle({ className, ...props }: React.ComponentProps<"h2">) {
    const { titleId } = useDialog();
    return (<h2 data-slot="dialog-title" id={titleId} className={cn("text-lg leading-none font-semibold", className)} {...props}/>);
}
function DialogDescription({ className, ...props }: React.ComponentProps<"p">) {
    const { descriptionId } = useDialog();
    return (<p data-slot="dialog-description" id={descriptionId} className={cn("text-muted-foreground text-sm", className)} {...props}/>);
}


// components/ui/dialog.tsx


// sheet.tsx
const Sheet = Dialog;
const SheetTrigger = DialogTrigger;
const SheetClose = DialogClose;
function SheetContent({ className, side = "right", children, ...props }: React.ComponentProps<typeof DialogContent> & {
    side?: "top" | "right" | "bottom" | "left";
}) {
    return (<>
      <style href="goose-sheet" precedence="default">{`
      dialog[data-goose-dialog][data-goose-sheet] { scale: 1; translate: var(--sheet-offset); transition: translate 300ms ease-in-out, opacity 300ms, display 300ms allow-discrete, overlay 300ms allow-discrete; }
      dialog[data-goose-dialog][data-goose-sheet][open] { display: flex; translate: 0 0; }
      dialog[data-goose-sheet][data-side="right"] { --sheet-offset: 100% 0; }
      dialog[data-goose-sheet][data-side="left"] { --sheet-offset: -100% 0; }
      dialog[data-goose-sheet][data-side="top"] { --sheet-offset: 0 -100%; }
      dialog[data-goose-sheet][data-side="bottom"] { --sheet-offset: 0 100%; }
      @starting-style { dialog[data-goose-dialog][data-goose-sheet][open] { scale: 1; translate: var(--sheet-offset); } }
      @media (prefers-reduced-motion: reduce) { dialog[data-goose-sheet] { transition: none; } }
    `}</style>
      <DialogContent data-goose-sheet="" data-side={side} className={cn("m-0 flex max-h-none max-w-none flex-col gap-4 rounded-none p-0 sm:max-w-none", side === "right" &&
            "inset-y-0 right-0 left-auto h-full w-3/4 border-l sm:max-w-sm", side === "left" &&
            "inset-y-0 right-auto left-0 h-full w-3/4 border-r sm:max-w-sm", side === "top" &&
            "inset-x-0 top-0 bottom-auto h-auto w-full border-b", side === "bottom" &&
            "inset-x-0 top-auto bottom-0 h-auto w-full border-t", className)} {...props}>
        {children}
      </DialogContent>
    </>);
}
function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
    return (<div data-slot="sheet-header" className={cn("flex flex-col gap-1.5 p-4", className)} {...props}/>);
}
function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
    return (<div data-slot="sheet-footer" className={cn("mt-auto flex flex-col gap-2 p-4", className)} {...props}/>);
}
const SheetTitle = DialogTitle;
const SheetDescription = DialogDescription;
export { Sheet as Sheet, SheetTrigger as SheetTrigger, SheetClose as SheetClose, SheetContent as SheetContent, SheetHeader as SheetHeader, SheetFooter as SheetFooter, SheetTitle as SheetTitle, SheetDescription as SheetDescription };

