"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

/**
 * Default 21st.dev referral destination wired to primary hero links.
 */
export const TWENTY_FIRST_REFERRAL_URL = "#";

/**
 * Merges conditional Tailwind CSS classes safely.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Side of the hub where an integration node is placed.
 */
export type AutomationNodeSide = "trigger" | "action";

/**
 * Integration node displayed along the left trigger tracks or right action tracks.
 */
export interface AutomationAppNode {
  /** Unique identifier used to match nodes against rules. */
  id: string;
  /** Short display label shown in rule status and accessible labels. */
  name: string;
  /** Placement side relative to the center automation hub. */
  side: AutomationNodeSide;
  /** Custom inline SVG element or React icon component rendered inside the node circle. */
  icon?: React.ReactNode | React.ComponentType<{ className?: string }>;
}

/**
 * Paired trigger and action automation route connecting left and right tracks.
 */
export interface AutomationRule {
  /** Unique rule identifier. */
  id: string;
  /** Concise rule title displayed in the center hub status indicator. */
  name: string;
  /** Short plain-language summary of what the rule runs. */
  description: string;
  /** Identifier of the left-side trigger node. */
  triggerId: string;
  /** Identifier of the right-side action node. */
  actionId: string;
}

/**
 * Configuration props for the AutomationHubHero block.
 */
export interface AutomationHubHeroProps {
  /** Monospace tag rendered above the main headline. */
  badge?: string;
  /** Optional link URL applied to the top monospace tag. */
  badgeHref?: string;
  /** Primary hero headline. */
  headline?: string;
  /** Concise supporting copy displayed beneath the headline. */
  description?: string;
  /** Label for the primary call-to-action button. */
  ctaLabel?: string;
  /** Destination URL for the primary call-to-action link. */
  ctaHref?: string;
  /** Optional click callback invoked when the primary action is activated. */
  onCtaClick?: () => void;
  /** Trigger nodes rendered along the four left-side tracks. */
  triggers?: AutomationAppNode[];
  /** Action nodes rendered along the four right-side tracks. */
  actions?: AutomationAppNode[];
  /** Automation routes pairing left trigger nodes with right action nodes. */
  rules?: AutomationRule[];
  /** Rule identifier selected when the component first mounts. */
  defaultActiveRuleId?: string;
  /** Toggles the live active rule bar inside the center hub. */
  showActiveRule?: boolean;
  /** Cycles through available rules automatically when not hovered. */
  autoCycle?: boolean;
  /** Interval in milliseconds between automatic rule advances. */
  cycleIntervalMs?: number;
  /** Travel duration in seconds for the animated route pulse. */
  pulseDuration?: number;
  /** Toggles the soft corner radial washes behind the hero. */
  showCornerGlow?: boolean;
  /** Additional classes merged onto the outer section container. */
  className?: string;
  /** Callback fired when a visitor selects a different automation rule. */
  onRuleChange?: (rule: AutomationRule) => void;
}

interface TrackGeometry {
  nodeX: number;
  nodeY: number;
  tailPath: string;
  tailStart: { x: number; y: number };
  mainPath: string;
}

const LEFT_TRACKS: TrackGeometry[] = [
  {
    nodeX: 168,
    nodeY: 88,
    tailStart: { x: 72, y: 32 },
    tailPath: "M 72 32 L 168 88",
    mainPath: "M 168 88 L 204 109 C 234 126.5, 256 186, 296 186 L 335 186",
  },
  {
    nodeX: 204,
    nodeY: 174,
    tailStart: { x: 138, y: 174 },
    tailPath: "M 138 174 L 204 174",
    mainPath: "M 204 174 C 248 174, 258 208, 298 208 L 335 208",
  },
  {
    nodeX: 204,
    nodeY: 266,
    tailStart: { x: 138, y: 266 },
    tailPath: "M 138 266 L 204 266",
    mainPath: "M 204 266 C 248 266, 258 232, 298 232 L 335 232",
  },
  {
    nodeX: 168,
    nodeY: 352,
    tailStart: { x: 72, y: 408 },
    tailPath: "M 72 408 L 168 352",
    mainPath: "M 168 352 L 204 331 C 234 313.5, 256 254, 296 254 L 335 254",
  },
];

