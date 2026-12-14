"use client"

import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { type ComponentProps, type ComponentProps as ComponentPropsStatusBadge, type ReactNode } from "react"
import { cn, cn as cnStatusBadge } from "@/lib/utils"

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

export type AppCardProps = Omit<ComponentProps<"a">, "children"> & {
  /** App name, shown in mono. */
  name: string;
  /** Lifecycle state, rendered as a StatusBadge. */
  status: AppStatus;
  /** Billing plan, rendered as a PlanBadge. */
  plan?: AppPlan;
  /** One-line summary of what the app does. */
  description?: string;
  /** Last activity, already formatted, e.g. "2h ago". */
  updatedAt?: string;
  /**
   * Status-colored grain rising from the bottom edge. Pass a ReactNode
   * (e.g. a Paper Shaders GrainGradient) to replace the built-in CSS grain
   * inside the same positioned, status-tinted slot.
   */
  wash?: boolean | ReactNode;
};

/** Wash tint per status: color only ever comes from the vocabulary. */
const STATUS_WASH: Record<AppStatus, string> = {
  error: "text-destructive",
  provisioning: "text-primary",
  ready: "text-primary",
  stopped: "text-muted-foreground",
};

/* ─────────────────────────────────────────────────────────
 * The dashboard grid card, on MetricCard's shell: hairline
 * border warming on hover with a neon underline sweeping in
 * under the name (transform-only, no layout shift). The
 * corner arrow inks in alongside; the status vocabulary
 * anchors the foot with the timestamp opposite. The whole
 * card is one link.
 * ───────────────────────────────────────────────────────── */
export const AppCard = ({
  className,
  description,
  name,
  plan,
  status,
  updatedAt,
  wash = true,
  ...props
}: AppCardProps) => (
  <a
    className={cn(
      "group relative isolate flex min-h-[128px] cursor-pointer select-none flex-col overflow-hidden rounded-lg border border-border/60 bg-card p-4 no-underline shadow-none ring-0 transition-colors hover:border-border focus-visible:border-primary focus-visible:outline-none",
      className
    )}
    data-slot="app-card"
    data-status={status}
    {...props}
  >
    {wash === true ? (
      <div
        aria-hidden="true"
        className={cn(
          "neon-card-wash -z-10 pointer-events-none absolute inset-x-0 bottom-0 h-24 opacity-[0.07] transition-opacity duration-500 group-hover:opacity-[0.22]",
          STATUS_WASH[status]
        )}
      />
    ) : null}
    {wash && wash !== true ? (
      <div
        aria-hidden="true"
        className={cn(
          "-z-10 pointer-events-none absolute inset-x-0 bottom-0 h-24 overflow-hidden",
          STATUS_WASH[status]
        )}
        data-slot="app-card-wash"
      >
        {wash}
      </div>
    ) : null}
    <div className="flex items-center gap-1.5">
      <p
        title={name}
        className="relative min-w-0 truncate font-mono font-semibold text-foreground text-sm after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 after:ease-out group-hover:after:scale-x-100 motion-reduce:after:transition-none"
      >
        {name}
      </p>
      <HugeiconsIcon
        aria-hidden="true"
        icon={ArrowUpRight01Icon}
        strokeWidth={2}
        className="size-3.5 shrink-0 text-muted-foreground/40 transition-colors group-hover:text-foreground"
      />
    </div>
    {description ? (
      <p className="mt-1.5 line-clamp-2 max-w-[48ch] text-pretty text-muted-foreground/80 text-xs leading-5">
        {description}
      </p>
    ) : null}
    <div className="mt-auto flex items-center gap-1.5 pt-4">
      <StatusBadge status={status} />
      {plan ? <PlanBadge plan={plan} /> : null}
      {updatedAt ? (
        <span className="ml-auto whitespace-nowrap font-mono text-[10px] text-muted-foreground/70 tabular-nums">
          {updatedAt}
        </span>
      ) : null}
    </div>
  </a>
);

export default AppCard
