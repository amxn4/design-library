"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Slot } from "@radix-ui/react-slot";
import { Loader2, X } from "lucide-react";

/* Layro System · Dialog. Composed from the Layro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const SQUIRCLE = "[corner-shape:squircle]";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const CONTROL = {
  sm: "h-8 rounded-[9px] px-2.5 text-[12.5px]",
  md: "h-9 rounded-[10px] px-3 text-[13px]",
  lg: "h-10 rounded-[11px] px-3.5 text-[13.5px]",
} as const;

type ControlSize = keyof typeof CONTROL;

const LAYER = {
  /** Dropdowns and popovers anchored to a trigger. */
  popover: 60,
  /** Dialog scrim and panel. */
  dialog: 70,
  /** Toasts, which must clear an open dialog. */
  toast: 80,
} as const;

/* ============================================================ button == */

/* ==========================================================================
   Button

   One action. Six variants, and the rule for choosing is how much of the
   screen's attention the action deserves, not how it should look:

     primary      the one thing this surface exists to do — one per view
     secondary    a real alternative to the primary ("Save draft")
     outline      tertiary; sits beside the others without competing
     ghost        in toolbars and rows, where a filled button is noise
     destructive  cannot be undone from here
     link         navigation dressed as an action, inline in text

   `loading` keeps the button's width, swaps the icon for a spinner and marks
   it busy — the label stays, because "Saving…" in place of "Save" makes the
   button jump. A loading button is disabled for clicks but stays focusable,
   so a keyboard user does not lose their place when the request starts.
   ========================================================================== */

const VARIANT = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 dark:hover:bg-secondary/70",
  outline: "bg-card text-foreground ring-1 ring-inset ring-input hover:bg-accent",
  ghost: "text-foreground hover:bg-accent",
  destructive: "bg-red-600 text-white hover:bg-red-600/90 dark:bg-red-600/60 dark:hover:bg-red-600/70",
  link: "h-auto! px-0! text-foreground underline-offset-4 hover:underline",
} as const;

export type ButtonVariant = keyof typeof VARIANT;

const ICON_SIZE: Record<ControlSize, string> = {
  sm: "size-8 rounded-[9px]",
  md: "size-9 rounded-[10px]",
  lg: "size-10 rounded-[11px]",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** How much attention the action deserves. Default `primary`. */
  variant?: ButtonVariant;
  /** Matches Input and Select of the same size. Default `md`. */
  size?: ControlSize;
  /** Square, for a single icon. Give it an `aria-label` — or use IconButton, which requires one. */
  icon?: boolean;
  /** Shows a spinner in place of the leading icon and marks the button busy. */
  loading?: boolean;
  /** Render the child element (a link, say) with the button's styling instead of a `<button>`. */
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    icon = false,
    loading = false,
    asChild = false,
    disabled,
    className,
    children,
    onClick,
    type,
    ...rest
  },
  ref,
) {
  const Comp = asChild ? Slot : "button";
  const busy = loading && !asChild;

  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : (type ?? "button")}
      data-variant={variant}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
      disabled={disabled}
      onClick={busy ? (e: React.MouseEvent<HTMLButtonElement>) => e.preventDefault() : onClick}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none",
        "transition-[background-color,color,box-shadow,opacity] duration-150",
        "disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-progress",
        "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        icon ? ICON_SIZE[size] : CONTROL[size],
        VARIANT[variant],
        FOCUS,
        SQUIRCLE,
        className,
      )}
      {...rest}
    >
      {asChild ? (
        children
      ) : (
        <>
          {busy && <Loader2 aria-hidden className="motion-safe:animate-spin" />}
          {busy && icon ? null : children}
        </>
      )}
    </Comp>
  );
});

export interface IconButtonProps extends Omit<ButtonProps, "icon" | "aria-label"> {
  /** Required: an icon-only button has no other name. Also shown as the tooltip text by callers. */
  label: string;
}

/** A square Button for a single icon, which cannot be created without an accessible name. */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, variant = "ghost", ...rest },
  ref,
) {
  return <Button ref={ref} icon variant={variant} aria-label={label} {...rest} />;
});

/* ============================================================ dialog == */

/* ==========================================================================
   Dialog, and ConfirmDialog

   A dialog interrupts, so it has to earn it: one decision, stated in the title,
   with the consequence in the description and the choice in the footer. Radix
   supplies the parts that are easy to get wrong — focus moves in and back out,
   Tab is trapped, Escape and the scrim close it, the page behind stops
   scrolling and is hidden from screen readers.

     <Dialog>
       <DialogTrigger asChild><Button>Rename</Button></DialogTrigger>
       <DialogContent title="Rename project" description="Everyone with access sees the new name.">
         …
         <DialogFooter>
           <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
           <Button>Save</Button>
         </DialogFooter>
       </DialogContent>
     </Dialog>

   ConfirmDialog is the alert-dialog case pre-assembled: it cannot be dismissed
   by the scrim, focus starts on Cancel rather than on the destructive button,
   and `confirmText` can require typing a name before the action unlocks.
   ========================================================================== */

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogPortal = DialogPrimitive.Portal;

export const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(function DialogOverlay({ className, style, onMouseDown, ...props }, ref) {
  return (
    <DialogPrimitive.Overlay
      ref={ref}
      /* A click on the scrim must not take focus out of the dialog to <body>. */
      onMouseDown={(e) => {
        e.preventDefault();
        onMouseDown?.(e);
      }}
      style={{ zIndex: LAYER.dialog, ...style }}
      className={cn(
        "fixed inset-0 bg-black/40 backdrop-blur-[2px] dark:bg-black/60",
        "motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0",
        className,
      )}
      {...props}
    />
  );
});