const RIGHT_TRACKS: TrackGeometry[] = [
  {
    nodeX: 952,
    nodeY: 88,
    tailStart: { x: 1048, y: 32 },
    tailPath: "M 952 88 L 1048 32",
    mainPath: "M 785 186 L 824 186 C 864 186, 886 126.5, 916 109 L 952 88",
  },
  {
    nodeX: 916,
    nodeY: 174,
    tailStart: { x: 982, y: 174 },
    tailPath: "M 916 174 L 982 174",
    mainPath: "M 785 208 L 822 208 C 862 208, 872 174, 916 174",
  },
  {
    nodeX: 916,
    nodeY: 266,
    tailStart: { x: 982, y: 266 },
    tailPath: "M 916 266 L 982 266",
    mainPath: "M 785 232 L 822 232 C 862 232, 872 266, 916 266",
  },
  {
    nodeX: 952,
    nodeY: 352,
    tailStart: { x: 1048, y: 408 },
    tailPath: "M 952 352 L 1048 408",
    mainPath: "M 785 254 L 824 254 C 864 254, 886 313.5, 916 331 L 952 352",
  },
];

function FormsButterflyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M11.2 11.2C8.4 11.2 4.5 9.6 4.5 6.3C4.5 4.7 5.8 3.6 7.4 3.6C9.7 3.6 11.2 6.8 11.2 11.2Z"
        className="text-sky-500 fill-current"
      />
      <path
        d="M12.8 11.2C15.6 11.2 19.5 9.6 19.5 6.3C19.5 4.7 18.2 3.6 16.6 3.6C14.3 3.6 12.8 6.8 12.8 11.2Z"
        className="text-amber-400 fill-current"
      />
      <path
        d="M11.2 12.8C8.4 12.8 4.8 14.3 4.8 17.4C4.8 19 6 20.2 7.6 20.2C9.8 20.2 11.2 17 11.2 12.8Z"
        className="text-emerald-500 fill-current"
      />
      <path
        d="M12.8 12.8C15.6 12.8 19.2 14.3 19.2 17.4C19.2 19 18 20.2 16.4 20.2C14.2 20.2 12.8 17 12.8 12.8Z"
        className="text-rose-500 fill-current"
      />
      <circle cx="12" cy="12" r="1.4" className="text-foreground fill-current" />
    </svg>
  );
}

function TestRunnerBadgeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="4"
        className="text-emerald-600 dark:text-emerald-500 fill-current"
      />
      <path
        d="M9.6 11.2C9.6 10.2 8.8 9.6 7.7 9.6C6.6 9.6 5.9 10.1 5.9 10.9C5.9 12.5 9.7 11.9 9.7 14C9.7 15 8.9 15.7 7.6 15.7C6.4 15.7 5.5 15 5.4 14"
        className="text-slate-50 stroke-current"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M11.5 13.7C11.5 12.4 12.4 11.5 13.6 11.5C14.8 11.5 15.6 12.4 15.6 13.5H11.6C11.8 14.9 12.7 15.6 13.8 15.6C14.5 15.6 15 15.3 15.4 14.9"
        className="text-slate-50 stroke-current"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.2 7.8L15.7 9.3L18.6 6.2"
        className="text-slate-50 stroke-current"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TaskChevronIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5.5 14.3C7.2 17.2 9.5 18.8 12 18.8C14.5 18.8 16.8 17.2 18.5 14.3"
        className="text-violet-600 dark:text-violet-400 stroke-current"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M6.8 9.8L12 5.2L17.2 9.8"
        className="text-sky-500 stroke-current"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 5.2L17.2 9.8"
        className="text-amber-400 stroke-current"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MilestoneDotsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="7.2" r="3.2" className="text-rose-500 dark:text-rose-400 fill-current" />
      <circle cx="7.4" cy="15.6" r="3.2" className="text-rose-500 dark:text-rose-400 fill-current" />
      <circle cx="16.6" cy="15.6" r="3.2" className="text-rose-500 dark:text-rose-400 fill-current" />
    </svg>
  );
}

function BoardColumnsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="4"
        className="text-blue-600 dark:text-blue-500 fill-current"
      />
      <rect x="6.8" y="6.8" width="4.2" height="10.2" rx="1.2" className="text-slate-50 fill-current" />
      <rect x="13" y="6.8" width="4.2" height="6.8" rx="1.2" className="text-slate-50 fill-current" />
    </svg>
  );
}

function ReleaseTicketIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 10.6L11.6 4H19V11.4L12.4 18C11.6 18.8 10.4 18.8 9.6 18L5 13.4C4.2 12.6 4.2 11.4 5 10.6Z"
        className="text-foreground fill-current"
      />
      <circle cx="14.8" cy="8.2" r="1.4" className="text-card fill-current" />
      <rect
        x="13.5"
        y="14"
        width="5.5"
        height="5.5"
        rx="1.4"
        className="text-emerald-500 fill-current"
      />
    </svg>
  );
}

function RelaySparkIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" className="text-orange-500 fill-current" />
      <path
        d="M7.2 12H16.8M12 7.2V16.8M8.8 8.8L15.2 15.2M15.2 8.8L8.8 15.2"
        className="text-slate-50 stroke-current"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TableStackIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 4.2L19.4 7.8L12 11.4L4.6 7.8L12 4.2Z"
        className="text-amber-400 fill-current"
      />
      <path
        d="M12.8 12.7L19.8 9.4V16.2L12.8 19.6V12.7Z"
        className="text-sky-500 fill-current"
      />
      <path
        d="M11.2 12.7L4.2 9.4V16.2L11.2 19.6V12.7Z"
        className="text-rose-500 fill-current"
      />
    </svg>
  );
}

const DEFAULT_TRIGGERS: AutomationAppNode[] = [
  {
    id: "intake-forms",
    name: "Intake Forms",
    side: "trigger",
    icon: FormsButterflyIcon,
  },
  {
    id: "qa-runner",
    name: "QA Runner",
    side: "trigger",
    icon: TestRunnerBadgeIcon,
  },
  {
    id: "task-tracker",
    name: "Task Tracker",
    side: "trigger",
    icon: TaskChevronIcon,
  },
  {
    id: "milestone-sync",
    name: "Milestones",
    side: "trigger",
    icon: MilestoneDotsIcon,
  },
];

const DEFAULT_ACTIONS: AutomationAppNode[] = [
  {
    id: "board-cards",
    name: "Board Cards",
    side: "action",
    icon: BoardColumnsIcon,
  },
  {
    id: "release-tickets",
    name: "Release Tickets",
    side: "action",
    icon: ReleaseTicketIcon,
  },
  {
    id: "webhook-relay",
    name: "Webhook Relay",
    side: "action",
    icon: RelaySparkIcon,
  },
  {
    id: "record-tables",
    name: "Record Tables",
    side: "action",
    icon: TableStackIcon,
  },
];

const DEFAULT_RULES: AutomationRule[] = [
  {
    id: "rule-intake-board",
    name: "Create board card",
    description: "Opens a tracked card whenever a new intake form arrives.",
    triggerId: "intake-forms",
    actionId: "board-cards",
  },
  {
    id: "rule-tests-ticket",
    name: "Approve release ticket",
    description: "Tags the release ticket ready when suite checks pass.",
    triggerId: "qa-runner",
    actionId: "release-tickets",
  },
  {
    id: "rule-tasks-relay",
    name: "Run webhook relay",
    description: "Dispatches downstream steps when a task reaches ready.",
    triggerId: "task-tracker",
    actionId: "webhook-relay",
  },
  {
    id: "rule-milestones-table",
    name: "Sync record table",
    description: "Writes completed milestone logs to your shared table.",
    triggerId: "milestone-sync",
    actionId: "record-tables",
  },
];

function renderNodeIcon(
  icon: React.ReactNode | React.ComponentType<{ className?: string }> | undefined,
  className: string
): React.ReactNode {
  if (!icon) return null;
  if (React.isValidElement(icon)) return icon;
  if (
    typeof icon === "function" ||
    (typeof icon === "object" && icon !== null && "$$typeof" in icon)
  ) {
    const Component = icon as React.ComponentType<{ className?: string }>;
    return <Component className={className} />;
  }
  return null;
}

