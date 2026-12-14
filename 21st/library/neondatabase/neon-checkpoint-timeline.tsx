"use client"

import { type ComponentProps, type ComponentProps as ComponentPropsEmptyState, type ReactNode, type ReactNode as ReactNodeEmptyState } from "react"
import { cn, cn as cnButton, cn as cnEmptyState } from "@/lib/utils"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

// ---- inlined from src/components/empty-state/empty-state.tsx ----
export type EmptyStateProps = Omit<ComponentPropsEmptyState<"div">, "title"> & {
  /** One line naming what's missing, e.g. "No apps yet". */
  title: ReactNodeEmptyState;
  /** Optional supporting line explaining how the space fills. */
  description?: ReactNodeEmptyState;
  /** Replace the faded Neon mark, e.g. with an icon. */
  icon?: ReactNodeEmptyState;
  /** Optional call to action, e.g. a Button. */
  action?: ReactNodeEmptyState;
  /** Vertical breathing room. */
  size?: "sm" | "md" | "lg";
  /**
   * "panel" draws the dashed frame and stripe wash; "bare" drops both for
   * embedding inside an already-bordered surface, e.g. a chat pane.
   */
  variant?: "panel" | "bare";
};

/* ─────────────────────────────────────────────────────────
 * An intentional empty state, not an absence. Three moves
 * from the Neon identity mark the space as "waiting":
 *
 *  texture   faint 45° hairline stripes wash the panel —
 *            the same fill MetricCard draws under trends,
 *            here reading as unclaimed ground
 *  mark      the Neon mark faded to a watermark — the
 *            brand holding the space open
 *  type      one foreground line, one muted line, action
 *            last; everything else stays quiet
 * ───────────────────────────────────────────────────────── */
const SIZE_PADDING: Record<NonNullable<EmptyStateProps["size"]>, string> = {
  lg: "px-8 py-20",
  md: "px-6 py-14",
  sm: "px-4 py-8",
};

/** Official Neon mark, from the published brand SVG (viewBox 0 0 31.3 31.6). */
const NEON_MARK_PATH =
  "M31.3,0v31.6l-12.2-10.6v10.6H0V0h31.3ZM3.8,27.7h11.4v-15.2l12.2,10.8V3.8H3.8s0,23.9,0,23.9Z";

/** The Neon mark, faded into the panel like a watermark. */
const FadedMark = () => (
  <svg
    aria-hidden="true"
    className="size-5 fill-muted-foreground/30"
    viewBox="0 0 31.3 31.6"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d={NEON_MARK_PATH} />
  </svg>
);

