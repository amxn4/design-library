"use client"

import { ArrowDown01Icon, Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState, type ComponentProps, type ComponentProps as ComponentPropsEmptyState, type ReactNode, type ReactNode as ReactNodeEmptyState } from "react"
import { cn, cn as cnButton, cn as cnEmptyState, cn as cnSkeleton } from "@/lib/utils"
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

// ---- inlined from src/components/ui/skeleton.tsx ----
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cnSkeleton(
        "animate-[neon-skeleton-pulse_2.8s_cubic-bezier(0.4,0,0.2,1)_infinite] rounded-md bg-muted will-change-[opacity] motion-reduce:animate-none motion-reduce:opacity-80",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton };

/** The event's outcome, drawn from the house status vocabulary. */
export type ActivityStatus = "success" | "error" | "pending" | "info";

export interface ActivityEntry {
  id: string;
  status: ActivityStatus;
  /** One-line summary, e.g. "Provisioned production database". */
  title: string;
  /** Display-ready relative time, e.g. "2m ago". */
  timestamp: string;
  /** Who or what caused it, e.g. "agent" or a user name. */
  source?: string;
  /** Expandable long detail: an error message, request id, or result. */
  detail?: string;
  /** When set, renders an action (e.g. "Retry") that fires onAction. */
  actionLabel?: string;
}

/* Marker color per status; alive states breathe on the shared cadence. */
const MARKER: Record<ActivityStatus, string> = {
  error: "bg-destructive",
  info: "bg-muted-foreground/50",
  pending:
    "neon-status-breathe bg-current text-[var(--status-scaling)] motion-reduce:animate-none",
  success: "bg-primary",
};

const ROW_STAGGER_MS = 60;
const COPY_FLASH_MS = 1500;

/** Copies the detail text; the icon flashes a primary check. */
const CopyButton = ({ value }: { value: string }) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    setCopied(true);
    window.setTimeout(() => setCopied(false), COPY_FLASH_MS);

    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard unavailable; the check still flashes.
    }
  };

  return (
    <button
      aria-label={copied ? "Copied" : "Copy details"}
      className="absolute top-1 right-1 inline-flex size-6 items-center justify-center rounded-md text-muted-foreground/50 outline-none transition-colors hover:bg-muted/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
      onClick={copy}
      type="button"
    >
      <HugeiconsIcon
        className={cn("size-3 transition-colors", copied && "text-primary")}
        icon={copied ? Tick02Icon : Copy01Icon}
        strokeWidth={2}
      />
    </button>
  );
};
const RISE =
  "fill-mode-backwards fade-in-0 slide-in-from-bottom-2 animate-in duration-500 motion-reduce:animate-none";

