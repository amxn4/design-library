"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import {
  Check,
  ChevronsUpDown,
  Clock,
  FileCode2,
  Folder,
  Globe,
  ListFilter,
  Loader2,
  Play,
} from "lucide-react";

/**
 * Merges conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * HTTP route definition displayed in the API routes column.
 */
export interface CustomLogicRouteItem {
  /** Unique identifier for the route item. */
  id: string;
  /** HTTP method label. */
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Endpoint path displayed in the top pill. */
  path: string;
  /** Folder segments rendered in the nested route tree. */
  folderSegments: string[];
  /** Handler filename at the leaf of the tree. */
  fileName: string;
  /** Status label shown when execution completes. */
  completedLabel: string;
}

/**
 * Event subscriber definition displayed in the event bus column.
 */
export interface CustomLogicEventItem {
  /** Unique identifier for the event item. */
  id: string;
  /** Event name displayed on the clickable trace chip. */
  name: string;
  /** Subscriber parent directory name. */
  folderName: string;
  /** Subscriber handler filename. */
  fileName: string;
}

/**
 * Recurrence cadence supported by the scheduled job column.
 */
export type CustomLogicFrequency = "Weekly" | "Daily";

/**
 * Initial schedule configuration for the scheduled job column.
 */
export interface CustomLogicScheduleConfig {
  /** Folder containing the job module. */
  folderName: string;
  /** Job filename. */
  fileName: string;
  /** Active recurrence frequency. */
  frequency: CustomLogicFrequency;
  /** Selected weekday keys (Mon, Tue, Wed, Thu, Fri, Sat, Sun). */
  days: string[];
  /** Hour in 24-hour format (0 to 23). */
  hour?: number;
  /** Minute (0 to 59). */
  minute?: number;
}

/**
 * Props for the CustomLogicBento component.
 */
export interface CustomLogicBentoProps {
  /** Small pill badge label above the section heading. */
  eyebrow?: string;
  /** Main centered section heading. */
  title?: string;
  /** Two-line supporting subtitle below the heading. */
  description?: string;
  /** Route items available in the API routes column. */
  routes?: CustomLogicRouteItem[];
  /** Event items available in the event subscribers column. */
  events?: CustomLogicEventItem[];
  /** Initial cron schedule configuration for the third column. */
  schedule?: CustomLogicScheduleConfig;
  /** Enables animated pulses along vertical traces. */
  animateSignals?: boolean;
  /** Additional Tailwind classes applied to the outer section. */
  className?: string;
  /** Callback fired when the API route pill or status pill is clicked. */
  onRunRoute?: (route: CustomLogicRouteItem, completed: boolean) => void;
  /** Callback fired when the event chip is cycled. */
  onSelectEvent?: (event: CustomLogicEventItem) => void;
  /** Callback fired when schedule frequency or weekdays change. */
  onScheduleChange?: (
    days: string[],
    frequency: CustomLogicFrequency,
    cron: string
  ) => void;
}

const DEFAULT_ROUTES: CustomLogicRouteItem[] = [
  {
    id: "products",
    method: "GET",
    path: "/store/products",
    folderSegments: ["api", "store", "products"],
    fileName: "route.ts",
    completedLabel: "200 OK",
  },
  {
    id: "orders",
    method: "POST",
    path: "/store/orders",
    folderSegments: ["api", "store", "orders"],
    fileName: "route.ts",
    completedLabel: "201 Created",
  },
];

const DEFAULT_EVENTS: CustomLogicEventItem[] = [
  {
    id: "order.created",
    name: "order.created",
    folderName: "subscribers",
    fileName: "my-event-handler.ts",
  },
  {
    id: "user.signup",
    name: "user.signup",
    folderName: "subscribers",
    fileName: "welcome-email.ts",
  },
  {
    id: "invoice.paid",
    name: "invoice.paid",
    folderName: "subscribers",
    fileName: "ledger-sync.ts",
  },
];

