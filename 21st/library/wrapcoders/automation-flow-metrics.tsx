"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  BarChart3,
  Bot,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Command,
  Database,
  FileCode2,
  FolderGit2,
  GitBranch,
  GripVertical,
  HelpCircle,
  Inbox,
  Info,
  Layers,
  LayoutDashboard,
  Link2,
  Maximize2,
  MessageSquare,
  Minus,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Plus,
  Redo2,
  Rocket,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Undo2,
  User,
  Users,
  Workflow,
  X,
  Zap,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names while resolving style conflicts.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Sidebar navigation section identifiers.
 */
export type NavSectionGroup = "General" | "Automation" | "Resources";

/**
 * Individual sidebar navigation item.
 */
export interface AutomationNavItem {
  /** Unique navigation item identifier. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Section heading under which this item is grouped. */
  group: NavSectionGroup;
  /** Optional counter badge displayed on the right edge. */
  badge?: number;
}

/**
 * Metric chip rendered inside a workflow node and flow objective card.
 */
export interface NodeMetricChip {
  /** Unique chip identifier. */
  id: string;
  /** Numeric count displayed inside the chip. */
  value: number;
  /** Semantic tone controlling icon and subtle tint. */
  tone: "neutral" | "alert" | "success" | "primary";
  /** Accessible label describing the metric type. */
  label: string;
}

/**
 * Workflow stage node displayed on the orchestration canvas.
 */
export interface OrchestrationNode {
  /** Unique node identifier. */
  id: string;
  /** Node heading. */
  title: string;
  /** Concise subtitle describing the stage function. */
  subtitle: string;
  /** Four compact stage metrics displayed beneath the subtitle. */
  metrics: NodeMetricChip[];
  /** Visual icon variant for the node tile. */
  icon: "user" | "database" | "zap" | "shield" | "activity" | "link" | "check";
}

/**
 * Workflow execution summary bar rendered in the right Performance Overview drawer.
 */
export interface WorkflowProgressSummary {
  /** Unique workflow summary identifier. */
  id: string;
  /** Workflow title (e.g., "Workflow A"). */
  name: string;
  /** Execution source description. */
  subtitle: string;
  /** Pending task count. */
  taskCount: number;
  /** Currently executing count. */
  execCount: number;
  /** Completed run count. */
  doneCount: number;
}

/**
 * Props for {@link AutomationFlowMetrics}.
 */
export interface AutomationFlowMetricsProps {
  /** Brand title displayed at the top of the left sidebar. */
  brandName?: string;
  /** Active workflow selector title shown above the canvas. */
  workflowTitle?: string;
  /** Active workflow subtitle shown beneath the title. */
  workflowSubtitle?: string;
  /** Initial active navigation item ID. */
  defaultActiveNavId?: string;
  /** Initial selected workflow node ID. */
  defaultSelectedNodeId?: string;
  /** Initial automation coverage percentage headline. */
  coveragePercent?: number;
  /** Left navigation items grouped by section. */
  navItems?: AutomationNavItem[];
  /** Connected workflow nodes displayed on the dotted canvas. */
  nodes?: OrchestrationNode[];
  /** Workflow progress summary cards in the right drawer. */
  workflowSummaries?: WorkflowProgressSummary[];
  /** Additional Tailwind classes applied to the outer shell. */
  className?: string;
  /** Callback fired when a navigation item is selected. */
  onSelectNav?: (item: AutomationNavItem) => void;
  /** Callback fired when a canvas node or flow objective is selected. */
  onSelectNode?: (node: OrchestrationNode) => void;
  /** Callback fired when the Run button triggers an orchestration check. */
  onRunWorkflow?: (workflowTitle: string) => void;
}

const DEFAULT_NAV_ITEMS: AutomationNavItem[] = [
  { id: "dashboard", label: "Dashboard", group: "General" },
  { id: "compliance", label: "Compliance", group: "General" },
  { id: "scheduler", label: "Scheduler", group: "General", badge: 11 },
  { id: "analytics", label: "Analytics", group: "General" },
  { id: "integrations", label: "Integrations", group: "Automation" },
  { id: "repository", label: "Repository", group: "Automation", badge: 7 },
  { id: "workflows", label: "Workflows", group: "Automation" },
  { id: "member", label: "Member", group: "Resources" },
  { id: "inbox", label: "Inbox", group: "Resources", badge: 13 },
  { id: "messages", label: "Messages", group: "Resources" },
];

