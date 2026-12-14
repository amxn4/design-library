"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Clock,
  Database,
  FileCode2,
  Folder,
  Layers,
  Play,
  Radio,
  ShieldCheck,
} from "lucide-react";

/**
 * Combines conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * HTTP route definition rendered in the API routes card.
 */
export interface WorkflowRouteItem {
  /** Unique identifier for the route item. */
  id: string;
  /** HTTP method label such as GET or POST. */
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Endpoint path displayed on the route selector pill. */
  path: string;
  /** Folder segments rendered in the nested route tree. */
  folderSegments: string[];
  /** Handler filename at the leaf of the folder tree. */
  fileName: string;
  /** Response status and latency summary text. */
  statusText: string;
  /** Simulated response time in milliseconds. */
  latencyMs: number;
}

/**
 * Domain event and target subscriber mapping for the event bus card.
 */
export interface WorkflowEventItem {
  /** Unique identifier for the event item. */
  id: string;
  /** Event topic name displayed on the chip. */
  label: string;
  /** Target subscriber handler file path. */
  subscriberFile: string;
  /** Queue channel label shown beside the EventBus pill. */
  queueName?: string;
  /** Delivery rate label shown inside the subscriber card. */
  throughput?: string;
}

/**
 * Cadence options supported by the scheduled job card.
 */
export type WorkflowScheduleFrequency = "Daily" | "Weekly";

/**
 * Configuration for the interactive cron schedule card.
 */
export interface WorkflowScheduleConfig {
  /** Path to the scheduled task module. */
  jobFile: string;
  /** Active recurrence frequency. */
  frequency: WorkflowScheduleFrequency;
  /** Selected weekday keys (Mon, Tue, Wed, Thu, Fri, Sat, Sun). */
  days: string[];
  /** Scheduled hour in 24-hour format (0 to 23). */
  hour?: number;
  /** Scheduled minute (0 to 59). */
  minute?: number;
  /** Status label displayed on the job node pill. */
  statusLabel?: string;
}

/**
 * Single summary row shown in the SQL explorer table preview.
 */
export interface WorkflowQueryRow {
  /** Row key or group label. */
  label: string;
  /** Formatted metric value. */
  value: string;
  /** Optional relative change indicator. */
  delta?: string;
}

/**
 * Saved SQL query preset rendered in the data explorer card.
 */
export interface WorkflowQueryPreset {
  /** Unique identifier for the query preset. */
  id: string;
  /** Human-readable preset title. */
  name: string;
  /** Compact SQL query preview text. */
  sqlSnippet: string;
  /** Six bar heights expressed as percentages from 0 to 100. */
  bars: number[];
  /** Tabular preview rows displayed under the bar chart. */
  rows: WorkflowQueryRow[];
  /** Execution duration in milliseconds. */
  durationMs: number;
}

/**
 * Key performance indicator rendered in the metrics and guardrails card.
 */
export interface WorkflowMetricItem {
  /** Unique identifier for the metric tile. */
  id: string;
  /** Primary numeric figure formatted for tabular display. */
  value: string;
  /** Short metric label shown below the figure. */
  label: string;
}

/**
 * Toggleable compliance or runtime guardrail item.
 */
export interface WorkflowGuardrailItem {
  /** Unique identifier for the guardrail control. */
  id: string;
  /** Display name of the guardrail check. */
  label: string;
  /** Initial active state of the guardrail. */
  active: boolean;
}

/**
 * Props for the WorkflowBentoGrid component.
 */
