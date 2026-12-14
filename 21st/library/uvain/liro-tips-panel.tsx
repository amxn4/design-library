"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { Check, Lightbulb, Loader2, PartyPopper, X } from "lucide-react";

/* Liro System · TipsPanel. Composed from the Liro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const SQUIRCLE = "[corner-shape:squircle]";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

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

/* ======================================================== tips-panel == */

/* ==========================================================================
   Tips Panel

   A grid of short tips, each with one action. Doing it turns the tip done
   and moves it to the back; dismissing it folds it away. The progress line
   counts what's done out of what's still on the board.

     <TipsPanel tips={tips} onDone={api.markDone} onDismiss={api.dismiss} />

   The decision inside it: done and dismissed are different. Doing a tip
   counts toward progress; dismissing it takes it off the board for good and
   out of the count, so a dismissed tip never comes back as unfinished. A tip
   whose action fails stays open with the error.
   ========================================================================== */

export type TipStatus = "open" | "done" | "dismissed";

export interface Tip {
  id: string;
  title: string;
  body: string;
  icon?: React.ReactNode;
  /** The one thing to do. `onAction` may return a promise; when it resolves the tip is done. */
  action: { label: string; onAction?: () => void | Promise<void> };
  status?: TipStatus;
}

export interface TipsPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  tips: Tip[];
  title?: string;
  /** Called when a tip's action succeeds. Persist it so it stays done. */
  onDone?: (id: string) => void;
  /** Called when a tip is dismissed (after the undo window). Persist it so it never comes back. */
  onDismiss?: (id: string) => void;
  /** Seconds to undo a dismiss. Default 5. */
  undoFor?: number;
}