const DEFAULT_NODES: OrchestrationNode[] = [
  {
    id: "user-initializing",
    title: "User Initializing",
    subtitle: "Initializing for Automation",
    icon: "user",
    metrics: [],
  },
  {
    id: "data-collection",
    title: "Data Collection",
    subtitle: "Gathering Data Connected",
    icon: "database",
    metrics: [
      { id: "dc-1", value: 11, tone: "neutral", label: "Sources" },
      { id: "dc-2", value: 27, tone: "neutral", label: "Events" },
      { id: "dc-3", value: 41, tone: "success", label: "Synced" },
      { id: "dc-4", value: 72, tone: "primary", label: "Active" },
    ],
  },
  {
    id: "trigger-automation",
    title: "Trigger Automation",
    subtitle: "Workflows on Triggers",
    icon: "zap",
    metrics: [
      { id: "ta-1", value: 11, tone: "neutral", label: "Rules" },
      { id: "ta-2", value: 27, tone: "neutral", label: "Hooks" },
      { id: "ta-3", value: 41, tone: "success", label: "Passed" },
      { id: "ta-4", value: 72, tone: "primary", label: "Live" },
    ],
  },
  {
    id: "data-validation",
    title: "Data Validation",
    subtitle: "Ensuring Data Accuracy",
    icon: "shield",
    metrics: [
      { id: "dv-1", value: 91, tone: "neutral", label: "Checks" },
      { id: "dv-2", value: 18, tone: "alert", label: "Warnings" },
      { id: "dv-3", value: 20, tone: "neutral", label: "Queued" },
      { id: "dv-4", value: 21, tone: "primary", label: "Verified" },
    ],
  },
  {
    id: "action-trigger",
    title: "Action Trigger",
    subtitle: "Performing Tasks Conditions",
    icon: "activity",
    metrics: [
      { id: "at-1", value: 87, tone: "neutral", label: "Tasks" },
      { id: "at-2", value: 34, tone: "neutral", label: "Branches" },
      { id: "at-3", value: 17, tone: "alert", label: "Retries" },
      { id: "at-4", value: 18, tone: "primary", label: "Triggers" },
    ],
  },
  {
    id: "output-generation",
    title: "Output Generation",
    subtitle: "Compiling Delivering Outputs",
    icon: "link",
    metrics: [
      { id: "og-1", value: 15, tone: "neutral", label: "Payloads" },
      { id: "og-2", value: 55, tone: "neutral", label: "Delivered" },
      { id: "og-3", value: 41, tone: "success", label: "Verified" },
      { id: "og-4", value: 69, tone: "primary", label: "Dispatched" },
    ],
  },
  {
    id: "action-completion",
    title: "Action Completion",
    subtitle: "Automation Complete",
    icon: "check",
    metrics: [],
  },
];

const DEFAULT_SUMMARIES: WorkflowProgressSummary[] = [
  {
    id: "wf-a",
    name: "Workflow A",
    subtitle: "Triggered by User Actions",
    taskCount: 29,
    execCount: 10,
    doneCount: 13,
  },
  {
    id: "wf-b",
    name: "Workflow B",
    subtitle: "Scheduled Automation",
    taskCount: 10,
    execCount: 33,
    doneCount: 17,
  },
];

const WORKFLOW_PRESETS = [
  {
    title: "User Automation",
    subtitle: "Overview of User Workflows.",
  },
  {
    title: "Billing Sync Flow",
    subtitle: "Overview of Invoice Pipelines.",
  },
  {
    title: "Access Provisioning",
    subtitle: "Overview of Role Assignments.",
  },
];

