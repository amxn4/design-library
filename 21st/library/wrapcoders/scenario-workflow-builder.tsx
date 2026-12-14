"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRightCircle,
  ArrowUpCircle,
  Bell,
  Bookmark,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  FileText,
  Filter,
  FlaskConical,
  GitBranch,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  Link2,
  Mail,
  Maximize2,
  MessageSquare,
  Minimize2,
  MoreVertical,
  MousePointer2,
  Play,
  Plus,
  Save,
  ScanText,
  Search,
  Settings,
  Sparkles,
  Trash2,
  Upload,
  Webhook,
  Workflow,
  X,
  Zap,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Top navigation item in the scenario workspace header.
 */
export interface ScenarioNavItem {
  /** Unique navigation item ID. */
  id: string;
  /** Visible navigation label. */
  label: string;
}

/**
 * Collaborator displayed in the toolbar avatar stack or canvas badge.
 */
export interface ScenarioCollaborator {
  /** Unique collaborator ID. */
  id: string;
  /** Collaborator display name. */
  name: string;
  /** Two-letter initials for the avatar badge. */
  initials: string;
}

/**
 * Icon identifier for workflow nodes and catalog entries.
 */
export type ScenarioNodeIconKey =
  | "webhook"
  | "database"
  | "code"
  | "sparkles"
  | "mail"
  | "image"
  | "scan"
  | "git"
  | "bookmark"
  | "zap"
  | "message"
  | "upload"
  | "layers"
  | "plus";

/**
 * Category tab in the Add node catalog drawer.
 */
export type ScenarioCatalogTab = "triggers" | "actions" | "custom";

/**
 * Individual node rendered on the scenario workflow canvas.
 */
export interface ScenarioNode {
  /** Unique node ID. */
  id: string;
  /** Node card heading. */
  title: string;
  /** Concise description of what the step does. */
  description: string;
  /** Node classification. */
  kind: "trigger" | "action" | "custom";
  /** Lucide icon key. */
  icon: ScenarioNodeIconKey;
  /** Horizontal canvas coordinate in pixels. */
  x: number;
  /** Vertical canvas coordinate in pixels. */
  y: number;
  /** Optional webhook URL displayed with a copy control. */
  webhookUrl?: string;
  /** Optional expandable payload preview fields. */
  expandableFields?: string[];
  /** Whether the node supports running an inline step test. */
  testable?: boolean;
  /** Collaborator name pinned near the node. */
  collaboratorBadge?: string;
  /** Whether the collaborator badge includes a cursor pointer. */
  collaboratorCursor?: boolean;
  /** Highlight border state matching active selection. */
  highlighted?: boolean;
  /** Simulated execution latency label when test passes. */
  testDurationLabel?: string;
  /** Simulated output summary when test passes. */
  testOutputLabel?: string;
}

/**
 * Directed Bezier edge connecting two workflow nodes.
 */
export interface ScenarioEdge {
  /** Unique edge ID. */
  id: string;
  /** Source node ID. */
  sourceId: string;
  /** Target node ID. */
  targetId: string;
  /** Optional filter expression shown on edge filter badge click. */
  filterLabel?: string;
}

/**
 * Entry in the right-hand Add node catalog drawer.
 */
export interface ScenarioCatalogItem {
  /** Unique catalog entry ID. */
  id: string;
  /** Entry display title. */
  title: string;
  /** Short one-line summary. */
  description: string;
  /** Section bucket inside the drawer. */
  section: "recipes" | "integrations";
  /** Catalog tab classification. */
  tab: ScenarioCatalogTab;
  /** Icon key rendered beside the entry. */
  icon: ScenarioNodeIconKey;
  /** Whether the item highlights a Select CTA by default. */
  featured?: boolean;
}

/**
 * Props for ScenarioWorkflowBuilder.
 */