export const TipsPanel = React.forwardRef<HTMLDivElement, TipsPanelProps>(function TipsPanel(
  { tips, title = "Get more out of Liro", onDone, onDismiss, undoFor = 5, className, ...rest },
  ref,
) {
  const reduced = useReducedMotion();
  const group = React.useId();
  const [status, setStatus] = React.useState<Record<string, TipStatus>>(() => Object.fromEntries(tips.map((t) => [t.id, t.status ?? "open"])));
  const [busy, setBusy] = React.useState<string | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [undo, setUndo] = React.useState<{ id: string; timer: ReturnType<typeof setTimeout> } | null>(null);

  React.useEffect(() => {
    setStatus((s) => {
      const next = { ...s };
      for (const t of tips) if (t.status && t.status !== "open") next[t.id] = t.status;
      else if (!(t.id in next)) next[t.id] = "open";
      return next;
    });
  }, [tips]);
  React.useEffect(
    () => () => {
      if (undo) clearTimeout(undo.timer);
    },
    [undo],
  );

  const first = React.useRef(true);
  React.useEffect(() => {
    first.current = false;
  }, []);

  const st = (t: Tip) => status[t.id] ?? "open";
  const board = tips.filter((t) => st(t) !== "dismissed");
  const done = board.filter((t) => st(t) === "done").length;
  const ordered = [...board].sort((a, b) => Number(st(a) === "done") - Number(st(b) === "done"));
  const all = board.length > 0 && done === board.length;

  const run = async (t: Tip) => {
    setBusy(t.id);
    setErrors((e) => ({ ...e, [t.id]: "" }));
    try {
      await t.action.onAction?.();
      setStatus((s) => ({ ...s, [t.id]: "done" }));
      onDone?.(t.id);
    } catch (e) {
      setErrors((x) => ({ ...x, [t.id]: e instanceof Error ? e.message : "That didn't work. The tip stays here." }));
    } finally {
      setBusy(null);
    }
  };

  const dismiss = (t: Tip) => {
    if (undo) {
      clearTimeout(undo.timer);
      onDismiss?.(undo.id);
    }
    setStatus((s) => ({ ...s, [t.id]: "dismissed" }));
    const timer = setTimeout(() => {
      onDismiss?.(t.id);
      setUndo(null);
    }, undoFor * 1000);
    setUndo({ id: t.id, timer });
  };

  const restore = () => {
    if (!undo) return;
    clearTimeout(undo.timer);
    setStatus((s) => ({ ...s, [undo.id]: "open" }));
    setUndo(null);
  };

  const spring = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 380, damping: 32 };

  return (
    <div ref={ref} className={cn("@container w-full max-w-[720px] text-card-foreground", className)} {...rest}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <div className="text-[15px] font-medium tracking-[-0.01em]">{title}</div>
          <div className="mt-0.5 text-[13.5px] text-[var(--muted-foreground-2,var(--muted-foreground))] tabular-nums" aria-live="polite">
            {done} of {board.length} done
          </div>
        </div>
        <div className="flex h-1.5 w-[180px] gap-1" role="progressbar" aria-label="Tips done" aria-valuemin={0} aria-valuemax={board.length} aria-valuenow={done}>
          {board.map((t, i) => (
            <span key={t.id} className="relative h-full flex-1 overflow-hidden rounded-full bg-muted">
              <motion.span className="absolute inset-0 rounded-full bg-foreground" initial={false} animate={{ scaleX: i < done ? 1 : 0 }} style={{ originX: 0 }} transition={reduced ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }} />
            </span>
          ))}
        </div>
      </div>

      <AnimatePresence initial={false} mode="popLayout">
        {all && (
          <motion.div
            key="all"
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0 }}
            className={cn("mb-3 flex items-center gap-2.5 rounded-[12px] bg-emerald-500/15 px-3.5 py-2.5 text-[13.5px] ring-1 ring-inset ring-emerald-500/20", SQUIRCLE)}
          >
            <PartyPopper className="size-4 text-emerald-700 dark:text-emerald-400" />
            <span>
              <span className="font-medium">You&apos;re all set.</span> <span className="text-[var(--muted-foreground-2,var(--muted-foreground))]">Every tip on the board is done.</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <LayoutGroup id={group}>
        <ul className="grid grid-cols-1 gap-2.5 @min-[460px]:grid-cols-2 @min-[680px]:grid-cols-3">
          <AnimatePresence initial={false} mode="popLayout">
            {ordered.map((t, i) => {
              const isDone = st(t) === "done";
              return (
                <motion.li
                  key={t.id}
                  layout={reduced ? false : "position"}
                  transition={first.current && !reduced ? { ...spring, delay: i * 0.05 } : spring}
                  initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? undefined : { opacity: 0, scale: 0.92, transition: { duration: 0.18 } }}
                  className={cn(
                    "group relative flex flex-col rounded-[12px] p-3.5 ring-1 ring-inset transition-colors duration-300",
                    isDone ? "bg-muted/50 ring-border/70" : "bg-card ring-border shadow-[var(--shadow-rest,0_0_transparent)]",
                    SQUIRCLE,
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-[10px] transition-colors duration-300 [&>svg]:size-4",
                        isDone ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "bg-muted text-foreground ring-1 ring-inset ring-border",
                        SQUIRCLE,
                      )}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={isDone ? "done" : "icon"}
                          initial={reduced ? false : { scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={reduced ? undefined : { scale: 0.4, opacity: 0 }}
                          transition={{ duration: reduced ? 0 : 0.18 }}
                          className="grid place-items-center [&>svg]:size-4"
                        >
                          {isDone ? <Check strokeWidth={2.5} /> : (t.icon ?? <Lightbulb />)}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                    <div className="min-w-0 flex-1 pr-5">
                      <div className={cn("text-[13.5px] leading-snug font-medium transition-colors", isDone && "text-muted-foreground")}>{t.title}</div>
                    </div>
                    {!isDone && (
                      <button
                        type="button"
                        aria-label={`Dismiss: ${t.title}`}
                        onClick={() => dismiss(t)}
                        className={cn(
                          "absolute top-2.5 right-2.5 grid size-6 place-items-center rounded-[6px] text-muted-foreground opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-accent hover:text-foreground [@media(hover:none)]:opacity-100",
                          FOCUS,
                        )}
                      >
                        <X className="size-3.5" />
                      </button>
                    )}
                  </div>
                  <p className={cn("mt-2 flex-1 text-[13.5px] leading-relaxed", isDone ? "text-muted-foreground" : "text-[var(--muted-foreground-2,var(--muted-foreground))]")}>{t.body}</p>
                  <div className="mt-3">
                    {isDone ? (
                      <span className="inline-flex h-7 items-center gap-1.5 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400">
                        <Check className="size-3.5" /> Done
                      </span>
                    ) : (
                      <Button size="sm" variant="outline" className="h-7 px-2.5 text-[11.5px]" loading={busy === t.id} disabled={!!busy} onClick={() => run(t)}>
                        {t.action.label}
                      </Button>
                    )}
                  </div>
                  {errors[t.id] && (
                    <p role="alert" className="mt-2 text-[11.5px] text-red-700 dark:text-red-400">
                      {errors[t.id]}
                    </p>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      </LayoutGroup>

      <AnimatePresence>
        {undo && (
          <motion.div
            key={undo.id}
            role="status"
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: 6 }}
            className="mt-3 flex items-center justify-center gap-2 text-[13.5px] text-muted-foreground"
          >
            Dismissed “{tips.find((t) => t.id === undo.id)?.title}”. It won&apos;t come back.
            <button type="button" onClick={restore} className={cn("rounded-[4px] font-medium text-foreground underline-offset-2 hover:underline", FOCUS)}>
              Undo
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

export { TipsPanel as Component };
export default TipsPanel;