function getNavIcon(id: string) {
  switch (id) {
    case "dashboard":
      return LayoutDashboard;
    case "compliance":
      return ShieldCheck;
    case "scheduler":
      return CalendarClock;
    case "analytics":
      return BarChart3;
    case "integrations":
      return Link2;
    case "repository":
      return FolderGit2;
    case "workflows":
      return Workflow;
    case "member":
      return Users;
    case "inbox":
      return Inbox;
    case "messages":
      return MessageSquare;
    default:
      return FileCode2;
  }
}

function getNodeIcon(icon: OrchestrationNode["icon"]) {
  switch (icon) {
    case "user":
      return User;
    case "database":
      return Database;
    case "zap":
      return Zap;
    case "shield":
      return ShieldCheck;
    case "activity":
      return GitBranch;
    case "link":
      return Link2;
    case "check":
      return CheckCircle2;
    default:
      return Bot;
  }
}

function getMetricIcon(tone: NodeMetricChip["tone"], index: number) {
  if (tone === "alert") return ShieldAlert;
  if (tone === "success") return CheckCircle2;
  if (tone === "primary") return Zap;
  return index === 0 ? Bot : Rocket;
}

/**
 * Automation orchestration studio with collapsible navigation, connected workflow nodes, and performance metrics drawer.
 */
