"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Copy, Loader2, RotateCw, ThumbsDown, ThumbsUp, X } from "lucide-react";

/* Liro System · MessageActions. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const SQUIRCLE = "[corner-shape:squircle]";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.8,
} as const;

const SOFT = { type: "spring", stiffness: 300, damping: 30 } as const;

const FOLD = { duration: 0.22, ease: [0.22, 1, 0.36, 1] } as const;

const DURATION = {
  /** Hover and press feedback. */
  fast: 0.12,
  /** Enter and exit of small elements. */
  base: 0.18,
  /** Panels, dialogs, anything large. */
  slow: 0.26,
} as const;

const CONTROL = {
  /* Measured off affectUI: a button is 28 high with a 6px corner, a field is
     32 with an 8px corner, both 13px. sm is the 28 button, md the 32 field. */
  sm: "h-7 rounded-[6px] px-2.5 text-[13px]",
  md: "h-8 rounded-[8px] px-2.5 text-[13px]",
  lg: "h-9 rounded-[8px] px-3 text-[13px]",
} as const;

type ControlSize = keyof typeof CONTROL;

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
  /* Measured off affectUI: the quiet button is a 3% fill with an inset
     half-pixel line, the outline one is the card itself with its edge, ghost
     is ink 2, and destructive is red at 8% rather than a solid red block. */
  secondary: "bg-[var(--field)] text-foreground shadow-[var(--field-edge)] hover:bg-accent",
  outline: "bg-card text-foreground shadow-[var(--edge)] hover:bg-accent",
  ghost: "text-[var(--muted-foreground-2)] hover:bg-accent hover:text-foreground",
  destructive: "bg-destructive/[0.08] text-red-700 dark:text-red-400 hover:bg-destructive/[0.14] dark:bg-destructive/[0.16] dark:hover:bg-destructive/[0.22]",
  link: "h-auto! px-0! text-foreground underline-offset-4 hover:underline",
} as const;

export type ButtonVariant = keyof typeof VARIANT;

const ICON_SIZE: Record<ControlSize, string> = {
  sm: "size-7 rounded-[6px]",
  md: "size-8 rounded-[8px]",
  lg: "size-9 rounded-[8px]",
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
  /** `rounded` is the squircle that matches inputs; `pill` is fully round, for marketing pages and toolbars of pills. Default `rounded`. */
  shape?: "rounded" | "pill";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    icon = false,
    loading = false,
    asChild = false,
    shape = "rounded",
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
      data-shape={shape}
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
        /* A squircle at full radius flattens into a rounded square, so a pill skips it. */
        shape === "pill" ? "rounded-full" : SQUIRCLE,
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

/* =========================================================== tooltip == */

/* ==========================================================================
   Tooltip

   A label for a control that only shows an icon.

   Three things it has to get right, all of which the hand-rolled `title`
   attribute gets wrong: it must appear fast enough to answer a hesitation but
   not so fast that sweeping the cursor across a toolbar sets off a chain of
   them; it must appear on keyboard focus, not only on hover, or the icon
   buttons are unlabelled for anyone using Tab; and it must not be clipped by
   the toolbar it lives in. Radix handles all three: the delay is paid once per
   group (wrap a toolbar in <TooltipProvider>), focus opens it, and it renders
   in a portal that flips to stay on screen.

     <Tooltip label="Zoom in" keys="⌘+">
       <IconButton label="Zoom in"><ZoomIn /></IconButton>
     </Tooltip>

   Without a provider above it, each Tooltip brings its own — it still works,
   it just pays the delay every time.
   ========================================================================== */

const ProviderPresent = React.createContext(false);

export function TooltipProvider({
  delayDuration = 400,
  skipDelayDuration = 500,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <ProviderPresent.Provider value={true}>
      <TooltipPrimitive.Provider delayDuration={delayDuration} skipDelayDuration={skipDelayDuration} {...props} />
    </ProviderPresent.Provider>
  );
}

export const TooltipRoot = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(function TooltipContent({ className, sideOffset = 6, style, ...props }, ref) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        collisionPadding={12}
        style={{ zIndex: 90, ...style }}
        className={cn(
          "pointer-events-none rounded-[6px] bg-primary px-2 py-1 text-[11.5px] leading-snug font-medium whitespace-nowrap text-primary-foreground",
          "shadow-[0_8px_20px_-8px_rgb(0_0_0/0.4)]",
          "motion-safe:data-[state=delayed-open]:animate-in motion-safe:data-[state=delayed-open]:fade-in-0 motion-safe:data-[state=delayed-open]:zoom-in-95 motion-safe:data-[state=instant-open]:animate-in motion-safe:data-[state=instant-open]:fade-in-0 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0",
          "data-[side=bottom]:[--pop-y:-3px] data-[side=top]:[--pop-y:3px]",
          SQUIRCLE,
          className,
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  );
});

export interface TooltipProps {
  /** The label. Keep it to a few words — it is a name, not documentation. */
  label: React.ReactNode;
  /** The shortcut, shown dimmed after the label: "Zoom in ⌘+". */
  keys?: string;
  side?: "top" | "bottom" | "left" | "right";
  /** Delay before the first tooltip in a group, in ms. Used when no provider is present. */
  delay?: number;
  /** Start shown, until the pointer leaves it: for docs and previews. */
  defaultOpen?: boolean;
  children: React.ReactElement;
}

export function Tooltip({ label, keys, side = "top", delay = 400, defaultOpen, children }: TooltipProps) {
  const hasProvider = React.useContext(ProviderPresent);
  const tip = (
    <TooltipPrimitive.Root defaultOpen={defaultOpen}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipContent side={side}>
        {label}
        {keys && <span className="ml-1.5 opacity-70">{keys}</span>}
      </TooltipContent>
    </TooltipPrimitive.Root>
  );
  return hasProvider ? tip : <TooltipProvider delayDuration={delay}>{tip}</TooltipProvider>;
}

/* =================================================== message-actions == */

/* ==========================================================================
   Message Actions

   The row under an answer: copy it, ask again, say whether it was any good.

     <MessageActions text={answer} onRegenerate={regenerate} onFeedbackChange={save} />

   Every button resolves where it was pressed, so the row is its own receipt:

     Copy         the icon becomes a tick for a moment — no toast to chase
     Regenerate   the arrow turns, and keeps turning while `regenerating`
     Thumbs       the chosen one fills and stays filled; pressing it again
                  takes the rating back
     Thumbs down  asks why, with one tap per reason. A rating nobody can
                  explain is not something a team can act on.

   After a regenerate there is more than one answer to the same question.
   `version` adds the pager that moves between them.
   ========================================================================== */

export type MessageFeedback = "up" | "down" | null;

export interface MessageVersion {
  /** Zero-based index of the answer on screen. */
  index: number;
  total: number;
  onChange: (index: number) => void;
}

export interface MessageActionsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onCopy"> {
  /** What Copy puts on the clipboard. Leave it out to hide Copy. */
  text?: string;
  /** Called after the text is copied. */
  onCopy?: (text: string) => void;
  /** Leave it out to hide Regenerate. */
  onRegenerate?: () => void;
  /** Keeps the arrow turning and the button busy. */
  regenerating?: boolean;
  feedback?: MessageFeedback;
  defaultFeedback?: MessageFeedback;
  /** Leave it out, with no `feedback`, to hide the thumbs. */
  onFeedbackChange?: (value: MessageFeedback) => void;
  /** Asked after a thumbs down. Pass an empty array to skip the question. */
  reasons?: string[];
  onReason?: (reason: string) => void;
  /** Adds the pager between regenerated answers. */
  version?: MessageVersion;
  /** Extra buttons, placed after the built-in ones. */
  children?: React.ReactNode;
}