export interface ScenarioWorkflowBuilderProps {
  /** Workspace brand label shown in the top bar. */
  brandName?: string;
  /** Top navigation items. */
  navItems?: ScenarioNavItem[];
  /** Initial active navigation item ID. */
  defaultActiveNavId?: string;
  /** Scenario title displayed next to the active switch. */
  scenarioTitle?: string;
  /** Initial active state of the scenario switch. */
  defaultScenarioActive?: boolean;
  /** Collaborators shown in the toolbar stack. */
  collaborators?: ScenarioCollaborator[];
  /** Initial canvas workflow nodes. */
  initialNodes?: ScenarioNode[];
  /** Initial directed edges connecting nodes. */
  initialEdges?: ScenarioEdge[];
  /** Catalog items shown inside the Add node drawer. */
  catalogItems?: ScenarioCatalogItem[];
  /** Whether the Add node drawer starts open. */
  defaultDrawerOpen?: boolean;
  /** Additional Tailwind classes on the outer container. */
  className?: string;
  /** Callback fired when the active switch toggles. */
  onToggleActive?: (active: boolean) => void;
  /** Callback fired when Save as draft is clicked. */
  onSaveDraft?: (nodes: ScenarioNode[]) => void;
  /** Callback fired when Publish is clicked. */
  onPublish?: (nodes: ScenarioNode[]) => void;
  /** Callback fired when a node is added from the catalog. */
  onAddNode?: (node: ScenarioNode) => void;
}

const DEFAULT_NAV_ITEMS: ScenarioNavItem[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "scenarios", label: "Scenarios" },
  { id: "templates", label: "Templates" },
  { id: "teams", label: "Teams" },
  { id: "billing", label: "Billing" },
];

const DEFAULT_COLLABORATORS: ScenarioCollaborator[] = [
  { id: "andrew", name: "Andrew", initials: "AN" },
  { id: "sandra", name: "Sandra", initials: "SA" },
];

const DEFAULT_NODES: ScenarioNode[] = [
  {
    id: "trigger-webhook",
    title: "Trigger on Webhook",
    description:
      "Use Dribbble API webhook to trigger scenario, when new shot added. Polling set up to 15 minutes.",
    kind: "trigger",
    icon: "webhook",
    x: 28,
    y: 176,
    webhookUrl: "https://webhook.latenode.com/1786...",
  },
  {
    id: "pull-dribbble",
    title: "Pull data from Dribbble API",
    description:
      "Pull the title, picture, description and keywords from the shot",
    kind: "action",
    icon: "database",
    x: 364,
    y: 36,
    expandableFields: [
      "shot.title -> string",
      "shot.images.hidpi -> url",
      "shot.description -> markdown",
      "shot.tags[] -> string[]",
    ],
    collaboratorBadge: "Andrew",
    collaboratorCursor: true,
  },
  {
    id: "image-optimization",
    title: "Image optimization",
    description:
      "Compressing an image and resizing it to fit the specified requirements",
    kind: "action",
    icon: "code",
    x: 380,
    y: 268,
    testable: true,
    highlighted: true,
    collaboratorBadge: "Sandra",
    testDurationLabel: "142 ms",
    testOutputLabel: "840 KB -> 184 KB (WebP)",
  },
];

const DEFAULT_EDGES: ScenarioEdge[] = [
  {
    id: "edge-webhook-dribbble",
    sourceId: "trigger-webhook",
    targetId: "pull-dribbble",
    filterLabel: "shot.published === true && width >= 1200",
  },
];

const DEFAULT_CATALOG_ITEMS: ScenarioCatalogItem[] = [
  {
    id: "recipe-rewrite",
    title: "Rewrite text",
    description: "Use AI as a copywriter",
    section: "recipes",
    tab: "actions",
    icon: "sparkles",
  },
  {
    id: "recipe-email",
    title: "Draft an email",
    description: "Use AI to write a perfect email",
    section: "recipes",
    tab: "actions",
    icon: "mail",
  },
  {
    id: "recipe-image-opt",
    title: "Image optimization",
    description: "Compress an image or resize it",
    section: "recipes",
    tab: "actions",
    icon: "image",
  },
  {
    id: "recipe-ocr",
    title: "Extract text from image",
    description: "Use OpenAI CV to extract text",
    section: "recipes",
    tab: "actions",
    icon: "scan",
  },
  {
    id: "int-github",
    title: "GitHub",
    description: "Add a commit, PR, task or bug",
    section: "integrations",
    tab: "actions",
    icon: "git",
  },
  {
    id: "int-pinterest",
    title: "Pinterest",
    description: "Create Pin or Board",
    section: "integrations",
    tab: "actions",
    icon: "bookmark",
    featured: true,
  },
  {
    id: "int-zapier",
    title: "Zapier",
    description: "Process an action in a zap",
    section: "integrations",
    tab: "actions",
    icon: "zap",
  },
  {
    id: "int-slack",
    title: "Slack",
    description: "Send a message",
    section: "integrations",
    tab: "actions",
    icon: "message",
  },
  {
    id: "int-dropbox",
    title: "Dropbox",
    description: "Upload a file",
    section: "integrations",
    tab: "actions",
    icon: "upload",
  },
  {
    id: "int-linear",
    title: "Linear",
    description: "Create a task, list or milestone",
    section: "integrations",
    tab: "actions",
    icon: "layers",
  },
  {
    id: "int-new",
    title: "New integration",
    description: "Ask our team",
    section: "integrations",
    tab: "actions",
    icon: "plus",
  },
  {
    id: "trig-webhook",
    title: "Incoming Webhook",
    description: "Trigger on HTTPS POST payload",
    section: "recipes",
    tab: "triggers",
    icon: "webhook",
  },
  {
    id: "trig-schedule",
    title: "Cron Schedule",
    description: "Run scenario on a 15 minute interval",
    section: "recipes",
    tab: "triggers",
    icon: "database",
  },
  {
    id: "trig-github-pr",
    title: "GitHub Pull Request",
    description: "Fire when a PR opens or merges",
    section: "integrations",
    tab: "triggers",
    icon: "git",
  },
  {
    id: "custom-js",
    title: "TypeScript Transform",
    description: "Map JSON fields with custom logic",
    section: "recipes",
    tab: "custom",
    icon: "code",
  },
  {
    id: "custom-http",
    title: "REST API Request",
    description: "Call any authenticated JSON endpoint",
    section: "integrations",
    tab: "custom",
    icon: "database",
  },
];

