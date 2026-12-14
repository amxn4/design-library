"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Briefcase,
  Calendar,
  Check,
  ChevronLeft,
  Compass,
  FilePlus2,
  HelpCircle,
  Info,
  Mail,
  Megaphone,
  MessageSquare,
  MessageSquareText,
  MonitorPlay,
  Package,
  PhoneCall,
  Plus,
  Search,
  Settings,
  Store,
  Video,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Tokenized text segment inside an automated sequence email body.
 */
export interface SequenceBodySegment {
  /** Whether the segment is plain prose or a CRM personalization token. */
  kind: "text" | "token";
  /** Text content or token label (e.g. "First name"). */
  value: string;
}

/**
 * Individual step inside an outreach sequence template.
 */
export interface SequenceStep {
  /** Unique step ID. */
  id: string;
  /** Step type rendered in the card header. */
  type: "automated-email" | "call" | "email";
  /** Step badge label (e.g. "Step 1"). */
  stepLabel: string;
  /** Header title (e.g. "Automated email", "Call", "Email"). */
  title: string;
  /** Optional email template name. */
  templateName?: string;
  /** Optional email subject line. */
  subject?: string;
  /** Optional tokenized body paragraphs. */
  bodyParagraphs?: SequenceBodySegment[][];
  /** Delay in business days before creating or sending this step. */
  delayDays?: number;
  /** Optional timing label when there is no editable delay input. */
  timingLabel?: string;
  /** Optional task title for call or manual steps. */
  taskTitle?: string;
  /** Whether the sequence continues if the manual task is skipped. */
  continueWithoutCompleting?: boolean;
}

/**
 * Pre-made or blank sequence template available in the picker.
 */
export interface SequenceTemplate {
  /** Unique template ID. */
  id: string;
  /** Template name displayed in the card. */
  name: string;
  /** Short summary describing when to use the sequence. */
  description: string;
  /** Icon key rendered beside the title. */
  icon: "scratch" | "conversation" | "tradeshow" | "demo" | "followup";
  /** Total step count label (defaults to steps.length). */
  totalStepsCount?: number;
  /** Baseline business days to complete the sequence. */
  baseBusinessDays: number;
  /** Ordered sequence steps displayed in the preview pane. */
  steps: SequenceStep[];
}

/**
 * Props for SequenceTemplatePreview.
 */
export interface SequenceTemplatePreviewProps {
  /** Top bar section title. */
  workspaceTitle?: string;
  /** Brand wordmark text displayed at the top left. */
  brandName?: string;
  /** Signed-in user display name. */
  userName?: string;
  /** Signed-in user role label. */
  userRole?: string;
  /** Initial selected template ID. */
  defaultTemplateId?: string;
  /** Custom list of sequence templates. */
  templates?: SequenceTemplate[];
  /** Additional Tailwind classes on the outer container. */
  className?: string;
  /** Callback fired when "Open builder" is clicked. */
  onOpenBuilder?: (template: SequenceTemplate) => void;
  /** Callback fired when the Back button is clicked. */
  onBack?: () => void;
}