const ActivityRow = ({
  entry,
  index,
  onAction,
}: {
  entry: ActivityEntry;
  index: number;
  onAction?: (entry: ActivityEntry) => void;
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <li
      className={cn(
        "group relative flex items-start gap-3 pb-6 pl-6 last:pb-0",
        RISE
      )}
      data-slot="activity-row"
      data-status={entry.status}
      style={{ animationDelay: `${index * ROW_STAGGER_MS}ms` }}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-[7px] left-[-2.5px] size-1.5 shrink-0",
          MARKER[entry.status]
        )}
        data-slot="activity-marker"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline gap-2.5">
          <p
            className="truncate font-medium text-foreground text-sm"
            title={entry.title}
          >
            {entry.title}
          </p>
          <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground/70 tabular-nums">
            {entry.timestamp}
          </span>
        </div>

        {entry.source ? (
          <p className="font-mono text-[10px] text-muted-foreground/70">
            {entry.source}
          </p>
        ) : null}

        {entry.detail ? (
          <div className="mt-0.5">
            <button
              aria-expanded={expanded}
              className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground/70 outline-none transition-colors hover:text-foreground focus-visible:text-foreground"
              onClick={() => setExpanded((current) => !current)}
              type="button"
            >
              <HugeiconsIcon
                className={cn(
                  "size-3 transition-transform duration-200",
                  expanded && "rotate-180"
                )}
                icon={ArrowDown01Icon}
                strokeWidth={2}
              />
              {expanded ? "Hide details" : "Details"}
            </button>
            {expanded ? (
              <div className="fade-in-0 slide-in-from-top-1 relative mt-1.5 animate-in rounded-md border border-border/60 bg-background duration-200 motion-reduce:animate-none">
                <CopyButton value={entry.detail} />
                <div className="max-h-44 overflow-auto whitespace-pre-wrap p-2.5 pr-9 font-mono text-[10px] text-muted-foreground leading-relaxed">
                  {entry.detail}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {entry.actionLabel && onAction ? (
          <div className="mt-0.5">
            <Button
              className="h-6 rounded-full border border-border/60 px-2.5 text-muted-foreground text-xs transition-colors hover:border-border hover:bg-transparent hover:text-foreground active:scale-[0.98]"
              onClick={() => onAction(entry)}
              size="sm"
              variant="ghost"
            >
              {entry.actionLabel}
            </Button>
          </div>
        ) : null}
      </div>
    </li>
  );
};

export type ActivityFeedProps = Omit<ComponentProps<"div">, "children"> & {
  /** Events, newest first. The top row reads as "now". */
  entries: ActivityEntry[];
  /** Card title. */
  label?: string;
  /** Fires when an entry's action is used. */
  onAction?: (entry: ActivityEntry) => void;
  /** Override the built-in empty state. */
  empty?: ReactNode;
  isLoading?: boolean;
  error?: Error | string | null;
};

const cardClassName =
  "flex w-full min-w-0 flex-col rounded-lg border border-border/60 bg-card p-4 shadow-none ring-0";

const Header = ({ label, count }: { label: string; count?: number }) => (
  <div className="flex items-center justify-between gap-3">
    <p className="font-medium text-foreground text-sm">{label}</p>
    {count === undefined ? null : (
      <span className="font-mono text-[10px] text-muted-foreground/60 tabular-nums">
        {count}
      </span>
    )}
  </div>
);

export const ActivityFeed = ({
  entries,
  label = "Activity",
  onAction,
  empty,
  isLoading = false,
  error = null,
  className,
  ...props
}: ActivityFeedProps) => {
  if (isLoading) {
    return (
      <div
        aria-busy="true"
        className={cn(cardClassName, className)}
        data-slot="activity-feed"
        {...props}
      >
        <Header label={label} />
        <div className="mt-4 space-y-4">
          <Skeleton aria-hidden="true" className="h-8 w-full" />
          <Skeleton aria-hidden="true" className="h-8 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    const message = typeof error === "string" ? error : error.message;

    return (
      <div
        className={cn(cardClassName, className)}
        data-slot="activity-feed"
        role="alert"
        {...props}
      >
        <Header label={label} />
        <p className="mt-3 flex items-baseline gap-2 text-sm">
          <span className="font-mono text-destructive text-xs">error</span>
          <span className="text-foreground">{message}</span>
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(cardClassName, className)}
      data-slot="activity-feed"
      {...props}
    >
      <Header count={entries.length} label={label} />

      {entries.length === 0 ? (
        <div className="mt-3">
          {empty ?? (
            <EmptyState
              description="System events land here as your app provisions, transfers, and runs."
              title="No activity yet"
            />
          )}
        </div>
      ) : (
        <ol className="relative mt-4 flex flex-col">
          <span
            aria-hidden="true"
            className="absolute top-2 bottom-3 left-0 w-px bg-border"
          />
          {entries.map((entry, index) => (
            <ActivityRow
              entry={entry}
              index={index}
              key={entry.id}
              onAction={onAction}
            />
          ))}
        </ol>
      )}
    </div>
  );
};

export default ActivityFeed
