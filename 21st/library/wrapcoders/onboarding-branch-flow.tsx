"use client";

import { useEffect, useId, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Archive,
  ArrowLeft,
  BarChart3,
  Bot,
  Check,
  Clock,
  FileText,
  GitBranch,
  Hash,
  Home,
  Info,
  Layers,
  Mail,
  MessageSquare,
  Minus,
  Plus,
  Settings,
  Share2,
  Trash2,
  UserCheck,
  Users,
  Workflow,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported Lucide icon keys for the workspace navigation rail.
 */
export type OnboardingRailIconKey =
  | "home"
  | "analytics"
  | "flows"
  | "history"
  | "teams";

/**
 * Navigation item rendered in the left workspace rail.
 */
export interface OnboardingRailItem {
  /** Unique item identifier. */
  id: string;
  /** Accessible button label. */
  label: string;
  /** Icon rendered inside the rail button. */
  icon: OnboardingRailIconKey;
}

/**
 * Team badge displayed in the workflow header.
 */
export interface OnboardingTeamBadge {
  /** Unique team identifier. */
  id: string;
  /** Visible team name. */
  label: string;
  /** Semantic surface style for the badge. */
  tone?: "primary" | "secondary" | "accent";
}

/**
 * Priority classification for an onboarding flow step.
 */
export type OnboardingStepPriority = "Trivial" | "Standard" | "Blocker";

/**
 * Supported icon keys for onboarding flow step cards.
 */
export type OnboardingStepIconKey =
  | "form"
  | "channel"
  | "mail"
  | "archive"
  | "workflow"
  | "team";

/**
 * Branch key where a step resides.
 */
export type OnboardingBranchId = "root" | "match" | "no-match";

/**
 * Single step card inside the onboarding flow.
 */
export interface OnboardingFlowStep {
  /** Unique step identifier. */
  id: string;
  /** Hierarchical step number prefix, such as "1." or "2.1.". */
  stepNumber: string;
  /** Step title. */
  title: string;
  /** Priority label rendered under the title. */
  priority: OnboardingStepPriority;
  /** Concise explanation of what the step performs. */
  description: string;
  /** Execution duration or automation badge, such as "Automatic" or "30 min". */
  timingLabel: string;
  /** Assignee kind displayed on the bottom-right corner of the card. */
  assigneeType: "system" | "bot" | "person";
  /** Initials shown when assigneeType is "person". */
  assigneeInitials?: string;
  /** Icon rendered on the top-left of the step card. */
  icon: OnboardingStepIconKey;
  /** Branch lane holding this step. */
  branch: OnboardingBranchId;
}

/**
 * Props for the OnboardingBranchFlow component.
 */
export interface OnboardingBranchFlowProps {
  /** Primary flow title shown in the top bar. */
  title?: string;
  /** Breadcrumb path shown directly below the flow title. */
  breadcrumb?: string;
  /** Team badges shown in the header bar. */
  teams?: OnboardingTeamBadge[];
  /** Overflow count badge shown next to the visible team pills. */
  extraTeamCount?: number;
  /** Left rail navigation items. */
  railItems?: OnboardingRailItem[];
  /** Initial active rail ID when uncontrolled. */
  defaultActiveRailId?: string;
  /** Initial flow steps across root, match, and no-match branches. */
  defaultSteps?: OnboardingFlowStep[];
  /** Decision condition labels for the left and right branches. */
  branchLabels?: {
    match: string;
    noMatch: string;
  };
  /** User initials shown at the bottom of the left rail. */
  userInitials?: string;
  /** Optional className applied to the outer container. */
  className?: string;
  /** Callback fired whenever steps are added, edited, or removed. */
  onStepsChange?: (steps: OnboardingFlowStep[]) => void;
  /** Callback fired when Share is clicked. */
  onShare?: (steps: OnboardingFlowStep[]) => void;
}

const DEFAULT_RAIL_ITEMS: OnboardingRailItem[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "analytics", label: "Analytics", icon: "analytics" },
  { id: "flows", label: "Flows", icon: "flows" },
  { id: "history", label: "History", icon: "history" },
  { id: "teams", label: "Teams", icon: "teams" },
];

