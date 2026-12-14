"use client"

import { useCallback, useEffect, useRef, useState, type ComponentProps, type ComponentProps as ComponentPropsStatusBadge, type KeyboardEvent } from "react"
import { cn, cn as cnButton, cn as cnStatusBadge } from "@/lib/utils"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

// ---- inlined from src/components/status-badge/status-badge.tsx ----
export type AppStatus = "ready" | "provisioning" | "error" | "stopped";

export type AppPlan = "free" | "paid";

export type StatusBadgeProps = Omit<ComponentPropsStatusBadge<"span">, "children"> & {
  /** Lifecycle state of the app or branch. */
  status: AppStatus;
  /** Override the default status text. */
  label?: string;
};

export type PlanBadgeProps = Omit<ComponentPropsStatusBadge<"span">, "children"> & {
  /** Billing plan of the tenant. */
  plan: AppPlan;
  /** Override the default plan text. */
  label?: string;
};

/* ─────────────────────────────────────────────────────────
 * The shared status vocabulary: a square dot and a quiet
 * mono word, both flush with the token-radius system (sharp by default).
 * Color lives only in the dot — ready is primary, error is
 * destructive, stopped is muted. Provisioning breathes: a
 * slow 2.6s inhale/exhale with a soft glow, never a blink;
 * it holds steady under reduced motion. Text stays muted so
 * a wall of badges reads calmly on the dashboard.
 * ───────────────────────────────────────────────────────── */
const STATUS_LABEL: Record<AppStatus, string> = {
  error: "error",
  provisioning: "provisioning",
  ready: "ready",
  stopped: "stopped",
};

const STATUS_DOT: Record<AppStatus, string> = {
  error: "bg-destructive",
  provisioning: "neon-status-breathe bg-current text-primary",
  ready: "bg-primary",
  stopped: "bg-muted-foreground/50",
};

export const StatusBadge = ({
  className,
  label,
  status,
  ...props
}: StatusBadgeProps) => (
  <span
    className={cnStatusBadge(
      "inline-flex items-center gap-1.5 rounded-sm border border-border/60 bg-card px-2 py-0.5 font-mono text-muted-foreground text-xs",
      className
    )}
    data-slot="status-badge"
    data-status={status}
    {...props}
  >
    <span
      aria-hidden="true"
      className={cnStatusBadge("size-1.5 shrink-0", STATUS_DOT[status])}
    />
    {label ?? STATUS_LABEL[status]}
  </span>
);

/** Billing-plan companion: same footprint, no dot, paid gets ink. */
export const PlanBadge = ({
  className,
  label,
  plan,
  ...props
}: PlanBadgeProps) => (
  <span
    className={cnStatusBadge(
      "inline-flex items-center rounded-sm border border-border/60 px-2 py-0.5 font-mono text-xs",
      plan === "paid"
        ? "border-primary/40 text-primary"
        : "bg-card text-muted-foreground",
      className
    )}
    data-plan={plan}
    data-slot="plan-badge"
    {...props}
  >
    {label ?? plan}
  </span>
);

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

export type AppCreatorProps = Omit<ComponentProps<"div">, "onSubmit"> & {
  /** Called with the prompt and plan when the user creates. */
  onCreate: (prompt: string, plan: AppPlan) => void;
  /** Show the in-flight state and lock the controls. */
  isCreating?: boolean;
  placeholder?: string;
  /**
   * Example prompts cycled through the placeholder with a typewriter
   * rhythm while the field is empty. Overrides `placeholder`.
   */
  placeholderPrompts?: string[];
  /** Uncontrolled initial plan. */
  defaultPlan?: AppPlan;
  /** Label for the create action. */
  actionLabel?: string;
  disabled?: boolean;
};