interface AppNodeButtonProps {
  node: AutomationAppNode;
  isActive: boolean;
  isSelected: boolean;
  pairedRule?: AutomationRule;
  onSelect: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  style?: React.CSSProperties;
  className?: string;
}

function AppNodeButton({
  node,
  isActive,
  isSelected,
  pairedRule,
  onSelect,
  onHoverStart,
  onHoverEnd,
  style,
  className,
}: AppNodeButtonProps) {
  const roleLabel = node.side === "trigger" ? "Trigger" : "Action";
  const ariaLabel = pairedRule
    ? `${roleLabel} ${node.name} for rule ${pairedRule.name}`
    : `${roleLabel} ${node.name}`;

  return (
    <button
      type="button"
      style={style}
      onClick={onSelect}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onFocus={onHoverStart}
      onBlur={onHoverEnd}
      aria-pressed={isSelected}
      aria-label={ariaLabel}
      title={pairedRule ? `${node.name} to ${pairedRule.name}` : node.name}
      className={cn(
        "group relative flex h-12 w-12 items-center justify-center rounded-full border bg-card transition-[transform,border-color,box-shadow] duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer",
        isActive
          ? "border-sky-500/75 shadow-md ring-4 ring-sky-500/15 dark:border-sky-400/75 dark:ring-sky-400/15"
          : "border-border shadow-sm hover:border-sky-500/45 hover:shadow-md dark:hover:border-sky-400/45",
        className
      )}
    >
      {renderNodeIcon(node.icon, "h-6 w-6")}
    </button>
  );
}

/**
 * Symmetrical workflow automation hero with curved trigger and action tracks,
 * custom vector app nodes, traveling route pulses, and an interactive rule display.
 */
