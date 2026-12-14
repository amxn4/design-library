"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Loader2, Sparkles } from "lucide-react";

/* Liro System · ChatEmptyState. Composed from the Liro UI source into one file.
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

/* ================================================== chat-empty-state == */

/* ==========================================================================
   Chat Empty State

   The screen before the first message.

     <ChatEmptyState
       title="How can I help, Michael?"
       description="Ask about invoices, contracts or anyone in Liro."
       starters={[
         { label: "Which invoices are overdue?", description: "The list, oldest first", icon: <Receipt /> },
         { label: "Who still has to sign?", description: "Signer by signer", icon: <FileSignature /> },
       ]}
       onStarter={send}
     />

   A blank chat has one job: get the first question asked. So it says, in this
   order, who is listening, what it knows about, and a few things worth asking
   — each of which sends on one click.

     mark           your logo, on a soft glow that turns slowly behind it
                    (its colours are --glow-1, --glow-2, --glow-3, falling
                    back to info, success and warning)
     capabilities   what the assistant can reach, as small labels, so nobody
                    asks it for something it has no access to
     starters       one-click questions. Give each an icon or a description
                    and they become cards, with a `tone` to colour the icon;
                    plain strings stay small chips
     children       anything richer in their place, such as <SuggestedPrompts>
     footer         the caveat every assistant needs, said once, quietly

   The cards sit side by side when the component itself is wide enough,
   whatever the screen is: it measures its own box, so it lays out the same in
   a narrow side panel as on a phone.

   It arrives in sequence — mark, greeting, the rest — so the eye lands on the
   greeting first and the questions second. The buttons are Liro's Button.
   ========================================================================== */

export interface ChatCapability {
  icon?: React.ReactNode;
  title: string;
  /** Read out with the title, and shown on hover. */
  description?: string;
}

export interface ChatStarter {
  /** What is shown. */
  label: string;
  /** One line under the label: what the answer will contain. */
  description?: string;
  icon?: React.ReactNode;
  /** The colour of the icon tile. Default `neutral`. */
  tone?: "neutral" | "info" | "success" | "warning";
  /** What is sent, when it should be longer than the label. */
  prompt?: string;
}

const TONE = {
  neutral: "bg-muted text-[var(--muted-foreground-2)]",
  info: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  success: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  warning: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
} as const;

export interface ChatEmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Replaces the default mark: your product's logo, about 48px. */
  mark?: React.ReactNode;
  /** The soft glow behind the mark. Default true. */
  glow?: boolean;
  /** The greeting. A string is revealed word by word. */
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Up to four things the assistant can do or reach. */
  capabilities?: ChatCapability[];
  /** One-click questions: strings for chips, objects for cards. */
  starters?: Array<string | ChatStarter>;
  /** Called with the starter's `prompt`, or its label. */
  onStarter?: (text: string) => void;
  /** Shown in place of `starters`. */
  children?: React.ReactNode;
  /** A quiet last line: "Answers can be wrong. Check the sources." */
  footer?: React.ReactNode;
  /** Default `center`. */
  align?: "center" | "start";
}