/* ─────────────────────────────────────────────────────────
 * The "describe an app" bar: one bordered surface whose
 * border warms neutrally while you type (color belongs to
 * the CTA and caret, never the frame). The prompt is an
 * auto-growing textarea; the foot holds a quiet free/paid
 * segment on the left and the create action on the right.
 * Enter creates (a quiet "press ⏎" hint appears once the
 * prompt is satisfied), Shift+Enter breaks a line. While
 * creating, everything locks and the CTA shimmers — the
 * prompt stays visible so the wait has context.
 * ───────────────────────────────────────────────────────── */
const PLANS: AppPlan[] = ["free", "paid"];

/* ─────────────────────────────────────────────────────────
 * PLACEHOLDER STORYBOARD — "the pitch"
 *
 * While the field is empty, example prompts type themselves
 * out character by character, hold, then erase — the bar
 * keeps pitching ideas until you have your own. Typing a
 * single character stops the show instantly. Static first
 * prompt under reduced motion.
 * ───────────────────────────────────────────────────────── */
const TYPE_MS = 34;
const ERASE_MS = 12;
const HOLD_MS = 2200;
const BREATH_MS = 600;
const CARET = "▍";

/** Cycles a typewriter placeholder through the given prompts. */
const useTypewriter = (prompts: string[] | undefined, active: boolean) => {
  const [text, setText] = useState(prompts?.[0] ?? "");

  useEffect(() => {
    if (!(prompts?.length && active)) {
      return;
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      const timer = window.setTimeout(() => setText(prompts[0] ?? ""), 0);
      return () => window.clearTimeout(timer);
    }

    let index = 0;
    let length = 0;
    let erasing = false;
    let timer = 0;

    const tick = () => {
      const prompt = prompts[index % prompts.length] ?? "";

      if (erasing) {
        length -= 1;
        setText(prompt.slice(0, length) + CARET);

        if (length === 0) {
          erasing = false;
          index += 1;
          // A breath of empty field before the next pitch begins.
          timer = window.setTimeout(tick, BREATH_MS);
          return;
        }

        timer = window.setTimeout(tick, ERASE_MS);
        return;
      }

      length += 1;
      setText(prompt.slice(0, length) + CARET);

      if (length >= prompt.length) {
        erasing = true;
        timer = window.setTimeout(tick, HOLD_MS);
        return;
      }

      timer = window.setTimeout(tick, TYPE_MS);
    };

    timer = window.setTimeout(tick, 400);
    return () => window.clearTimeout(timer);
  }, [prompts, active]);

  return text;
};

/* ─────────────────────────────────────────────────────────
 * CTA STORYBOARD — "ignition"
 *
 *  empty      dormant ghost: hairline border, muted label
 *             with the same slow shimmer drifting across —
 *             the button breathes even before it's earned.
 *  satisfied  ignition: the button fills to neon on a
 *             300ms ramp, a soft primary glow blooms, and
 *             a slow shimmer sweep loops across the label —
 *             the moment the app becomes possible.
 *  hover      the glow leans brighter; color and shadow
 *             only, nothing moves.
 *  creating   "Creating…" under the continuous shimmer
 *             (the platform's working language); all
 *             motion stops under reduced motion.
 * ───────────────────────────────────────────────────────── */
/* The charged CTA speaks through color and the sweep alone — no glow. */
const CTA_GLOW = "";

/** The ignition CTA: ghost until earned, neon + sweep after. */
const CreateAction = ({
  actionLabel,
  isCreating,
  locked,
  onCreate,
  state,
}: {
  actionLabel: string;
  isCreating: boolean;
  locked: boolean;
  onCreate: () => void;
  state: "off" | "ready" | "creating";
}) => (
  <Button
    className={cn(
      "relative overflow-hidden transition-[background-color,color,border-color,box-shadow] duration-300",
      state === "off"
        ? "disabled:border-border/60 disabled:bg-transparent disabled:text-muted-foreground disabled:opacity-100"
        : cn(CTA_GLOW, "disabled:opacity-100")
    )}
    disabled={locked || state === "off"}
    onClick={onCreate}
    size="sm"
  >
    <span className="shimmer shimmer-duration-2400 relative" key={state}>
      {isCreating ? "Creating…" : actionLabel}
    </span>
  </Button>
);