const DEFAULT_SCHEDULE: CustomLogicScheduleConfig = {
  folderName: "jobs",
  fileName: "sales-report.ts",
  frequency: "Weekly",
  days: ["Mon"],
  hour: 9,
  minute: 0,
};

interface WeekdayOption {
  key: string;
  short: string;
  label: string;
  cronIndex: number;
}

const WEEKDAYS: WeekdayOption[] = [
  { key: "Mon", short: "M", label: "Monday", cronIndex: 1 },
  { key: "Tue", short: "T", label: "Tuesday", cronIndex: 2 },
  { key: "Wed", short: "W", label: "Wednesday", cronIndex: 3 },
  { key: "Thu", short: "T", label: "Thursday", cronIndex: 4 },
  { key: "Fri", short: "F", label: "Friday", cronIndex: 5 },
  { key: "Sat", short: "S", label: "Saturday", cronIndex: 6 },
  { key: "Sun", short: "S", label: "Sunday", cronIndex: 0 },
];

function buildCronExpression(
  days: string[],
  frequency: CustomLogicFrequency,
  hour = 9,
  minute = 0
): string {
  if (frequency === "Daily") {
    return `${minute} ${hour} * * *`;
  }
  const indices = WEEKDAYS.filter((day) => days.includes(day.key))
    .map((day) => day.cronIndex)
    .sort((a, b) => a - b);
  const dow = indices.length > 0 ? indices.join(",") : "*";
  return `${minute} ${hour} * * ${dow}`;
}

interface DotStageCardProps {
  children: React.ReactNode;
}

function DotStageCard({ children }: DotStageCardProps) {
  const patternId = React.useId();

  return (
    <div className="relative h-[340px] w-full overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors duration-200 hover:border-foreground/20">
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full text-border"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={patternId}
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="8" cy="8" r="1" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
      <div className="relative z-10 flex h-full flex-col items-center justify-between">
        {children}
      </div>
    </div>
  );
}

interface PulseTraceProps {
  animate: boolean;
  pulseKey: number;
  heightClass?: string;
}

function PulseTrace({
  animate,
  pulseKey,
  heightClass = "h-6",
}: PulseTraceProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative mx-auto w-px bg-border", heightClass)}
    >
      {animate && (
        <motion.span
          key={pulseKey}
          className="absolute -left-[2.5px] top-0 h-1.5 w-1.5 rounded-full bg-primary"
          initial={{ y: 0, opacity: 0.25 }}
          animate={{ y: [0, 16], opacity: [0.3, 1, 0.2] }}
          transition={{
            duration: 1.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
    </div>
  );
}

interface StatusPillButtonProps {
  active: boolean;
  activeLabel: string;
  idleLabel: string;
  onClick: () => void;
  ariaLabel: string;
}

function StatusPillButton({
  active,
  activeLabel,
  idleLabel,
  onClick,
  ariaLabel,
}: StatusPillButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-sm transition-colors",
        active
          ? "border-primary/40 bg-background text-foreground"
          : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
        FOCUS_RING
      )}
    >
      {active ? (
        <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
      ) : (
        <Loader2
          className="h-3.5 w-3.5 animate-spin text-muted-foreground"
          aria-hidden="true"
        />
      )}
      <span className="font-mono text-[11px]">
        {active ? activeLabel : idleLabel}
      </span>
    </button>
  );
}

/**
 * Three-column bento section for API routes, event subscribers, and scheduled cron jobs.
 */
