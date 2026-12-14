"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileCheck,
  FileText,
  FolderOpen,
  Gavel,
  Heart,
  History,
  Mail,
  MapPin,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Identifier for the seven candidate profile tabs.
 */
export type CandidateTabId =
  | "cv"
  | "applied-job"
  | "interview"
  | "offer"
  | "compliance"
  | "document"
  | "activity";

/**
 * Ordered hiring pipeline stage keys.
 */
export type PipelineStageKey =
  | "application"
  | "shortlist"
  | "interview"
  | "offer"
  | "decision";

/**
 * Application status values.
 */
export type ApplicationStatus = "Active" | "Completed";

/**
 * Candidate profile summary shown in the top toolbar.
 */
export interface CandidateProfile {
  /** Unique candidate identifier. */
  id: string;
  /** Full candidate name. */
  name: string;
  /** Two-letter initials for the avatar badge. */
  initials: string;
  /** Current role or specialization. */
  headline: string;
  /** Location label. */
  location: string;
  /** Email address. */
  email: string;
  /** Whether the candidate is starred as a favorite. */
  isFavorite?: boolean;
}

/**
 * Single job application tracked in the candidate pipeline.
 */
export interface JobApplicationItem {
  /** Unique job application ID. */
  id: string;
  /** Reference code displayed in metadata (e.g., JOB-7781). */
  jobCode: string;
  /** Job title. */
  title: string;
  /** Current active or completed status. */
  status: ApplicationStatus;
  /** Whether the job is assigned to the current recruiter. */
  assignedToMe: boolean;
  /** Employment type label. */
  employmentType: string;
  /** Work location label. */
  location: string;
  /** Candidate source channel. */
  source: string;
  /** Human-readable application date. */
  appliedAt: string;
  /** Current stage index from 0 to 4. */
  stageIndex: number;
  /** Whether the candidate was rejected at the final step. */
  isRejected?: boolean;
}

/**
 * Candidate tab definition.
 */
export interface CandidateTabItem {
  /** Tab identifier. */
  id: CandidateTabId;
  /** Visible tab label. */
  label: string;
}

/**
 * Props for CandidateJobPipeline.
 */
export interface CandidateJobPipelineProps {
  /** Candidate records navigable via previous/next toolbar buttons. */
  candidates?: CandidateProfile[];
  /** Initial selected candidate ID. */
  defaultCandidateId?: string;
  /** Initial active tab ID. */
  defaultTabId?: CandidateTabId;
  /** Initial job applications list. */
  initialApplications?: JobApplicationItem[];
  /** Optional outer container class name. */
  className?: string;
  /** Callback fired when an application stage changes or is rejected. */
  onApplicationChange?: (applications: JobApplicationItem[]) => void;
  /** Callback fired when Send Message or Send Email is submitted. */
  onSendOutreach?: (payload: {
    candidateId: string;
    channel: "message" | "email";
    body: string;
  }) => void;
}

const PIPELINE_STAGES: { key: PipelineStageKey; label: string }[] = [
  { key: "application", label: "Application" },
  { key: "shortlist", label: "Shortlist" },
  { key: "interview", label: "Interview" },
  { key: "offer", label: "Offer" },
  { key: "decision", label: "Final Decision" },
];

const CANDIDATE_TABS: CandidateTabItem[] = [
  { id: "cv", label: "CV" },
  { id: "applied-job", label: "Applied Job" },
  { id: "interview", label: "Interview" },
  { id: "offer", label: "Offer" },
  { id: "compliance", label: "Compliance" },
  { id: "document", label: "Document" },
  { id: "activity", label: "Activity" },
];

