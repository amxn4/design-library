"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Layers,
  Mail,
  MailPlus,
  MessageSquare,
  MoreVertical,
  Pencil,
  Phone,
  Play,
  Plus,
  Send,
  Settings,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Wand2,
  X,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines conditional class names with Tailwind CSS conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported campaign builder wizard stage identifiers.
 */
export type OutreachBuilderStage =
  | "contacts"
  | "steps"
  | "settings"
  | "overview";

/**
 * Channel/type for an individual step in the outreach sequence.
 */
export type OutreachStepKind = "email" | "follow-up" | "connect" | "call";

/**
 * Single step card inside an outreach sequence.
 */
export interface OutreachSequenceStep {
  /** Unique step identifier. */
  id: string;
  /** Channel/type of outreach step. */
  kind: OutreachStepKind;
  /** Visible title next to the step number. */
  title: string;
  /** Optional subtitle badge such as "Threaded Follow-up". */
  badge?: string;
  /** Delay in days from campaign start. */
  dayOffset: number;
  /** Whether this step is active in the cadence. */
  enabled: boolean;
  /** Optional email subject line. */
  subject?: string;
  /** Label preceding the body preview for non-email steps. */
  bodyLabel?: string;
  /** Step message template supporting `{token}` variables. */
  body: string;
}

/**
 * Recipient contact entry selectable in the Contacts stage.
 */
export interface OutreachContact {
  /** Unique contact identifier. */
  id: string;
  /** Contact full name. */
  name: string;
  /** Role or title. */
  role: string;
  /** Company name. */
  company: string;
  /** Whether the contact is included in the send list. */
  selected: boolean;
}

/**
 * Campaign delivery settings managed in the Settings stage.
 */
export interface OutreachCampaignSettings {
  /** Stop sequence automatically when a contact replies. */
  stopOnReply: boolean;
  /** Skip Saturday and Sunday deliveries. */
  weekdaysOnly: boolean;
  /** Maximum sends allowed per day. */
  dailyLimit: number;
  /** Sending window summary string. */
  sendWindow: string;
}

/**
 * Props accepted by the OutreachSequenceBuilder component.
 */
export interface OutreachSequenceBuilderProps {
  /** Initial campaign title. */
  campaignName?: string;
  /** Subtitle under the campaign name. */
  campaignStatusLabel?: string;
  /** Active stage ID when controlled. */
  activeStage?: OutreachBuilderStage;
  /** Initial stage ID when uncontrolled. */
  defaultStage?: OutreachBuilderStage;
  /** Initial sequence steps. */
  steps?: OutreachSequenceStep[];
  /** Total contact count shown when contacts list is summarized. */
  baseContactCount?: number;
  /** Optional class name on the outer shell. */
  className?: string;
  /** Fired whenever the user changes wizard stage. */
  onStageChange?: (stage: OutreachBuilderStage) => void;
  /** Fired whenever steps are updated or toggled. */
  onStepsChange?: (steps: OutreachSequenceStep[]) => void;
  /** Fired when the campaign is launched from Overview or Next. */
  onLaunch?: (payload: {
    campaignName: string;
    enabledSteps: number;
    contactCount: number;
  }) => void;
}

const DEFAULT_STEPS: OutreachSequenceStep[] = [
  {
    id: "step-1",
    kind: "email",
    title: "Email",
    dayOffset: 1,
    enabled: true,
    subject: "Reaching out",
    body: "Hey {first_name}, I noticed {company} is hiring product designers in {industry} and wanted to share how our team handles design handoff.",
  },
  {
    id: "step-2",
    kind: "follow-up",
    title: "Follow-up Email",
    badge: "Threaded Follow-up",
    dayOffset: 4,
    enabled: true,
    subject: "Reaching out",
    body: "Hey {first_name}, following up on my note about {company} in {industry} — happy to send a two-minute walkthrough if helpful.",
  },
  {
    id: "step-3",
    kind: "connect",
    title: "Connect - Automatic",
    dayOffset: 10,
    enabled: true,
    bodyLabel: "Connection message:",
    body: "Hey {first_name}, would love to connect with you here on LinkedIn.",
  },
];