const DEFAULT_TEMPLATES: SequenceTemplate[] = [
  {
    id: "scratch",
    name: "Start from scratch",
    description: "Start with a blank sequence and add your own emails and tasks.",
    icon: "scratch",
    totalStepsCount: 1,
    baseBusinessDays: 1,
    steps: [
      {
        id: "scratch-1",
        type: "automated-email",
        stepLabel: "Step 1",
        title: "Automated email",
        templateName: "Blank Intro Email",
        subject: "Quick question about your workflow",
        bodyParagraphs: [
          [
            { kind: "text", value: "Hi " },
            { kind: "token", value: "First name" },
            { kind: "text", value: "," },
          ],
          [
            { kind: "text", value: "Write your opening message or insert a saved snippet for " },
            { kind: "token", value: "Company" },
            { kind: "text", value: "." },
          ],
        ],
      },
    ],
  },
  {
    id: "recent-conversation",
    name: "Recent conversation",
    description: "A prospect has downloaded content from your website and you want to reach out.",
    icon: "conversation",
    totalStepsCount: 5,
    baseBusinessDays: 6,
    steps: [
      {
        id: "rc-1",
        type: "automated-email",
        stepLabel: "Step 1",
        title: "Automated email",
        templateName: "Recent Conversion (Email #1)",
        subject: "What did you think?",
        bodyParagraphs: [
          [
            { kind: "text", value: "Hey " },
            { kind: "token", value: "First name" },
          ],
          [
            { kind: "text", value: "I saw you downloaded " },
            { kind: "token", value: "Product name" },
            { kind: "text", value: " from our website and wanted to hear what stood out." },
          ],
        ],
      },
      {
        id: "rc-2",
        type: "call",
        stepLabel: "Step 2",
        title: "Call",
        delayDays: 2,
        taskTitle: "Call contact to follow up",
        continueWithoutCompleting: true,
      },
      {
        id: "rc-3",
        type: "email",
        stepLabel: "Step 3",
        title: "Email",
        timingLabel: "Create task immediately",
        subject: "Sharing two customer examples",
        bodyParagraphs: [
          [
            { kind: "text", value: "Hi " },
            { kind: "token", value: "First name" },
            { kind: "text", value: ", here is how teams at " },
            { kind: "token", value: "Industry" },
            { kind: "text", value: " set up weekly reporting in ten minutes." },
          ],
        ],
      },
    ],
  },
  {
    id: "trade-show",
    name: "Trade Show or Conference Follow Up",
    description: "A sequence designed to follow up with a prospect you met at a trade show or conference.",
    icon: "tradeshow",
    totalStepsCount: 4,
    baseBusinessDays: 5,
    steps: [
      {
        id: "ts-1",
        type: "automated-email",
        stepLabel: "Step 1",
        title: "Automated email",
        templateName: "Booth Conversation Follow-up",
        subject: "Great meeting you at the booth",
        bodyParagraphs: [
          [
            { kind: "text", value: "Hi " },
            { kind: "token", value: "First name" },
            { kind: "text", value: "," },
          ],
          [
            { kind: "text", value: "Good speaking at " },
            { kind: "token", value: "Event name" },
            { kind: "text", value: ". Sending over the checklist we discussed." },
          ],
        ],
      },
      {
        id: "ts-2",
        type: "call",
        stepLabel: "Step 2",
        title: "Call",
        delayDays: 3,
        taskTitle: "Call prospect to book 15-minute walkthrough",
        continueWithoutCompleting: false,
      },
      {
        id: "ts-3",
        type: "email",
        stepLabel: "Step 3",
        title: "Email",
        timingLabel: "Create task in 2 business days",
        subject: "Still interested in reviewing Q3 setup?",
        bodyParagraphs: [
          [
            { kind: "text", value: "Let me know if Tuesday works for a quick review with " },
            { kind: "token", value: "Company" },
            { kind: "text", value: "." },
          ],
        ],
      },
    ],
  },
  {
    id: "product-demo",
    name: "Product or Demo Request",
    description: "A prospect has indicated that they want to learn more about your product.",
    icon: "demo",
    totalStepsCount: 4,
    baseBusinessDays: 4,
    steps: [
      {
        id: "pd-1",
        type: "automated-email",
        stepLabel: "Step 1",
        title: "Automated email",
        templateName: "Demo Request Scheduling",
        subject: "Times for your product walkthrough",
        bodyParagraphs: [
          [
            { kind: "text", value: "Hi " },
            { kind: "token", value: "First name" },
            { kind: "text", value: "," },
          ],
          [
            { kind: "text", value: "Thanks for requesting a look at " },
            { kind: "token", value: "Product name" },
            { kind: "text", value: ". Pick a slot on my calendar or reply with two windows that work." },
          ],
        ],
      },
      {
        id: "pd-2",
        type: "call",
        stepLabel: "Step 2",
        title: "Call",
        delayDays: 1,
        taskTitle: "Call to confirm demo agenda and attendees",
        continueWithoutCompleting: true,
      },
      {
        id: "pd-3",
        type: "email",
        stepLabel: "Step 3",
        title: "Email",
        timingLabel: "Create task immediately",
        subject: "Pre-read before our call",
        bodyParagraphs: [
          [
            { kind: "text", value: "Attached a two-page architecture overview for " },
            { kind: "token", value: "Company" },
            { kind: "text", value: "." },
          ],
        ],
      },
    ],
  },
  {
    id: "post-call",
    name: "Post call/meeting follow up Sequence",
    description: "Follow up email with your prospect after initial discovery meeting has been completed.",
    icon: "followup",
    totalStepsCount: 3,
    baseBusinessDays: 5,
    steps: [
      {
        id: "pc-1",
        type: "automated-email",
        stepLabel: "Step 1",
        title: "Automated email",
        templateName: "Discovery Recap & Next Steps",
        subject: "Notes and action items from our call",
        bodyParagraphs: [
          [
            { kind: "text", value: "Hi " },
            { kind: "token", value: "First name" },
            { kind: "text", value: "," },
          ],
          [
            { kind: "text", value: "Here are the three milestones we agreed on for " },
            { kind: "token", value: "Company" },
            { kind: "text", value: " ahead of next Friday's rollout." },
          ],
        ],
      },
      {
        id: "pc-2",
        type: "call",
        stepLabel: "Step 2",
        title: "Call",
        delayDays: 3,
        taskTitle: "Check in on security review feedback",
        continueWithoutCompleting: true,
      },
    ],
  },
];