export interface WorkflowBentoGridProps {
  /** Small eyebrow badge text above the main heading. */
  eyebrow?: string;
  /** Main centered section heading. */
  title?: string;
  /** Supporting section description below the heading. */
  description?: string;
  /** Route items displayed in the API routes card. */
  routes?: WorkflowRouteItem[];
  /** Event items displayed in the event subscribers card. */
  events?: WorkflowEventItem[];
  /** Initial cron configuration for the scheduled jobs card. */
  schedule?: WorkflowScheduleConfig;
  /** Saved query presets displayed in the SQL explorer card. */
  queries?: WorkflowQueryPreset[];
  /** KPI tiles displayed in the latency and guardrails card. */
  metrics?: WorkflowMetricItem[];
  /** Toggleable guardrail controls displayed in the fifth card. */
  guardrails?: WorkflowGuardrailItem[];
  /** Route identifier selected on initial render. */
  defaultRouteId?: string;
  /** Event identifier selected on initial render. */
  defaultEventId?: string;
  /** Query preset identifier selected on initial render. */
  defaultQueryId?: string;
  /** Enables animated signal pulses along route and event connectors. */
  animateSignals?: boolean;
  /** Additional class names applied to the outer section element. */
  className?: string;
  /** Callback invoked when the Run button in the routes card is clicked. */
  onRunRoute?: (route: WorkflowRouteItem) => void;
  /** Callback invoked when an event chip is selected. */
  onSelectEvent?: (event: WorkflowEventItem) => void;
  /** Callback invoked when selected weekdays or frequency change. */
  onScheduleChange?: (
    days: string[],
    frequency: WorkflowScheduleFrequency
  ) => void;
  /** Callback invoked when a query is selected or Run SQL is clicked. */
  onRunQuery?: (query: WorkflowQueryPreset) => void;
  /** Callback invoked when a guardrail toggle changes state. */
  onToggleGuardrail?: (
    guardrail: WorkflowGuardrailItem,
    active: boolean
  ) => void;
}

const DEFAULT_ROUTES: WorkflowRouteItem[] = [
  {
    id: "products",
    method: "GET",
    path: "/store/products",
    folderSegments: ["api", "store", "products"],
    fileName: "route.ts",
    statusText: "200 OK · 12ms",
    latencyMs: 12,
  },
  {
    id: "orders",
    method: "POST",
    path: "/orders",
    folderSegments: ["api", "orders"],
    fileName: "route.ts",
    statusText: "201 Created · 18ms",
    latencyMs: 18,
  },
];

const DEFAULT_EVENTS: WorkflowEventItem[] = [
  {
    id: "order.created",
    label: "order.created",
    subscriberFile: "subscribers/order-handler.ts",
    queueName: "orders.q",
    throughput: "140/s",
  },
  {
    id: "user.signup",
    label: "user.signup",
    subscriberFile: "subscribers/welcome-mail.ts",
    queueName: "users.q",
    throughput: "64/s",
  },
  {
    id: "invoice.paid",
    label: "invoice.paid",
    subscriberFile: "subscribers/ledger-sync.ts",
    queueName: "billing.q",
    throughput: "92/s",
  },
];

const DEFAULT_SCHEDULE: WorkflowScheduleConfig = {
  jobFile: "jobs/sales-report.ts",
  frequency: "Weekly",
  days: ["Mon"],
  hour: 9,
  minute: 0,
  statusLabel: "Scheduled",
};

const DEFAULT_QUERIES: WorkflowQueryPreset[] = [
  {
    id: "accounts",
    name: "Active accounts",
    sqlSnippet: "SELECT tier, count(*) FROM accounts",
    bars: [38, 54, 48, 72, 66, 94],
    rows: [
      { label: "pro_team", value: "1,420", delta: "+12%" },
      { label: "enterprise", value: "318", delta: "+8%" },
    ],
    durationMs: 14,
  },
  {
    id: "retention",
    name: "Cohort retention",
    sqlSnippet: "SELECT week, pct FROM cohorts",
    bars: [92, 84, 78, 74, 70, 68],
    rows: [
      { label: "week_04", value: "74.2%", delta: "+3.1%" },
      { label: "week_08", value: "68.0%", delta: "+1.8%" },
    ],
    durationMs: 19,
  },
  {
    id: "retries",
    name: "Billing retries",
    sqlSnippet: "SELECT status, total FROM retries",
    bars: [65, 42, 30, 24, 18, 12],
    rows: [
      { label: "recovered", value: "91.4%", delta: "+5.4%" },
      { label: "pending", value: "19", delta: "-41%" },
    ],
    durationMs: 11,
  },
];