const WIDTH = { sm: "max-w-[400px]", md: "max-w-[480px]", lg: "max-w-[640px]", xl: "max-w-[860px]" } as const;

export interface DialogContentProps extends Omit<React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>, "title"> {
  /** Rendered as the dialog's accessible name. Required — use `hideTitle` if the design has no visible title. */
  title: React.ReactNode;
  /** One or two sentences: what happens, and what it affects. */
  description?: React.ReactNode;
  /** Keep the title for screen readers only. */
  hideTitle?: boolean;
  size?: keyof typeof WIDTH;
  /** Show the × in the corner. Default true. */
  showClose?: boolean;
}

export const DialogContent = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Content>, DialogContentProps>(
  function DialogContent(
    { className, children, title, description, hideTitle = false, size = "md", showClose = true, style, ...props },
    ref,
  ) {
    return (
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          ref={ref}
          style={{ zIndex: LAYER.dialog, ...style }}
          {...(description ? null : { "aria-describedby": props["aria-describedby"] })}
          className={cn(
            "fixed top-1/2 left-1/2 w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2",
            "grid max-h-[calc(100dvh-48px)] gap-4 overflow-y-auto rounded-[18px] bg-card p-5 text-card-foreground shadow-2xl ring-1 ring-border sm:p-6",
            "motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=open]:zoom-in-95 motion-safe:data-[state=open]:slide-in-from-bottom-2 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:zoom-out-95",
            "outline-none",
            WIDTH[size],
            SQUIRCLE,
            className,
          )}
          {...props}
        >
          <div className={cn("grid gap-1.5 pr-8", hideTitle && !description && "sr-only")}>
            <DialogPrimitive.Title className={cn("text-[15px] leading-snug font-semibold tracking-[-0.01em]", hideTitle && "sr-only")}>
              {title}
            </DialogPrimitive.Title>
            {description && (
              <DialogPrimitive.Description className="text-[13px] leading-relaxed text-muted-foreground">
                {description}
              </DialogPrimitive.Description>
            )}
          </div>
          {children}
          {showClose && (
            <DialogPrimitive.Close
              aria-label="Close"
              className={cn(
                "absolute top-3.5 right-3.5 grid size-8 cursor-pointer place-items-center rounded-[9px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                FOCUS,
              )}
            >
              <X className="size-4" aria-hidden />
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </DialogPortal>
    );
  },
);

export function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-1 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)} {...props} />;
}

/* -------------------------------------------------------------- confirm -- */

export interface ConfirmDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The element that opens it. Omit when controlling `open` yourself. */
  trigger?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Verb for the action: "Delete project", not "OK". */
  actionLabel: string;
  cancelLabel?: string;
  /** Red action button. Default true — the reason to confirm is usually that it cannot be undone. */
  destructive?: boolean;
  /** Require typing this exact text before the action unlocks — for the irreversible. */
  confirmText?: string;
  /** May return a promise; the button shows loading and the dialog closes when it settles. */
  onConfirm: () => void | Promise<void>;
  children?: React.ReactNode;
}

export function ConfirmDialog({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  actionLabel,
  cancelLabel = "Cancel",
  destructive = true,
  confirmText,
  onConfirm,
  children,
}: ConfirmDialogProps) {
  const [inner, setInner] = React.useState(defaultOpen ?? false);
  const isOpen = open ?? inner;
  const setOpen = (v: boolean) => {
    if (open === undefined) setInner(v);
    onOpenChange?.(v);
  };
  const [typed, setTyped] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  const inputId = React.useId();
  const locked = confirmText !== undefined && typed !== confirmText;

  React.useEffect(() => {
    if (!isOpen) setTyped("");
  }, [isOpen]);

  const run = async () => {
    if (locked || busy) return;
    try {
      setBusy(true);
      await onConfirm();
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(v) => !busy && setOpen(v)}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent
        role="alertdialog"
        title={title}
        description={description}
        size="sm"
        showClose={false}
        onPointerDownOutside={(e) => e.preventDefault()}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (confirmText !== undefined ? document.getElementById(inputId) : cancelRef.current)?.focus();
        }}
      >
        {children}
        {confirmText !== undefined && (
          <div className="grid gap-1.5">
            <label htmlFor={inputId} className="text-[12.5px] text-muted-foreground">
              Type <span className="font-medium text-foreground">{confirmText}</span> to confirm
            </label>
            <input
              id={inputId}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && run()}
              autoComplete="off"
              spellCheck={false}
              className={cn(
                "h-9 w-full rounded-[10px] bg-card px-3 text-[13px] ring-1 ring-inset ring-input outline-none focus-visible:ring-2 focus-visible:ring-ring",
                SQUIRCLE,
              )}
            />
          </div>
        )}
        <DialogFooter>
          <DialogClose asChild>
            <Button ref={cancelRef} variant="outline" disabled={busy}>
              {cancelLabel}
            </Button>
          </DialogClose>
          <Button
            variant={(destructive ? "destructive" : "primary") as ButtonProps["variant"]}
            loading={busy}
            disabled={locked}
            onClick={run}
          >
            {actionLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { Dialog as Component };