function renderTemplateIcon(icon: SequenceTemplate["icon"]) {
  switch (icon) {
    case "scratch":
      return <FilePlus2 className="h-5 w-5 text-muted-foreground" strokeWidth={2} aria-hidden="true" />;
    case "conversation":
      return <MessageSquareText className="h-5 w-5 text-muted-foreground" strokeWidth={2} aria-hidden="true" />;
    case "tradeshow":
      return <Video className="h-5 w-5 text-muted-foreground" strokeWidth={2} aria-hidden="true" />;
    case "demo":
      return <Package className="h-5 w-5 text-muted-foreground" strokeWidth={2} aria-hidden="true" />;
    case "followup":
      return <PhoneCall className="h-5 w-5 text-muted-foreground" strokeWidth={2} aria-hidden="true" />;
  }
}

function renderStepHeaderIcon(type: SequenceStep["type"]) {
  if (type === "call") {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
        <PhoneCall className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
      <Mail className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
    </span>
  );
}

/**
 * Sales outreach sequence template picker with search, pre-made cards,
 * live connected step preview, personalization token pills, and editable delays.
 */
export function SequenceTemplatePreview({
  workspaceTitle = "Tools",
  brandName = "Kirrivan",
  userName = "John Kuy",
  userRole = "CEO, Superadmin",
  defaultTemplateId = "recent-conversation",
  templates = DEFAULT_TEMPLATES,
  className,
  onOpenBuilder,
  onBack,
}: SequenceTemplatePreviewProps) {
  const instanceId = useId();
  const [activeRailId, setActiveRailId] = useState("sequences");
  const [searchQuery, setSearchQuery] = useState("");
  const [globalSearch, setGlobalSearch] = useState("");
  const [selectedId, setSelectedId] = useState(defaultTemplateId);
  const [delayOverrides, setDelayOverrides] = useState<Record<string, number>>({});
  const [continueOverrides, setContinueOverrides] = useState<Record<string, boolean>>({});
  const [builderFeedback, setBuilderFeedback] = useState<string | null>(null);

  useEffect(() => {
    setSelectedId(defaultTemplateId);
  }, [defaultTemplateId]);

  const scratchTemplate = templates.find((t) => t.id === "scratch");
  const premadeTemplates = useMemo(() => {
    const q = (searchQuery.trim() || globalSearch.trim()).toLowerCase();
    return templates
      .filter((t) => t.id !== "scratch")
      .filter((t) => {
        if (!q) return true;
        return (
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.steps.some(
            (step) =>
              step.title.toLowerCase().includes(q) ||
              (step.subject?.toLowerCase().includes(q) ?? false)
          )
        );
      });
  }, [templates, searchQuery, globalSearch]);

  const activeTemplate = useMemo(() => {
    return templates.find((t) => t.id === selectedId) ?? templates[0];
  }, [templates, selectedId]);

  const computedDays = useMemo(() => {
    if (!activeTemplate) return 0;
    const extraDelta = activeTemplate.steps.reduce((sum, step) => {
      if (typeof step.delayDays !== "number") return sum;
      const override = delayOverrides[step.id];
      if (typeof override === "number") {
        return sum + (override - step.delayDays);
      }
      return sum;
    }, 0);
    return Math.max(1, activeTemplate.baseBusinessDays + extraDelta);
  }, [activeTemplate, delayOverrides]);

  const handleOpenBuilder = () => {
    if (!activeTemplate) return;
    setBuilderFeedback(`Opened "${activeTemplate.name}" in builder`);
    onOpenBuilder?.(activeTemplate);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Sequence template preview"
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        {/* Top workspace bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <MonitorPlay className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="text-base font-bold tracking-tight text-foreground">
                {brandName}
              </span>
            </div>

            <span className="hidden h-5 w-px bg-border sm:inline-block" aria-hidden="true" />
            <span className="text-base font-medium text-foreground">{workspaceTitle}</span>
          </div>

          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2">
            <div className="relative min-w-0 flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search lead, contact, and more"
                aria-label="Search leads and contacts"
                className="min-h-10 w-full rounded-full border border-input bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              />
            </div>

            <button
              type="button"
              aria-label="Create new item"
              onClick={handleOpenBuilder}
              className="flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Plus className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>

            <div className="hidden items-center gap-1 md:flex">
              {[
                { label: "Team messages", icon: MessageSquare },
                { label: "Sequence alerts", icon: Bell },
                { label: "Schedule calendar", icon: Calendar },
              ].map((btn) => {
                const Icon = btn.icon;
                return (
                  <button
                    key={btn.label}
                    type="button"
                    aria-label={btn.label}
                    onClick={() => setBuilderFeedback(btn.label)}
                    className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <div className="hidden items-center gap-2 border-l border-border pl-3 sm:flex">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground">
                {userName
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)}
              </div>
              <div className="text-left leading-normal">
                <p className="text-sm font-semibold text-foreground">{userName}</p>
                <p className="text-sm text-muted-foreground">{userRole}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Body shell */}
        <div className="flex min-w-0 flex-1">
          {/* Left slim icon rail */}
          <aside
            aria-label="Tools navigation"
            className="hidden md:flex md:w-16 md:shrink-0 md:flex-col md:items-center md:justify-between md:border-r md:border-border md:bg-muted/20 md:py-4"
          >
            <nav aria-label="Sales sections" className="flex flex-col items-center gap-1">
              {[
                { id: "explore", label: "Explore", icon: Compass },
                { id: "calendar", label: "Calendar", icon: Calendar },
                { id: "campaigns", label: "Campaigns", icon: Megaphone },
                { id: "store", label: "Templates hub", icon: Store },
                { id: "sequences", label: "Sequences", icon: Briefcase },
                { id: "reports", label: "Reports", icon: BarChart3 },
              ].map((rail) => {
                const Icon = rail.icon;
                const isActive = rail.id === activeRailId;
                return (
                  <button
                    key={rail.id}
                    type="button"
                    aria-label={rail.label}
                    aria-pressed={isActive}
                    onClick={() => setActiveRailId(rail.id)}
                    className={cn(
                      "relative flex min-h-10 min-w-10 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`seq-rail-pill-${instanceId}`}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl border border-primary/30 bg-primary/10"
                      />
                    )}
                    <Icon className="relative z-10 h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </button>
                );
              })}
            </nav>

            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                aria-label="Help center"
                onClick={() => setBuilderFeedback("Sequence guide opened")}
                className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <HelpCircle className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Sequence settings"
                onClick={() => setBuilderFeedback("Workspace settings opened")}
                className="flex min-h-10 min-w-10 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Settings className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </aside>

          {/* Two-column sequence selector + live preview */}
          <div className="grid min-w-0 flex-1 grid-cols-1 lg:grid-cols-12">
            {/* Middle template selector */}
            <div className="flex min-w-0 flex-col gap-4 border-b border-border p-4 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r xl:col-span-4">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setBuilderFeedback("Returned to sequences list");
                    onBack?.();
                  }}
                  className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full pr-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background">
                    <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span>Back</span>
                </button>
                <h2 className="mt-1 text-xl font-bold leading-normal text-foreground">
                  Create Sequence
                </h2>
              </div>

              {/* Search sequence */}
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sequence"
                  aria-label="Search sequence templates"
                  className="min-h-10 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                />
              </div>

              {/* Start from scratch */}
              {scratchTemplate && (
                <button
                  type="button"
                  onClick={() => setSelectedId(scratchTemplate.id)}
                  className={cn(
                    "relative flex min-h-10 w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selectedId === scratchTemplate.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-muted/40"
                  )}
                >
                  <span className="flex h-10 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50">
                    {renderTemplateIcon(scratchTemplate.icon)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold leading-normal text-foreground">
                      {scratchTemplate.name}
                    </p>
                    <p className="mt-1 text-sm leading-normal text-muted-foreground">
                      {scratchTemplate.description}
                    </p>
                  </div>
                </button>
              )}

              {/* Pre-made sequence list */}
              <div className="space-y-3 pt-1">
                <h3 className="text-base font-semibold leading-normal text-foreground">
                  Start with a pre-made sequence
                </h3>

                <div className="space-y-3">
                  {premadeTemplates.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                      No templates match "{searchQuery}".
                    </div>
                  ) : (
                    premadeTemplates.map((template) => {
                      const isSelected = selectedId === template.id;
                      return (
                        <button
                          key={template.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedId(template.id)}
                          className={cn(
                            "relative flex min-h-10 w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isSelected
                              ? "border-primary bg-primary/5 shadow-sm"
                              : "border-border bg-card hover:bg-muted/40"
                          )}
                        >
                          <span className="flex h-10 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50">
                            {renderTemplateIcon(template.icon)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-base font-semibold leading-normal text-foreground">
                              {template.name}
                            </p>
                            <p className="mt-1 text-sm leading-normal text-muted-foreground">
                              {template.description}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Right preview pane */}
            <div className="flex min-w-0 flex-col gap-5 bg-muted/20 p-4 sm:p-6 lg:col-span-7 xl:col-span-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-bold leading-normal text-foreground">
                      Preview
                    </h2>
                    {builderFeedback && (
                      <span
                        role="status"
                        className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground"
                      >
                        <Check className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
                        <span>{builderFeedback}</span>
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-base font-medium leading-normal text-foreground">
                    A contact will be unenrolled from this sequence in any of these cases
                  </p>
                  <p className="mt-1 text-sm leading-normal text-muted-foreground">
                    {activeTemplate?.totalStepsCount ?? activeTemplate?.steps.length ?? 0} steps ·{" "}
                    {computedDays} business days to complete
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleOpenBuilder}
                  className="inline-flex h-10 min-h-10 shrink-0 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span>Open builder</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                </motion.button>
              </div>

              {/* Connected timeline step cards */}
              <AnimatePresence mode="wait" initial={false}>
                {activeTemplate && (
                  <motion.div
                    key={activeTemplate.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    {activeTemplate.steps.map((step, index) => {
                      const isLast = index === activeTemplate.steps.length - 1;
                      const currentDelay =
                        delayOverrides[step.id] ?? step.delayDays ?? 2;
                      const currentContinue =
                        continueOverrides[step.id] ??
                        step.continueWithoutCompleting ??
                        false;

                      return (
                        <div key={step.id} className="flex min-w-0 items-stretch gap-3 sm:gap-4">
                          {/* Timeline badge & connector line */}
                          <div className="flex shrink-0 flex-col items-center">
                            <span className="inline-flex min-h-9 items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground shadow-sm">
                              {step.stepLabel}
                            </span>
                            {!isLast && (
                              <span
                                aria-hidden="true"
                                className="mt-2 w-px flex-1 bg-border"
                              />
                            )}
                          </div>

                          {/* Step card */}
                          <div className="min-w-0 flex-1 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
                            <div className="flex items-center gap-3">
                              {renderStepHeaderIcon(step.type)}
                              <h3 className="text-base font-semibold leading-normal text-foreground">
                                {step.title}
                              </h3>
                            </div>

                            {step.templateName && (
                              <div className="mt-4 border-b border-border pb-3 text-sm leading-normal">
                                <span className="text-muted-foreground">Template: </span>
                                <span className="font-semibold text-foreground">
                                  {step.templateName}
                                </span>
                              </div>
                            )}

                            {typeof step.delayDays === "number" && (
                              <div className="mt-4 flex flex-wrap items-center gap-2">
                                <span className="inline-flex h-10 min-h-10 items-center rounded-full border border-border bg-muted/40 px-3 text-sm font-medium text-foreground">
                                  Create task in
                                </span>
                                <label htmlFor={`delay-${step.id}-${instanceId}`} className="sr-only">
                                  Business days delay for {step.stepLabel}
                                </label>
                                <input
                                  id={`delay-${step.id}-${instanceId}`}
                                  type="number"
                                  min={1}
                                  max={30}
                                  value={currentDelay}
                                  onChange={(e) => {
                                    const parsed = Number.parseInt(e.target.value, 10);
                                    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 30) {
                                      setDelayOverrides((prev) => ({
                                        ...prev,
                                        [step.id]: parsed,
                                      }));
                                    }
                                  }}
                                  className="min-h-10 w-20 rounded-xl border border-input bg-background px-3 text-center text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                                <span className="inline-flex h-10 min-h-10 items-center rounded-full border border-border bg-muted/40 px-3 text-sm font-medium text-foreground">
                                  Business day
                                </span>
                              </div>
                            )}

                            {step.timingLabel && (
                              <div className="mt-4">
                                <span className="inline-flex h-10 min-h-10 items-center rounded-full border border-border bg-muted/40 px-3 text-sm font-medium text-foreground">
                                  {step.timingLabel}
                                </span>
                              </div>
                            )}

                            {step.taskTitle && (
                              <div className="mt-4 space-y-2">
                                <p className="text-sm leading-normal text-muted-foreground">
                                  Task title
                                </p>
                                <p className="text-base font-semibold leading-normal text-foreground">
                                  {step.taskTitle}
                                </p>
                              </div>
                            )}

                            {typeof step.continueWithoutCompleting === "boolean" && (
                              <label className="mt-4 flex min-h-10 cursor-pointer items-center gap-3 text-sm leading-normal text-foreground">
                                <input
                                  type="checkbox"
                                  checked={currentContinue}
                                  onChange={(e) =>
                                    setContinueOverrides((prev) => ({
                                      ...prev,
                                      [step.id]: e.target.checked,
                                    }))
                                  }
                                  className="h-5 w-5 rounded border-input accent-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                                <span>Continue without completing task</span>
                                <Info
                                  className="h-4 w-4 shrink-0 text-muted-foreground"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              </label>
                            )}

                            {step.subject && (
                              <div className="mt-3 border-b border-border pb-3 text-sm leading-normal">
                                <span className="text-muted-foreground">Subject: </span>
                                <span className="font-semibold text-foreground">
                                  {step.subject}
                                </span>
                              </div>
                            )}

                            {step.bodyParagraphs && (
                              <div className="mt-3 space-y-2 text-base leading-normal text-foreground">
                                {step.bodyParagraphs.map((line, lIdx) => (
                                  <p key={lIdx} className="flex flex-wrap items-center gap-1.5">
                                    {line.map((seg, sIdx) =>
                                      seg.kind === "token" ? (
                                        <span
                                          key={sIdx}
                                          className="inline-flex items-center rounded-lg border border-border bg-secondary px-2.5 py-0.5 text-sm font-medium text-secondary-foreground"
                                        >
                                          {seg.value}
                                        </span>
                                      ) : (
                                        <span key={sIdx}>{seg.value}</span>
                                      )
                                    )}
                                  </p>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