export function CustomLogicBento({
  eyebrow = "Custom logic",
  title = "API routes, subscribers, and scheduled jobs",
  description = "Trigger workflows and run backend logic with file-based API routes, event subscribers, and cron schedules.",
  routes = DEFAULT_ROUTES,
  events = DEFAULT_EVENTS,
  schedule = DEFAULT_SCHEDULE,
  animateSignals = true,
  className,
  onRunRoute,
  onSelectEvent,
  onScheduleChange,
}: CustomLogicBentoProps) {
  const safeRoutes = routes.length > 0 ? routes : DEFAULT_ROUTES;
  const safeEvents = events.length > 0 ? events : DEFAULT_EVENTS;

  const [routeIndex, setRouteIndex] = React.useState(0);
  const [routeCompleted, setRouteCompleted] = React.useState(false);
  const [routePulseKey, setRoutePulseKey] = React.useState(0);

  const [eventIndex, setEventIndex] = React.useState(0);
  const [eventCompleted, setEventCompleted] = React.useState(false);
  const [eventPulseKey, setEventPulseKey] = React.useState(0);

  const [frequency, setFrequency] = React.useState<CustomLogicFrequency>(
    schedule.frequency
  );
  const [selectedDays, setSelectedDays] = React.useState<string[]>(
    schedule.days.length > 0 ? schedule.days : ["Mon"]
  );
  const [jobCompleted, setJobCompleted] = React.useState(false);
  const [jobPulseKey, setJobPulseKey] = React.useState(0);

  const activeRoute = safeRoutes[routeIndex % safeRoutes.length];
  const activeEvent = safeEvents[eventIndex % safeEvents.length];
  const cronExpression = buildCronExpression(
    selectedDays,
    frequency,
    schedule.hour ?? 9,
    schedule.minute ?? 0
  );

  const handleCycleRoute = () => {
    const nextIndex = (routeIndex + 1) % safeRoutes.length;
    setRouteIndex(nextIndex);
    setRouteCompleted(false);
    setRoutePulseKey((prev) => prev + 1);
  };

  const handleToggleRouteStatus = () => {
    const nextCompleted = !routeCompleted;
    setRouteCompleted(nextCompleted);
    setRoutePulseKey((prev) => prev + 1);
    onRunRoute?.(activeRoute, nextCompleted);
  };

  const handleCycleEvent = () => {
    const nextIndex = (eventIndex + 1) % safeEvents.length;
    const nextEvent = safeEvents[nextIndex];
    setEventIndex(nextIndex);
    setEventCompleted(true);
    setEventPulseKey((prev) => prev + 1);
    onSelectEvent?.(nextEvent);
  };

  const handleToggleFrequency = () => {
    const nextFrequency: CustomLogicFrequency =
      frequency === "Weekly" ? "Daily" : "Weekly";
    setFrequency(nextFrequency);
    setJobPulseKey((prev) => prev + 1);
    const nextCron = buildCronExpression(
      selectedDays,
      nextFrequency,
      schedule.hour ?? 9,
      schedule.minute ?? 0
    );
    onScheduleChange?.(selectedDays, nextFrequency, nextCron);
  };

  const handleToggleDay = (dayKey: string) => {
    const nextDays = selectedDays.includes(dayKey)
      ? selectedDays.length > 1
        ? selectedDays.filter((item) => item !== dayKey)
        : selectedDays
      : [...selectedDays, dayKey];
    setFrequency("Weekly");
    setSelectedDays(nextDays);
    setJobPulseKey((prev) => prev + 1);
    const nextCron = buildCronExpression(
      nextDays,
      "Weekly",
      schedule.hour ?? 9,
      schedule.minute ?? 0
    );
    onScheduleChange?.(nextDays, "Weekly", nextCron);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        className={cn(
          "mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8",
          className
        )}
      >
        <div className="mx-auto mb-10 max-w-3xl space-y-3 text-center">
          <div className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            {eyebrow}
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h2>
          <p className="mx-auto max-w-xl text-base leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Column 1: API Routes */}
          <article className="flex flex-col gap-5">
            <DotStageCard>
              <button
                type="button"
                onClick={handleCycleRoute}
                aria-label={`Active route ${activeRoute.method} ${activeRoute.path}. Click to switch route.`}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs shadow-sm transition-colors hover:border-foreground/30",
                  FOCUS_RING
                )}
              >
                <Globe
                  className="h-3.5 w-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="font-mono text-[11px] text-foreground">
                  {activeRoute.path}
                </span>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-medium text-primary">
                  {activeRoute.method}
                </span>
              </button>

              <div className="flex w-full flex-col items-center">
                <div
                  aria-hidden="true"
                  className="relative flex h-6 w-px justify-center bg-border"
                >
                  <div className="pointer-events-none absolute -top-2 h-10 w-24 rounded-full bg-primary/10 blur-xl" />
                </div>

                <div className="w-full max-w-[264px] divide-y divide-border overflow-hidden rounded-xl border border-border bg-background shadow-sm">
                  {activeRoute.folderSegments.map((segment, idx) => (
                    <div
                      key={segment}
                      style={{ paddingLeft: `${12 + idx * 14}px` }}
                      className="flex items-center gap-2 py-2 pr-3 font-mono text-[11px] text-muted-foreground"
                    >
                      <Folder className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{segment}</span>
                    </div>
                  ))}
                  <div
                    style={{
                      paddingLeft: `${12 + activeRoute.folderSegments.length * 14}px`,
                    }}
                    className="flex items-center gap-2 py-2 pr-3 font-mono text-[11px] font-medium text-foreground"
                  >
                    <FileCode2
                      className="h-3.5 w-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="truncate">{activeRoute.fileName}</span>
                  </div>
                </div>

                <PulseTrace
                  animate={animateSignals}
                  pulseKey={routePulseKey}
                  heightClass="h-6"
                />
              </div>

              <StatusPillButton
                active={routeCompleted}
                activeLabel={activeRoute.completedLabel}
                idleLabel="Executing..."
                onClick={handleToggleRouteStatus}
                ariaLabel={`Toggle route execution state for ${activeRoute.path}`}
              />
            </DotStageCard>

            <div className="space-y-1.5 px-1">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Add endpoints with API routes
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Expose HTTP endpoints in your application that run as requests
                arrive. Use API routes to execute custom logic and trigger
                workflows.
              </p>
            </div>
          </article>

          {/* Column 2: Event Subscribers */}
          <article className="flex flex-col gap-5">
            <DotStageCard>
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground shadow-sm">
                <ListFilter
                  className="h-3.5 w-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
                <span>EventBus</span>
              </div>

              <div className="flex w-full flex-col items-center">
                <div className="relative flex flex-col items-center py-1">
                  <div
                    aria-hidden="true"
                    className="h-4 w-px bg-border"
                  />
                  <button
                    type="button"
                    onClick={handleCycleEvent}
                    aria-label={`Selected event ${activeEvent.name}. Click to cycle event.`}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 font-mono text-[11px] text-foreground shadow-sm transition-colors hover:border-foreground/30",
                      FOCUS_RING
                    )}
                  >
                    <Play
                      className="h-3 w-3 text-primary"
                      aria-hidden="true"
                    />
                    <span>{activeEvent.name}</span>
                  </button>
                  <div
                    aria-hidden="true"
                    className="h-4 w-px bg-border"
                  />
                </div>

                <div className="w-full max-w-[264px] divide-y divide-border overflow-hidden rounded-xl border border-border bg-background shadow-sm">
                  <div className="flex items-center gap-2 px-3 py-2 font-mono text-[11px] text-muted-foreground">
                    <Folder className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{activeEvent.folderName}</span>
                  </div>
                  <div className="flex items-center gap-2 py-2 pl-7 pr-3 font-mono text-[11px] font-medium text-foreground">
                    <FileCode2
                      className="h-3.5 w-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="truncate">{activeEvent.fileName}</span>
                  </div>
                </div>

                <PulseTrace
                  animate={animateSignals}
                  pulseKey={eventPulseKey}
                  heightClass="h-7"
                />
              </div>

              <StatusPillButton
                active={eventCompleted}
                activeLabel="Processed"
                idleLabel="Executing..."
                onClick={() => {
                  setEventCompleted((prev) => !prev);
                  setEventPulseKey((prev) => prev + 1);
                }}
                ariaLabel={`Toggle subscriber status for ${activeEvent.name}`}
              />
            </DotStageCard>

            <div className="space-y-1.5 px-1">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                React to events across your stack
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Use subscribers to run actions every time an order is created, a
                user signs up, or an invoice clears without blocking client
                requests.
              </p>
            </div>
          </article>

          {/* Column 3: Scheduled Jobs */}
          <article className="flex flex-col gap-5">
            <DotStageCard>
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground shadow-sm">
                <Clock
                  className="h-3.5 w-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="font-mono text-[11px] tabular-nums">
                  {cronExpression}
                </span>
              </div>

              <div className="flex w-full flex-col items-center">
                <div aria-hidden="true" className="h-2.5 w-px bg-border" />

                <div className="w-full max-w-[264px] space-y-2.5 rounded-xl border border-border bg-background p-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-muted-foreground">Frequency:</span>
                    <button
                      type="button"
                      onClick={handleToggleFrequency}
                      aria-label={`Frequency ${frequency}. Click to switch between Weekly and Daily.`}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted",
                        FOCUS_RING
                      )}
                    >
                      <span>{frequency}</span>
                      <ChevronsUpDown
                        className="h-3 w-3 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-muted-foreground">Every</span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-foreground">
                        1
                      </span>
                      <span className="text-muted-foreground">
                        {frequency === "Weekly" ? "Week" : "Day"}
                      </span>
                    </div>
                  </div>

                  <div
                    role="group"
                    aria-label="Scheduled weekdays"
                    className="grid grid-cols-7 gap-1"
                  >
                    {WEEKDAYS.map((day) => {
                      const isActive =
                        frequency === "Daily" || selectedDays.includes(day.key);
                      return (
                        <button
                          key={day.key}
                          type="button"
                          onClick={() => handleToggleDay(day.key)}
                          aria-pressed={isActive}
                          aria-label={day.label}
                          className={cn(
                            "flex h-7 items-center justify-center rounded-lg border text-[11px] font-medium transition-colors",
                            isActive
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                            FOCUS_RING
                          )}
                        >
                          {day.short}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div aria-hidden="true" className="h-2.5 w-px bg-border" />

                <div className="w-full max-w-[264px] divide-y divide-border overflow-hidden rounded-xl border border-border bg-background shadow-sm">
                  <div className="flex items-center gap-2 px-3 py-1.5 font-mono text-[11px] text-muted-foreground">
                    <Folder className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{schedule.folderName}</span>
                  </div>
                  <div className="flex items-center gap-2 py-1.5 pl-7 pr-3 font-mono text-[11px] font-medium text-foreground">
                    <FileCode2
                      className="h-3.5 w-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="truncate">{schedule.fileName}</span>
                  </div>
                </div>

                <PulseTrace
                  animate={animateSignals}
                  pulseKey={jobPulseKey}
                  heightClass="h-3.5"
                />
              </div>

              <StatusPillButton
                active={jobCompleted}
                activeLabel="Scheduled"
                idleLabel="Executing..."
                onClick={() => {
                  setJobCompleted((prev) => !prev);
                  setJobPulseKey((prev) => prev + 1);
                }}
                ariaLabel="Toggle scheduled job status"
              />
            </DotStageCard>

            <div className="space-y-1.5 px-1">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Run scheduled jobs automatically
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Send a weekly sales report every Monday morning or run an
                inventory audit each night. Cron jobs execute tasks on a fixed
                schedule.
              </p>
            </div>
          </article>
        </div>
      </section>
    </MotionConfig>
  );
}

export default CustomLogicBento;