const DEFAULT_CONTACTS: OutreachContact[] = [
  {
    id: "c-1",
    name: "Maya Lin",
    role: "Staff Product Designer",
    company: "Northstar Labs",
    selected: true,
  },
  {
    id: "c-2",
    name: "Devon Brooks",
    role: "Design Lead",
    company: "Kestrel Systems",
    selected: true,
  },
  {
    id: "c-3",
    name: "Priya Nair",
    role: "Principal Product Designer",
    company: "Pinecrest Health",
    selected: true,
  },
  {
    id: "c-4",
    name: "Jordan Vance",
    role: "UX Architect",
    company: "Quillbox",
    selected: true,
  },
];

const STAGES: Array<{
  id: OutreachBuilderStage;
  number: number;
  label: string;
  icon: typeof CheckCircle2;
}> = [
  { id: "contacts", number: 1, label: "Contacts", icon: CheckCircle2 },
  { id: "steps", number: 2, label: "Steps", icon: Layers },
  { id: "settings", number: 3, label: "Settings", icon: Settings },
  { id: "overview", number: 4, label: "Overview", icon: Eye },
];

const TOKEN_VARIABLES = ["{first_name}", "{company}", "{industry}"];

/**
 * Renders text with `{token}` variables highlighted using semantic primary chips.
 */