export const ChatEmptyState = React.forwardRef<HTMLDivElement, ChatEmptyStateProps>(function ChatEmptyState(
  { mark, glow = true, title, description, capabilities, starters, onStarter, children, footer, align = "center", className, ...props },
  ref,
) {
  const reduce = useReducedMotion();
  const centred = align === "center";

  /* One clock for the whole entrance, so the order holds whatever is present. */
  let step = 0;
  const rise = (extra = 0) => {
    const delay = reduce ? 0 : 0.06 * step++ + extra;
    return {
      initial: reduce ? (false as const) : { opacity: 0, y: 10 },
      animate: { opacity: 1, y: 0 },
      transition: { ...SOFT, delay },
    };
  };

  const words = typeof title === "string" ? title.split(" ") : null;
  const list = (starters ?? []).map((s) => (typeof s === "string" ? { label: s } : s));
  const cards = list.some((s) => s.description || s.icon);

  return (
    <div
      ref={ref}
      className={cn("@container flex w-full flex-col gap-4 text-foreground", centred ? "items-center text-center" : "items-start text-left", className)}
      {...props}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={SPRING}
        className="relative mb-1 grid place-items-center"
      >
        {glow && (
          /* Three theme colours in a ring, blurred until only the light is left. */
          <motion.span
            aria-hidden
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute -inset-9 rounded-full bg-[conic-gradient(from_0deg,var(--glow-1,#0ea5e9),var(--glow-2,#10b981),var(--glow-3,#f59e0b),var(--glow-1,#0ea5e9))] opacity-45 blur-[28px] dark:opacity-50"
          />
        )}
        <span className="relative grid place-items-center">
          {mark ?? (
            <span className={cn("grid size-12 place-items-center rounded-[12px] bg-primary text-primary-foreground", SQUIRCLE)}>
              <Sparkles aria-hidden className="size-[22px]" />
            </span>
          )}
        </span>
      </motion.div>

      <div className={cn("flex max-w-[46ch] flex-col gap-2", centred && "items-center")}>
        <h2 className="text-[24px] leading-[1.15] font-medium tracking-[-0.025em] text-balance @min-[480px]:text-[26px]">
          {words
            ? words.map((w, i) => (
                /* The space sits between the words, not inside them: a space at
                   the end of an inline-block is dropped. */
                <React.Fragment key={i}>
                  <motion.span
                    initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(4px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ ...SOFT, delay: reduce ? 0 : 0.12 + 0.045 * i }}
                    className="inline-block"
                  >
                    {w}
                  </motion.span>
                  {i < words.length - 1 ? " " : ""}
                </React.Fragment>
              ))
            : title}
        </h2>
        {description && (
          <motion.p {...rise(0.25)} className="text-[13.5px] leading-relaxed text-pretty text-muted-foreground">
            {description}
          </motion.p>
        )}
      </div>

      {capabilities && capabilities.length > 0 && (
        <motion.ul {...rise(0.25)} aria-label="What it can reach" className={cn("flex flex-wrap gap-1.5", centred && "justify-center")}>
          {capabilities.slice(0, 4).map((c) => (
            <li
              key={c.title}
              title={c.description}
              className="inline-flex h-7 items-center gap-1.5 rounded-full bg-muted px-2.5 text-[11.5px] font-medium text-foreground [&_svg]:size-3.5 [&_svg]:text-muted-foreground"
            >
              {c.icon}
              {c.title}
              {c.description && <span className="sr-only">: {c.description}</span>}
            </li>
          ))}
        </motion.ul>
      )}

      {children ? (
        <motion.div {...rise(0.25)} className="w-full max-w-[640px] text-left">
          {children}
        </motion.div>
      ) : (
        list.length > 0 &&
        (cards ? (
          <ul aria-label="Suggested questions" className="mt-1 grid w-full max-w-[640px] gap-2 @min-[440px]:grid-cols-2">
            {list.map((s) => (
              <motion.li key={s.label} {...rise(0.25)} className="flex">
                <Button
                  variant="outline"
                  onClick={() => onStarter?.(s.prompt ?? s.label)}
                  className={cn(
                    "group/starter h-auto w-full items-center justify-start gap-3 rounded-[12px] p-2.5 pr-3 text-left whitespace-normal",
                    "transition-[background-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:bg-card hover:shadow-lg hover:ring-foreground/20 motion-reduce:hover:translate-y-0",
                  )}
                >
                  {s.icon && (
                    <span className={cn("grid size-8 shrink-0 place-items-center rounded-[10px] [&_svg]:size-4", TONE[s.tone ?? "neutral"], SQUIRCLE)}>
                      {s.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] leading-snug font-medium">{s.label}</span>
                    {s.description && <span className="mt-0.5 block text-[11.5px] leading-snug font-normal text-muted-foreground">{s.description}</span>}
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-3.5! text-muted-foreground opacity-0 transition-[opacity,translate] duration-200 group-hover/starter:translate-x-0.5 group-hover/starter:-translate-y-0.5 group-hover/starter:opacity-100 group-focus-visible/starter:opacity-100"
                  />
                </Button>
              </motion.li>
            ))}
          </ul>
        ) : (
          <ul aria-label="Suggested questions" className={cn("mt-1 flex w-full max-w-[640px] flex-wrap gap-1.5", centred && "justify-center")}>
            {list.map((s) => (
              <motion.li key={s.label} {...rise(0.25)} className="max-w-full">
                <Button variant="outline" size="sm" onClick={() => onStarter?.(s.prompt ?? s.label)} className="max-w-full rounded-full px-3">
                  <span className="truncate">{s.label}</span>
                </Button>
              </motion.li>
            ))}
          </ul>
        ))
      )}

      {footer && (
        <motion.p {...rise(0.3)} className="text-[11.5px] text-muted-foreground">
          {footer}
        </motion.p>
      )}
    </div>
  );
});

export { ChatEmptyState as Component };
export default ChatEmptyState;