const DEFAULT_REASONS = ["Not accurate", "Missed the question", "Too long", "Out of date"];

/* Liro's ghost IconButton, one step smaller and quieter than in a toolbar:
   these sit under every answer and must not compete with it. */
const ACTION = "size-7 rounded-[8px] text-muted-foreground hover:text-foreground disabled:opacity-40 aria-pressed:text-foreground [&_svg]:size-3.5";

export const MessageActions = React.forwardRef<HTMLDivElement, MessageActionsProps>(function MessageActions(
  {
    text,
    onCopy,
    onRegenerate,
    regenerating = false,
    feedback: feedbackProp,
    defaultFeedback = null,
    onFeedbackChange,
    reasons = DEFAULT_REASONS,
    onReason,
    version,
    children,
    className,
    ...props
  },
  ref,
) {
  const reduce = useReducedMotion();

  /* ---- copy ---- */
  const [copied, setCopied] = React.useState(false);
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const copy = async () => {
    if (text === undefined) return;
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      /* Blocked clipboard: still confirm, and let `onCopy` handle it. */
    }
    onCopy?.(text);
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1600);
  };

  /* ---- regenerate ---- */
  const [turns, setTurns] = React.useState(0);

  /* ---- feedback ---- */
  const [inner, setInner] = React.useState<MessageFeedback>(defaultFeedback);
  const feedback = feedbackProp !== undefined ? feedbackProp : inner;
  const [asking, setAsking] = React.useState(false);
  const [thanked, setThanked] = React.useState(false);
  const thanksTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const rate = (value: "up" | "down") => {
    const next = feedback === value ? null : value;
    setInner(next);
    onFeedbackChange?.(next);
    setThanked(false);
    setAsking(next === "down" && reasons.length > 0);
  };
  const giveReason = (reason: string) => {
    onReason?.(reason);
    setThanked(true);
    if (thanksTimer.current) clearTimeout(thanksTimer.current);
    thanksTimer.current = setTimeout(() => {
      setAsking(false);
      setThanked(false);
    }, 2200);
  };

  React.useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
      if (thanksTimer.current) clearTimeout(thanksTimer.current);
    },
    [],
  );

  const showThumbs = onFeedbackChange !== undefined || feedbackProp !== undefined;
  const pop = reduce ? undefined : { scale: [1, 1.28, 1] };

  return (
    <div ref={ref} className={cn("flex w-full flex-col", className)} {...props}>
      <TooltipProvider>
        <div role="toolbar" aria-label="Message actions" className="flex items-center gap-0.5">
          {text !== undefined && (
            <Tooltip label={copied ? "Copied" : "Copy"}>
              <IconButton label="Copy" onClick={copy} className={ACTION}>
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={copied ? "done" : "copy"}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    transition={SPRING}
                    className="absolute inset-0 grid place-items-center"
                  >
                    {copied ? <Check className="size-3.5 text-emerald-700 dark:text-emerald-400" /> : <Copy className="size-3.5" />}
                  </motion.span>
                </AnimatePresence>
              </IconButton>
            </Tooltip>
          )}

          {onRegenerate && (
            <Tooltip label="Regenerate">
              <IconButton
                label="Regenerate"
                aria-busy={regenerating || undefined}
                disabled={regenerating}
                onClick={() => {
                  setTurns((t) => t + 1);
                  onRegenerate();
                }}
                className={cn(ACTION, "disabled:opacity-100")}
              >
                {/* Two elements, not one: a spin and a settle on the same
                    rotate value never ended when the target did not change. */}
                {regenerating && !reduce ? (
                  <span key="spin" className="grid animate-spin place-items-center [animation-duration:0.9s]">
                    <RotateCw className="size-3.5" />
                  </span>
                ) : (
                  <motion.span key="still" initial={false} animate={reduce ? undefined : { rotate: turns * 360 }} transition={SOFT} className="grid place-items-center">
                    <RotateCw className="size-3.5" />
                  </motion.span>
                )}
              </IconButton>
            </Tooltip>
          )}

          {showThumbs && (
            <>
              <Tooltip label="Good answer">
                <IconButton label="Good answer" aria-pressed={feedback === "up"} onClick={() => rate("up")} className={ACTION}>
                  <motion.span key={String(feedback === "up")} animate={feedback === "up" ? pop : undefined} transition={{ duration: 0.32 }} className="grid place-items-center">
                    <ThumbsUp className={cn("size-3.5", feedback === "up" && "fill-current")} />
                  </motion.span>
                </IconButton>
              </Tooltip>
              <Tooltip label="Bad answer">
                <IconButton label="Bad answer" aria-pressed={feedback === "down"} aria-expanded={asking} onClick={() => rate("down")} className={ACTION}>
                  <motion.span key={String(feedback === "down")} animate={feedback === "down" ? pop : undefined} transition={{ duration: 0.32 }} className="grid place-items-center">
                    <ThumbsDown className={cn("size-3.5", feedback === "down" && "fill-current")} />
                  </motion.span>
                </IconButton>
              </Tooltip>
            </>
          )}

          {children}

          {version && version.total > 1 && (
            <div className="ml-1 flex items-center text-[11.5px] text-muted-foreground">
              <IconButton label="Previous answer" disabled={version.index === 0} onClick={() => version.onChange(version.index - 1)} className={cn(ACTION, "size-6")}>
                <ChevronLeft />
              </IconButton>
              <span aria-live="polite" className="relative inline-flex h-4 min-w-7 items-center justify-center overflow-hidden tabular-nums">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={version.index}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: DURATION.base }}
                  >
                    {version.index + 1}/{version.total}
                  </motion.span>
                </AnimatePresence>
              </span>
              <IconButton label="Next answer" disabled={version.index >= version.total - 1} onClick={() => version.onChange(version.index + 1)} className={cn(ACTION, "size-6")}>
                <ChevronRight />
              </IconButton>
            </div>
          )}
        </div>
      </TooltipProvider>

      <span role="status" className="sr-only">
        {copied ? "Copied to clipboard" : ""}
      </span>

      <AnimatePresence initial={false}>
        {asking && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduce ? { duration: 0 } : FOLD}
            className="overflow-hidden"
          >
            <div
              className={cn(
                "mt-1.5 ml-1.5 flex max-w-[460px] flex-wrap items-center gap-1.5 rounded-[12px] bg-card p-2 pl-3 text-[13.5px] ring-1 ring-inset ring-border",
                SQUIRCLE,
              )}
            >
              {thanked ? (
                <motion.p
                  role="status"
                  initial={reduce ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-1.5 py-1 text-muted-foreground"
                >
                  <Check aria-hidden className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                  Thanks. That helps us fix it.
                </motion.p>
              ) : (
                <>
                  <span className="mr-1 text-muted-foreground">What was wrong?</span>
                  {reasons.map((r, i) => (
                    <motion.span
                      key={r}
                      initial={reduce ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...SPRING, delay: reduce ? 0 : 0.03 * i }}
                    >
                      <Button variant="outline" size="sm" onClick={() => giveReason(r)} className="h-7 rounded-[8px] px-2 text-[13.5px]">
                        {r}
                      </Button>
                    </motion.span>
                  ))}
                  <IconButton label="Skip" onClick={() => setAsking(false)} className={cn(ACTION, "ml-auto")}>
                    <X />
                  </IconButton>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

export { MessageActions as Component };
export default MessageActions;