function renderTokenizedCopy(text: string) {
  const parts = text.split(/(\{[a-z_]+\})/g);
  return parts.map((part, idx) => {
    if (/^\{[a-z_]+\}$/.test(part)) {
      return (
        <span
          key={`${part}-${idx}`}
          className="inline-block rounded-md bg-primary/10 px-1.5 py-0.5 font-medium text-primary"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={`txt-${idx}`}>{part}</React.Fragment>;
  });
}

function StepIcon({ kind }: { kind: OutreachStepKind }) {
  if (kind === "follow-up") {
    return <MailPlus className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />;
  }
  if (kind === "connect") {
    return <UserPlus className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />;
  }
  if (kind === "call") {
    return <Phone className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />;
  }
  return <Mail className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />;
}

/**
 * Multi-step outreach sequence builder with 4-stage stepper, dotted SVG canvas,
 * interactive step enable/disable switches, variable tokens, and inline step editor.
 */
export function OutreachSequenceBuilder({
  campaignName: initialName = "LA Product Designers",
  campaignStatusLabel = "Draft campaign",
  activeStage: controlledStage,
  defaultStage = "steps",
  steps: initialSteps = DEFAULT_STEPS,
  baseContactCount = 24,
  className,
  onStageChange,
  onStepsChange,
  onLaunch,
}: OutreachSequenceBuilderProps) {
  const [campaignName, setCampaignName] = useState(initialName);
  const [editingTitle, setEditingTitle] = useState(false);
  const [internalStage, setInternalStage] =
    useState<OutreachBuilderStage>(defaultStage);
  const [steps, setSteps] = useState<OutreachSequenceStep[]>(initialSteps);
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [savedLabel, setSavedLabel] = useState("Draft saved 10 seconds ago");
  const [contacts, setContacts] =
    useState<OutreachContact[]>(DEFAULT_CONTACTS);
  const [campaignSettings, setCampaignSettings] =
    useState<OutreachCampaignSettings>({
      stopOnReply: true,
      weekdaysOnly: true,
      dailyLimit: 40,
      sendWindow: "9:00 AM - 5:00 PM PST",
    });
  const [launchedNotice, setLaunchedNotice] = useState<string | null>(null);

  const stage = controlledStage ?? internalStage;

  useEffect(() => {
    setCampaignName(initialName);
  }, [initialName]);

  useEffect(() => {
    if (controlledStage === undefined) {
      setInternalStage(defaultStage);
    }
  }, [defaultStage, controlledStage]);

  const deselectedCount = contacts.filter((c) => !c.selected).length;
  const activeContactCount = Math.max(0, baseContactCount - deselectedCount);
  const enabledStepCount = useMemo(
    () => steps.filter((step) => step.enabled).length,
    [steps]
  );

  const markSaved = () => {
    setSavedLabel("Draft saved just now");
  };

  const setStage = (next: OutreachBuilderStage) => {
    if (controlledStage === undefined) {
      setInternalStage(next);
    }
    onStageChange?.(next);
  };

  const updateSteps = (
    updater: (prev: OutreachSequenceStep[]) => OutreachSequenceStep[]
  ) => {
    setSteps((prev) => {
      const next = updater(prev);
      onStepsChange?.(next);
      return next;
    });
    markSaved();
  };

  const handleToggleStep = (id: string) => {
    updateSteps((prev) =>
      prev.map((step) =>
        step.id === id ? { ...step, enabled: !step.enabled } : step
      )
    );
  };

  const handleUpdateStepField = (
    id: string,
    patch: Partial<OutreachSequenceStep>
  ) => {
    updateSteps((prev) =>
      prev.map((step) => (step.id === id ? { ...step, ...patch } : step))
    );
  };

  const handleInsertToken = (id: string, token: string) => {
    updateSteps((prev) =>
      prev.map((step) =>
        step.id === id
          ? {
              ...step,
              body: step.body.endsWith(" ")
                ? `${step.body}${token}`
                : `${step.body} ${token}`,
            }
          : step
      )
    );
  };

  const handleAddStep = (kind: OutreachStepKind) => {
    const lastDay = steps[steps.length - 1]?.dayOffset ?? 0;
    const newId = `step-${Date.now()}`;
    const newStep: OutreachSequenceStep =
      kind === "connect"
        ? {
            id: newId,
            kind: "connect",
            title: "Connect - Automatic",
            dayOffset: lastDay + 3,
            enabled: true,
            bodyLabel: "Connection message:",
            body: "Hey {first_name}, happy to connect and share notes on {company}.",
          }
        : kind === "call"
        ? {
            id: newId,
            kind: "call",
            title: "Phone Call",
            dayOffset: lastDay + 3,
            enabled: true,
            bodyLabel: "Call script:",
            body: "Quick intro call with {first_name} at {company} regarding design ops.",
          }
        : {
            id: newId,
            kind: "follow-up",
            title: "Follow-up Email",
            badge: "Threaded Follow-up",
            dayOffset: lastDay + 3,
            enabled: true,
            subject: "Quick follow-up",
            body: "Hi {first_name}, wanted to bump this up in case {company} is reviewing new tooling this quarter.",
          };

    updateSteps((prev) => [...prev, newStep]);
    setEditingStepId(newId);
  };

  const handleRemoveStep = (id: string) => {
    updateSteps((prev) => prev.filter((s) => s.id !== id));
    if (editingStepId === id) setEditingStepId(null);
  };

  const currentStageIndex = STAGES.findIndex((s) => s.id === stage);

  const handlePrevious = () => {
    if (currentStageIndex > 0) {
      setStage(STAGES[currentStageIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (currentStageIndex < STAGES.length - 1) {
      setStage(STAGES[currentStageIndex + 1].id);
    } else {
      setLaunchedNotice(
        `Campaign "${campaignName}" queued for ${activeContactCount} contacts across ${enabledStepCount} active steps.`
      );
      onLaunch?.({
        campaignName,
        enabledSteps: enabledStepCount,
        contactCount: activeContactCount,
      });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Reset stage to Steps"
              onClick={() => setStage("steps")}
              className="inline-flex h-10 min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>

            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-muted/50 text-foreground">
              <Wand2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </span>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {editingTitle ? (
                  <input
                    type="text"
                    value={campaignName}
                    onChange={(e) => {
                      setCampaignName(e.target.value);
                      markSaved();
                    }}
                    onBlur={() => setEditingTitle(false)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") setEditingTitle(false);
                    }}
                    aria-label="Campaign name"
                    className="min-h-10 rounded-lg border border-input bg-background px-3 text-base font-semibold leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  />
                ) : (
                  <h2 className="truncate text-base font-semibold leading-normal text-foreground">
                    {campaignName}
                  </h2>
                )}
                <button
                  type="button"
                  aria-label="Rename campaign"
                  onClick={() => setEditingTitle((prev) => !prev)}
                  className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Pencil
                    className="h-4 w-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
              </div>
              <p className="text-sm leading-normal text-muted-foreground">
                {campaignStatusLabel}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-expanded={feedbackOpen}
              onClick={() => {
                setFeedbackOpen((prev) => !prev);
                setFeedbackSent(false);
              }}
              className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <MessageSquare
                className="h-4 w-4"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>Feedback</span>
            </button>
            <span className="text-sm leading-normal text-muted-foreground">
              {savedLabel}
            </span>
          </div>
        </header>

        {/* Feedback collapsible strip */}
        <AnimatePresence initial={false}>
          {feedbackOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.16 }}
              className="overflow-hidden border-b border-border bg-muted/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                {feedbackSent ? (
                  <p className="text-sm font-medium leading-normal text-foreground">
                    Thanks for sharing feedback on this sequence builder.
                  </p>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!feedbackText.trim()) return;
                      setFeedbackSent(true);
                      setFeedbackText("");
                    }}
                    className="flex w-full flex-wrap items-center gap-2"
                  >
                    <input
                      type="text"
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Share a quick note about the sequence builder..."
                      aria-label="Builder feedback"
                      className="min-h-10 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Send className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Send</span>
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 4-step horizontal stepper bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
          <nav
            aria-label="Campaign builder stages"
            className="flex flex-1 flex-wrap items-center justify-center gap-2"
          >
            {STAGES.map((item, idx) => {
              const Icon = item.icon;
              const isActive = stage === item.id;
              return (
                <React.Fragment key={item.id}>
                  <button
                    type="button"
                    onClick={() => setStage(item.id)}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "relative inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isActive
                        ? "border-primary/40 text-primary"
                        : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="outreach-stepper-pill"
                        className="absolute inset-0 rounded-full bg-primary/10"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                      />
                    )}
                    <Icon
                      className="relative z-10 h-4 w-4 shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span className="relative z-10">
                      {item.number}. {item.label}
                    </span>
                  </button>
                  {idx < STAGES.length - 1 && (
                    <ChevronRight
                      className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:inline-block"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          <button
            type="button"
            aria-pressed={tutorialOpen}
            onClick={() => setTutorialOpen((prev) => !prev)}
            className={cn(
              "inline-flex h-10 min-h-10 items-center gap-2 rounded-full border px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              tutorialOpen
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border bg-background text-foreground hover:bg-muted"
            )}
          >
            <Play className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>Tutorial</span>
          </button>
        </div>

        {/* Tutorial inline banner */}
        <AnimatePresence initial={false}>
          {tutorialOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.16 }}
              className="overflow-hidden border-b border-border bg-primary/5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm leading-normal text-foreground sm:px-6">
                <p>
                  Toggle any sequence switch to pause a touchpoint, edit subjects or day delays inline, or insert personalization tokens such as{" "}
                  <span className="font-semibold">{"{first_name}"}</span> and{" "}
                  <span className="font-semibold">{"{company}"}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setTutorialOpen(false)}
                  className="inline-flex h-10 min-h-10 items-center rounded-full px-3 text-sm font-medium text-primary hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dotted SVG pattern canvas */}
        <div className="relative min-w-0 flex-1 overflow-hidden bg-muted/20 px-4 py-6 sm:px-6 sm:py-8">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
          >
            <defs>
              <pattern
                id="outreach-dot-grid"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="2" cy="2" r="1.2" className="fill-border" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#outreach-dot-grid)" />
          </svg>

          <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center">
            <AnimatePresence mode="wait">
              {stage === "steps" && (
                <motion.div
                  key="stage-steps"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="flex w-full flex-col items-center"
                >
                  {/* Trigger pill */}
                  <div className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium leading-normal text-foreground shadow-sm">
                    <Sparkles
                      className="h-4 w-4 text-primary"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>When it begins...</span>
                  </div>

                  {/* Connector */}
                  <div className="h-5 w-0.5 bg-border" aria-hidden="true" />

                  {/* Vertical step cards */}
                  <div className="flex w-full flex-col items-center">
                    {steps.map((step, index) => {
                      const isEditing = editingStepId === step.id;
                      return (
                        <React.Fragment key={step.id}>
                          <motion.div
                            layout
                            whileHover={{ y: -1 }}
                            transition={{ duration: 0.14 }}
                            className={cn(
                              "w-full rounded-2xl border bg-card shadow-sm transition-colors",
                              step.enabled
                                ? "border-border"
                                : "border-border/70 opacity-75"
                            )}
                          >
                            {/* Card header */}
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
                              <div className="flex min-w-0 flex-wrap items-center gap-2">
                                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60">
                                  <StepIcon kind={step.kind} />
                                </span>
                                <span className="text-base font-semibold leading-normal text-foreground">
                                  {index + 1}. {step.title}
                                </span>
                                {step.badge && (
                                  <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-sm font-medium leading-normal text-secondary-foreground">
                                    {step.badge}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 text-sm leading-normal text-muted-foreground">
                                  <Clock
                                    className="h-4 w-4 shrink-0"
                                    strokeWidth={2}
                                    aria-hidden="true"
                                  />
                                  <span>Day {step.dayOffset}</span>
                                </span>

                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={step.enabled}
                                  aria-label={`Toggle step ${index + 1} ${step.title}`}
                                  onClick={() => handleToggleStep(step.id)}
                                  className="inline-flex min-h-10 items-center rounded-full px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                >
                                  <span
                                    className={cn(
                                      "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
                                      step.enabled
                                        ? "border-primary bg-primary"
                                        : "border-border bg-muted"
                                    )}
                                  >
                                    <motion.span
                                      layout
                                      transition={{
                                        type: "spring",
                                        stiffness: 500,
                                        damping: 34,
                                      }}
                                      className={cn(
                                        "inline-block h-5 w-5 rounded-full bg-background shadow-sm",
                                        step.enabled
                                          ? "translate-x-5"
                                          : "translate-x-0.5"
                                      )}
                                    />
                                  </span>
                                </button>

                                <button
                                  type="button"
                                  aria-label={`Edit step ${index + 1}`}
                                  aria-expanded={isEditing}
                                  onClick={() =>
                                    setEditingStepId((prev) =>
                                      prev === step.id ? null : step.id
                                    )
                                  }
                                  className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                >
                                  <MoreVertical
                                    className="h-4 w-4"
                                    strokeWidth={2}
                                    aria-hidden="true"
                                  />
                                </button>
                              </div>
                            </div>

                            {/* Card body */}
                            <div className="p-4">
                              {step.subject !== undefined && (
                                <p className="mb-2 border-b border-border pb-2 text-sm leading-normal text-muted-foreground">
                                  <span>Subject: </span>
                                  <span className="font-semibold text-foreground">
                                    {step.subject}
                                  </span>
                                </p>
                              )}

                              {step.bodyLabel && (
                                <p className="mb-1 text-sm font-semibold leading-normal text-foreground">
                                  {step.bodyLabel}
                                </p>
                              )}

                              <p className="text-sm leading-normal text-foreground/90">
                                {renderTokenizedCopy(step.body)}
                              </p>

                              {/* Inline step editor */}
                              <AnimatePresence initial={false}>
                                {isEditing && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.16 }}
                                    className="overflow-hidden"
                                  >
                                    <div className="mt-4 flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-3">
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-sm font-semibold leading-normal text-foreground">
                                          Edit step {index + 1}
                                        </span>
                                        <div className="flex items-center gap-2">
                                          <span className="text-sm text-muted-foreground">
                                            Send on Day
                                          </span>
                                          <button
                                            type="button"
                                            aria-label="Decrease day offset"
                                            onClick={() =>
                                              handleUpdateStepField(step.id, {
                                                dayOffset: Math.max(
                                                  1,
                                                  step.dayOffset - 1
                                                ),
                                              })
                                            }
                                            className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-sm font-semibold text-foreground hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                          >
                                            -
                                          </button>
                                          <span className="min-w-8 text-center text-sm font-semibold text-foreground">
                                            {step.dayOffset}
                                          </span>
                                          <button
                                            type="button"
                                            aria-label="Increase day offset"
                                            onClick={() =>
                                              handleUpdateStepField(step.id, {
                                                dayOffset: step.dayOffset + 1,
                                              })
                                            }
                                            className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-sm font-semibold text-foreground hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                          >
                                            +
                                          </button>
                                        </div>
                                      </div>

                                      {step.subject !== undefined && (
                                        <input
                                          type="text"
                                          value={step.subject}
                                          onChange={(e) =>
                                            handleUpdateStepField(step.id, {
                                              subject: e.target.value,
                                            })
                                          }
                                          aria-label="Step subject"
                                          placeholder="Email subject"
                                          className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                        />
                                      )}

                                      <textarea
                                        rows={3}
                                        value={step.body}
                                        onChange={(e) =>
                                          handleUpdateStepField(step.id, {
                                            body: e.target.value,
                                          })
                                        }
                                        aria-label="Step message body"
                                        className="w-full resize-none rounded-xl border border-input bg-background p-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                      />

                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                          {TOKEN_VARIABLES.map((token) => (
                                            <button
                                              key={token}
                                              type="button"
                                              onClick={() =>
                                                handleInsertToken(
                                                  step.id,
                                                  token
                                                )
                                              }
                                              className="inline-flex h-10 min-h-10 items-center rounded-full border border-primary/30 bg-primary/10 px-3 text-sm font-medium text-primary transition-colors hover:bg-primary/20 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                            >
                                              + {token}
                                            </button>
                                          ))}
                                        </div>

                                        <div className="flex items-center gap-2">
                                          {steps.length > 1 && (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                handleRemoveStep(step.id)
                                              }
                                              className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full border border-destructive/40 bg-destructive/15 px-3 text-sm font-medium text-foreground transition-colors hover:bg-destructive/25 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                            >
                                              <Trash2
                                                className="h-4 w-4"
                                                strokeWidth={2}
                                                aria-hidden="true"
                                              />
                                              <span>Remove</span>
                                            </button>
                                          )}
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setEditingStepId(null)
                                            }
                                            className="inline-flex h-10 min-h-10 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                          >
                                            Done
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </motion.div>

                          <div
                            className="h-5 w-0.5 bg-border"
                            aria-hidden="true"
                          />
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {/* Add step actions */}
                  <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card/90 p-3 shadow-sm">
                    <button
                      type="button"
                      onClick={() => handleAddStep("follow-up")}
                      className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Add follow-up email</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddStep("connect")}
                      className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <UserPlus
                        className="h-4 w-4"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>Add connect step</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddStep("call")}
                      className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Phone
                        className="h-4 w-4"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span>Add call step</span>
                    </button>
                  </div>
                </motion.div>
              )}

              {stage === "contacts" && (
                <motion.div
                  key="stage-contacts"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="w-full rounded-2xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                    <div>
                      <h3 className="text-lg font-semibold leading-normal text-foreground">
                        Selected contacts
                      </h3>
                      <p className="text-sm leading-normal text-muted-foreground">
                        {activeContactCount} contacts queued for{" "}
                        {campaignName}
                      </p>
                    </div>
                    <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                      {activeContactCount} total
                    </span>
                  </div>

                  <div className="mt-4 flex flex-col gap-2">
                    {contacts.map((contact) => (
                      <button
                        key={contact.id}
                        type="button"
                        role="checkbox"
                        aria-checked={contact.selected}
                        onClick={() => {
                          setContacts((prev) =>
                            prev.map((c) =>
                              c.id === contact.id
                                ? { ...c, selected: !c.selected }
                                : c
                            )
                          );
                          markSaved();
                        }}
                        className="flex min-h-10 w-full items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-2 text-left transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold leading-normal text-foreground">
                            {contact.name}
                          </p>
                          <p className="truncate text-sm leading-normal text-muted-foreground">
                            {contact.role} · {contact.company}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors",
                            contact.selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-input bg-card"
                          )}
                        >
                          {contact.selected && (
                            <Check
                              className="h-4 w-4"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {stage === "settings" && (
                <motion.div
                  key="stage-settings"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="flex w-full flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="border-b border-border pb-3">
                    <h3 className="text-lg font-semibold leading-normal text-foreground">
                      Delivery settings
                    </h3>
                    <p className="text-sm leading-normal text-muted-foreground">
                      Control pacing, reply handling, and working hours.
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
                    <div>
                      <p className="text-sm font-semibold leading-normal text-foreground">
                        Stop sequence when contact replies
                      </p>
                      <p className="text-sm leading-normal text-muted-foreground">
                        Prevents scheduled follow-ups after a reply arrives.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={campaignSettings.stopOnReply}
                      aria-label="Stop sequence when contact replies"
                      onClick={() => {
                        setCampaignSettings((prev) => ({
                          ...prev,
                          stopOnReply: !prev.stopOnReply,
                        }));
                        markSaved();
                      }}
                      className="inline-flex min-h-10 items-center rounded-full px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <span
                        className={cn(
                          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
                          campaignSettings.stopOnReply
                            ? "border-primary bg-primary"
                            : "border-border bg-muted"
                        )}
                      >
                        <span
                          className={cn(
                            "inline-block h-5 w-5 rounded-full bg-background shadow-sm transition-transform",
                            campaignSettings.stopOnReply
                              ? "translate-x-5"
                              : "translate-x-0.5"
                          )}
                        />
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
                    <div>
                      <p className="text-sm font-semibold leading-normal text-foreground">
                        Send on weekdays only
                      </p>
                      <p className="text-sm leading-normal text-muted-foreground">
                        Window: {campaignSettings.sendWindow}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={campaignSettings.weekdaysOnly}
                      aria-label="Send on weekdays only"
                      onClick={() => {
                        setCampaignSettings((prev) => ({
                          ...prev,
                          weekdaysOnly: !prev.weekdaysOnly,
                        }));
                        markSaved();
                      }}
                      className="inline-flex min-h-10 items-center rounded-full px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <span
                        className={cn(
                          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
                          campaignSettings.weekdaysOnly
                            ? "border-primary bg-primary"
                            : "border-border bg-muted"
                        )}
                      >
                        <span
                          className={cn(
                            "inline-block h-5 w-5 rounded-full bg-background shadow-sm transition-transform",
                            campaignSettings.weekdaysOnly
                              ? "translate-x-5"
                              : "translate-x-0.5"
                          )}
                        />
                      </span>
                    </button>
                  </div>
                </motion.div>
              )}

              {stage === "overview" && (
                <motion.div
                  key="stage-overview"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="flex w-full flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
                >
                  <div className="border-b border-border pb-3">
                    <h3 className="text-lg font-semibold leading-normal text-foreground">
                      Campaign overview
                    </h3>
                    <p className="text-sm leading-normal text-muted-foreground">
                      Review contacts, active touchpoints, and schedule before sending.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-border bg-background p-4">
                      <p className="text-sm leading-normal text-muted-foreground">
                        Contacts
                      </p>
                      <p className="mt-1 text-2xl font-bold text-foreground">
                        {activeContactCount}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-background p-4">
                      <p className="text-sm leading-normal text-muted-foreground">
                        Active steps
                      </p>
                      <p className="mt-1 text-2xl font-bold text-foreground">
                        {enabledStepCount}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-background p-4">
                      <p className="text-sm leading-normal text-muted-foreground">
                        Cadence span
                      </p>
                      <p className="mt-1 text-2xl font-bold text-foreground">
                        Day {steps[steps.length - 1]?.dayOffset ?? 1}
                      </p>
                    </div>
                  </div>

                  {launchedNotice && (
                    <div className="rounded-xl border border-primary/40 bg-primary/10 p-4 text-sm font-medium leading-normal text-foreground">
                      {launchedNotice}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom bar */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-3 sm:px-6">
          <button
            type="button"
            disabled={currentStageIndex <= 0}
            onClick={handlePrevious}
            className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ChevronLeft
              className="h-4 w-4 shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>Previous</span>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2 text-sm leading-normal text-muted-foreground">
            <span>Your campaign will be sent to</span>
            <button
              type="button"
              onClick={() => setStage("contacts")}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 text-sm font-semibold leading-normal text-primary transition-colors hover:bg-primary/20 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Users className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>{activeContactCount} contacts</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span>
              {stage === "overview" ? "Launch campaign" : "Next"}
            </span>
            <ChevronRight
              className="h-4 w-4 shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default OutreachSequenceBuilder;