const DEFAULT_TEAMS: OnboardingTeamBadge[] = [
  { id: "design-system", label: "Design system", tone: "primary" },
  { id: "designers", label: "Designers", tone: "secondary" },
  { id: "developers", label: "Developers", tone: "accent" },
];

const EXTRA_TEAM_NAMES = ["Sales Ops", "Customer Success"];

const DEFAULT_STEPS: OnboardingFlowStep[] = [
  {
    id: "step-1",
    stepNumber: "1.",
    title: "Customer fills form",
    priority: "Trivial",
    description:
      "Potential customer fills the form with all the information. The lead is added to the database.",
    timingLabel: "Automatic",
    assigneeType: "system",
    icon: "form",
    branch: "root",
  },
  {
    id: "step-2-1",
    stepNumber: "2.1.",
    title: "Assigning to sales",
    priority: "Trivial",
    description:
      "The customer is assigned to a sales lead that will study their needs.",
    timingLabel: "Automatic",
    assigneeType: "bot",
    icon: "channel",
    branch: "match",
  },
  {
    id: "step-3-1",
    stepNumber: "3.1.",
    title: "Onboarding message",
    priority: "Blocker",
    description:
      "A sales lead messages the customer with a custom mail for their company.",
    timingLabel: "30 min",
    assigneeType: "person",
    assigneeInitials: "S",
    icon: "mail",
    branch: "match",
  },
  {
    id: "step-2-2",
    stepNumber: "2.2.",
    title: "The customer is discarded",
    priority: "Trivial",
    description:
      "The customer is discarded and added to the database of rejected customers.",
    timingLabel: "Automatic",
    assigneeType: "bot",
    icon: "archive",
    branch: "no-match",
  },
];

const ZOOM_LEVELS = [75, 90, 100, 110, 125] as const;

function renderRailIcon(icon: OnboardingRailIconKey) {
  const props = { className: "h-5 w-5", strokeWidth: 2, "aria-hidden": true as const };
  switch (icon) {
    case "home":
      return <Home {...props} />;
    case "analytics":
      return <BarChart3 {...props} />;
    case "flows":
      return <Layers {...props} />;
    case "history":
      return <Clock {...props} />;
    case "teams":
      return <Users {...props} />;
  }
}

function renderStepIcon(icon: OnboardingStepIconKey) {
  const props = { className: "h-5 w-5", strokeWidth: 2, "aria-hidden": true as const };
  switch (icon) {
    case "form":
      return <FileText {...props} />;
    case "channel":
      return <Hash {...props} />;
    case "mail":
      return <Mail {...props} />;
    case "archive":
      return <Archive {...props} />;
    case "workflow":
      return <Workflow {...props} />;
    case "team":
      return <Users {...props} />;
  }
}

function getTeamBadgeClasses(tone: OnboardingTeamBadge["tone"]) {
  switch (tone) {
    case "primary":
      return "border-primary/30 bg-primary/10 text-foreground";
    case "accent":
      return "border-border bg-accent text-accent-foreground";
    case "secondary":
    default:
      return "border-border bg-secondary text-secondary-foreground";
  }
}

interface StepCardProps {
  step: OnboardingFlowStep;
  isSelected: boolean;
  onSelect: (step: OnboardingFlowStep) => void;
}