export function AutomationHubHero({
  badge = "{automations}",
  badgeHref = TWENTY_FIRST_REFERRAL_URL,
  headline = "One-click automation",
  description = "Trigger multi-step runs across your stack with automatic retries and audit logs.",
  ctaLabel = "Book a demo",
  ctaHref = TWENTY_FIRST_REFERRAL_URL,
  onCtaClick,
  triggers = DEFAULT_TRIGGERS,
  actions = DEFAULT_ACTIONS,
  rules = DEFAULT_RULES,
  defaultActiveRuleId = "rule-intake-board",
  showActiveRule = true,
  autoCycle = false,
  cycleIntervalMs = 3600,
  pulseDuration = 2.4,
  showCornerGlow = true,
  className,
  onRuleChange,
}: AutomationHubHeroProps) {
  const shouldReduceMotion = useReducedMotion();
  const baseId = React.useId().replace(/:/g, "");

  const visibleTriggers = triggers.slice(0, 4);
  const visibleActions = actions.slice(0, 4);

  const initialRuleId = React.useMemo(() => {
    const matched = rules.find((rule) => rule.id === defaultActiveRuleId);
    return matched?.id ?? rules[0]?.id ?? "";
  }, [rules, defaultActiveRuleId]);

  const [selectedRuleId, setSelectedRuleId] = React.useState<string>(initialRuleId);
  const [hoveredRuleId, setHoveredRuleId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setSelectedRuleId(initialRuleId);
  }, [initialRuleId]);

  React.useEffect(() => {
    if (!autoCycle || hoveredRuleId !== null || rules.length <= 1) return;
    const safeInterval = Math.max(1200, cycleIntervalMs);
    const timer = window.setInterval(() => {
      setSelectedRuleId((current) => {
        const currentIndex = rules.findIndex((rule) => rule.id === current);
        const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % rules.length : 0;
        return rules[nextIndex].id;
      });
    }, safeInterval);
    return () => window.clearInterval(timer);
  }, [autoCycle, cycleIntervalMs, hoveredRuleId, rules]);

  const activeRuleId = hoveredRuleId ?? selectedRuleId;
  const activeRule = React.useMemo(() => {
    return rules.find((rule) => rule.id === activeRuleId) ?? rules[0];
  }, [rules, activeRuleId]);

  const activeTrigger = React.useMemo(() => {
    if (!activeRule) return undefined;
    return visibleTriggers.find((node) => node.id === activeRule.triggerId);
  }, [visibleTriggers, activeRule]);

  const activeAction = React.useMemo(() => {
    if (!activeRule) return undefined;
    return visibleActions.find((node) => node.id === activeRule.actionId);
  }, [visibleActions, activeRule]);

  const activeTriggerIndex = activeTrigger
    ? visibleTriggers.findIndex((node) => node.id === activeTrigger.id)
    : -1;
  const activeActionIndex = activeAction
    ? visibleActions.findIndex((node) => node.id === activeAction.id)
    : -1;

  const findRuleForNode = React.useCallback(
    (nodeId: string, side: AutomationNodeSide): AutomationRule | undefined => {
      return rules.find((rule) =>
        side === "trigger" ? rule.triggerId === nodeId : rule.actionId === nodeId
      );
    },
    [rules]
  );

  const handleSelectRule = React.useCallback(
    (rule?: AutomationRule) => {
      if (!rule) return;
      setSelectedRuleId(rule.id);
      onRuleChange?.(rule);
    },
    [onRuleChange]
  );

  const safePulseDuration = Math.max(0.8, Math.min(8, pulseDuration));

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={headline}
        className={cn(
          "relative flex w-full flex-col justify-center overflow-hidden bg-background text-foreground py-16 sm:py-24 px-4 sm:px-6",
          className
        )}
      >
        {showCornerGlow && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="absolute -top-24 -right-20 h-64 w-80 sm:w-96 -rotate-12 rounded-full bg-sky-400/15 blur-3xl dark:bg-sky-400/10" />
            <div className="absolute -top-8 right-10 h-40 w-64 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -bottom-24 -left-20 h-64 w-80 sm:w-96 -rotate-12 rounded-full bg-sky-400/15 blur-3xl dark:bg-sky-400/10" />
            <div className="absolute -bottom-8 left-10 h-40 w-64 rounded-full bg-primary/10 blur-3xl" />
          </div>
        )}

        {/* Desktop symmetrical curved-track hub */}
        <div className="relative mx-auto hidden w-full max-w-6xl lg:block">
          <div className="relative aspect-[1120/440] w-full">
            <svg
              viewBox="0 0 1120 440"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs className="text-border">
                <linearGradient
                  id={`${baseId}-bracket-left`}
                  className="text-border"
                  x1="335"
                  y1="0"
                  x2="425"
                  y2="0"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
                  <stop offset="65%" stopColor="currentColor" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
                <linearGradient
                  id={`${baseId}-bracket-right`}
                  className="text-border"
                  x1="785"
                  y1="0"
                  x2="695"
                  y2="0"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
                  <stop offset="65%" stopColor="currentColor" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>

                {LEFT_TRACKS.map((track, idx) => (
                  <linearGradient
                    key={`lg-left-${idx}`}
                    id={`${baseId}-tail-left-${idx}`}
                    className="text-border"
                    x1={track.tailStart.x}
                    y1={track.tailStart.y}
                    x2={track.nodeX}
                    y2={track.nodeY}
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0.85" />
                  </linearGradient>
                ))}

                {RIGHT_TRACKS.map((track, idx) => (
                  <linearGradient
                    key={`lg-right-${idx}`}
                    id={`${baseId}-tail-right-${idx}`}
                    className="text-border"
                    x1={track.nodeX}
                    y1={track.nodeY}
                    x2={track.tailStart.x}
                    y2={track.tailStart.y}
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="currentColor" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                  </linearGradient>
                ))}
              </defs>

              {/* Soft center hub backdrop */}
              <rect
                x="335"
                y="62"
                width="450"
                height="316"
                rx="24"
                className="text-card/55 fill-current"
              />

              {/* Symmetrical rounded side brackets */}
              <path
                d="M 425 62 L 359 62 A 24 24 0 0 0 335 86 L 335 354 A 24 24 0 0 0 359 378 L 425 378"
                className="text-border"
                stroke={`url(#${baseId}-bracket-left)`}
                strokeWidth="1.25"
                strokeLinecap="round"
              />
              <path
                d="M 695 62 L 761 62 A 24 24 0 0 1 785 86 L 785 354 A 24 24 0 0 1 761 378 L 695 378"
                className="text-border"
                stroke={`url(#${baseId}-bracket-right)`}
                strokeWidth="1.25"
                strokeLinecap="round"
              />

              {/* Base left trigger tracks */}
              {visibleTriggers.map((node, idx) => {
                const track = LEFT_TRACKS[idx];
                if (!track) return null;
                return (
                  <g key={`base-left-${node.id}`} className="text-border">
                    <path
                      d={track.tailPath}
                      stroke={`url(#${baseId}-tail-left-${idx})`}
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                    <path
                      d={track.mainPath}
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {/* Base right action tracks */}
              {visibleActions.map((node, idx) => {
                const track = RIGHT_TRACKS[idx];
                if (!track) return null;
                return (
                  <g key={`base-right-${node.id}`} className="text-border">
                    <path
                      d={track.mainPath}
                      stroke="currentColor"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                    <path
                      d={track.tailPath}
                      stroke={`url(#${baseId}-tail-right-${idx})`}
                      strokeWidth="1.25"
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {/* Active route highlight and traveling pulses */}
              {activeTriggerIndex >= 0 && LEFT_TRACKS[activeTriggerIndex] && (
                <g>
                  <path
                    d={LEFT_TRACKS[activeTriggerIndex].mainPath}
                    className="text-sky-500/75 dark:text-sky-400/75"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  {!shouldReduceMotion && activeRule && (
                    <motion.path
                      key={`pulse-left-${activeRule.id}`}
                      d={LEFT_TRACKS[activeTriggerIndex].mainPath}
                      className="text-sky-500 dark:text-sky-300"
                      stroke="currentColor"
                      strokeWidth="2.75"
                      strokeLinecap="round"
                      strokeDasharray="28 280"
                      initial={{ strokeDashoffset: 28 }}
                      animate={{ strokeDashoffset: -260 }}
                      transition={{
                        duration: safePulseDuration,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  )}
                </g>
              )}

              {activeActionIndex >= 0 && RIGHT_TRACKS[activeActionIndex] && (
                <g>
                  <path
                    d={RIGHT_TRACKS[activeActionIndex].mainPath}
                    className="text-sky-500/75 dark:text-sky-400/75"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                  {!shouldReduceMotion && activeRule && (
                    <motion.path
                      key={`pulse-right-${activeRule.id}`}
                      d={RIGHT_TRACKS[activeActionIndex].mainPath}
                      className="text-sky-500 dark:text-sky-300"
                      stroke="currentColor"
                      strokeWidth="2.75"
                      strokeLinecap="round"
                      strokeDasharray="28 280"
                      initial={{ strokeDashoffset: 28 }}
                      animate={{ strokeDashoffset: -260 }}
                      transition={{
                        duration: safePulseDuration,
                        delay: safePulseDuration * 0.42,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  )}
                </g>
              )}
            </svg>

            {/* Left trigger app nodes */}
            {visibleTriggers.map((node, idx) => {
              const track = LEFT_TRACKS[idx];
              if (!track) return null;
              const pairedRule = findRuleForNode(node.id, "trigger");
              const isActive = activeRule?.triggerId === node.id;
              const isSelected = selectedRuleId === pairedRule?.id;

              return (
                <AppNodeButton
                  key={node.id}
                  node={node}
                  isActive={isActive}
                  isSelected={isSelected}
                  pairedRule={pairedRule}
                  onSelect={() => handleSelectRule(pairedRule)}
                  onHoverStart={() => pairedRule && setHoveredRuleId(pairedRule.id)}
                  onHoverEnd={() => setHoveredRuleId(null)}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${(track.nodeX / 1120) * 100}%`,
                    top: `${(track.nodeY / 440) * 100}%`,
                  }}
                />
              );
            })}

            {/* Right action app nodes */}
            {visibleActions.map((node, idx) => {
              const track = RIGHT_TRACKS[idx];
              if (!track) return null;
              const pairedRule = findRuleForNode(node.id, "action");
              const isActive = activeRule?.actionId === node.id;
              const isSelected = selectedRuleId === pairedRule?.id;

              return (
                <AppNodeButton
                  key={node.id}
                  node={node}
                  isActive={isActive}
                  isSelected={isSelected}
                  pairedRule={pairedRule}
                  onSelect={() => handleSelectRule(pairedRule)}
                  onHoverStart={() => pairedRule && setHoveredRuleId(pairedRule.id)}
                  onHoverEnd={() => setHoveredRuleId(null)}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${(track.nodeX / 1120) * 100}%`,
                    top: `${(track.nodeY / 440) * 100}%`,
                  }}
                />
              );
            })}

            {/* Center hub copy and action */}
            <div className="absolute inset-y-0 left-[30.5%] right-[30.5%] flex flex-col items-center justify-center px-6 text-center">
              {badge &&
                (badgeHref ? (
                  <a
                    href={badgeHref}
                    target={badgeHref.startsWith("http") ? "_blank" : undefined}
                    rel={badgeHref.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center rounded-full border border-sky-500/20 bg-sky-500/10 px-3.5 py-1 font-mono text-xs font-medium text-sky-700 transition-colors hover:bg-sky-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-sky-400/25 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/20"
                  >
                    {badge}
                  </a>
                ) : (
                  <span className="inline-flex items-center rounded-full border border-sky-500/20 bg-sky-500/10 px-3.5 py-1 font-mono text-xs font-medium text-sky-700 dark:border-sky-400/25 dark:bg-sky-400/15 dark:text-sky-300">
                    {badge}
                  </span>
                ))}

              <h1 className="mt-3.5 text-3xl font-bold tracking-tight text-foreground xl:text-[38px] leading-[1.15]">
                {headline}
              </h1>

              {description && (
                <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  {description}
                </p>
              )}

              <div className="mt-5">
                <a
                  href={ctaHref}
                  target={ctaHref?.startsWith("http") ? "_blank" : undefined}
                  rel={ctaHref?.startsWith("http") ? "noopener noreferrer" : undefined}
                  onClick={(event) => {
                    if (onCtaClick) {
                      event.preventDefault();
                      onCtaClick();
                    }
                  }}
                  className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-[background-color,transform] duration-150 hover:bg-primary/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {ctaLabel}
                </a>
              </div>

              {showActiveRule && activeRule && (
                <div
                  aria-live="polite"
                  className="mt-3.5 inline-flex min-h-[28px] max-w-full items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1 text-xs text-muted-foreground shadow-sm"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500 dark:bg-sky-400" aria-hidden="true" />
                  <span className="truncate font-medium text-foreground">
                    {activeTrigger?.name ?? activeRule.triggerId}
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="truncate font-medium text-foreground">
                    {activeAction?.name ?? activeRule.actionId}
                  </span>
                  <span className="h-3 w-px shrink-0 bg-border" aria-hidden="true" />
                  <span className="truncate">{activeRule.name}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile and tablet stacked responsive layout */}
        <div className="relative mx-auto flex w-full max-w-xl flex-col items-center lg:hidden">
          <div className="grid grid-cols-4 gap-3 sm:gap-5">
            {visibleTriggers.map((node) => {
              const pairedRule = findRuleForNode(node.id, "trigger");
              const isActive = activeRule?.triggerId === node.id;
              const isSelected = selectedRuleId === pairedRule?.id;

              return (
                <AppNodeButton
                  key={`mobile-left-${node.id}`}
                  node={node}
                  isActive={isActive}
                  isSelected={isSelected}
                  pairedRule={pairedRule}
                  onSelect={() => handleSelectRule(pairedRule)}
                  onHoverStart={() => pairedRule && setHoveredRuleId(pairedRule.id)}
                  onHoverEnd={() => setHoveredRuleId(null)}
                />
              );
            })}
          </div>

          <svg
            viewBox="0 0 320 36"
            fill="none"
            className="h-9 w-64 text-border"
            aria-hidden="true"
          >
            {[40, 120, 200, 280].map((x, idx) => {
              const isLit = idx === activeTriggerIndex;
              return (
                <path
                  key={`mob-top-${x}`}
                  d={`M ${x} 0 C ${x} 18, 160 18, 160 36`}
                  className={isLit ? "text-sky-500/80 dark:text-sky-400/80" : "text-border"}
                  stroke="currentColor"
                  strokeWidth={isLit ? 1.75 : 1.25}
                />
              );
            })}
          </svg>

          <div className="w-full rounded-2xl border border-border bg-card/85 px-5 py-7 text-center shadow-sm backdrop-blur-sm sm:px-8">
            {badge &&
              (badgeHref ? (
                <a
                  href={badgeHref}
                  target={badgeHref.startsWith("http") ? "_blank" : undefined}
                  rel={badgeHref.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center rounded-full border border-sky-500/20 bg-sky-500/10 px-3.5 py-1 font-mono text-xs font-medium text-sky-700 transition-colors hover:bg-sky-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-sky-400/25 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/20"
                >
                  {badge}
                </a>
              ) : (
                <span className="inline-flex items-center rounded-full border border-sky-500/20 bg-sky-500/10 px-3.5 py-1 font-mono text-xs font-medium text-sky-700 dark:border-sky-400/25 dark:bg-sky-400/15 dark:text-sky-300">
                  {badge}
                </span>
              ))}

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl leading-tight">
              {headline}
            </h1>

            {description && (
              <p className="mt-3 mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            )}

            <div className="mt-6">
              <a
                href={ctaHref}
                target={ctaHref?.startsWith("http") ? "_blank" : undefined}
                rel={ctaHref?.startsWith("http") ? "noopener noreferrer" : undefined}
                onClick={(event) => {
                  if (onCtaClick) {
                    event.preventDefault();
                    onCtaClick();
                  }
                }}
                className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-[background-color,transform] duration-150 hover:bg-primary/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {ctaLabel}
              </a>
            </div>

            {showActiveRule && activeRule && (
              <div
                aria-live="polite"
                className="mt-4 inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full border border-border bg-background/90 px-3 py-1 text-xs text-muted-foreground"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500 dark:bg-sky-400" aria-hidden="true" />
                <span className="font-medium text-foreground">
                  {activeTrigger?.name ?? activeRule.triggerId}
                </span>
                <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="font-medium text-foreground">
                  {activeAction?.name ?? activeRule.actionId}
                </span>
                <span className="hidden sm:inline text-border" aria-hidden="true">|</span>
                <span className="truncate">{activeRule.name}</span>
              </div>
            )}
          </div>

          <svg
            viewBox="0 0 320 36"
            fill="none"
            className="h-9 w-64 text-border"
            aria-hidden="true"
          >
            {[40, 120, 200, 280].map((x, idx) => {
              const isLit = idx === activeActionIndex;
              return (
                <path
                  key={`mob-bot-${x}`}
                  d={`M 160 0 C 160 18, ${x} 18, ${x} 36`}
                  className={isLit ? "text-sky-500/80 dark:text-sky-400/80" : "text-border"}
                  stroke="currentColor"
                  strokeWidth={isLit ? 1.75 : 1.25}
                />
              );
            })}
          </svg>

          <div className="grid grid-cols-4 gap-3 sm:gap-5">
            {visibleActions.map((node) => {
              const pairedRule = findRuleForNode(node.id, "action");
              const isActive = activeRule?.actionId === node.id;
              const isSelected = selectedRuleId === pairedRule?.id;

              return (
                <AppNodeButton
                  key={`mobile-right-${node.id}`}
                  node={node}
                  isActive={isActive}
                  isSelected={isSelected}
                  pairedRule={pairedRule}
                  onSelect={() => handleSelectRule(pairedRule)}
                  onHoverStart={() => pairedRule && setHoveredRuleId(pairedRule.id)}
                  onHoverEnd={() => setHoveredRuleId(null)}
                />
              );
            })}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default AutomationHubHero;