const DEFAULT_METRICS: WorkflowMetricItem[] = [
  { id: "cost", value: "76%", label: "Cost cut" },
  { id: "runs", value: "91%", label: "Faster runs" },
  { id: "latency", value: "14ms", label: "p95 latency" },
];

const DEFAULT_GUARDRAILS: WorkflowGuardrailItem[] = [
  { id: "soc2", label: "SOC 2", active: true },
  { id: "gdpr", label: "GDPR", active: true },
  { id: "sso", label: "SSO", active: true },
  { id: "audit", label: "Audit log", active: true },
];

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
  frequency: WorkflowScheduleFrequency,
  hour = 9,
  minute = 0
): string {
  if (frequency === "Daily") {
    return `${minute} ${hour} * * *`;
  }
  const indices = WEEKDAYS.filter((d) => days.includes(d.key)).map(
    (d) => d.cronIndex
  );
  if (indices.length === 0) {
    return `${minute} ${hour} * * -`;
  }
  return `${minute} ${hour} * * ${indices.join(",")}`;
}

interface BentoCardShellProps {
  title: string;
  description: string;
  className?: string;
  children: React.ReactNode;
}

function BentoCardShell({
  title,
  description,
  className,
  children,
}: BentoCardShellProps) {
  const patternId = React.useId();

  return (
    <article
      className={cn(
        "rounded-2xl border border-border bg-card text-card-foreground p-6 flex flex-col justify-between gap-5 transition-colors duration-200 hover:border-foreground/20",
        className
      )}
    >
      <div className="relative overflow-hidden rounded-xl border border-border/80 bg-muted/35 p-4 h-64">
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
        <div className="relative z-10 flex h-full flex-col justify-between">
          {children}
        </div>
      </div>
      <div className="space-y-1.5">
        <h3 className="text-base font-semibold tracking-tight text-foreground">
          {title}
        </h3>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>
    </article>
  );
}

interface SignalTrackProps {
  animate: boolean;
  pulseKey: number;
  heightClass?: string;
}