const DEFAULT_CANDIDATES: CandidateProfile[] = [
  {
    id: "cand-1",
    name: "Tariq Al-Harbi",
    initials: "TA",
    headline: "Senior Instructional Designer",
    location: "Riyadh",
    email: "tariq.harbi@example.com",
    isFavorite: true,
  },
  {
    id: "cand-2",
    name: "Nadia Mansour",
    initials: "NM",
    headline: "Curriculum Lead",
    location: "Jeddah",
    email: "nadia.mansour@example.com",
    isFavorite: false,
  },
  {
    id: "cand-3",
    name: "Omar Qureshi",
    initials: "OQ",
    headline: "STEM Program Coordinator",
    location: "Riyadh",
    email: "omar.qureshi@example.com",
    isFavorite: false,
  },
];

const DEFAULT_APPLICATIONS: JobApplicationItem[] = [
  {
    id: "app-1",
    jobCode: "JOB-7781",
    title: "Math Teacher",
    status: "Active",
    assignedToMe: true,
    employmentType: "Full Time",
    location: "Riyadh",
    source: "Career Site",
    appliedAt: "14 April 2025",
    stageIndex: 2,
    isRejected: false,
  },
  {
    id: "app-2",
    jobCode: "JOB-7742",
    title: "Learning & Development Specialist",
    status: "Completed",
    assignedToMe: false,
    employmentType: "Full Time",
    location: "Riyadh",
    source: "Agency",
    appliedAt: "14 April 2025",
    stageIndex: 4,
    isRejected: true,
  },
];

function getTabIcon(tabId: CandidateTabId) {
  switch (tabId) {
    case "cv":
      return FileText;
    case "applied-job":
      return Briefcase;
    case "interview":
      return Users;
    case "offer":
      return Award;
    case "compliance":
      return ShieldCheck;
    case "document":
      return FolderOpen;
    case "activity":
      return History;
  }
}

function getStageIcon(key: PipelineStageKey) {
  switch (key) {
    case "application":
      return CheckCircle2;
    case "shortlist":
      return UserCheck;
    case "interview":
      return Users;
    case "offer":
      return Mail;
    case "decision":
      return Gavel;
  }
}

/**
 * Interactive candidate job application tracker with header actions, animated tabs,
 * searchable job cards, inline job creator, and 5-step hiring pipeline controls.
 */