export const AppCreator = ({
  actionLabel = "Create app",
  className,
  defaultPlan = "free",
  disabled = false,
  isCreating = false,
  onCreate,
  placeholder = "Describe the app you want to build…",
  placeholderPrompts,
  ...props
}: AppCreatorProps) => {
  const [prompt, setPrompt] = useState("");
  const [plan, setPlan] = useState<AppPlan>(defaultPlan);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const locked = disabled || isCreating;
  const typed = useTypewriter(
    placeholderPrompts,
    prompt.length === 0 && !locked
  );
  const livePlaceholder = placeholderPrompts?.length ? typed : placeholder;

  const autoGrow = useCallback(() => {
    const textarea = textareaRef.current;

    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
    }
  }, []);

  const create = () => {
    const trimmed = prompt.trim();

    if (trimmed.length > 0 && !locked) {
      onCreate(trimmed, plan);
    }
  };

  const ctaState = (): "off" | "ready" | "creating" => {
    if (isCreating) {
      return "creating";
    }

    return prompt.trim().length > 0 ? "ready" : "off";
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      create();
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col rounded-lg border border-border/60 bg-card transition-colors focus-within:border-border hover:border-border",
        isCreating && "neon-submit-pulse",
        disabled && !isCreating && "opacity-80",
        className
      )}
      data-creating={isCreating || undefined}
      data-slot="app-creator"
      {...props}
    >
      <textarea
        aria-label="Describe the app you want to build"
        className="max-h-40 min-h-16 w-full resize-none bg-transparent p-3 text-base caret-primary outline-none placeholder:text-muted-foreground/60 disabled:cursor-not-allowed sm:text-sm"
        disabled={locked}
        onChange={(event) => {
          setPrompt(event.target.value);
          autoGrow();
        }}
        onKeyDown={handleKeyDown}
        placeholder={livePlaceholder}
        ref={textareaRef}
        rows={2}
        value={prompt}
      />
      <div className="flex items-center gap-1.5 border-border/40 border-t p-2">
        <fieldset
          className="relative isolate grid grid-cols-2 rounded-sm border border-border/60 p-0.5"
          data-slot="app-creator-plans"
          disabled={locked}
        >
          <legend className="sr-only">Plan</legend>
          <span
            aria-hidden="true"
            className={cn(
              // Nested radius: container 4px minus the 2px gap.
              "-z-10 absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-[2px] transition-[translate,background-color,border-color] duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none",
              plan === "paid"
                ? "translate-x-full border border-primary/40 bg-primary/10"
                : "border border-transparent bg-muted/40"
            )}
            data-slot="app-creator-plan-thumb"
          />
          {PLANS.map((option) => (
            <label
              className={cn(
                "cursor-pointer px-3 py-1 text-center font-mono text-xs transition-colors duration-200 focus-within:outline focus-within:outline-primary",
                locked && "cursor-not-allowed",
                plan === option && option === "paid" && "text-primary",
                plan === option && option === "free" && "text-foreground",
                plan !== option && "text-muted-foreground hover:text-foreground"
              )}
              key={option}
            >
              <input
                checked={plan === option}
                className="sr-only"
                name="app-creator-plan"
                onChange={() => setPlan(option)}
                type="radio"
                value={option}
              />
              {option}
            </label>
          ))}
        </fieldset>
        <span
          aria-hidden="true"
          className={cn(
            "ml-auto font-mono text-[10px] text-muted-foreground/60 transition-opacity duration-300",
            ctaState() === "ready" ? "opacity-100" : "opacity-0"
          )}
        >
          press ⏎
        </span>
        <CreateAction
          actionLabel={actionLabel}
          isCreating={isCreating}
          locked={locked}
          onCreate={create}
          state={ctaState()}
        />
      </div>
    </div>
  );
};

export default AppCreator