function StepCard({ step, isSelected, onSelect }: StepCardProps) {
  const isBlocker = step.priority === "Blocker";

  return (
    <motion.button
      type="button"
      layout
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.16 }}
      onClick={() => onSelect(step)}
      className={cn(
        "group w-full max-w-sm rounded-2xl border bg-card p-4 text-left shadow-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        isSelected
          ? "border-primary ring-2 ring-primary/20"
          : "border-border hover:border-primary/50"
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/60 text-primary">
          {renderStepIcon(step.icon)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold leading-normal text-card-foreground">
            {step.stepNumber} {step.title}
          </p>
          <div className="mt-1">
            <span
              className={cn(
                "inline-flex items-center rounded-md px-2 py-0.5 text-sm font-medium leading-normal",
                isBlocker
                  ? "border border-destructive/40 bg-destructive/15 text-foreground"
                  : "text-muted-foreground"
              )}
            >
              {step.priority}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-3 text-sm leading-normal text-muted-foreground">
        {step.description}
      </p>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/70 pt-3">
        <span className="inline-flex items-center rounded-md bg-secondary px-2.5 py-1 text-sm font-medium leading-normal text-secondary-foreground">
          {step.timingLabel}
        </span>

        {step.assigneeType === "person" ? (
          <span
            aria-label="Assigned to sales lead"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-primary/30 bg-primary/15 text-sm font-semibold text-foreground"
          >
            {step.assigneeInitials || "S"}
          </span>
        ) : step.assigneeType === "bot" ? (
          <span
            aria-label="Automated agent"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary"
          >
            <Bot className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </span>
        ) : (
          <span
            aria-label="System trigger"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground"
          >
            <UserCheck className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </span>
        )}
      </div>
    </motion.button>
  );
}

/**
 * Interactive client onboarding branching flow builder with workspace rail,
 * team access pills, zoomable dotted canvas, decision diamond, and step editor drawer.
 */
export function OnboardingBranchFlow({
  title = "Client onboarding",
  breadcrumb = "Sales Operations/Get a new client",
  teams = DEFAULT_TEAMS,
  extraTeamCount = 2,
  railItems = DEFAULT_RAIL_ITEMS,
  defaultActiveRailId = "flows",
  defaultSteps = DEFAULT_STEPS,
  branchLabels = { match: "match", noMatch: "no match" },
  userInitials = "SC",
  className,
  onStepsChange,
  onShare,
}: OnboardingBranchFlowProps) {
  const patternId = useId().replace(/:/g, "");
  const railIndicatorId = useId();
  const modeIndicatorId = useId();

  const [activeRailId, setActiveRailId] = useState(defaultActiveRailId);

  useEffect(() => {
    setActiveRailId(defaultActiveRailId);
  }, [defaultActiveRailId]);
  const [viewMode, setViewMode] = useState<"branch" | "sequence">("sequence");
  const [steps, setSteps] = useState<OnboardingFlowStep[]>(defaultSteps);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [isEditingMode, setIsEditingMode] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(2);
  const [showExtraTeams, setShowExtraTeams] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [shareFeedback, setShareFeedback] = useState(false);
  const [activeBranchFilter, setActiveBranchFilter] = useState<"all" | "match" | "no-match">("all");

  const selectedStep = steps.find((step) => step.id === selectedStepId) ?? null;
  const zoomPercent = ZOOM_LEVELS[zoomIndex];

  const rootSteps = steps.filter((step) => step.branch === "root");
  const matchSteps = steps.filter((step) => step.branch === "match");
  const noMatchSteps = steps.filter((step) => step.branch === "no-match");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedStepId(null);
        setShowComments(false);
        setShowExtraTeams(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const updateSteps = (nextSteps: OnboardingFlowStep[]) => {
    setSteps(nextSteps);
    onStepsChange?.(nextSteps);
  };

  const handleInsertBranchStep = (branch: "match" | "no-match") => {
    const branchPrefix = branch === "match" ? 1 : 2;
    const branchCount = steps.filter((s) => s.branch === branch).length + 2;
    const newId = `step-${branch}-${Date.now()}`;
    const newStep: OnboardingFlowStep = {
      id: newId,
      stepNumber: `${branchCount}.${branchPrefix}.`,
      title: branch === "match" ? "Qualification check" : "Follow-up archive",
      priority: "Standard",
      description:
        branch === "match"
          ? "Verify company size and assign an onboarding specialist."
          : "Send polite closure note and log reason in CRM.",
      timingLabel: "15 min",
      assigneeType: "bot",
      icon: branch === "match" ? "workflow" : "archive",
      branch,
    };

    const nextSteps = [...steps, newStep];
    updateSteps(nextSteps);
    setSelectedStepId(newId);
    setIsEditingMode(true);
  };

  const handleUpdateSelected = (patch: Partial<OnboardingFlowStep>) => {
    if (!selectedStep) return;
    const nextSteps = steps.map((step) =>
      step.id === selectedStep.id ? { ...step, ...patch } : step
    );
    updateSteps(nextSteps);
  };

  const handleDeleteSelected = () => {
    if (!selectedStep || selectedStep.branch === "root") return;
    const nextSteps = steps.filter((step) => step.id !== selectedStep.id);
    updateSteps(nextSteps);
    setSelectedStepId(null);
  };

  const handleShareClick = () => {
    onShare?.(steps);
    setShareFeedback(true);
    window.setTimeout(() => setShareFeedback(false), 2000);
  };

  const scaleFactor = zoomPercent / 100;

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={`${title} workflow canvas`}
        className={cn(
          "relative flex w-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm md:flex-row",
          className
        )}
      >
        {/* Left compact icon rail */}
        <aside
          aria-label="Workspace navigation"
          className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-3 py-2 md:w-16 md:flex-col md:border-b-0 md:border-r md:px-2 md:py-4"
        >
          <div className="flex items-center gap-1 md:flex-col md:gap-2">
            <button
              type="button"
              aria-label="Workspace home"
              onClick={() => setActiveRailId("flows")}
              className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-primary transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Workflow className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>

            <nav aria-label="Primary rail" className="flex items-center gap-1 md:mt-2 md:flex-col">
              {railItems.map((item) => {
                const isActive = activeRailId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.label}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setActiveRailId(item.id)}
                    className={cn(
                      "relative inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={railIndicatorId}
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-1 rounded-xl bg-primary/10"
                      />
                    )}
                    <span className="relative z-10">{renderRailIcon(item.icon)}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden items-center gap-2 md:flex md:flex-col">
            <button
              type="button"
              aria-label="Flow details"
              onClick={() => setShowComments((prev) => !prev)}
              className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Info className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Flow settings"
              onClick={() => setIsEditingMode((prev) => !prev)}
              className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Settings className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>
            <span
              aria-label={`Signed in as ${userInitials}`}
              className="mt-1 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground"
            >
              {userInitials}
            </span>
          </div>
        </aside>

        {/* Main workspace column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header bar */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-card px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Back to flows"
                onClick={() => setSelectedStepId(null)}
                className="inline-flex h-10 min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold leading-normal text-foreground">
                  {title}
                </h2>
                <p className="truncate text-sm leading-normal text-muted-foreground">
                  {breadcrumb}
                </p>
              </div>
            </div>

            {/* Center mode toggle + TEAMS pills */}
            <div className="flex flex-wrap items-center gap-4">
              <div
                role="group"
                aria-label="Canvas mode"
                className="inline-flex items-center gap-1 rounded-xl border border-border bg-muted/40 p-1"
              >
                <button
                  type="button"
                  aria-label="Branch rules view"
                  aria-pressed={viewMode === "branch"}
                  onClick={() => setViewMode("branch")}
                  className={cn(
                    "relative inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    viewMode === "branch"
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {viewMode === "branch" && (
                    <motion.span
                      layoutId={modeIndicatorId}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg border border-primary/30 bg-card shadow-sm"
                    />
                  )}
                  <GitBranch className="relative z-10 h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Sequence flow view"
                  aria-pressed={viewMode === "sequence"}
                  onClick={() => setViewMode("sequence")}
                  className={cn(
                    "relative inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    viewMode === "sequence"
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {viewMode === "sequence" && (
                    <motion.span
                      layoutId={modeIndicatorId}
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg border border-primary/30 bg-card shadow-sm"
                    />
                  )}
                  <Workflow className="relative z-10 h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              <div className="relative hidden flex-col gap-1 lg:flex">
                <span className="text-sm font-semibold uppercase tracking-wider leading-normal text-muted-foreground">
                  TEAMS
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {teams.map((team) => (
                    <span
                      key={team.id}
                      className={cn(
                        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-sm font-medium leading-normal",
                        getTeamBadgeClasses(team.tone)
                      )}
                    >
                      {team.label}
                    </span>
                  ))}
                  {extraTeamCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowExtraTeams((prev) => !prev)}
                      aria-expanded={showExtraTeams}
                      className="inline-flex min-h-10 items-center rounded-md px-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      +{extraTeamCount}
                    </button>
                  )}
                </div>

                <AnimatePresence>
                  {showExtraTeams && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full z-30 mt-2 w-48 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-md"
                    >
                      <p className="text-sm font-semibold text-foreground">
                        Additional teams
                      </p>
                      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                        {EXTRA_TEAM_NAMES.map((name) => (
                          <li key={name}>{name}</li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right action buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-label="Toggle flow comments"
                aria-pressed={showComments}
                onClick={() => setShowComments((prev) => !prev)}
                className={cn(
                  "inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  showComments
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-foreground hover:bg-muted"
                )}
              >
                <MessageSquare className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-pressed={isEditingMode}
                onClick={() => {
                  const next = !isEditingMode;
                  setIsEditingMode(next);
                  if (next && !selectedStepId && steps.length > 0) {
                    setSelectedStepId(steps[0].id);
                  }
                }}
                className={cn(
                  "inline-flex h-10 min-h-10 items-center rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  isEditingMode
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-card text-foreground hover:bg-muted"
                )}
              >
                {isEditingMode ? "Editing" : "Edit"}
              </button>

              <button
                type="button"
                onClick={handleShareClick}
                className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Share2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>{shareFeedback ? "Copied" : "Share"}</span>
              </button>
            </div>
          </header>

          {/* Canvas + optional side drawer */}
          <div className="relative flex flex-1 flex-col overflow-hidden lg:flex-row">
            {/* Dotted flow canvas */}
            <div className="relative flex-1 overflow-hidden bg-muted/20 p-4 sm:p-6">
              {/* SVG dotted background pattern */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  <pattern
                    id={patternId}
                    width="20"
                    height="20"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="2" cy="2" r="1.2" className="fill-border" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill={`url(#${patternId})`} />
              </svg>

              {/* Floating zoom bar and branch filter */}
              <div className="relative z-10 mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-card/90 p-1 shadow-sm">
                  {(["all", "match", "no-match"] as const).map((branchKey) => {
                    const active = activeBranchFilter === branchKey;
                    const label =
                      branchKey === "all"
                        ? "All branches"
                        : branchKey === "match"
                        ? branchLabels.match
                        : branchLabels.noMatch;
                    return (
                      <button
                        key={branchKey}
                        type="button"
                        onClick={() => setActiveBranchFilter(branchKey)}
                        className={cn(
                          "inline-flex h-10 min-h-10 items-center rounded-full px-3 text-sm font-medium capitalize leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div
                  role="group"
                  aria-label="Canvas zoom controls"
                  className="inline-flex items-center rounded-xl border border-border bg-card shadow-sm"
                >
                  <button
                    type="button"
                    aria-label="Zoom out"
                    disabled={zoomIndex === 0}
                    onClick={() => setZoomIndex((idx) => Math.max(0, idx - 1))}
                    className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-l-xl text-foreground transition-colors hover:bg-muted disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Minus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Reset zoom to 100%"
                    onClick={() => setZoomIndex(2)}
                    className="inline-flex min-h-10 items-center border-x border-border px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {zoomPercent}%
                  </button>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    disabled={zoomIndex === ZOOM_LEVELS.length - 1}
                    onClick={() =>
                      setZoomIndex((idx) => Math.min(ZOOM_LEVELS.length - 1, idx + 1))
                    }
                    className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-r-xl text-foreground transition-colors hover:bg-muted disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Flow Diagram */}
              <div
                style={{
                  transform: `scale(${scaleFactor})`,
                  transformOrigin: "top center",
                }}
                className="relative z-10 mx-auto flex max-w-4xl flex-col items-center pb-6 transition-transform duration-200"
              >
                {/* Start Pill */}
                <div className="inline-flex items-center rounded-xl border border-border bg-card px-5 py-2 text-sm font-semibold leading-normal text-foreground shadow-sm">
                  Start
                </div>

                {/* Connector line */}
                <div aria-hidden="true" className="h-6 w-px bg-border" />

                {/* Root steps */}
                <div className="flex w-full flex-col items-center gap-4">
                  {rootSteps.map((step) => (
                    <StepCard
                      key={step.id}
                      step={step}
                      isSelected={selectedStepId === step.id}
                      onSelect={(s) => setSelectedStepId(s.id)}
                    />
                  ))}
                </div>

                {/* Connector down to decision diamond */}
                <div aria-hidden="true" className="h-6 w-px bg-border" />

                {/* Decision Diamond */}
                <div className="relative flex w-full flex-col items-center">
                  <button
                    type="button"
                    aria-label="Decision gate: check lead match"
                    onClick={() =>
                      setActiveBranchFilter((prev) =>
                        prev === "all"
                          ? "match"
                          : prev === "match"
                          ? "no-match"
                          : "all"
                      )
                    }
                    className="group relative z-10 flex h-12 w-12 rotate-45 items-center justify-center rounded-xl border border-border bg-card shadow-sm transition-colors hover:border-primary outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <span className="flex h-7 w-7 -rotate-45 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                      <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </span>
                  </button>

                  {/* Desktop branch SVG horizontal connector */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden w-full max-w-2xl md:block"
                  >
                    <svg viewBox="0 0 600 48" className="h-12 w-full overflow-visible">
                      <path
                        d="M 300 0 L 160 0 Q 140 0 140 20 L 140 48"
                        fill="none"
                        strokeWidth="1.5"
                        className="stroke-primary/60"
                      />
                      <path
                        d="M 300 0 L 440 0 Q 460 0 460 20 L 460 48"
                        fill="none"
                        strokeWidth="1.5"
                        className="stroke-border"
                      />
                    </svg>
                  </div>
                </div>

                {/* Two-branch grid */}
                <div className="mt-4 grid w-full grid-cols-1 gap-6 md:mt-0 md:grid-cols-2 md:gap-8">
                  {/* Left Branch: match */}
                  <div
                    className={cn(
                      "flex flex-col items-center transition-opacity duration-200",
                      activeBranchFilter === "no-match" ? "opacity-40" : "opacity-100"
                    )}
                  >
                    <div className="mb-3 flex items-center gap-3">
                      <button
                        type="button"
                        aria-label={`Add step to ${branchLabels.match} branch`}
                        onClick={() => handleInsertBranchStep("match")}
                        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-primary bg-card text-primary shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground">
                          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </span>
                      </button>
                      <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-0.5 text-sm font-medium leading-normal text-foreground">
                        {branchLabels.match}
                      </span>
                    </div>

                    <div className="flex w-full flex-col items-center">
                      {matchSteps.map((step, index) => (
                        <div key={step.id} className="flex w-full flex-col items-center">
                          {index > 0 && (
                            <div aria-hidden="true" className="h-6 w-px bg-border" />
                          )}
                          <StepCard
                            step={step}
                            isSelected={selectedStepId === step.id}
                            onSelect={(s) => setSelectedStepId(s.id)}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Dashed merge line on desktop */}
                    <div
                      aria-hidden="true"
                      className="mt-4 hidden h-6 w-px border-l border-dashed border-border md:block"
                    />
                  </div>

                  {/* Right Branch: no match */}
                  <div
                    className={cn(
                      "flex flex-col items-center transition-opacity duration-200",
                      activeBranchFilter === "match" ? "opacity-40" : "opacity-100"
                    )}
                  >
                    <div className="mb-3 flex items-center gap-3">
                      <span className="rounded-full border border-border bg-card px-3 py-0.5 text-sm font-medium leading-normal text-muted-foreground">
                        {branchLabels.noMatch}
                      </span>
                      <button
                        type="button"
                        aria-label={`Add step to ${branchLabels.noMatch} branch`}
                        onClick={() => handleInsertBranchStep("no-match")}
                        className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:border-primary hover:text-primary">
                          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </span>
                      </button>
                    </div>

                    <div className="flex w-full flex-col items-center">
                      {noMatchSteps.map((step, index) => (
                        <div key={step.id} className="flex w-full flex-col items-center">
                          {index > 0 && (
                            <div aria-hidden="true" className="h-6 w-px bg-border" />
                          )}
                          <StepCard
                            step={step}
                            isSelected={selectedStepId === step.id}
                            onSelect={(s) => setSelectedStepId(s.id)}
                          />
                        </div>
                      ))}
                    </div>

                    <div
                      aria-hidden="true"
                      className="my-3 h-10 w-px border-l border-dashed border-border"
                    />

                    {/* End pill */}
                    <div className="inline-flex items-center rounded-xl border border-border bg-card px-5 py-2 text-sm font-semibold leading-normal text-foreground shadow-sm">
                      End
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Slide-over Step Editor / Inspector Drawer */}
            <AnimatePresence>
              {(selectedStep || showComments) && (
                <motion.aside
                  aria-label={selectedStep ? "Step editor" : "Flow comments"}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 24 }}
                  transition={{ duration: 0.18 }}
                  className="w-full shrink-0 border-t border-border bg-card p-5 lg:w-80 lg:border-l lg:border-t-0"
                >
                  {selectedStep ? (
                    <div className="flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            Step {selectedStep.stepNumber}
                          </p>
                          <h3 className="text-lg font-semibold leading-normal text-foreground">
                            Edit step details
                          </h3>
                        </div>
                        <button
                          type="button"
                          aria-label="Close step editor"
                          onClick={() => setSelectedStepId(null)}
                          className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-sm font-medium text-foreground">
                          Title
                        </span>
                        <input
                          type="text"
                          value={selectedStep.title}
                          onChange={(e) =>
                            handleUpdateSelected({ title: e.target.value })
                          }
                          className="min-h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        />
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-sm font-medium text-foreground">
                          Description
                        </span>
                        <textarea
                          rows={3}
                          value={selectedStep.description}
                          onChange={(e) =>
                            handleUpdateSelected({ description: e.target.value })
                          }
                          className="rounded-xl border border-input bg-background p-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        />
                      </label>

                      <div className="grid grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1.5">
                          <span className="text-sm font-medium text-foreground">
                            Priority
                          </span>
                          <select
                            value={selectedStep.priority}
                            onChange={(e) =>
                              handleUpdateSelected({
                                priority: e.target.value as OnboardingStepPriority,
                              })
                            }
                            className="min-h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          >
                            <option value="Trivial">Trivial</option>
                            <option value="Standard">Standard</option>
                            <option value="Blocker">Blocker</option>
                          </select>
                        </label>

                        <label className="flex flex-col gap-1.5">
                          <span className="text-sm font-medium text-foreground">
                            Timing
                          </span>
                          <input
                            type="text"
                            value={selectedStep.timingLabel}
                            onChange={(e) =>
                              handleUpdateSelected({ timingLabel: e.target.value })
                            }
                            className="min-h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          />
                        </label>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-3 border-t border-border pt-4">
                        {selectedStep.branch !== "root" ? (
                          <button
                            type="button"
                            onClick={handleDeleteSelected}
                            className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-destructive/40 bg-destructive/15 px-3 text-sm font-medium text-foreground transition-colors hover:bg-destructive/25 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        ) : (
                          <span className="text-sm text-muted-foreground">
                            Entry step
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => setSelectedStepId(null)}
                          className="inline-flex h-10 min-h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-foreground">
                          Team notes
                        </h3>
                        <button
                          type="button"
                          aria-label="Close team notes"
                          onClick={() => setShowComments(false)}
                          className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/40 p-3">
                        <p className="text-sm font-semibold text-foreground">
                          Sales Ops
                        </p>
                        <p className="mt-1 text-sm leading-normal text-muted-foreground">
                          Keep onboarding message SLA under 30 minutes for qualified leads.
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/40 p-3">
                        <p className="text-sm font-semibold text-foreground">
                          Design system
                        </p>
                        <p className="mt-1 text-sm leading-normal text-muted-foreground">
                          Match gate routes enterprise leads directly to a sales owner.
                        </p>
                      </div>
                    </div>
                  )}
                </motion.aside>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default OnboardingBranchFlow;