function SignalTrack({
  animate,
  pulseKey,
  heightClass = "h-5",
}: SignalTrackProps) {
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
          animate={{ y: [0, 14], opacity: [0.35, 1, 0.2] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
    </div>
  );
}

/**
 * Five-card architectural bento grid with interactive route, event, cron, SQL, and guardrail stages.
 */
export function WorkflowBentoGrid({
  eyebrow = "Platform architecture",
  title = "Routes, events, and scheduled jobs",
  description = "Wire HTTP endpoints, background subscribers, cron schedules, SQL checks, and audit guardrails in one layout.",
  routes = DEFAULT_ROUTES,
  events = DEFAULT_EVENTS,
  schedule = DEFAULT_SCHEDULE,
  queries = DEFAULT_QUERIES,
  metrics = DEFAULT_METRICS,
  guardrails = DEFAULT_GUARDRAILS,
  defaultRouteId = "products",
  defaultEventId = "order.created",
  defaultQueryId = "accounts",
  animateSignals = true,
  className,
  onRunRoute,
  onSelectEvent,
  onScheduleChange,
  onRunQuery,
  onToggleGuardrail,
}: WorkflowBentoGridProps) {
  const safeRoutes = routes.length > 0 ? routes : DEFAULT_ROUTES;
  const safeEvents = events.length > 0 ? events : DEFAULT_EVENTS;
  const safeQueries = queries.length > 0 ? queries : DEFAULT_QUERIES;
  const safeMetrics = metrics.length > 0 ? metrics : DEFAULT_METRICS;
  const safeGuardrails =
    guardrails.length > 0 ? guardrails : DEFAULT_GUARDRAILS;

  const [activeRouteId, setActiveRouteId] = React.useState<string>(
    () =>
      safeRoutes.find((r) => r.id === defaultRouteId)?.id ?? safeRoutes[0].id
  );
  const [routePulseKey, setRoutePulseKey] = React.useState(0);
  const [isRunningRoute, setIsRunningRoute] = React.useState(false);

  const [activeEventId, setActiveEventId] = React.useState<string>(
    () =>
      safeEvents.find((e) => e.id === defaultEventId)?.id ?? safeEvents[0].id
  );
  const [eventPulseKey, setEventPulseKey] = React.useState(0);

  const [frequency, setFrequency] = React.useState<WorkflowScheduleFrequency>(
    schedule.frequency
  );
  const [selectedDays, setSelectedDays] = React.useState<string[]>(
    schedule.days
  );

  const [activeQueryId, setActiveQueryId] = React.useState<string>(
    () =>
      safeQueries.find((q) => q.id === defaultQueryId)?.id ?? safeQueries[0].id
  );
  const [queryRunCount, setQueryRunCount] = React.useState(0);

  const [guardrailState, setGuardrailState] = React.useState<
    Record<string, boolean>
  >(() =>
    Object.fromEntries(safeGuardrails.map((item) => [item.id, item.active]))
  );

  React.useEffect(() => {
    if (safeRoutes.some((r) => r.id === defaultRouteId)) {
      setActiveRouteId(defaultRouteId);
    }
  }, [defaultRouteId, safeRoutes]);

  React.useEffect(() => {
    if (safeEvents.some((e) => e.id === defaultEventId)) {
      setActiveEventId(defaultEventId);
    }
  }, [defaultEventId, safeEvents]);

  React.useEffect(() => {
    if (safeQueries.some((q) => q.id === defaultQueryId)) {
      setActiveQueryId(defaultQueryId);
    }
  }, [defaultQueryId, safeQueries]);

  React.useEffect(() => {
    setFrequency(schedule.frequency);
    setSelectedDays(schedule.days);
  }, [schedule.frequency, schedule.days]);

  React.useEffect(() => {
    setGuardrailState(
      Object.fromEntries(safeGuardrails.map((item) => [item.id, item.active]))
    );
  }, [safeGuardrails]);

  React.useEffect(() => {
    if (!isRunningRoute) return;
    const timer = window.setTimeout(() => {
      setIsRunningRoute(false);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [isRunningRoute]);

  const activeRoute =
    safeRoutes.find((r) => r.id === activeRouteId) ?? safeRoutes[0];
  const activeEvent =
    safeEvents.find((e) => e.id === activeEventId) ?? safeEvents[0];
  const activeQuery =
    safeQueries.find((q) => q.id === activeQueryId) ?? safeQueries[0];

  const handleSelectRoute = (route: WorkflowRouteItem) => {
    setActiveRouteId(route.id);
    setRoutePulseKey((prev) => prev + 1);
  };

  const handleRunRoute = () => {
    setIsRunningRoute(true);
    setRoutePulseKey((prev) => prev + 1);
    onRunRoute?.(activeRoute);
  };

  const handleSelectEvent = (event: WorkflowEventItem) => {
    setActiveEventId(event.id);
    setEventPulseKey((prev) => prev + 1);
    onSelectEvent?.(event);
  };

  const handleFrequencyChange = (nextFrequency: WorkflowScheduleFrequency) => {
    setFrequency(nextFrequency);
    const nextDays =
      nextFrequency === "Weekly" && selectedDays.length === 0
        ? ["Mon"]
        : selectedDays;
    if (nextDays !== selectedDays) {
      setSelectedDays(nextDays);
    }
    onScheduleChange?.(nextDays, nextFrequency);
  };

  const handleToggleDay = (dayKey: string) => {
    let nextDays: string[];
    let nextFrequency = frequency;
    if (frequency === "Daily") {
      nextFrequency = "Weekly";
      nextDays = [dayKey];
    } else if (selectedDays.includes(dayKey)) {
      nextDays = selectedDays.filter((d) => d !== dayKey);
    } else {
      nextDays = [...selectedDays, dayKey];
    }
    setFrequency(nextFrequency);
    setSelectedDays(nextDays);
    onScheduleChange?.(nextDays, nextFrequency);
  };

  const handleSelectQuery = (query: WorkflowQueryPreset) => {
    setActiveQueryId(query.id);
    onRunQuery?.(query);
  };

  const handleRunActiveQuery = () => {
    setQueryRunCount((prev) => prev + 1);
    onRunQuery?.(activeQuery);
  };

  const handleToggleGuardrail = (item: WorkflowGuardrailItem) => {
    const current = guardrailState[item.id] ?? item.active;
    const nextActive = !current;
    setGuardrailState((prev) => ({ ...prev, [item.id]: nextActive }));
    onToggleGuardrail?.(item, nextActive);
  };

  const cronExpression = buildCronExpression(
    selectedDays,
    frequency,
    schedule.hour ?? 9,
    schedule.minute ?? 0
  );
  const isSchedulePaused = frequency === "Weekly" && selectedDays.length === 0;
  const scheduleStatus = isSchedulePaused
    ? "Paused"
    : (schedule.statusLabel ?? "Scheduled");

  const activeGuardrailCount = safeGuardrails.filter(
    (item) => guardrailState[item.id] ?? item.active
  ).length;

  const peakBar = Math.max(...activeQuery.bars, 1);

  return (
    <MotionConfig reducedMotion="user">
      <section
        className={cn(
          "w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16",
          className
        )}
      >
        <header className="mb-10 text-center space-y-3">
          {eyebrow && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>{eyebrow}</span>
            </div>
          )}
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          {description && (
            <p className="max-w-2xl mx-auto text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          )}
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
          {/* Card 1: API Routes */}
          <BentoCardShell
            className="md:col-span-1 lg:col-span-2"
            title="File-based API routes"
            description="Map folder paths directly to HTTP handlers with instant request checks."
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {safeRoutes.map((route) => {
                const isSelected = route.id === activeRoute.id;
                return (
                  <button
                    key={route.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectRoute(route)}
                    className={cn(
                      "rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors",
                      FOCUS_RING,
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {route.method} {route.path}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-border bg-background shadow-sm p-3 space-y-1">
              {activeRoute.folderSegments.map((segment, index) => (
                <div
                  key={`${activeRoute.id}-${segment}-${index}`}
                  className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground"
                  style={{ paddingLeft: `${index * 12}px` }}
                >
                  <Folder className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{segment}</span>
                </div>
              ))}
              <div
                className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-foreground"
                style={{
                  paddingLeft: `${activeRoute.folderSegments.length * 12}px`,
                }}
              >
                <FileCode2
                  className="h-3.5 w-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span className="truncate">{activeRoute.fileName}</span>
              </div>
            </div>

            <div className="flex flex-col items-stretch">
              <SignalTrack
                animate={animateSignals}
                pulseKey={routePulseKey}
                heightClass="h-4"
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleRunRoute}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 font-mono text-[11px] text-foreground shadow-sm transition-colors hover:bg-muted",
                    FOCUS_RING
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full transition-colors",
                      isRunningRoute ? "bg-muted-foreground" : "bg-primary"
                    )}
                  />
                  <span>
                    {isRunningRoute ? "Running..." : activeRoute.statusText}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleRunRoute}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted",
                    FOCUS_RING
                  )}
                >
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Run</span>
                </button>
              </div>
            </div>
          </BentoCardShell>

          {/* Card 2: Event Subscribers */}
          <BentoCardShell
            className="md:col-span-1 lg:col-span-2"
            title="Event subscribers"
            description="Route domain events to isolated worker handlers without manual queue wiring."
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-sm">
                <Radio
                  className="h-3.5 w-3.5 text-primary"
                  aria-hidden="true"
                />
                <span>EventBus</span>
              </div>
              {activeEvent.queueName && (
                <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                  {activeEvent.queueName}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {safeEvents.map((eventItem) => {
                const isSelected = eventItem.id === activeEvent.id;
                return (
                  <button
                    key={eventItem.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectEvent(eventItem)}
                    className={cn(
                      "rounded-lg border px-2 py-1 font-mono text-[11px] transition-colors",
                      FOCUS_RING,
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {eventItem.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col items-stretch">
              <SignalTrack
                animate={animateSignals}
                pulseKey={eventPulseKey}
                heightClass="h-4"
              />
              <div className="rounded-xl border border-border bg-background shadow-sm p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                    <span>{activeEvent.label}</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[11px] text-primary">
                    {activeEvent.throughput ?? "Listening"}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] font-medium text-foreground">
                  <FileCode2
                    className="h-3.5 w-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span className="truncate">{activeEvent.subscriberFile}</span>
                </div>
              </div>
            </div>
          </BentoCardShell>

          {/* Card 3: Scheduled Jobs */}
          <BentoCardShell
            className="md:col-span-1 lg:col-span-2"
            title="Scheduled cron jobs"
            description="Configure daily or weekday execution windows directly beside each task module."
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full border border-border bg-background px-2.5 py-1 font-mono text-[11px] text-foreground shadow-sm">
                {cronExpression}
              </span>
              <div
                role="group"
                aria-label="Schedule frequency"
                className="inline-flex items-center rounded-lg border border-border bg-background p-0.5 shadow-sm"
              >
                {(["Weekly", "Daily"] as const).map((option) => {
                  const isActive = frequency === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleFrequencyChange(option)}
                      className={cn(
                        "rounded-lg px-2 py-0.5 text-xs font-medium transition-colors",
                        FOCUS_RING,
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-background shadow-sm p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">
                  Run days
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {frequency === "Daily"
                    ? "Every day"
                    : `${selectedDays.length} selected`}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {WEEKDAYS.map((day) => {
                  const isActive =
                    frequency === "Daily" || selectedDays.includes(day.key);
                  return (
                    <button
                      key={day.key}
                      type="button"
                      aria-label={day.label}
                      aria-pressed={isActive}
                      onClick={() => handleToggleDay(day.key)}
                      className={cn(
                        "h-7 rounded-lg text-xs font-medium transition-colors",
                        FOCUS_RING,
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/60 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-background shadow-sm px-3 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Clock
                  className="h-3.5 w-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span className="font-mono text-[11px] text-foreground truncate">
                  {schedule.jobFile}
                </span>
              </div>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-medium shrink-0",
                  isSchedulePaused
                    ? "bg-muted text-muted-foreground"
                    : "bg-primary/10 text-primary"
                )}
              >
                {scheduleStatus}
              </span>
            </div>
          </BentoCardShell>

          {/* Card 4: SQL & Data Explorer */}
          <BentoCardShell
            className="md:col-span-1 lg:col-span-3"
            title="SQL data explorer"
            description="Inspect live table metrics and run saved queries next to visual series."
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 h-full">
              <div className="grid grid-cols-3 sm:grid-cols-1 sm:col-span-5 gap-1.5 sm:gap-2">
                {safeQueries.map((preset) => {
                  const isSelected = preset.id === activeQuery.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectQuery(preset)}
                      className={cn(
                        "rounded-xl border bg-background shadow-sm px-2.5 py-2 text-left transition-colors flex flex-col justify-center gap-0.5 min-w-0",
                        FOCUS_RING,
                        isSelected
                          ? "border-primary bg-background ring-1 ring-primary/20"
                          : "border-border hover:border-foreground/20"
                      )}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-medium text-foreground truncate">
                          {preset.name}
                        </span>
                        {isSelected && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        )}
                      </div>
                      <span className="hidden sm:block font-mono text-[11px] text-muted-foreground truncate">
                        {preset.durationMs}ms
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="sm:col-span-7 rounded-xl border border-border bg-background shadow-sm p-3 flex flex-col justify-between gap-2 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Database
                      className="h-3.5 w-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[11px] text-muted-foreground truncate">
                      {activeQuery.sqlSnippet}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRunActiveQuery}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg border border-border bg-muted/50 px-2 py-1 text-xs font-medium text-foreground shrink-0 transition-colors hover:bg-muted",
                      FOCUS_RING
                    )}
                  >
                    <Play className="h-3 w-3" aria-hidden="true" />
                    <span>Run SQL</span>
                  </button>
                </div>

                <div
                  aria-label={`${activeQuery.name} distribution`}
                  className="grid grid-cols-6 items-end gap-1.5 h-14 pt-1"
                >
                  {activeQuery.bars.slice(0, 6).map((barValue, index) => {
                    const clamped = Math.max(8, Math.min(100, barValue));
                    const isPeak = barValue === peakBar;
                    return (
                      <div
                        key={`${activeQuery.id}-${index}-${queryRunCount}`}
                        className="h-full flex items-end"
                      >
                        <motion.div
                          className={cn(
                            "w-full h-full rounded-t-sm",
                            isPeak ? "bg-primary" : "bg-primary/65"
                          )}
                          style={{ transformOrigin: "bottom" }}
                          initial={{ scaleY: 0.25 }}
                          animate={{ scaleY: clamped / 100 }}
                          transition={{
                            duration: 0.35,
                            delay: index * 0.03,
                            ease: "easeOut",
                          }}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-border pt-1.5 space-y-1">
                  {activeQuery.rows.slice(0, 2).map((row) => (
                    <div
                      key={`${activeQuery.id}-${row.label}`}
                      className="flex items-center justify-between gap-2 font-mono text-[11px]"
                    >
                      <span className="text-muted-foreground truncate">
                        {row.label}
                      </span>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="text-foreground font-medium">
                          {row.value}
                        </span>
                        {row.delta && (
                          <span className="text-primary">{row.delta}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </BentoCardShell>

          {/* Card 5: Performance & Guardrails */}
          <BentoCardShell
            className="md:col-span-2 lg:col-span-3"
            title="Latency and guardrails"
            description="Track runtime speed alongside toggleable compliance controls for every deployment."
          >
            <div className="grid grid-cols-3 gap-2.5">
              {safeMetrics.slice(0, 3).map((metric) => (
                <div
                  key={metric.id}
                  className="rounded-xl border border-border bg-background shadow-sm p-3 flex flex-col justify-between gap-0.5"
                >
                  <span className="text-base font-semibold tracking-tight text-foreground tabular-nums">
                    {metric.value}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground truncate">
                    {metric.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-border bg-background shadow-sm p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-primary"
                    aria-hidden="true"
                  />
                  <span>Runtime guardrails</span>
                </div>
                <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                  {activeGuardrailCount}/{safeGuardrails.length} active
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {safeGuardrails.slice(0, 4).map((item) => {
                  const isActive = guardrailState[item.id] ?? item.active;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleToggleGuardrail(item)}
                      className={cn(
                        "rounded-lg border px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs font-medium transition-colors",
                        FOCUS_RING,
                        isActive
                          ? "border-primary/40 bg-primary/10 text-foreground"
                          : "border-border bg-muted/30 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span className="truncate">{item.label}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-4 w-4 shrink-0 rounded-full flex items-center justify-center transition-colors",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "border border-border bg-background"
                        )}
                      >
                        {isActive && <Check className="h-2.5 w-2.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </BentoCardShell>
        </div>
      </section>
    </MotionConfig>
  );
}

export default WorkflowBentoGrid;