const NODE_WIDTH = 272;
const NODE_HEIGHT_ESTIMATE = 160;

function renderNodeIcon(icon: ScenarioNodeIconKey) {
  const iconClass = "h-4 w-4 shrink-0 text-foreground";
  switch (icon) {
    case "webhook":
      return <ArrowRightCircle className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "database":
      return <Play className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "code":
      return <Code2 className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "mail":
      return <Mail className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "image":
      return <ImageIcon className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "scan":
      return <ScanText className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "git":
      return <GitBranch className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "bookmark":
      return <Bookmark className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "zap":
      return <Zap className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "message":
      return <MessageSquare className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "upload":
      return <Upload className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "layers":
      return <Layers className={iconClass} strokeWidth={2} aria-hidden="true" />;
    case "plus":
      return <Plus className={iconClass} strokeWidth={2} aria-hidden="true" />;
    default:
      return <FileText className={iconClass} strokeWidth={2} aria-hidden="true" />;
  }
}

/**
 * Interactive automation scenario workflow builder featuring a top navigation
 * bar, scenario lifecycle controls, a dotted SVG canvas with Bezier edges and
 * inline node tests, and a searchable Add node catalog drawer.
 */
export function ScenarioWorkflowBuilder({
  brandName = "latenode",
  navItems = DEFAULT_NAV_ITEMS,
  defaultActiveNavId = "scenarios",
  scenarioTitle = "Dribbble to Pinterest",
  defaultScenarioActive = true,
  collaborators = DEFAULT_COLLABORATORS,
  initialNodes = DEFAULT_NODES,
  initialEdges = DEFAULT_EDGES,
  catalogItems = DEFAULT_CATALOG_ITEMS,
  defaultDrawerOpen = true,
  className,
  onToggleActive,
  onSaveDraft,
  onPublish,
  onAddNode,
}: ScenarioWorkflowBuilderProps) {
  const uid = useId();
  const patternId = `scenario-dots-${uid}`;

  const [activeNavId, setActiveNavId] = useState(defaultActiveNavId);
  const [isScenarioActive, setIsScenarioActive] = useState(defaultScenarioActive);
  const [nodes, setNodes] = useState<ScenarioNode[]>(initialNodes);
  const [edges, setEdges] = useState<ScenarioEdge[]>(initialEdges);
  const [selectedNodeId, setSelectedNodeId] = useState<string>("image-optimization");
  const [expandedNodeIds, setExpandedNodeIds] = useState<Record<string, boolean>>({});
  const [copiedNodeId, setCopiedNodeId] = useState<string | null>(null);
  const [nodeTestState, setNodeTestState] = useState<
    Record<string, "idle" | "running" | "passed">
  >({});
  const [activeFilterEdgeId, setActiveFilterEdgeId] = useState<string | null>(null);
  const [openMenuNodeId, setOpenMenuNodeId] = useState<string | null>(null);

  const [isDrawerOpen, setIsDrawerOpen] = useState(defaultDrawerOpen);
  const [catalogTab, setCatalogTab] = useState<ScenarioCatalogTab>("actions");
  const [searchQuery, setSearchQuery] = useState("");
  const [showHelpTip, setShowHelpTip] = useState(false);

  useEffect(() => {
    setActiveNavId(defaultActiveNavId);
  }, [defaultActiveNavId]);

  useEffect(() => {
    setIsScenarioActive(defaultScenarioActive);
  }, [defaultScenarioActive]);

  useEffect(() => {
    setIsDrawerOpen(defaultDrawerOpen);
  }, [defaultDrawerOpen]);

  const [draftStatus, setDraftStatus] = useState<"idle" | "saved">("idle");
  const [scenarioTestStatus, setScenarioTestStatus] = useState<
    "idle" | "running" | "passed"
  >("idle");
  const [isPublished, setIsPublished] = useState(false);
  const [notificationAck, setNotificationAck] = useState(false);

  useEffect(() => {
    if (!copiedNodeId) return;
    const timer = setTimeout(() => setCopiedNodeId(null), 1800);
    return () => clearTimeout(timer);
  }, [copiedNodeId]);

  useEffect(() => {
    if (draftStatus !== "saved") return;
    const timer = setTimeout(() => setDraftStatus("idle"), 2000);
    return () => clearTimeout(timer);
  }, [draftStatus]);

  const stageBounds = useMemo(() => {
    const maxX = nodes.reduce((acc, n) => Math.max(acc, n.x + NODE_WIDTH + 48), 700);
    const maxY = nodes.reduce(
      (acc, n) => Math.max(acc, n.y + NODE_HEIGHT_ESTIMATE + 64),
      460
    );
    return { width: maxX, height: maxY };
  }, [nodes]);

  const filteredCatalog = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return catalogItems.filter((item) => {
      const matchesTab = query.length > 0 ? true : item.tab === catalogTab;
      const matchesQuery =
        query.length === 0 ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);
      return matchesTab && matchesQuery;
    });
  }, [catalogItems, catalogTab, searchQuery]);

  const recipesList = useMemo(
    () => filteredCatalog.filter((item) => item.section === "recipes"),
    [filteredCatalog]
  );

  const integrationsList = useMemo(
    () => filteredCatalog.filter((item) => item.section === "integrations"),
    [filteredCatalog]
  );

  const handleToggleScenarioActive = () => {
    const next = !isScenarioActive;
    setIsScenarioActive(next);
    onToggleActive?.(next);
  };

  const handleCopyWebhook = async (node: ScenarioNode) => {
    if (!node.webhookUrl) return;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(node.webhookUrl);
      }
    } catch {
      // Clipboard API may be unavailable in restricted contexts; visual confirmation still updates.
    }
    setCopiedNodeId(node.id);
  };

  const handleRunNodeTest = (nodeId: string) => {
    setNodeTestState((prev) => ({ ...prev, [nodeId]: "running" }));
    setTimeout(() => {
      setNodeTestState((prev) => ({ ...prev, [nodeId]: "passed" }));
    }, 350);
  };

  const handleRunScenarioTest = () => {
    setScenarioTestStatus("running");
    const nextTests: Record<string, "idle" | "running" | "passed"> = {};
    nodes.forEach((n) => {
      if (n.testable) nextTests[n.id] = "running";
    });
    setNodeTestState((prev) => ({ ...prev, ...nextTests }));
    setTimeout(() => {
      const passedTests: Record<string, "idle" | "running" | "passed"> = {};
      nodes.forEach((n) => {
        if (n.testable) passedTests[n.id] = "passed";
      });
      setNodeTestState((prev) => ({ ...prev, ...passedTests }));
      setScenarioTestStatus("passed");
    }, 450);
  };

  const handleTidyNodes = () => {
    setNodes((prev) =>
      prev.map((node, index) => {
        if (index === 0) return { ...node, x: 28, y: 156 };
        const col = Math.floor((index - 1) / 2) + 1;
        const row = (index - 1) % 2;
        return {
          ...node,
          x: 28 + col * 336,
          y: row === 0 ? 36 : 264,
        };
      })
    );
  };

  const handleAddFromCatalog = (item: ScenarioCatalogItem) => {
    const newId = `${item.id}-${nodes.length + 1}`;
    const lastNode = nodes[nodes.length - 1];
    const colIndex = Math.floor(nodes.length / 2);
    const isBottomRow = nodes.length % 2 === 0;
    const newX = lastNode ? Math.min(lastNode.x + (isBottomRow ? 0 : 328), 720) : 28;
    const newY = colIndex === 0 ? 156 : isBottomRow ? 268 : 36;

    const newNode: ScenarioNode = {
      id: newId,
      title: item.title,
      description: item.description,
      kind: item.tab === "triggers" ? "trigger" : item.tab === "custom" ? "custom" : "action",
      icon: item.icon,
      x: nodes.length === 3 ? 684 : newX,
      y: nodes.length === 3 ? 156 : newY,
      testable: true,
      testDurationLabel: "98 ms",
      testOutputLabel: `${item.title} step completed`,
    };

    setNodes((prev) => [...prev, newNode]);
    if (lastNode) {
      setEdges((prev) => [
        ...prev,
        {
          id: `edge-${lastNode.id}-${newId}`,
          sourceId: lastNode.id,
          targetId: newId,
        },
      ]);
    }
    setSelectedNodeId(newId);
    onAddNode?.(newNode);
  };

  const handleRemoveNode = (nodeId: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setEdges((prev) =>
      prev.filter((e) => e.sourceId !== nodeId && e.targetId !== nodeId)
    );
    setOpenMenuNodeId(null);
    if (selectedNodeId === nodeId) {
      setSelectedNodeId("");
    }
  };

  const nodeMap = useMemo(() => {
    const map = new Map<string, ScenarioNode>();
    nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [nodes]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "flex w-full max-w-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        {/* Top Workspace Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
                <Workflow className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="text-base font-semibold leading-normal tracking-tight text-foreground">
                {brandName}
              </span>
            </div>

            <nav aria-label="Workspace navigation" className="flex flex-wrap items-center gap-1">
              {navItems.map((item) => {
                const isActive = item.id === activeNavId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNavId(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "relative inline-flex h-10 min-h-10 items-center rounded-full px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`scenario-nav-pill-${uid}`}
                        className="absolute inset-0 rounded-xl bg-muted"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHelpTip((prev) => !prev)}
              aria-label="Scenario settings"
              className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <Settings className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setNotificationAck((prev) => !prev)}
              aria-label="Notifications"
              className="relative inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <Bell className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              {!notificationAck && (
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-primary" />
              )}
            </button>
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground"
              aria-label="Current user profile"
            >
              JD
            </div>
          </div>
        </header>

        {/* Scenario Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={isScenarioActive}
              aria-label={`Toggle ${scenarioTitle} scenario active state`}
              onClick={handleToggleScenarioActive}
              className="inline-flex min-h-10 items-center gap-2.5 rounded-full px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <span
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
                  isScenarioActive
                    ? "border-primary bg-primary"
                    : "border-border bg-input"
                )}
              >
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 32 }}
                  className={cn(
                    "block h-5 w-5 rounded-full bg-background shadow-sm ring-1 ring-border/40",
                    isScenarioActive ? "translate-x-5" : "translate-x-0.5"
                  )}
                />
              </span>
              <span className="text-base font-semibold leading-normal text-foreground">
                {scenarioTitle}
              </span>
            </button>

            <span className="rounded-full border border-border bg-muted px-3 py-1 text-sm font-medium leading-normal text-muted-foreground">
              {isScenarioActive ? "Active" : "Paused"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center -space-x-2" aria-label="Active collaborators">
              {collaborators.map((person) => (
                <span
                  key={person.id}
                  title={person.name}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-card bg-secondary text-sm font-semibold text-secondary-foreground"
                >
                  {person.initials}
                </span>
              ))}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setDraftStatus("saved");
                onSaveDraft?.(nodes);
              }}
              className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-background px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {draftStatus === "saved" ? (
                <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              )}
              <span>{draftStatus === "saved" ? "Draft saved" : "Save as draft"}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handleRunScenarioTest}
              className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-background px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {scenarioTestStatus === "passed" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              )}
              <span>
                {scenarioTestStatus === "running"
                  ? "Testing..."
                  : scenarioTestStatus === "passed"
                  ? "Test passed"
                  : "Test scenario"}
              </span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setIsPublished((prev) => !prev);
                onPublish?.(nodes);
              }}
              className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <span>{isPublished ? "Published" : "Publish"}</span>
              <ArrowUpCircle className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            </motion.button>
          </div>
        </div>

        {/* Workspace Split: Canvas + Right Add Node Drawer */}
        <div className="flex flex-1 flex-col lg:flex-row">
          {/* Center Dotted Canvas */}
          <div className="relative flex min-w-0 flex-1 flex-col justify-between bg-background">
            {/* Dotted SVG Pattern Background */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <pattern
                  id={patternId}
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="2" cy="2" r="1.5" className="fill-border" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill={`url(#${patternId})`} />
            </svg>

            {/* Scrollable Node Stage */}
            <div className="relative z-10 w-full overflow-x-auto p-3 sm:p-4">
              <div
                className="relative"
                style={{
                  width: stageBounds.width,
                  height: stageBounds.height,
                }}
              >
                {/* SVG Bezier Edge Connectors */}
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  viewBox={`0 0 ${stageBounds.width} ${stageBounds.height}`}
                >
                  {edges.map((edge) => {
                    const source = nodeMap.get(edge.sourceId);
                    const target = nodeMap.get(edge.targetId);
                    if (!source || !target) return null;

                    const sx = source.x + NODE_WIDTH;
                    const sy = source.y + 76;
                    const tx = target.x;
                    const ty = target.y + 64;
                    const cx1 = sx + Math.max(40, Math.abs(tx - sx) * 0.5);
                    const cx2 = tx - Math.max(40, Math.abs(tx - sx) * 0.5);

                    const pathD =
                      tx >= sx
                        ? `M ${sx} ${sy} C ${cx1} ${sy}, ${cx2} ${ty}, ${tx} ${ty}`
                        : `M ${source.x + NODE_WIDTH / 2} ${source.y + 132} C ${
                            source.x + NODE_WIDTH / 2
                          } ${source.y + 188}, ${target.x - 40} ${ty}, ${tx} ${ty}`;

                    return (
                      <g key={edge.id}>
                        <path
                          d={pathD}
                          fill="none"
                          strokeWidth={2}
                          className="stroke-border"
                        />
                        <circle cx={sx} cy={sy} r={4} className="fill-foreground" />
                        <circle cx={tx} cy={ty} r={4} className="fill-foreground" />
                      </g>
                    );
                  })}
                </svg>

                {/* Interactive Edge Filter Badges */}
                {edges.map((edge) => {
                  if (!edge.filterLabel) return null;
                  const source = nodeMap.get(edge.sourceId);
                  const target = nodeMap.get(edge.targetId);
                  if (!source || !target) return null;
                  const midX = (source.x + NODE_WIDTH + target.x) / 2;
                  const midY = (source.y + 76 + target.y + 64) / 2;
                  const isFilterOpen = activeFilterEdgeId === edge.id;

                  return (
                    <div
                      key={`filter-${edge.id}`}
                      className="absolute z-20"
                      style={{ left: midX - 22, top: midY - 22 }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveFilterEdgeId(isFilterOpen ? null : edge.id)
                        }
                        aria-label="Toggle edge filter condition"
                        aria-expanded={isFilterOpen}
                        className={cn(
                          "flex h-10 w-11 items-center justify-center rounded-full border shadow-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          isFilterOpen
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Filter className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>

                      <AnimatePresence>
                        {isFilterOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 6 }}
                            className="absolute -left-24 top-12 z-30 w-60 rounded-xl border border-border bg-popover p-3 text-sm leading-normal text-popover-foreground shadow-md"
                          >
                            <p className="font-semibold text-foreground">Route filter</p>
                            <p className="mt-1 font-mono text-sm text-muted-foreground">
                              {edge.filterLabel}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}

                {/* Workflow Nodes */}
                <AnimatePresence initial={false}>
                  {nodes.map((node) => {
                    const isSelected = selectedNodeId === node.id;
                    const isExpanded = Boolean(expandedNodeIds[node.id]);
                    const testStatus = nodeTestState[node.id] ?? "idle";
                    const isMenuOpen = openMenuNodeId === node.id;

                    return (
                      <motion.article
                        key={node.id}
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setSelectedNodeId(node.id)}
                        style={{
                          left: node.x,
                          top: node.y,
                          width: NODE_WIDTH,
                        }}
                        className={cn(
                          "absolute z-10 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm transition-colors",
                          isSelected || node.highlighted
                            ? "border-primary ring-1 ring-primary/30"
                            : "border-border hover:border-foreground/30"
                        )}
                      >
                        {/* Node Card Header */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {renderNodeIcon(node.icon)}
                            <h2 className="text-sm font-semibold leading-normal text-foreground">
                              {node.title}
                            </h2>
                          </div>

                          <div className="relative">
                            <button
                              type="button"
                              aria-label={`Node actions for ${node.title}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenuNodeId(isMenuOpen ? null : node.id);
                              }}
                              className="inline-flex h-10 min-h-10 min-w-10 -mr-2 -mt-2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                            >
                              <MoreVertical className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                            </button>

                            <AnimatePresence>
                              {isMenuOpen && (
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.96 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.96 }}
                                  className="absolute right-0 top-10 z-30 w-44 rounded-xl border border-border bg-popover p-1 shadow-md"
                                >
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRemoveNode(node.id);
                                    }}
                                    className="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-destructive/15 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  >
                                    <Trash2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                                    <span>Remove node</span>
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>

                        {/* Node Description */}
                        <p className="mt-1 text-sm leading-normal text-muted-foreground">
                          {node.description}
                        </p>

                        {/* Copyable Webhook URL */}
                        {node.webhookUrl && (
                          <div className="mt-3 flex items-center gap-2 rounded-xl border border-border bg-muted/40 p-2">
                            <span className="min-w-0 flex-1 truncate font-mono text-sm leading-normal text-muted-foreground">
                              {node.webhookUrl}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyWebhook(node);
                              }}
                              className="inline-flex h-10 min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                            >
                              {copiedNodeId === node.id ? (
                                <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                              ) : (
                                <Copy className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                              )}
                              <span>{copiedNodeId === node.id ? "Copied" : "Copy"}</span>
                            </button>
                          </div>
                        )}

                        {/* Expandable Payload Toggle */}
                        {node.expandableFields && (
                          <div className="mt-3">
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpandedNodeIds((prev) => ({
                                  ...prev,
                                  [node.id]: !isExpanded,
                                }));
                              }}
                              className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full px-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                            >
                              {isExpanded ? (
                                <Minimize2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                              ) : (
                                <Maximize2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                              )}
                              <span>{isExpanded ? "Collapse" : "Expand"}</span>
                            </button>

                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="overflow-hidden"
                                >
                                  <ul className="mt-2 space-y-1 rounded-xl border border-border bg-muted/40 p-2 font-mono text-sm leading-normal text-foreground">
                                    {node.expandableFields.map((field) => (
                                      <li key={field} className="truncate">
                                        {field}
                                      </li>
                                    ))}
                                  </ul>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}

                        {/* Run Test Button + Live Pass State */}
                        {node.testable && (
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRunNodeTest(node.id);
                              }}
                              className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-muted/50 px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                            >
                              {testStatus === "passed" ? (
                                <CheckCircle2
                                  className="h-4 w-4 text-primary"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              ) : (
                                <FlaskConical
                                  className="h-4 w-4 text-muted-foreground"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              )}
                              <span>
                                {testStatus === "running"
                                  ? "Running..."
                                  : testStatus === "passed"
                                  ? "Test passed"
                                  : "Run test"}
                              </span>
                            </button>

                            <AnimatePresence>
                              {testStatus === "passed" && (
                                <motion.span
                                  initial={{ opacity: 0, x: -4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0 }}
                                  className="rounded-full border border-border bg-secondary px-3 py-1 text-sm font-medium leading-normal text-secondary-foreground"
                                >
                                  {node.testDurationLabel ?? "120 ms"}
                                  {node.testOutputLabel ? ` · ${node.testOutputLabel}` : ""}
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </div>
                        )}

                        {/* Node Output / Input Link Port */}
                        {node.collaboratorCursor ? (
                          <span
                            aria-hidden="true"
                            className="absolute -right-12 top-10 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm"
                          >
                            <Link2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          </span>
                        ) : node.id === "image-optimization" ? (
                          <span
                            aria-hidden="true"
                            className="absolute -left-12 top-12 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm"
                          >
                            <Link2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          </span>
                        ) : null}

                        {node.collaboratorBadge && (
                          <div
                            className={cn(
                              "absolute flex items-center gap-1",
                              node.collaboratorCursor
                                ? "-right-20 top-20"
                                : "-bottom-4 right-3"
                            )}
                          >
                            {node.collaboratorCursor && (
                              <MousePointer2
                                className="h-4 w-4 text-primary"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={cn(
                                "rounded-lg px-2.5 py-1 text-sm font-semibold leading-normal shadow-sm",
                                node.collaboratorCursor
                                  ? "bg-primary text-primary-foreground"
                                  : "border border-border bg-secondary text-secondary-foreground"
                              )}
                            >
                              {node.collaboratorBadge}
                            </span>
                          </div>
                        )}
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>

            {/* Canvas Bottom Controls */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-background/80 px-4 py-3 backdrop-blur-sm">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHelpTip((prev) => !prev)}
                  className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-card px-3 text-sm font-medium leading-normal text-foreground shadow-sm transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <HelpCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Help</span>
                </button>

                <button
                  type="button"
                  onClick={handleTidyNodes}
                  className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-card px-3 text-sm font-medium leading-normal text-foreground shadow-sm transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Sparkles className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Tidy up nodes</span>
                </button>
              </div>

              <p className="text-sm leading-normal text-muted-foreground">
                {showHelpTip
                  ? "Select any integration in Add node to append it to the flow."
                  : "Click a node to inspect or test its step output"}
              </p>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                aria-label={isDrawerOpen ? "Focus Add node catalog" : "Open Add node catalog"}
                onClick={() => setIsDrawerOpen(true)}
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Plus className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </motion.button>
            </div>
          </div>

          {/* Right Add Node Catalog Drawer */}
          <AnimatePresence initial={false}>
            {isDrawerOpen && (
              <motion.aside
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.2 }}
                aria-label="Add node catalog"
                className="flex w-full shrink-0 flex-col border-t border-border bg-card lg:w-80 lg:border-l lg:border-t-0"
              >
                {/* Drawer Header */}
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Webhook className="h-5 w-5 text-foreground" strokeWidth={2} aria-hidden="true" />
                    <h2 className="text-base font-semibold leading-normal text-foreground">
                      Add node
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDrawerOpen(false)}
                    aria-label="Close Add node drawer"
                    className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                {/* Catalog Tabs */}
                <div
                  role="tablist"
                  aria-label="Node catalog categories"
                  className="grid grid-cols-3 border-b border-border px-3"
                >
                  {(["triggers", "actions", "custom"] as const).map((tab) => {
                    const isActive = catalogTab === tab;
                    const label =
                      tab === "triggers" ? "Triggers" : tab === "actions" ? "Actions" : "Custom";
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setCatalogTab(tab)}
                        className={cn(
                          "relative flex h-8 min-h-8 items-center justify-center rounded-full text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                          isActive
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <span>{label}</span>
                        {isActive && (
                          <motion.span
                            layoutId={`catalog-tab-indicator-${uid}`}
                            className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary"
                            transition={{ type: "spring", stiffness: 450, damping: 32 }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Search Input */}
                <div className="p-3">
                  <div className="relative flex items-center">
                    <Search
                      className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search"
                      aria-label="Search nodes and integrations"
                      className="min-h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    />
                  </div>
                </div>

                {/* Catalog Lists */}
                <div className="flex-1 space-y-4 overflow-y-auto px-3 pb-4">
                  {recipesList.length > 0 && (
                    <section aria-label="Recipes">
                      <h3 className="px-2 pb-2 text-sm font-medium leading-normal text-muted-foreground">
                        Recipes
                      </h3>
                      <div className="space-y-1">
                        {recipesList.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleAddFromCatalog(item)}
                            className="group flex min-h-10 w-full items-center justify-between gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
                                {renderNodeIcon(item.icon)}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold leading-normal text-foreground">
                                  {item.title}
                                </p>
                                <p className="truncate text-sm leading-normal text-muted-foreground">
                                  {item.description}
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 rounded-lg border border-border bg-background px-2.5 py-1 text-sm font-medium leading-normal text-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                              Select
                            </span>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  {integrationsList.length > 0 && (
                    <section aria-label="Integrations">
                      <h3 className="px-2 pb-2 text-sm font-medium leading-normal text-muted-foreground">
                        Integrations
                      </h3>
                      <div className="space-y-1">
                        {integrationsList.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleAddFromCatalog(item)}
                            className={cn(
                              "group flex min-h-10 w-full items-center justify-between gap-3 rounded-xl px-2 py-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                              item.featured ? "bg-muted/60 hover:bg-muted" : "hover:bg-muted"
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
                                {renderNodeIcon(item.icon)}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold leading-normal text-foreground">
                                  {item.title}
                                </p>
                                <p className="truncate text-sm leading-normal text-muted-foreground">
                                  {item.description}
                                </p>
                              </div>
                            </div>
                            <span
                              className={cn(
                                "shrink-0 rounded-lg border border-border bg-card px-2.5 py-1 text-sm font-medium leading-normal text-foreground transition-opacity",
                                item.featured
                                  ? "opacity-100"
                                  : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                              )}
                            >
                              Select
                            </span>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  {recipesList.length === 0 && integrationsList.length === 0 && (
                    <p className="px-2 py-6 text-center text-sm leading-normal text-muted-foreground">
                      No matching nodes found for &ldquo;{searchQuery}&rdquo;.
                    </p>
                  )}
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