export function CandidateJobPipeline({
  candidates = DEFAULT_CANDIDATES,
  defaultCandidateId = "cand-1",
  defaultTabId = "applied-job",
  initialApplications = DEFAULT_APPLICATIONS,
  className,
  onApplicationChange,
  onSendOutreach,
}: CandidateJobPipelineProps) {
  const layoutGroupId = useId();
  const [candidateList, setCandidateList] =
    useState<CandidateProfile[]>(candidates);
  const [activeCandidateIndex, setActiveCandidateIndex] = useState(() => {
    const idx = candidates.findIndex((c) => c.id === defaultCandidateId);
    return idx >= 0 ? idx : 0;
  });
  const [activeTab, setActiveTab] = useState<CandidateTabId>(defaultTabId);
  const [applications, setApplications] =
    useState<JobApplicationItem[]>(initialApplications);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [outreachChannel, setOutreachChannel] = useState<
    "message" | "email" | null
  >(null);
  const [outreachText, setOutreachText] = useState("");
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newLocation, setNewLocation] = useState("Riyadh");
  const [newType, setNewType] = useState("Full Time");
  const [newSource, setNewSource] = useState("Career Site");

  useEffect(() => {
    if (!statusFeedback) return;
    const timer = window.setTimeout(() => setStatusFeedback(null), 2600);
    return () => window.clearTimeout(timer);
  }, [statusFeedback]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenuId(null);
        setHeaderMenuOpen(false);
        setOutreachChannel(null);
        setShowAddForm(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const currentCandidate = candidateList[activeCandidateIndex] ?? candidateList[0];

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.jobCode.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q)
    );
  }, [applications, searchQuery]);

  const updateApplications = (
    updater: (prev: JobApplicationItem[]) => JobApplicationItem[]
  ) => {
    setApplications((prev) => {
      const next = updater(prev);
      onApplicationChange?.(next);
      return next;
    });
  };

  const handleToggleFavorite = () => {
    setCandidateList((prev) =>
      prev.map((cand, index) =>
        index === activeCandidateIndex
          ? { ...cand, isFavorite: !cand.isFavorite }
          : cand
      )
    );
  };

  const handleStepCandidate = (delta: number) => {
    setActiveCandidateIndex((prev) => {
      const next = prev + delta;
      if (next < 0) return candidateList.length - 1;
      if (next >= candidateList.length) return 0;
      return next;
    });
  };

  const handleAdvanceStage = (appId: string) => {
    updateApplications((prev) =>
      prev.map((item) => {
        if (item.id !== appId || item.isRejected) return item;
        const nextStage = Math.min(PIPELINE_STAGES.length - 1, item.stageIndex + 1);
        const nextStatus: ApplicationStatus =
          nextStage === PIPELINE_STAGES.length - 1 ? "Completed" : "Active";
        return {
          ...item,
          stageIndex: nextStage,
          status: nextStatus,
        };
      })
    );
  };

  const handleSelectStage = (appId: string, stageIdx: number) => {
    updateApplications((prev) =>
      prev.map((item) => {
        if (item.id !== appId) return item;
        const isFinal = stageIdx === PIPELINE_STAGES.length - 1;
        return {
          ...item,
          stageIndex: stageIdx,
          isRejected: false,
          status: isFinal ? "Completed" : "Active",
        };
      })
    );
  };

  const handleRejectApplication = (appId: string) => {
    updateApplications((prev) =>
      prev.map((item) =>
        item.id === appId
          ? {
              ...item,
              stageIndex: PIPELINE_STAGES.length - 1,
              isRejected: true,
              status: "Completed",
            }
          : item
      )
    );
  };

  const handleToggleStatus = (appId: string) => {
    updateApplications((prev) =>
      prev.map((item) => {
        if (item.id !== appId) return item;
        const nextStatus: ApplicationStatus =
          item.status === "Active" ? "Completed" : "Active";
        return {
          ...item,
          status: nextStatus,
          isRejected: nextStatus === "Active" ? false : item.isRejected,
        };
      })
    );
  };

  const handleToggleAssigned = (appId: string) => {
    updateApplications((prev) =>
      prev.map((item) =>
        item.id === appId ? { ...item, assignedToMe: !item.assignedToMe } : item
      )
    );
    setOpenMenuId(null);
  };

  const handleRemoveApplication = (appId: string) => {
    updateApplications((prev) => prev.filter((item) => item.id !== appId));
    setOpenMenuId(null);
  };

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    const codeNum = 7782 + applications.length;
    const created: JobApplicationItem = {
      id: `app-${Date.now()}`,
      jobCode: `JOB-${codeNum}`,
      title: trimmed,
      status: "Active",
      assignedToMe: true,
      employmentType: newType,
      location: newLocation.trim() || "Riyadh",
      source: newSource,
      appliedAt: "18 April 2025",
      stageIndex: 0,
      isRejected: false,
    };

    updateApplications((prev) => [created, ...prev]);
    setNewTitle("");
    setShowAddForm(false);
    setStatusFeedback(`Added ${created.title} to pipeline.`);
  };

  const handleSubmitOutreach = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outreachChannel || !outreachText.trim() || !currentCandidate) return;
    onSendOutreach?.({
      candidateId: currentCandidate.id,
      channel: outreachChannel,
      body: outreachText.trim(),
    });
    setStatusFeedback(
      `${outreachChannel === "email" ? "Email" : "Message"} queued for ${currentCandidate.name}.`
    );
    setOutreachText("");
    setOutreachChannel(null);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Candidate job pipeline"
        className={cn(
          "w-full overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        {/* Top candidate action toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold leading-normal text-primary-foreground">
              {currentCandidate.initials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-lg font-semibold leading-normal text-foreground">
                  {currentCandidate.name}
                </h2>
                <span className="rounded-full bg-secondary px-3 py-1 text-sm font-medium leading-normal text-secondary-foreground">
                  {activeCandidateIndex + 1} / {candidateList.length}
                </span>
              </div>
              <p className="truncate text-sm leading-normal text-muted-foreground">
                {currentCandidate.headline} · {currentCandidate.location}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleStepCandidate(-1)}
                aria-label="Previous candidate"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleStepCandidate(1)}
                aria-label="Next candidate"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label={
                currentCandidate.isFavorite
                  ? "Remove candidate from favorites"
                  : "Mark candidate as favorite"
              }
              aria-pressed={Boolean(currentCandidate.isFavorite)}
              className={cn(
                "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                currentCandidate.isFavorite
                  ? "border-destructive/30 bg-destructive/15 text-destructive"
                  : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Heart
                className={cn(
                  "h-4 w-4",
                  currentCandidate.isFavorite && "fill-current"
                )}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setHeaderMenuOpen((prev) => !prev)}
                aria-label="More candidate actions"
                aria-expanded={headerMenuOpen}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <MoreHorizontal className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <AnimatePresence>
                {headerMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddForm(true);
                        setActiveTab("applied-job");
                        setHeaderMenuOpen(false);
                      }}
                      className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-medium leading-normal transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Assign new job</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFeedback(`Copied email ${currentCandidate.email}`);
                        setHeaderMenuOpen(false);
                      }}
                      className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-medium leading-normal transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover"
                    >
                      <Mail className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Copy candidate email</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() =>
                setOutreachChannel((prev) => (prev === "message" ? null : "message"))
              }
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Send Message</span>
            </button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() =>
                setOutreachChannel((prev) => (prev === "email" ? null : "email"))
              }
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Mail className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Send Email</span>
            </motion.button>
          </div>
        </div>

        {/* Inline Outreach Composer */}
        <AnimatePresence>
          {outreachChannel && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSubmitOutreach}
              className="overflow-hidden border-b border-border bg-muted/40 px-4 sm:px-6"
            >
              <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
                <label htmlFor={`${layoutGroupId}-outreach`} className="sr-only">
                  Outreach message
                </label>
                <input
                  id={`${layoutGroupId}-outreach`}
                  type="text"
                  value={outreachText}
                  onChange={(e) => setOutreachText(e.target.value)}
                  placeholder={
                    outreachChannel === "email"
                      ? `Write an email to ${currentCandidate.name} (${currentCandidate.email})...`
                      : `Write a direct message to ${currentCandidate.name}...`
                  }
                  className="min-h-11 flex-1 rounded-xl border border-input bg-background px-4 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Send className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>Send</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOutreachChannel(null)}
                    aria-label="Close outreach composer"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Feedback Banner */}
        <AnimatePresence>
          {statusFeedback && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              role="status"
              className="border-b border-border bg-secondary/70 px-4 py-2 text-sm font-medium leading-normal text-secondary-foreground sm:px-6"
            >
              {statusFeedback}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabbed navigation */}
        <div
          role="tablist"
          aria-label="Candidate profile sections"
          className="flex flex-wrap items-center gap-1 border-b border-border px-4 pt-2 sm:px-6"
        >
          {CANDIDATE_TABS.map((tab) => {
            const Icon = getTabIcon(tab.id);
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative inline-flex min-h-11 items-center gap-2 rounded-t-xl px-3 py-2 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.id === "applied-job" && (
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-sm font-semibold leading-normal text-secondary-foreground">
                    {applications.length}
                  </span>
                )}
                {isActive && (
                  <motion.span
                    layoutId={`${layoutGroupId}-tab-underline`}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Main Tab Content */}
        <div className="p-4 sm:p-6">
          {activeTab === "applied-job" ? (
            <div className="space-y-4">
              {/* Search & Add Job Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-full sm:max-w-xs">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <label htmlFor={`${layoutGroupId}-search`} className="sr-only">
                    Search applied jobs
                  </label>
                  <input
                    id={`${layoutGroupId}-search`}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search..."
                    className="min-h-11 w-full rounded-xl border border-input bg-background pl-10 pr-4 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  />
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowAddForm((prev) => !prev)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Add Job</span>
                </motion.button>
              </div>

              {/* Add Job Inline Drawer */}
              <AnimatePresence>
                {showAddForm && (
                  <motion.form
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleCreateJob}
                    className="rounded-2xl border border-border bg-muted/40 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold leading-normal text-foreground">
                        Add job application
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        aria-label="Cancel adding job"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label
                          htmlFor={`${layoutGroupId}-job-title`}
                          className="mb-1 block text-sm font-medium leading-normal text-foreground"
                        >
                          Role title
                        </label>
                        <input
                          id={`${layoutGroupId}-job-title`}
                          type="text"
                          required
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="e.g. Physics Instructor"
                          className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`${layoutGroupId}-job-location`}
                          className="mb-1 block text-sm font-medium leading-normal text-foreground"
                        >
                          Location
                        </label>
                        <input
                          id={`${layoutGroupId}-job-location`}
                          type="text"
                          value={newLocation}
                          onChange={(e) => setNewLocation(e.target.value)}
                          className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`${layoutGroupId}-job-type`}
                          className="mb-1 block text-sm font-medium leading-normal text-foreground"
                        >
                          Employment type
                        </label>
                        <select
                          id={`${layoutGroupId}-job-type`}
                          value={newType}
                          onChange={(e) => setNewType(e.target.value)}
                          className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <option value="Full Time">Full Time</option>
                          <option value="Part Time">Part Time</option>
                          <option value="Contract">Contract</option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor={`${layoutGroupId}-job-source`}
                          className="mb-1 block text-sm font-medium leading-normal text-foreground"
                        >
                          Source
                        </label>
                        <select
                          id={`${layoutGroupId}-job-source`}
                          value={newSource}
                          onChange={(e) => setNewSource(e.target.value)}
                          className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <option value="Career Site">Career Site</option>
                          <option value="Agency">Agency</option>
                          <option value="Referral">Referral</option>
                        </select>
                      </div>
                    </div>
                    <div className="mt-4 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        <span>Save job</span>
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Job Application Cards */}
              <div className="space-y-4">
                <AnimatePresence initial={false}>
                  {filteredApplications.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="rounded-2xl border border-dashed border-border p-6 text-center"
                    >
                      <p className="text-base font-medium leading-normal text-foreground">
                        No matching applications
                      </p>
                      <p className="mt-1 text-sm leading-normal text-muted-foreground">
                        Clear the search filter or add a new job application for {currentCandidate.name}.
                      </p>
                    </motion.div>
                  ) : (
                    filteredApplications.map((app) => {
                      const nextStage =
                        PIPELINE_STAGES[
                          Math.min(PIPELINE_STAGES.length - 1, app.stageIndex + 1)
                        ];
                      const currentStage = PIPELINE_STAGES[app.stageIndex];
                      const canAdvance =
                        !app.isRejected &&
                        app.stageIndex < PIPELINE_STAGES.length - 1 &&
                        app.status === "Active";

                      return (
                        <motion.article
                          key={app.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
                        >
                          {/* Left accent bar */}
                          <div
                            aria-hidden="true"
                            className={cn(
                              "absolute inset-y-0 left-0 w-1.5",
                              app.status === "Active"
                                ? "bg-primary"
                                : app.isRejected
                                  ? "bg-destructive"
                                  : "bg-secondary-foreground/50"
                            )}
                          />

                          <div className="p-4 pl-6 sm:p-5 sm:pl-7">
                            {/* Top Row */}
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-lg font-semibold leading-normal text-foreground">
                                  {app.title}
                                </h3>

                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(app.id)}
                                  aria-label={`Toggle status for ${app.title}`}
                                  className={cn(
                                    "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                                    app.status === "Active"
                                      ? "border-primary/25 bg-primary/10 text-foreground hover:bg-primary/15"
                                      : "border-border bg-secondary text-secondary-foreground hover:bg-secondary/80"
                                  )}
                                >
                                  <CheckCircle2
                                    className="h-4 w-4 shrink-0"
                                    strokeWidth={2}
                                    aria-hidden="true"
                                  />
                                  <span>{app.status}</span>
                                  <ChevronDown
                                    className="h-4 w-4 shrink-0 text-muted-foreground"
                                    strokeWidth={2}
                                    aria-hidden="true"
                                  />
                                </button>

                                {app.assignedToMe && (
                                  <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3 text-sm font-medium leading-normal text-secondary-foreground">
                                    <UserCheck
                                      className="h-4 w-4 shrink-0"
                                      strokeWidth={2}
                                      aria-hidden="true"
                                    />
                                    <span>Assigned to me</span>
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-sm leading-normal text-muted-foreground">
                                  Applied at{" "}
                                  <strong className="font-semibold text-foreground">
                                    {app.appliedAt}
                                  </strong>
                                </span>

                                <div className="relative">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setOpenMenuId((prev) =>
                                        prev === app.id ? null : app.id
                                      )
                                    }
                                    aria-label={`Actions for ${app.title}`}
                                    aria-expanded={openMenuId === app.id}
                                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                                  >
                                    <MoreHorizontal
                                      className="h-4 w-4"
                                      strokeWidth={2}
                                      aria-hidden="true"
                                    />
                                  </button>
                                  <AnimatePresence>
                                    {openMenuId === app.id && (
                                      <motion.div
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 6 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute right-0 z-20 mt-2 w-52 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lg"
                                      >
                                        <button
                                          type="button"
                                          onClick={() => handleToggleAssigned(app.id)}
                                          className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-medium leading-normal transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover"
                                        >
                                          <UserCheck
                                            className="h-4 w-4"
                                            strokeWidth={2}
                                            aria-hidden="true"
                                          />
                                          <span>
                                            {app.assignedToMe
                                              ? "Unassign from me"
                                              : "Assign to me"}
                                          </span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleRemoveApplication(app.id)}
                                          className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-medium leading-normal text-destructive transition-colors hover:bg-destructive/10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover"
                                        >
                                          <X
                                            className="h-4 w-4"
                                            strokeWidth={2}
                                            aria-hidden="true"
                                          />
                                          <span>Remove application</span>
                                        </button>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              </div>
                            </div>

                            {/* Metadata Row */}
                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm leading-normal text-muted-foreground">
                              <span>
                                ID:{" "}
                                <strong className="font-medium text-foreground">
                                  {app.jobCode}
                                </strong>
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                <span>{app.employmentType}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                <span>{app.location}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Building2 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                <span>{app.source}</span>
                              </span>
                            </div>

                            {/* Interactive 5-Step Stage Pipeline + Controls */}
                            <div className="mt-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                              <div className="flex-1 rounded-2xl border border-border bg-muted/30 p-3">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {PIPELINE_STAGES.map((stage, idx) => {
                                    const isFinalNode = idx === PIPELINE_STAGES.length - 1;
                                    const isRejectedNode = isFinalNode && Boolean(app.isRejected);
                                    const isCompleted =
                                      !isRejectedNode && idx < app.stageIndex;
                                    const isCurrent =
                                      !isRejectedNode && idx === app.stageIndex;
                                    const StageIcon = getStageIcon(stage.key);

                                    return (
                                      <div
                                        key={stage.key}
                                        className="flex flex-wrap items-center gap-1.5"
                                      >
                                        <button
                                          type="button"
                                          onClick={() => handleSelectStage(app.id, idx)}
                                          className={cn(
                                            "inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                                            isRejectedNode &&
                                              "bg-destructive/15 text-foreground",
                                            isCompleted &&
                                              "text-foreground hover:bg-muted",
                                            isCurrent &&
                                              "bg-primary/10 font-semibold text-foreground ring-1 ring-primary/30",
                                            !isCompleted &&
                                              !isCurrent &&
                                              !isRejectedNode &&
                                              "text-muted-foreground hover:bg-muted hover:text-foreground"
                                          )}
                                        >
                                          <span
                                            className={cn(
                                              "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                                              isRejectedNode &&
                                                "bg-destructive text-destructive-foreground",
                                              isCompleted &&
                                                "bg-primary text-primary-foreground",
                                              isCurrent &&
                                                "bg-primary/20 text-foreground",
                                              !isCompleted &&
                                                !isCurrent &&
                                                !isRejectedNode &&
                                                "bg-muted text-muted-foreground"
                                            )}
                                          >
                                            {isRejectedNode ? (
                                              <X
                                                className="h-4 w-4"
                                                strokeWidth={2}
                                                aria-hidden="true"
                                              />
                                            ) : isCompleted ? (
                                              <Check
                                                className="h-4 w-4"
                                                strokeWidth={2}
                                                aria-hidden="true"
                                              />
                                            ) : (
                                              <StageIcon
                                                className="h-4 w-4"
                                                strokeWidth={2}
                                                aria-hidden="true"
                                              />
                                            )}
                                          </span>
                                          <span>
                                            {isRejectedNode ? "Rejected" : stage.label}
                                          </span>
                                        </button>

                                        {idx < PIPELINE_STAGES.length - 1 && (
                                          <div
                                            aria-hidden="true"
                                            className={cn(
                                              "hidden h-0.5 w-3 rounded-full sm:block",
                                              idx < app.stageIndex
                                                ? "bg-primary"
                                                : "bg-border"
                                            )}
                                          />
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Action Buttons */}
                              {canAdvance && (
                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleRejectApplication(app.id)}
                                    aria-label={`Reject ${app.title}`}
                                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-destructive transition-colors hover:bg-destructive/10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                                  >
                                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                                  </button>

                                  <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => handleAdvanceStage(app.id)}
                                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                                  >
                                    <span>{currentStage.label}</span>
                                    <ArrowRight
                                      className="h-4 w-4 text-muted-foreground"
                                      strokeWidth={2}
                                      aria-hidden="true"
                                    />
                                    <span className="text-muted-foreground">
                                      {nextStage.label}
                                    </span>
                                  </motion.button>
                                </div>
                              )}
                            </div>
                          </div>
                        </motion.article>
                      );
                    })
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="rounded-2xl border border-border bg-muted/20 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold leading-normal text-foreground">
                    {CANDIDATE_TABS.find((t) => t.id === activeTab)?.label} —{" "}
                    {currentCandidate.name}
                  </h3>
                  <p className="mt-1 text-sm leading-normal text-muted-foreground">
                    {activeTab === "cv" &&
                      "8 years in curriculum architecture, classroom instruction, and bilingual faculty coaching."}
                    {activeTab === "interview" &&
                      "Technical teaching demonstration scheduled for 22 April 2025 at 10:30 AM AST."}
                    {activeTab === "offer" &&
                      "Compensation band pending panel calibration after the final interview scorecard."}
                    {activeTab === "compliance" &&
                      "Teaching credential verified; background check cleared on 12 April 2025."}
                    {activeTab === "document" &&
                      "3 files uploaded: Resume_2025.pdf, Credential_Cert.pdf, Portfolio_Samples.pdf."}
                    {activeTab === "activity" &&
                      "Moved to Interview stage on Math Teacher (JOB-7781) by recruiting coordinator."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("applied-job")}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Calendar className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Back to Applied Job</span>
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-sm font-medium leading-normal text-muted-foreground">
                    Candidate email
                  </p>
                  <p className="mt-1 truncate text-base font-semibold leading-normal text-foreground">
                    {currentCandidate.email}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-sm font-medium leading-normal text-muted-foreground">
                    Active roles
                  </p>
                  <p className="mt-1 text-base font-semibold leading-normal text-foreground">
                    {applications.filter((a) => a.status === "Active").length} open
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-sm font-medium leading-normal text-muted-foreground">
                    Verification
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-base font-semibold leading-normal text-foreground">
                    <FileCheck className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    <span>Documents checked</span>
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </MotionConfig>
  );
}