export function AutomationFlowMetrics({
  brandName = "CodeAuto",
  workflowTitle = "User Automation",
  workflowSubtitle = "Overview of User Workflows.",
  defaultActiveNavId = "dashboard",
  defaultSelectedNodeId = "data-validation",
  coveragePercent = 72,
  navItems = DEFAULT_NAV_ITEMS,
  nodes = DEFAULT_NODES,
  workflowSummaries = DEFAULT_SUMMARIES,
  className,
  onSelectNav,
  onSelectNode,
  onRunWorkflow,
}: AutomationFlowMetricsProps) {
  const patternId = useId();
  const [activeNavId, setActiveNavId] = useState<string>(defaultActiveNavId);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [overviewOpen, setOverviewOpen] = useState<boolean>(true);
  const [coverageVisible, setCoverageVisible] = useState<boolean>(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    defaultSelectedNodeId
  );
  const [nodeHistory, setNodeHistory] = useState<string[]>([
    defaultSelectedNodeId,
  ]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);
  const [presetIndex, setPresetIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [runStatus, setRunStatus] = useState<"idle" | "running" | "passed">(
    "idle"
  );

  useEffect(() => {
    setActiveNavId(defaultActiveNavId);
  }, [defaultActiveNavId]);

  useEffect(() => {
    setSelectedNodeId(defaultSelectedNodeId);
  }, [defaultSelectedNodeId]);

  const activePreset =
    presetIndex === 0
      ? { title: workflowTitle, subtitle: workflowSubtitle }
      : WORKFLOW_PRESETS[presetIndex];

  const nodeMap = useMemo(() => {
    const map = new Map<string, OrchestrationNode>();
    for (const node of nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [nodes]);

  const objectiveNodes = useMemo(() => {
    const orderedIds = [
      "output-generation",
      "data-collection",
      "action-trigger",
      "data-validation",
      "trigger-automation",
    ];
    const items = orderedIds
      .map((id) => nodeMap.get(id))
      .filter((item): item is OrchestrationNode => Boolean(item));
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(trimmed) ||
        item.subtitle.toLowerCase().includes(trimmed)
    );
  }, [nodeMap, searchQuery]);

  const handleSelectNode = (node: OrchestrationNode) => {
    setSelectedNodeId(node.id);
    const nextHistory = [...nodeHistory.slice(0, historyIndex + 1), node.id];
    setNodeHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    onSelectNode?.(node);
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const prevIdx = historyIndex - 1;
    setHistoryIndex(prevIdx);
    setSelectedNodeId(nodeHistory[prevIdx]);
  };

  const handleRedo = () => {
    if (historyIndex >= nodeHistory.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    setSelectedNodeId(nodeHistory[nextIdx]);
  };

  const handleRun = () => {
    setRunStatus("running");
    onRunWorkflow?.(activePreset.title);
    const nextNode = nodeMap.get("output-generation");
    if (nextNode) {
      setSelectedNodeId(nextNode.id);
    }
    setTimeout(() => {
      setRunStatus("passed");
    }, 350);
  };

  const navGroups: NavSectionGroup[] = ["General", "Automation", "Resources"];

  const renderNodeCard = (node: OrchestrationNode | undefined) => {
    if (!node) return null;
    const Icon = getNodeIcon(node.icon);
    const isSelected = node.id === selectedNodeId;
    const isTerminal = node.metrics.length === 0;

    return (
      <motion.button
        type="button"
        onClick={() => handleSelectNode(node)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.99 }}
        className={cn(
          "relative z-10 w-full rounded-2xl border bg-card p-3 text-left shadow-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background min-h-10",
          isSelected
            ? "border-primary ring-2 ring-primary/25 shadow-md"
            : "border-border hover:border-primary/45"
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={cn(
                "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                isSelected
                  ? "border-primary/35 bg-primary/15 text-foreground"
                  : "border-border bg-muted text-foreground"
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-normal text-card-foreground">
                {node.title}
              </p>
              <p className="truncate text-sm leading-normal text-muted-foreground">
                {node.subtitle}
              </p>
            </div>
          </div>

          {!isTerminal && (
            <GripVertical
              className="mt-1 h-4 w-4 shrink-0 text-muted-foreground"
              strokeWidth={2}
              aria-hidden="true"
            />
          )}
        </div>

        {!isTerminal && (
          <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {node.metrics.map((metric, idx) => {
              const MetricIcon = getMetricIcon(metric.tone, idx);
              const chipTone =
                metric.tone === "alert"
                  ? "border-destructive/40 bg-destructive/15 text-foreground"
                  : metric.tone === "success"
                    ? "border-primary/35 bg-primary/15 text-foreground"
                    : metric.tone === "primary"
                      ? "border-primary/30 bg-primary/10 text-foreground"
                      : "border-border bg-muted/60 text-foreground";

              return (
                <span
                  key={metric.id}
                  title={metric.label}
                  className={cn(
                    "inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1 text-sm font-medium leading-normal",
                    chipTone
                  )}
                >
                  <MetricIcon
                    className="h-4 w-4 shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>{metric.value}</span>
                </span>
              );
            })}
          </div>
        )}
      </motion.button>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Automation orchestration metrics studio"
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm xl:flex-row",
          className
        )}
      >
        <aside
          aria-label="Workspace navigation"
          className={cn(
            "flex shrink-0 flex-col justify-between border-b border-border bg-card transition-colors xl:border-b-0 xl:border-r",
            sidebarCollapsed ? "xl:w-20" : "xl:w-60"
          )}
        >
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Workflow className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </span>
                {!sidebarCollapsed && (
                  <span className="truncate text-base font-bold leading-normal text-foreground">
                    {brandName}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                aria-label={
                  sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
                }
                aria-expanded={!sidebarCollapsed}
                className="inline-flex h-10 min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            </div>

            <nav className="space-y-4 p-3">
              {navGroups.map((groupName) => {
                const items = navItems.filter(
                  (item) => item.group === groupName
                );
                return (
                  <div key={groupName} className="space-y-1">
                    {!sidebarCollapsed && (
                      <p className="px-3 py-1 text-sm font-medium leading-normal text-muted-foreground">
                        {groupName}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 xl:grid-cols-1">
                      {items.map((item) => {
                        const Icon = getNavIcon(item.id);
                        const active = item.id === activeNavId;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setActiveNavId(item.id);
                              onSelectNav?.(item);
                            }}
                            title={item.label}
                            className={cn(
                              "relative flex min-h-10 w-full items-center justify-between gap-2 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                              active
                                ? "text-foreground"
                                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId="automation-nav-pill"
                                transition={{
                                  type: "spring",
                                  stiffness: 420,
                                  damping: 32,
                                }}
                                className="absolute inset-0 rounded-xl border border-primary/25 bg-primary/10"
                              />
                            )}
                            <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                              <Icon
                                className={cn(
                                  "h-4 w-4 shrink-0",
                                  active ? "text-primary" : "text-muted-foreground"
                                )}
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                              {!sidebarCollapsed && (
                                <span className="truncate">{item.label}</span>
                              )}
                            </span>
                            {!sidebarCollapsed && typeof item.badge === "number" && (
                              <span className="relative z-10 inline-flex items-center rounded-md border border-border bg-muted px-2 py-0.5 text-sm font-semibold leading-normal text-muted-foreground">
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="grid grid-cols-2 gap-1 border-t border-border p-3 xl:grid-cols-1">
            <button
              type="button"
              onClick={() => setActiveNavId("settings")}
              className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Settings className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              {!sidebarCollapsed && <span>Settings</span>}
            </button>
            <button
              type="button"
              onClick={() => setActiveNavId("help")}
              className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <HelpCircle className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              {!sidebarCollapsed && <span>Help &amp; Support</span>}
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col bg-muted/20">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                aria-label="Undo node selection"
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Undo2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyIndex >= nodeHistory.length - 1}
                aria-label="Redo node selection"
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Redo2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() =>
                  setPresetIndex((prev) => (prev + 1) % WORKFLOW_PRESETS.length)
                }
                className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full px-3 text-base font-semibold leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span>{activePreset.title}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
              </button>
              <p className="text-sm leading-normal text-muted-foreground">
                {activePreset.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOverviewOpen((prev) => !prev)}
                aria-label="Toggle performance overview drawer"
                aria-expanded={overviewOpen}
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Database className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleRun}
                aria-label="Run workflow simulation"
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary transition-colors hover:bg-primary/20 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </motion.button>
              <button
                type="button"
                onClick={() => setCoverageVisible(true)}
                aria-label="Show coverage info"
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Info className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative flex-1 overflow-hidden p-4 sm:p-6">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <pattern
                  id={patternId}
                  width="16"
                  height="16"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="2" cy="2" r="1" className="fill-border" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill={`url(#${patternId})`} />
            </svg>

            <div className="relative z-10 mx-auto max-w-3xl">
              <div className="relative space-y-6">
                <svg
                  viewBox="0 0 720 820"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
                >
                  <path
                    d="M 270 46 L 165 46 L 165 128"
                    fill="none"
                    strokeWidth="2"
                    className="stroke-primary"
                  />
                  <path
                    d="M 450 46 L 555 46 L 555 128"
                    fill="none"
                    strokeWidth="2"
                    className="stroke-primary"
                  />
                  <path
                    d="M 290 190 L 430 190"
                    fill="none"
                    strokeWidth="2"
                    className="stroke-border"
                  />
                  <path
                    d="M 555 256 L 555 340 L 480 340"
                    fill="none"
                    strokeWidth="2"
                    className="stroke-border"
                  />
                  <path
                    d="M 240 340 L 155 340 L 155 470 L 240 470"
                    fill="none"
                    strokeWidth="2"
                    className="stroke-border"
                  />
                  <path
                    d="M 360 390 L 360 440"
                    fill="none"
                    strokeWidth="2"
                    className="stroke-primary"
                  />
                  <path
                    d="M 360 530 L 360 580"
                    fill="none"
                    strokeWidth="2"
                    className="stroke-primary"
                  />
                  <path
                    d="M 110 190 L 55 190 L 55 775 L 240 775"
                    fill="none"
                    strokeWidth="2"
                    className="stroke-primary"
                  />
                  <path
                    d="M 480 640 L 590 640 L 590 775 L 480 775"
                    fill="none"
                    strokeWidth="2"
                    className="stroke-border"
                  />
                </svg>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-6 md:col-start-4">
                    {renderNodeCard(nodeMap.get("user-initializing"))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="flex justify-center md:col-span-5">
                    <span className="relative z-10 inline-flex items-center rounded-full border border-primary/40 bg-card px-3 py-1 text-sm font-medium leading-normal text-foreground shadow-sm">
                      Initialize Data
                    </span>
                  </div>
                  <div className="hidden md:col-span-2 md:block" />
                  <div className="flex justify-center md:col-span-5">
                    <span className="relative z-10 inline-flex items-center rounded-full border border-primary/40 bg-card px-3 py-1 text-sm font-medium leading-normal text-foreground shadow-sm">
                      Setup Automation
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
                  <div className="md:col-span-5">
                    {renderNodeCard(nodeMap.get("data-collection"))}
                  </div>
                  <div className="flex justify-center md:col-span-2">
                    <span className="relative z-10 inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-center text-sm font-medium leading-normal text-muted-foreground shadow-sm">
                      Execute Triggered
                    </span>
                  </div>
                  <div className="md:col-span-5">
                    {renderNodeCard(nodeMap.get("trigger-automation"))}
                  </div>
                </div>

                <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
                  <div className="flex justify-center md:col-span-3">
                    <span className="relative z-10 inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-sm font-medium leading-normal text-muted-foreground shadow-sm">
                      Combine Results
                    </span>
                  </div>
                  <div className="md:col-span-6">
                    {renderNodeCard(nodeMap.get("data-validation"))}
                  </div>
                  <div className="hidden md:col-span-3 md:block" />
                </div>

                <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
                  <div className="flex justify-center md:col-span-3">
                    <span className="relative z-10 inline-flex items-center rounded-full border border-primary/40 bg-card px-3 py-1 text-sm font-medium leading-normal text-foreground shadow-sm">
                      Direct Processing
                    </span>
                  </div>
                  <div className="md:col-span-6">
                    {renderNodeCard(nodeMap.get("action-trigger"))}
                  </div>
                  <div className="hidden md:col-span-3 md:block" />
                </div>

                <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
                  <div className="hidden md:col-span-3 md:block" />
                  <div className="md:col-span-6">
                    {renderNodeCard(nodeMap.get("output-generation"))}
                  </div>
                  <div className="flex justify-center md:col-span-3">
                    <span className="relative z-10 inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-sm font-medium leading-normal text-muted-foreground shadow-sm">
                      Finalize
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-6 md:col-start-4">
                    {renderNodeCard(nodeMap.get("action-completion"))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-2.5 sm:px-5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomPercent(100)}
                aria-label="Toggle canvas layers"
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Layers className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setZoomPercent(100)}
                aria-label="Reset canvas zoom"
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Maximize2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              {runStatus === "passed" && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/35 bg-primary/10 px-3 py-1 text-sm font-medium leading-normal text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
                  <span>Simulation passed</span>
                </span>
              )}
            </div>

            <div className="inline-flex items-center rounded-xl border border-border bg-background">
              <button
                type="button"
                onClick={() =>
                  setZoomPercent((prev) => Math.max(75, prev - 25))
                }
                aria-label="Zoom out"
                className="inline-flex min-h-10 min-w-10 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Minus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <span className="px-3 text-sm font-semibold leading-normal text-foreground">
                {zoomPercent}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setZoomPercent((prev) => Math.min(125, prev + 25))
                }
                aria-label="Zoom in"
                className="inline-flex min-h-10 min-w-10 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {overviewOpen && (
            <motion.aside
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              aria-label="Performance overview drawer"
              className="flex shrink-0 flex-col border-t border-border bg-card xl:w-80 xl:border-l xl:border-t-0"
            >
              <div className="flex items-start justify-between gap-2 border-b border-border px-4 py-3.5">
                <div>
                  <h2 className="text-base font-semibold leading-normal text-foreground">
                    Performance Overview
                  </h2>
                  <p className="text-sm leading-normal text-muted-foreground">
                    Overview Performance Time
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setOverviewOpen(false)}
                  aria-label="Close performance overview"
                  className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-4 p-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold leading-normal text-foreground">
                      Insight Metrics
                    </span>
                    <button
                      type="button"
                      onClick={() => setCoverageVisible(true)}
                      aria-label="Reset insight metrics"
                      className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="relative flex items-center rounded-xl border border-input bg-background px-3">
                    <Search
                      className="mr-2 h-4 w-4 shrink-0 text-muted-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Search Here..."
                      aria-label="Search flow objectives"
                      className="min-h-10 w-full bg-transparent pr-8 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                    <Command
                      className="pointer-events-none absolute right-3 h-4 w-4 text-muted-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {coverageVisible && (
                  <div className="flex items-start justify-between gap-2 rounded-2xl border border-border bg-muted/30 p-3">
                    <div>
                      <p className="text-sm font-semibold leading-normal text-foreground">
                        Automation Coverage
                      </p>
                      <p className="text-sm leading-normal text-muted-foreground">
                        Your last week is better{" "}
                        <span className="font-semibold text-foreground">
                          {coveragePercent}%
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCoverageVisible(false)}
                      aria-label="Dismiss coverage card"
                      className="inline-flex h-10 min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                )}

                <div className="space-y-3">
                  {workflowSummaries.map((summary) => {
                    const total =
                      summary.taskCount +
                        summary.execCount +
                        summary.doneCount || 1;
                    return (
                      <div
                        key={summary.id}
                        className="space-y-2.5 rounded-2xl border border-border bg-background p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold leading-normal text-foreground">
                              {summary.name}
                            </p>
                            <p className="text-sm leading-normal text-muted-foreground">
                              {summary.subtitle}
                            </p>
                          </div>
                          <Plus
                            className="mt-1 h-4 w-4 shrink-0 text-muted-foreground"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </div>

                        <div className="flex h-2 w-full gap-1 overflow-hidden rounded-full bg-muted">
                          <span
                            style={{
                              width: `${Math.round((summary.taskCount / total) * 100)}%`,
                            }}
                            className="h-full rounded-full bg-destructive"
                          />
                          <span
                            style={{
                              width: `${Math.round((summary.execCount / total) * 100)}%`,
                            }}
                            className="h-full rounded-full bg-primary"
                          />
                          <span
                            style={{
                              width: `${Math.round((summary.doneCount / total) * 100)}%`,
                            }}
                            className="h-full rounded-full bg-foreground/60"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center rounded-full border border-destructive/40 bg-destructive/15 px-2.5 py-0.5 text-sm font-medium leading-normal text-foreground">
                            Task: {summary.taskCount}
                          </span>
                          <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-sm font-medium leading-normal text-foreground">
                            Exec: {summary.execCount}
                          </span>
                          <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2.5 py-0.5 text-sm font-medium leading-normal text-secondary-foreground">
                            Done: {summary.doneCount}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold leading-normal text-foreground">
                      Flow Objectives
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Reset flow objective filter"
                      className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {objectiveNodes.map((node) => {
                      const Icon = getNodeIcon(node.icon);
                      const isSelected = node.id === selectedNodeId;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => handleSelectNode(node)}
                          className={cn(
                            "w-full rounded-2xl border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background min-h-10",
                            isSelected
                              ? "border-primary bg-primary/10"
                              : "border-border bg-background hover:border-primary/40 hover:bg-muted/40"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground">
                                <Icon className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold leading-normal text-foreground">
                                  {node.title}
                                </p>
                                <p className="truncate text-sm leading-normal text-muted-foreground">
                                  {node.subtitle}
                                </p>
                              </div>
                            </div>
                            <GripVertical
                              className="mt-1 h-4 w-4 shrink-0 text-muted-foreground"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          </div>

                          <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                            {node.metrics.map((metric, idx) => {
                              const MetricIcon = getMetricIcon(metric.tone, idx);
                              const chipTone =
                                metric.tone === "alert"
                                  ? "border-destructive/40 bg-destructive/15 text-foreground"
                                  : metric.tone === "success"
                                    ? "border-primary/35 bg-primary/15 text-foreground"
                                    : metric.tone === "primary"
                                      ? "border-primary/30 bg-primary/10 text-foreground"
                                      : "border-border bg-card text-foreground";
                              return (
                                <span
                                  key={metric.id}
                                  className={cn(
                                    "inline-flex items-center justify-center gap-1 rounded-lg border px-1.5 py-0.5 text-sm font-medium leading-normal",
                                    chipTone
                                  )}
                                >
                                  <MetricIcon
                                    className="h-4 w-4 shrink-0"
                                    strokeWidth={2}
                                    aria-hidden="true"
                                  />
                                  <span>{metric.value}</span>
                                </span>
                              );
                            })}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