export const EmptyState = ({
  action,
  className,
  description,
  icon,
  size = "md",
  title,
  variant = "panel",
  ...props
}: EmptyStateProps) => (
  <div
    className={cnEmptyState(
      "relative isolate flex flex-col items-center justify-center text-center",
      variant === "panel" && "rounded-lg border border-border/60 border-dashed",
      SIZE_PADDING[size],
      className
    )}
    data-slot="empty-state"
    data-variant={variant}
    {...props}
  >
    {variant === "panel" ? (
      <div
        aria-hidden="true"
        className="-z-10 absolute inset-0 bg-[repeating-linear-gradient(-45deg,var(--border)_0_1px,transparent_1px_7px)] opacity-[0.18]"
      />
    ) : null}
    <span
      aria-hidden="true"
      className="mb-3 text-muted-foreground/70 [&_svg:not([class*='size-'])]:size-5"
      data-slot="empty-state-icon"
    >
      {icon ?? <FadedMark />}
    </span>
    <p className="text-balance font-medium text-foreground text-sm">{title}</p>
    {description ? (
      <p className="mt-1.5 max-w-xs text-pretty text-muted-foreground text-xs leading-5">
        {description}
      </p>
    ) : null}
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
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

export interface Checkpoint {
  /** Stable id the restore action reports. */
  id: string;
  /** Human label, e.g. "Added billing page". */
  label: string;
  /** Display-ready timestamp, e.g. "2m ago". */
  createdAt: string;
  /** Short git sha, e.g. "f39ac2d". */
  sha?: string;
  /** Whether a database snapshot rides with this checkpoint. */
  snapshot?: boolean;
  /** Tenant Neon project id, e.g. "damp-forest-123456". */
  projectId?: string;
}

export type CheckpointTimelineProps = Omit<
  ComponentProps<"div">,
  "children"
> & {
  /** Newest first — the top row reads as "now". */
  checkpoints: Checkpoint[];
  /** Renders the restore action on every row. */
  onRestore?: (id: string) => void;
  /** The checkpoint currently restoring; locks every other action. */
  restoringId?: string | null;
  /** Override the built-in empty state. */
  empty?: ReactNode;
};

/* ─────────────────────────────────────────────────────────
 * TIMELINE STORYBOARD
 *
 *  entrance  rows rise 8px one at a time, 60ms apart —
 *            history introduces itself newest first
 *  rest      one continuous hairline rail threads square
 *            markers (the StatusBadge vocabulary); the
 *            newest holds primary and wears a mono
 *            "current" tag, the past stays muted; each row
 *            speaks twice — label + timestamp, then one
 *            quiet mono line: sha · ■ snapshot · project
 *  engage    hovering or focusing a row wakes its restore
 *            action — it slides out from behind the row
 *            (8px, 200ms ease-out) as it fades in; the
 *            space is always reserved, the row itself
 *            never moves
 *  restore   the acting row holds: its marker breathes
 *            primary and the action shimmers "Restoring…";
 *            the rest of history recedes to half voice
 *            until the flight lands
 *  empty     EmptyState holds the space — history hasn't
 *            started, it isn't missing
 * ───────────────────────────────────────────────────────── */
const ROW_STAGGER_MS = 60;

/* Restore action visibility, one state at a time:
 * hidden (slid 8px behind the row) → revealed on row hover/focus →
 * held visible while restoring → fully absent while another row acts. */
const ACTION_BASE =
  "h-6 shrink-0 rounded-full border border-border/60 px-2.5 text-muted-foreground text-xs transition-[opacity,translate,color,border-color] duration-200 ease-out hover:border-border hover:bg-transparent hover:text-foreground active:scale-[0.98] motion-reduce:translate-x-0 motion-reduce:transition-none";
const ACTION_HIDDEN =
  "-translate-x-2 opacity-0 focus-visible:translate-x-0 focus-visible:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:translate-x-0 group-hover:opacity-100";
const ACTION_RESTORING = "translate-x-0 opacity-100";
const ACTION_LOCKED = "disabled:opacity-0";

const actionClasses = (isRestoring: boolean, locked: boolean) => {
  if (isRestoring) {
    return cn(ACTION_BASE, ACTION_RESTORING);
  }
  if (locked) {
    return cn(ACTION_BASE, ACTION_LOCKED);
  }

  return cn(ACTION_BASE, ACTION_HIDDEN);
};

const RISE =
  "fill-mode-backwards fade-in-0 slide-in-from-bottom-2 animate-in duration-500 motion-reduce:animate-none";

/** One quiet mono meta line: sha · ■ snapshot · project id. */
const MetaLine = ({ checkpoint }: { checkpoint: Checkpoint }) => {
  const parts: { key: string; node: ReactNode }[] = [];

  if (checkpoint.sha) {
    parts.push({ key: "sha", node: checkpoint.sha });
  }

  if (checkpoint.snapshot) {
    parts.push({
      key: "snapshot",
      node: (
        <span className="inline-flex items-center gap-1">
          <span aria-hidden="true" className="size-1 bg-primary" />
          snapshot
        </span>
      ),
    });
  }

  if (checkpoint.projectId) {
    parts.push({
      key: "project",
      node: (
        <span className="truncate" title={checkpoint.projectId}>
          {checkpoint.projectId}
        </span>
      ),
    });
  }

  if (parts.length === 0) {
    return null;
  }

  return (
    <p className="flex min-w-0 items-center gap-2 font-mono text-[10px] text-muted-foreground/70">
      {parts.map((part, index) => (
        <span className="flex min-w-0 items-center gap-2" key={part.key}>
          {index > 0 ? <span aria-hidden="true">·</span> : null}
          {part.node}
        </span>
      ))}
    </p>
  );
};

const CheckpointRow = ({
  checkpoint,
  index,
  isLatest,
  isRestoring,
  locked,
  onRestore,
}: {
  checkpoint: Checkpoint;
  index: number;
  isLatest: boolean;
  isRestoring: boolean;
  locked: boolean;
  onRestore?: (id: string) => void;
}) => (
  <li
    className={cn(
      "group relative flex items-start gap-3 pb-7 pl-6 transition-opacity duration-300 last:pb-0",
      locked && "opacity-50",
      RISE
    )}
    data-restoring={isRestoring || undefined}
    data-slot="checkpoint-row"
    style={{ animationDelay: `${index * ROW_STAGGER_MS}ms` }}
  >
    {/* The marker, punched on the continuous rail. */}
    <span
      aria-hidden="true"
      className={cn(
        "absolute top-[7px] left-[-2.5px] size-1.5 transition-colors duration-300",
        isLatest ? "bg-primary" : "bg-muted-foreground/50",
        isRestoring &&
          "neon-status-breathe bg-primary text-primary motion-reduce:animate-none"
      )}
      data-slot="checkpoint-marker"
    />

    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex items-baseline gap-2.5">
        <p
          className={cn(
            "truncate font-medium text-sm transition-colors duration-200",
            isLatest || isRestoring
              ? "text-foreground"
              : "text-foreground/80 group-focus-within:text-foreground group-hover:text-foreground"
          )}
          title={checkpoint.label}
        >
          {checkpoint.label}
        </p>
        {isLatest ? (
          <span className="shrink-0 font-mono text-[10px] text-primary">
            current
          </span>
        ) : null}
        <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground/70 tabular-nums">
          {checkpoint.createdAt}
        </span>
      </div>
      <MetaLine checkpoint={checkpoint} />
    </div>

    {onRestore ? (
      <Button
        className={actionClasses(isRestoring, locked)}
        disabled={locked}
        onClick={() => onRestore(checkpoint.id)}
        size="sm"
        variant="ghost"
      >
        {/* The shimmer needs a muted base (it can only brighten) and
            its own span (animate-in owns the animation shorthand). */}
        <span
          className="fade-in-0 animate-in duration-300"
          key={String(isRestoring)}
        >
          <span
            className={cn("block", {
              "shimmer shimmer-duration-2400": isRestoring,
            })}
          >
            {isRestoring ? "Restoring…" : "Restore"}
          </span>
        </span>
      </Button>
    ) : null}
  </li>
);

export const CheckpointTimeline = ({
  checkpoints,
  className,
  empty,
  onRestore,
  restoringId = null,
  ...props
}: CheckpointTimelineProps) => (
  <div
    className={cn("w-full", className)}
    data-slot="checkpoint-timeline"
    {...props}
  >
    {checkpoints.length === 0 ? (
      (empty ?? (
        <EmptyState
          description="Checkpoints capture your app and database together as the agent works."
          title="No checkpoints yet"
        />
      ))
    ) : (
      <ol className="relative flex flex-col">
        {/* One continuous rail behind every marker. */}
        <span
          aria-hidden="true"
          className="absolute top-2 bottom-3 left-0 w-px bg-border/60"
        />
        {checkpoints.map((checkpoint, index) => (
          <CheckpointRow
            checkpoint={checkpoint}
            index={index}
            isLatest={index === 0}
            isRestoring={restoringId === checkpoint.id}
            key={checkpoint.id}
            locked={restoringId !== null && restoringId !== checkpoint.id}
            onRestore={onRestore}
          />
        ))}
      </ol>
    )}
  </div>
);

export default CheckpointTimeline
