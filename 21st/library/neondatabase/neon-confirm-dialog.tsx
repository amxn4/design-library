"use client"

import { useEffect, useRef, useState, type CSSProperties, type ComponentProps, type KeyboardEvent, type ReactNode } from "react"
import { cn, cn as cnButton, cn as cnDialog } from "@/lib/utils"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

// ---- inlined from src/components/ui/button.tsx ----
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cnButton(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants };

// ---- inlined from src/components/ui/dialog.tsx ----
function Dialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger(props: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal(props: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      className={cnDialog(
        "fade-in-0 fixed inset-0 z-50 animate-in bg-black/60 duration-200 motion-reduce:animate-none",
        className
      )}
      data-slot="dialog-overlay"
      {...props}
    />
  );
}

function DialogContent({
  children,
  className,
  ...props
}: DialogPrimitive.Popup.Props) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        className={cnDialog(
          "fade-in-0 slide-in-from-bottom-2 fixed top-1/2 left-1/2 z-50 grid w-full max-w-md translate-x-[-50%] translate-y-[-50%] animate-in gap-4 rounded-lg border border-border/60 bg-card p-6 duration-300 motion-reduce:animate-none",
          className
        )}
        data-slot="dialog-content"
        {...props}
      >
        {children}
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cnDialog("flex flex-col gap-1.5", className)}
      data-slot="dialog-header"
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cnDialog("flex justify-end gap-2", className)}
      data-slot="dialog-footer"
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      className={cnDialog(
        "text-balance font-semibold text-foreground text-lg tracking-tight",
        className
      )}
      data-slot="dialog-title"
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      className={cnDialog("text-pretty text-muted-foreground text-sm", className)}
      data-slot="dialog-description"
      {...props}
    />
  );
}

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger };

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Runs after the hold completes; the dialog closes itself. */
  onConfirm: () => void;
  /** One line naming the action, e.g. "Restore this checkpoint?". */
  title: string;
  /** What happens and what it costs — say it plainly. */
  description?: ReactNode;
  /** Label inside the hold action. */
  confirmLabel?: string;
  cancelLabel?: string;
  /** How long the hold takes to arm, in milliseconds. */
  holdMs?: number;
  /**
   * The hold trembles as it approaches commitment — barely a shiver
   * at the start, unmistakable by the end. Off under reduced motion.
   */
  shake?: boolean;
}

/* ─────────────────────────────────────────────────────────
 * HOLD-TO-CONFIRM STORYBOARD
 *
 * A destructive action shouldn't be one twitch away. The
 * dialog asks; the hold answers.
 *
 *  open      overlay fades, the panel rises 8px
 *  rest      the action wears destructive as a border and
 *            text — armed, not fired
 *  hold      press and hold: a destructive fill sweeps
 *            left to right for exactly holdMs (linear —
 *            progress, not easing). The fill carries its
 *            own destructive-foreground copy of the label,
 *            revealed by the same clip-path, so the sweep
 *            edge crosses the letterforms — white behind
 *            it, destructive ahead of it, never a flip.
 *            With shake on, the button trembles harder as
 *            the fill closes in — amplitude eases from 0
 *            to 2.5px over the hold (ease-in: dread builds
 *            late), mixing axes so it reads as strain
 *  release   let go early and the fill springs back
 *            (180ms ease-out) — no harm done
 *  arm       the fill lands, onConfirm fires once, the
 *            dialog closes
 *  keyboard  holding Space or Enter works the same way;
 *            key repeat is ignored
 *
 * The clip-path label split was suggested by Gurbinder
 * (x.com/legionsdev).
 * ───────────────────────────────────────────────────────── */
const DEFAULT_HOLD_MS = 1200;
const RELEASE_MS = 180;
/** Peak tremble at the moment the hold arms — a shiver, not a quake. */
const SHAKE_MAX = "0.75px";
/**
 * The amplitude's ramp: flat for most of the hold, then it surges —
 * gradually, then suddenly.
 */
const SHAKE_EASE = "cubic-bezier(0.8, 0, 1, 1)";

export const ConfirmDialog = ({
  cancelLabel = "Cancel",
  confirmLabel = "Hold to confirm",
  description,
  holdMs = DEFAULT_HOLD_MS,
  onConfirm,
  onOpenChange,
  open,
  shake = true,
  title,
}: ConfirmDialogProps) => {
  const [holding, setHolding] = useState(false);
  const timerRef = useRef(0);

  const cancelHold = () => {
    window.clearTimeout(timerRef.current);
    setHolding(false);
  };

  const startHold = () => {
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      setHolding(false);
      onConfirm();
      onOpenChange(false);
    }, holdMs);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.repeat || !(event.key === "Enter" || event.key === " ")) {
      return;
    }

    event.preventDefault();

    if (!holding) {
      startHold();
    }
  };

  /** Any close path cancels an in-flight hold first. */
  const handleOpenChange = (next: boolean) => {
    if (!next) {
      cancelHold();
    }

    onOpenChange(next);
  };

  // Leave no timer behind on unmount.
  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      <DialogContent data-slot="confirm-dialog">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>
        <DialogFooter>
          <Button
            className="active:scale-[0.98]"
            onClick={() => handleOpenChange(false)}
            variant="ghost"
          >
            {cancelLabel}
          </Button>
          <Button
            className={cn(
              "relative select-none overflow-hidden rounded-md border border-destructive/50 bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive focus-visible:border-destructive/60 focus-visible:ring-destructive/25 dark:focus-visible:ring-destructive/40",
              shake && holding && "neon-hold-shake"
            )}
            data-holding={holding || undefined}
            data-slot="confirm-dialog-hold"
            style={
              shake
                ? ({
                    "--neon-shake-amp": holding ? SHAKE_MAX : "0px",
                    transition: `--neon-shake-amp ${
                      holding ? holdMs : RELEASE_MS
                    }ms ${holding ? SHAKE_EASE : "ease-out"}`,
                  } as CSSProperties)
                : undefined
            }
            onKeyDown={handleKeyDown}
            onKeyUp={cancelHold}
            onPointerCancel={cancelHold}
            onPointerDown={startHold}
            onPointerLeave={cancelHold}
            onPointerUp={cancelHold}
            variant="ghost"
          >
            <span className="relative">{confirmLabel}</span>
            {/* The progress fill and its own white copy of the label,
                revealed together by one clip-path — the sweep edge
                crosses the letterforms instead of flipping the text. */}
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center bg-destructive text-destructive-foreground"
              data-slot="confirm-dialog-hold-fill"
              style={{
                clipPath: holding ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
                transition: `clip-path ${holding ? holdMs : RELEASE_MS}ms ${
                  holding ? "linear" : "ease-out"
                }`,
              }}
            >
              {confirmLabel}
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDialog
