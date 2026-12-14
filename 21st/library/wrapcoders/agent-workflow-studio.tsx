"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Activity,
  Bot,
  Boxes,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  FolderKanban,
  GitBranch,
  Home,
  Layers,
  Maximize2,
  MessageSquare,
  Minus,
  PenLine,
  Play,
  Plus,
  Rocket,
  Save,
  Search,
  Send,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  UserCheck,
  Webhook,
  Workflow,
  Zap,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Navigation item in the studio's leftmost rail.
 */
export interface AgentStudioRailItem {
  /** Unique rail identifier. */
  id: string;
  /** Short label displayed under the icon on wide screens. */
  label: string;
  /** Icon key rendered in the rail. */
  icon: "home" | "projects" | "agents" | "templates" | "integrations" | "runs" | "analytics";
}

/**
 * Palette node definition shown in the left node library.
 */
export interface AgentPaletteNode {
  /** Unique node template identifier. */
  id: string;
  /** Node category group. */
  group: "Triggers" | "AI" | "Logic" | "Actions" | "Human";
  /** Display title. */
  title: string;
  /** Short one-line capability note. */
  subtitle: string;
  /** Whether the node is pinned under Favourites. */
  favourite?: boolean;
  /** Icon key for rendering. */
  icon: "message" | "webhook" | "schedule" | "event" | "classify" | "extract" | "generate" | "summarize" | "branch" | "action" | "human";
}

/**
 * Input or output schema field displayed in the node inspector.
 */
export interface AgentNodeField {
  /** Field variable name. */
  name: string;
  /** Optional source tag, such as "Trigger". */
  source?: string;
  /** Data type label. */
  type: "string" | "number" | "boolean" | "object";
}

/**
 * Routing condition attached to an agent node.
 */
export interface AgentNodeCondition {
  /** Unique condition identifier. */
  id: string;
  /** Condition expression text. */
  rule: string;
  /** Destination node or action label. */
  target: string;
}

/**
 * Workflow node rendered on the studio flow canvas and inspected on the right panel.
 */
export interface AgentWorkflowNode {
  /** Unique node identifier. */
  id: string;
  /** Node title shown on the card and inspector header. */
  title: string;
  /** Subtitle or integration name (e.g., "AI node", "Shopify", "Stripe"). */
  subtitle: string;
  /** Optional concise body summary shown inside the node card. */
  description?: string;
  /** Optional confidence percentage badge (e.g., 96). */
  confidence?: number;
  /** Column placement on the desktop flow canvas. */
  lane: "main" | "left" | "right";
  /** Visual category icon key. */
  icon: "message" | "classify" | "shopify" | "stripe" | "send" | "generate" | "human" | "policy";
  /** Editable prompt or execution instruction. */
  instruction: string;
  /** Configured model preset. */
  model: "Precise" | "Balanced" | "Fast";
  /** Whether the node overrides the workflow default model. */
  modelOverridden?: boolean;
  /** Declared input and output fields. */
  fields: AgentNodeField[];
  /** Conditional routing rules. */
  conditions: AgentNodeCondition[];
}

/**
 * Test execution summary displayed in the node inspector.
 */
export interface AgentNodeTestResult {
  /** Elapsed latency string, such as "0.4s". */
  latency: string;
  /** Matched intent label. */
  intent: string;
  /** Confidence score percentage. */
  confidence: number;
}

/**
 * Props for the AgentWorkflowStudio component.
 */
export interface AgentWorkflowStudioProps {
  /** Agent workflow title shown in the top bar. */
  title?: string;
  /** Draft folder path displayed above the palette search. */
  workspacePath?: string;
  /** Version badge in the header breadcrumb. */
  versionLabel?: string;
  /** Initial active rail ID. */
  defaultActiveRailId?: string;
  /** Initial workflow nodes rendered on the canvas. */
  defaultNodes?: AgentWorkflowNode[];
  /** Palette items listed in the left library. */
  paletteNodes?: AgentPaletteNode[];
  /** User initials shown at the bottom of the left rail. */
  userInitials?: string;
  /** Optional className applied to the outer container. */
  className?: string;
  /** Callback fired when Save or Save node is clicked. */
  onSaveWorkflow?: (nodes: AgentWorkflowNode[]) => void;
  /** Callback fired when Publish is clicked. */
  onPublishWorkflow?: (nodes: AgentWorkflowNode[]) => void;
}

const DEFAULT_RAIL_ITEMS: AgentStudioRailItem[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "projects", label: "Projects", icon: "projects" },
  { id: "agents", label: "Agents", icon: "agents" },
  { id: "templates", label: "Templates", icon: "templates" },
  { id: "integrations", label: "Integrations", icon: "integrations" },
  { id: "runs", label: "Runs", icon: "runs" },
  { id: "analytics", label: "Analytics", icon: "analytics" },
];

const DEFAULT_PALETTE_NODES: AgentPaletteNode[] = [
  {
    id: "pal-user-msg",
    group: "Triggers",
    title: "User message",
    subtitle: "Starts when a customer writes",
    favourite: true,
    icon: "message",
  },
  {
    id: "pal-webhook",
    group: "Triggers",
    title: "Webhook",
    subtitle: "Starts from an external call",
    icon: "webhook",
  },
  {
    id: "pal-schedule",
    group: "Triggers",
    title: "Schedule",
    subtitle: "Runs on a recurring time",
    icon: "schedule",
  },
  {
    id: "pal-event",
    group: "Triggers",
    title: "Event",
    subtitle: "Starts on a product event",
    icon: "event",
  },
  {
    id: "pal-classify",
    group: "AI",
    title: "Classify",
    subtitle: "Sort a message into intents",
    favourite: true,
    icon: "classify",
  },
  {
    id: "pal-extract",
    group: "AI",
    title: "Extract",
    subtitle: "Pull fields out of free text",
    icon: "extract",
  },
  {
    id: "pal-generate",
    group: "AI",
    title: "Generate",
    subtitle: "Write a reply or summary",
    favourite: true,
    icon: "generate",
  },
  {
    id: "pal-summarize",
    group: "AI",
    title: "Summarize",
    subtitle: "Condense a long thread",
    icon: "summarize",
  },
  {
    id: "pal-condition",
    group: "Logic",
    title: "Condition branch",
    subtitle: "Split execution on field rules",
    icon: "branch",
  },
  {
    id: "pal-action",
    group: "Actions",
    title: "HTTP request",
    subtitle: "Call an external service API",
    icon: "action",
  },
  {
    id: "pal-human",
    group: "Human",
    title: "Review queue",
    subtitle: "Escalate case to support staff",
    icon: "human",
  },
];

const DEFAULT_NODES: AgentWorkflowNode[] = [
  {
    id: "node-customer-message",
    title: "Customer message",
    subtitle: "User message trigger",
    lane: "main",
    icon: "message",
    instruction:
      "Capture incoming customer support messages from web chat or email channels.",
    model: "Fast",
    fields: [
      { name: "customer_message", source: "Trigger", type: "string" },
      { name: "customer_id", type: "string" },
    ],
    conditions: [],
  },
  {
    id: "node-classify-intent",
    title: "Classify intent",
    subtitle: "AI node",
    description: "Sort the request into refund, order status, shipping or other.",
    confidence: 96,
    lane: "main",
    icon: "classify",
    instruction:
      "Determine whether the customer request is about a refund, order status, shipping or something else. Return the single best match.",
    model: "Precise",
    modelOverridden: true,
    fields: [
      { name: "customer_message", source: "Trigger", type: "string" },
      { name: "intent", type: "string" },
      { name: "confidence", type: "number" },
    ],
    conditions: [
      {
        id: "cond-low-confidence",
        rule: "If confidence is below 70%",
        target: "Route to Human handoff",
      },
    ],
  },
  {
    id: "node-check-order",
    title: "Check order",
    subtitle: "Shopify",
    description: "Retrieve the customer latest order, status and value.",
    lane: "left",
    icon: "shopify",
    instruction:
      "Query the latest Shopify order by customer email and return fulfilment status, order date, and total amount.",
    model: "Fast",
    fields: [
      { name: "customer_id", type: "string" },
      { name: "order_eligible", type: "boolean" },
    ],
    conditions: [
      {
        id: "cond-30-day",
        rule: "If delivered more than 30 days ago",
        target: "Route to Explain policy",
      },
    ],
  },
  {
    id: "node-general-support",
    title: "General support",
    subtitle: "AI node",
    lane: "right",
    icon: "generate",
    instruction:
      "Draft a helpful response answering order tracking or general policy questions.",
    model: "Balanced",
    fields: [
      { name: "customer_message", type: "string" },
      { name: "reply_text", type: "string" },
    ],
    conditions: [],
  },
  {
    id: "node-human-handoff",
    title: "Human handoff",
    subtitle: "Support queue",
    lane: "right",
    icon: "human",
    instruction:
      "Assign the conversation transcript and extracted intent to the Tier 2 support queue.",
    model: "Fast",
    fields: [{ name: "ticket_id", type: "string" }],
    conditions: [],
  },
  {
    id: "node-process-refund",
    title: "Process refund",
    subtitle: "Stripe",
    lane: "left",
    icon: "stripe",
    instruction:
      "Create a full refund on the verified Stripe payment intent and record the transaction ID.",
    model: "Precise",
    fields: [
      { name: "payment_intent_id", type: "string" },
      { name: "refund_id", type: "string" },
    ],
    conditions: [],
  },
  {
    id: "node-explain-policy",
    title: "Explain policy",
    subtitle: "AI node",
    lane: "right",
    icon: "policy",
    instruction:
      "Explain why the order is outside the 30-day refund window and offer store credit options.",
    model: "Balanced",
    fields: [{ name: "policy_reply", type: "string" }],
    conditions: [],
  },
  {
    id: "node-send-confirmation",
    title: "Send confirmation",
    subtitle: "Message",
    lane: "main",
    icon: "send",
    instruction:
      "Send the final confirmation or policy explanation message back to the customer thread.",
    model: "Fast",
    fields: [{ name: "delivered", type: "boolean" }],
    conditions: [],
  },
];

const REWRITE_PRESETS = [
  "Determine whether the customer request is about a refund, order status, shipping or something else. Return the single best match.",
  "Classify the incoming customer message into Refund, Order status, Shipping, or Other, and return a calibrated confidence score.",
  "Inspect the customer message and map it to one intent label with an explicit confidence score between 0 and 100.",
];

const ZOOM_LEVELS = [80, 90, 100, 110] as const;

function renderRailIcon(icon: AgentStudioRailItem["icon"]) {
  const props = { className: "h-5 w-5", strokeWidth: 2, "aria-hidden": true as const };
  switch (icon) {
    case "home":
      return <Home {...props} />;
    case "projects":
      return <FolderKanban {...props} />;
    case "agents":
      return <Bot {...props} />;
    case "templates":
      return <Layers {...props} />;
    case "integrations":
      return <Boxes {...props} />;
    case "runs":
      return <Activity {...props} />;
    case "analytics":
      return <SlidersHorizontal {...props} />;
  }
}

function renderPaletteIcon(icon: AgentPaletteNode["icon"]) {
  const props = { className: "h-4 w-4", strokeWidth: 2, "aria-hidden": true as const };
  switch (icon) {
    case "message":
      return <MessageSquare {...props} />;
    case "webhook":
      return <Webhook {...props} />;
    case "schedule":
      return <Clock {...props} />;
    case "event":
      return <Zap {...props} />;
    case "classify":
      return <GitBranch {...props} />;
    case "extract":
      return <FileText {...props} />;
    case "generate":
      return <PenLine {...props} />;
    case "summarize":
      return <Layers {...props} />;
    case "branch":
      return <GitBranch {...props} />;
    case "action":
      return <Workflow {...props} />;
    case "human":
      return <UserCheck {...props} />;
  }
}

function renderCanvasNodeIcon(icon: AgentWorkflowNode["icon"]) {
  const props = { className: "h-4 w-4", strokeWidth: 2, "aria-hidden": true as const };
  switch (icon) {
    case "message":
      return <MessageSquare {...props} />;
    case "classify":
      return <GitBranch {...props} />;
    case "shopify":
      return <ShoppingBag {...props} />;
    case "stripe":
      return <CreditCard {...props} />;
    case "send":
      return <Send {...props} />;
    case "generate":
      return <PenLine {...props} />;
    case "human":
      return <UserCheck {...props} />;
    case "policy":
      return <FileText {...props} />;
  }
}

function evaluateTestInput(input: string, nodeTitle: string): AgentNodeTestResult {
  const normalized = input.toLowerCase();
  if (normalized.includes("refund") || normalized.includes("money back")) {
    return { latency: "0.4s", intent: "Refund", confidence: 96 };
  }
  if (normalized.includes("ship") || normalized.includes("package") || normalized.includes("track")) {
    return { latency: "0.3s", intent: "Shipping", confidence: 93 };
  }
  if (normalized.includes("order") || normalized.includes("status")) {
    return { latency: "0.4s", intent: "Order status", confidence: 95 };
  }
  if (nodeTitle.toLowerCase().includes("policy")) {
    return { latency: "0.5s", intent: "Policy reply", confidence: 91 };
  }
  return { latency: "0.5s", intent: "General support", confidence: 88 };
}

interface CanvasNodeCardProps {
  node: AgentWorkflowNode;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

function CanvasNodeCard({ node, isSelected, onSelect }: CanvasNodeCardProps) {
  return (
    <motion.button
      type="button"
      layout
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.15 }}
      onClick={() => onSelect(node.id)}
      className={cn(
        "w-full rounded-2xl border bg-card p-3.5 text-left shadow-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        isSelected
          ? "border-primary ring-2 ring-primary/20"
          : "border-border hover:border-primary/50"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={cn(
              "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
              isSelected
                ? "border-primary/30 bg-primary/10 text-primary"
                : "border-border bg-muted/60 text-foreground"
            )}
          >
            {renderCanvasNodeIcon(node.icon)}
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

        {typeof node.confidence === "number" && (
          <span className="inline-flex shrink-0 items-center rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-sm font-semibold leading-normal text-primary">
            {node.confidence}%
          </span>
        )}
      </div>

      {node.description && (
        <p className="mt-2.5 text-sm leading-normal text-muted-foreground">
          {node.description}
        </p>
      )}
    </motion.button>
  );
}

/**
 * AI agent workflow studio combining a navigation rail, searchable node palette,
 * branching dotted canvas, and live node configuration and test runner.
 */
export function AgentWorkflowStudio({
  title = "Refund Assistant",
  workspacePath = "Draft / Refund Assistant",
  versionLabel = "Draft v1.5",
  defaultActiveRailId = "agents",
  defaultNodes = DEFAULT_NODES,
  paletteNodes = DEFAULT_PALETTE_NODES,
  userInitials = "JR",
  className,
  onSaveWorkflow,
  onPublishWorkflow,
}: AgentWorkflowStudioProps) {
  const patternId = useId().replace(/:/g, "");
  const railIndicatorId = useId();
  const tabIndicatorId = useId();

  const [activeRailId, setActiveRailId] = useState(defaultActiveRailId);

  useEffect(() => {
    setActiveRailId(defaultActiveRailId);
  }, [defaultActiveRailId]);
  const [nodes, setNodes] = useState<AgentWorkflowNode[]>(defaultNodes);
  const [palette, setPalette] = useState<AgentPaletteNode[]>(paletteNodes);
  const [selectedNodeId, setSelectedNodeId] = useState<string>("node-classify-intent");
  const [inspectorTab, setInspectorTab] = useState<"setup" | "configure" | "test">("configure");
  const [searchQuery, setSearchQuery] = useState("");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    Favourites: false,
    Triggers: true,
    AI: true,
    Logic: false,
    Actions: false,
    Human: false,
  });
  const [showPaletteMobile, setShowPaletteMobile] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(2);
  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(true);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [testInput, setTestInput] = useState("I want my money back for this order.");
  const [testResult, setTestResult] = useState<AgentNodeTestResult>({
    latency: "0.4s",
    intent: "Refund",
    confidence: 96,
  });
  const [rewriteIndex, setRewriteIndex] = useState(0);
  const [workflowTraceStep, setWorkflowTraceStep] = useState<number | null>(null);

  const selectedNode =
    nodes.find((node) => node.id === selectedNodeId) ?? nodes[0];
  const selectedStepIndex = Math.max(
    1,
    nodes.findIndex((node) => node.id === selectedNode.id) + 1
  );

  const totalNodeCount = nodes.length + 4;
  const conditionCount = 4 + nodes.reduce((acc, n) => acc + n.conditions.length, 0) - 2;
  const zoomPercent = ZOOM_LEVELS[zoomIndex];

  const filteredPalette = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return palette;
    return palette.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [palette, searchQuery]);

  const groupsOrder: Array<"Favourites" | "Triggers" | "AI" | "Logic" | "Actions" | "Human"> = [
    "Favourites",
    "Triggers",
    "AI",
    "Logic",
    "Actions",
    "Human",
  ];

  const toggleGroup = (group: string) => {
    setOpenGroups((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  const toggleFavourite = (id: string) => {
    setPalette((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, favourite: !item.favourite } : item
      )
    );
  };

  const handleAddNodeFromPalette = (item?: AgentPaletteNode) => {
    const newId = `node-custom-${Date.now()}`;
    const newNode: AgentWorkflowNode = {
      id: newId,
      title: item ? item.title : "Follow-up step",
      subtitle: item ? `${item.group} node` : "AI node",
      description: item
        ? item.subtitle
        : "Summarize resolution details and tag conversation.",
      lane: "main",
      icon: item?.icon === "human" ? "human" : item?.icon === "message" ? "message" : "generate",
      instruction: item
        ? `Execute ${item.title.toLowerCase()} step using the current customer context.`
        : "Produce a concise summary of the customer resolution.",
      model: "Balanced",
      fields: [
        { name: "customer_message", type: "string" },
        { name: "result", type: "string" },
      ],
      conditions: [],
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(newId);
    setHasUnpublishedChanges(true);
  };

  const updateSelectedNode = (patch: Partial<AgentWorkflowNode>) => {
    setNodes((prev) =>
      prev.map((node) =>
        node.id === selectedNode.id ? { ...node, ...patch } : node
      )
    );
    setHasUnpublishedChanges(true);
  };

  const handleAddCondition = () => {
    const nextCond: AgentNodeCondition = {
      id: `cond-${Date.now()}`,
      rule: "If sentiment is urgent",
      target: "Notify priority queue",
    };
    updateSelectedNode({
      conditions: [...selectedNode.conditions, nextCond],
    });
  };

  const handleRewriteInstruction = () => {
    const nextIdx = (rewriteIndex + 1) % REWRITE_PRESETS.length;
    setRewriteIndex(nextIdx);
    updateSelectedNode({ instruction: REWRITE_PRESETS[nextIdx] });
  };

  const handleRunNodeTest = () => {
    const result = evaluateTestInput(testInput, selectedNode.title);
    setTestResult(result);
    if (typeof selectedNode.confidence === "number") {
      updateSelectedNode({ confidence: result.confidence });
    }
  };

  const handleRunFullTest = () => {
    setInspectorTab("test");
    setWorkflowTraceStep(nodes.length);
    handleRunNodeTest();
  };

  const handleSave = (label: string) => {
    onSaveWorkflow?.(nodes);
    setSaveMessage(label);
    window.setTimeout(() => setSaveMessage(null), 1800);
  };

  const handlePublish = () => {
    setHasUnpublishedChanges(false);
    onPublishWorkflow?.(nodes);
    setSaveMessage("Published");
    window.setTimeout(() => setSaveMessage(null), 1800);
  };

  const customerMsgNode = nodes.find((n) => n.id === "node-customer-message");
  const classifyNode = nodes.find((n) => n.id === "node-classify-intent");
  const checkOrderNode = nodes.find((n) => n.id === "node-check-order");
  const generalSupportNode = nodes.find((n) => n.id === "node-general-support");
  const humanHandoffNode = nodes.find((n) => n.id === "node-human-handoff");
  const processRefundNode = nodes.find((n) => n.id === "node-process-refund");
  const explainPolicyNode = nodes.find((n) => n.id === "node-explain-policy");
  const sendConfirmNode = nodes.find((n) => n.id === "node-send-confirmation");
  const extraNodes = nodes.filter((n) => n.id.startsWith("node-custom-"));

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={`${title} agent studio`}
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm lg:flex-row",
          className
        )}
      >
        {/* Leftmost Navigation Rail */}
        <aside
          aria-label="Studio navigation"
          className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-3 py-2 lg:w-24 lg:flex-col lg:border-b-0 lg:border-r lg:px-2 lg:py-4"
        >
          <div className="flex items-center gap-1 overflow-x-auto lg:flex-col lg:gap-2 lg:overflow-visible">
            <button
              type="button"
              aria-label="Studio workspace"
              onClick={() => setActiveRailId("agents")}
              className="inline-flex h-10 min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Workflow className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>

            <nav aria-label="Studio sections" className="flex items-center gap-1 lg:mt-2 lg:flex-col">
              {DEFAULT_RAIL_ITEMS.map((item) => {
                const isActive = activeRailId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={item.label}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setActiveRailId(item.id)}
                    className={cn(
                      "relative flex min-h-10 min-w-10 shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={railIndicatorId}
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-primary/10"
                      />
                    )}
                    <span className="relative z-10">{renderRailIcon(item.icon)}</span>
                    <span className="relative z-10 hidden text-sm font-medium leading-none lg:block">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden items-center gap-2 lg:flex lg:flex-col">
            <button
              type="button"
              aria-label="Workspace settings"
              onClick={() => setInspectorTab("setup")}
              className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Settings className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>
            <span
              aria-label={`User ${userInitials}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground"
            >
              {userInitials}
            </span>
          </div>
        </aside>

        {/* Main Studio Frame */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-card px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Back to agents list"
                onClick={() => setSelectedNodeId("node-classify-intent")}
                className="inline-flex h-10 min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <p className="truncate text-sm leading-normal text-muted-foreground">
                  Agents · {versionLabel} · {selectedNode.title}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-lg font-semibold leading-normal text-foreground">
                    {title}
                  </h2>
                  {hasUnpublishedChanges && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-sm font-medium leading-normal text-secondary-foreground">
                      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-primary" />
                      <span>Unpublished changes</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="hidden items-center gap-1 sm:flex">
                <button
                  type="button"
                  aria-label="Previous edit"
                  onClick={() => setSelectedNodeId("node-customer-message")}
                  className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next edit"
                  onClick={() => setSelectedNodeId("node-classify-intent")}
                  className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleRunFullTest}
                className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>Run test</span>
              </button>

              <button
                type="button"
                onClick={() => handleSave("Saved")}
                className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Save className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>{saveMessage === "Saved" ? "Saved" : "Save"}</span>
              </button>

              <button
                type="button"
                onClick={handlePublish}
                className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Rocket className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>{saveMessage === "Published" ? "Published" : "Publish"}</span>
              </button>
            </div>
          </header>

          {/* 3-Pane Studio Workspace */}
          <div className="flex min-w-0 flex-1 flex-col xl:flex-row">
            {/* Left Node Palette */}
            <div className="border-b border-border bg-card xl:w-64 xl:shrink-0 xl:border-b-0 xl:border-r">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className="truncate text-sm font-medium text-foreground">
                  {workspacePath}
                </span>
                <button
                  type="button"
                  aria-label="Toggle node palette"
                  aria-expanded={showPaletteMobile}
                  onClick={() => setShowPaletteMobile((prev) => !prev)}
                  className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground xl:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform duration-200",
                      showPaletteMobile ? "rotate-180" : ""
                    )}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div
                className={cn(
                  "flex-col gap-4 p-4",
                  showPaletteMobile ? "flex" : "hidden xl:flex"
                )}
              >
                {/* Search input */}
                <label className="relative flex items-center">
                  <Search
                    className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Find a node"
                    aria-label="Find a node"
                    className="min-h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  />
                </label>

                {/* Collapsible node groups */}
                <div className="space-y-3">
                  {groupsOrder.map((group) => {
                    const groupItems =
                      group === "Favourites"
                        ? filteredPalette.filter((n) => n.favourite)
                        : filteredPalette.filter((n) => n.group === group);
                    const isOpen = searchQuery.trim().length > 0 || openGroups[group];
                    const groupCount =
                      group === "Favourites"
                        ? 3
                        : group === "Triggers"
                        ? 4
                        : group === "AI"
                        ? 5
                        : group === "Logic"
                        ? 4
                        : group === "Actions"
                        ? 5
                        : 3;

                    return (
                      <div key={group}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => toggleGroup(group)}
                          className="flex min-h-10 w-full items-center justify-between rounded-lg px-1 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/60 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <span>{group}</span>
                          <span className="flex items-center gap-2 text-muted-foreground">
                            <span>{groupCount}</span>
                            <ChevronDown
                              className={cn(
                                "h-4 w-4 transition-transform duration-200",
                                isOpen ? "rotate-180" : ""
                              )}
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          </span>
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.16 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-1.5 space-y-2 pb-1">
                                {groupItems.map((item) => (
                                  <div
                                    key={`${group}-${item.id}`}
                                    className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background/70 p-2.5 transition-colors hover:border-primary/40"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => handleAddNodeFromPalette(item)}
                                      className="flex min-w-0 flex-1 items-start gap-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-lg"
                                    >
                                      <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary">
                                        {renderPaletteIcon(item.icon)}
                                      </span>
                                      <span className="min-w-0">
                                        <span className="block truncate text-sm font-medium text-foreground">
                                          {item.title}
                                        </span>
                                        <span className="block truncate text-sm text-muted-foreground">
                                          {item.subtitle}
                                        </span>
                                      </span>
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={
                                        item.favourite
                                          ? `Remove ${item.title} from favourites`
                                          : `Add ${item.title} to favourites`
                                      }
                                      onClick={() => toggleFavourite(item.id)}
                                      className="inline-flex h-10 min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                    >
                                      <Star
                                        className={cn(
                                          "h-4 w-4",
                                          item.favourite ? "fill-primary text-primary" : ""
                                        )}
                                        strokeWidth={2}
                                        aria-hidden="true"
                                      />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Center Dotted Flow Canvas */}
            <div className="relative flex min-w-0 flex-1 flex-col justify-between overflow-hidden bg-muted/20 p-4 sm:p-6">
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

              {/* Top canvas status & Add node CTA */}
              <div className="relative z-10 mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground shadow-sm">
                  <span className="font-semibold text-foreground">
                    {totalNodeCount} nodes
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-foreground">
                    {conditionCount} conditions
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Edited 2 min ago</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddNodeFromPalette()}
                  className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Add node</span>
                </button>
              </div>

              {/* Workflow Graph */}
              <div
                style={{
                  transform: `scale(${zoomPercent / 100})`,
                  transformOrigin: "top center",
                }}
                className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center pb-6 transition-transform duration-200"
              >
                {/* Start Pill */}
                <div className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-sm">
                  <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Start</span>
                </div>

                <div aria-hidden="true" className="h-4 w-px bg-border" />

                {customerMsgNode && (
                  <div className="w-full max-w-xs">
                    <CanvasNodeCard
                      node={customerMsgNode}
                      isSelected={selectedNodeId === customerMsgNode.id}
                      onSelect={setSelectedNodeId}
                    />
                  </div>
                )}

                <div aria-hidden="true" className="h-4 w-px bg-border" />

                {classifyNode && (
                  <div className="w-full max-w-xs">
                    <CanvasNodeCard
                      node={classifyNode}
                      isSelected={selectedNodeId === classifyNode.id}
                      onSelect={setSelectedNodeId}
                    />
                  </div>
                )}

                <div aria-hidden="true" className="h-4 w-px bg-border" />

                {/* Branch 1: Refund request? */}
                <div className="grid w-full grid-cols-1 items-start gap-4 md:grid-cols-2 md:gap-6">
                  {/* Left lane (Yes -> Check order) */}
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1.5 text-sm font-semibold text-secondary-foreground shadow-sm">
                        <GitBranch className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
                        <span>Refund request?</span>
                      </span>
                      <span className="rounded-md bg-card px-2 py-0.5 text-sm font-medium text-muted-foreground border border-border">
                        Yes
                      </span>
                    </div>

                    {checkOrderNode && (
                      <CanvasNodeCard
                        node={checkOrderNode}
                        isSelected={selectedNodeId === checkOrderNode.id}
                        onSelect={setSelectedNodeId}
                      />
                    )}
                  </div>

                  {/* Right lane (No -> General support -> Human handoff) */}
                  <div className="flex flex-col items-center gap-3">
                    <span className="rounded-md border border-border bg-card px-2.5 py-1 text-sm font-medium text-muted-foreground">
                      No
                    </span>
                    {generalSupportNode && (
                      <CanvasNodeCard
                        node={generalSupportNode}
                        isSelected={selectedNodeId === generalSupportNode.id}
                        onSelect={setSelectedNodeId}
                      />
                    )}
                    <div aria-hidden="true" className="h-3 w-px bg-border" />
                    {humanHandoffNode && (
                      <CanvasNodeCard
                        node={humanHandoffNode}
                        isSelected={selectedNodeId === humanHandoffNode.id}
                        onSelect={setSelectedNodeId}
                      />
                    )}
                  </div>
                </div>

                <div aria-hidden="true" className="h-4 w-px bg-border" />

                {/* Branch 2: Refund eligible? */}
                <div className="grid w-full grid-cols-1 items-start gap-4 md:grid-cols-2 md:gap-6">
                  {/* Left lane (Yes -> Process refund) */}
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3.5 py-1.5 text-sm font-semibold text-secondary-foreground shadow-sm">
                        <GitBranch className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
                        <span>Refund eligible?</span>
                      </span>
                      <span className="rounded-md border border-border bg-card px-2 py-0.5 text-sm font-medium text-muted-foreground">
                        Yes
                      </span>
                    </div>
                    {processRefundNode && (
                      <CanvasNodeCard
                        node={processRefundNode}
                        isSelected={selectedNodeId === processRefundNode.id}
                        onSelect={setSelectedNodeId}
                      />
                    )}
                  </div>

                  {/* Right lane (No -> Explain policy) */}
                  <div className="flex flex-col items-center gap-3">
                    <span className="rounded-md border border-border bg-card px-2.5 py-1 text-sm font-medium text-muted-foreground">
                      No
                    </span>
                    {explainPolicyNode && (
                      <CanvasNodeCard
                        node={explainPolicyNode}
                        isSelected={selectedNodeId === explainPolicyNode.id}
                        onSelect={setSelectedNodeId}
                      />
                    )}
                  </div>
                </div>

                <div aria-hidden="true" className="h-4 w-px bg-border" />

                {/* Send confirmation */}
                {sendConfirmNode && (
                  <div className="w-full max-w-xs">
                    <CanvasNodeCard
                      node={sendConfirmNode}
                      isSelected={selectedNodeId === sendConfirmNode.id}
                      onSelect={setSelectedNodeId}
                    />
                  </div>
                )}

                {/* Any user-added palette nodes */}
                {extraNodes.map((node) => (
                  <div key={node.id} className="mt-3 flex w-full max-w-xs flex-col items-center">
                    <div aria-hidden="true" className="mb-3 h-3 w-px bg-border" />
                    <CanvasNodeCard
                      node={node}
                      isSelected={selectedNodeId === node.id}
                      onSelect={setSelectedNodeId}
                    />
                  </div>
                ))}
              </div>

              {/* Bottom-right Zoom Controls */}
              <div className="relative z-10 flex justify-end">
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
                  <span className="border-x border-border px-3 text-sm font-medium text-foreground">
                    {zoomPercent}%
                  </span>
                  <button
                    type="button"
                    aria-label="Zoom in"
                    disabled={zoomIndex === ZOOM_LEVELS.length - 1}
                    onClick={() =>
                      setZoomIndex((idx) => Math.min(ZOOM_LEVELS.length - 1, idx + 1))
                    }
                    className="inline-flex min-h-10 min-w-10 items-center justify-center text-foreground transition-colors hover:bg-muted disabled:opacity-40 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Reset zoom to fit"
                    onClick={() => setZoomIndex(2)}
                    className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-r-xl border-l border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Maximize2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Node Inspector */}
            <aside
              aria-label="Node inspector"
              className="flex w-full shrink-0 flex-col justify-between gap-5 border-t border-border bg-card p-4 sm:p-5 xl:w-80 xl:border-l xl:border-t-0"
            >
              <div className="space-y-4">
                {/* Node title header */}
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                    {renderCanvasNodeIcon(selectedNode.icon)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-semibold leading-normal text-foreground">
                      {selectedNode.title}
                    </h3>
                    <p className="text-sm leading-normal text-muted-foreground">
                      {selectedNode.subtitle} · step {selectedStepIndex} of {nodes.length}
                    </p>
                  </div>
                </div>

                {/* Setup | Configure | Test Tabs */}
                <div
                  role="tablist"
                  aria-label="Node inspector sections"
                  className="grid grid-cols-3 gap-1 rounded-full border border-border bg-muted/40 p-1"
                >
                  {(["setup", "configure", "test"] as const).map((tab) => {
                    const isActive = inspectorTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setInspectorTab(tab)}
                        className={cn(
                          "relative inline-flex h-8 min-h-8 items-center justify-center rounded-full text-sm font-medium capitalize transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          isActive
                            ? "text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={tabIndicatorId}
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-primary shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{tab}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab Content */}
                {inspectorTab === "configure" && (
                  <div className="space-y-4">
                    {/* Instruction */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                          Instruction
                        </span>
                        <button
                          type="button"
                          onClick={handleRewriteInstruction}
                          className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <PenLine className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          <span>Rewrite</span>
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        aria-label="Node instruction"
                        value={selectedNode.instruction}
                        onChange={(e) =>
                          updateSelectedNode({ instruction: e.target.value })
                        }
                        className="w-full rounded-xl border border-input bg-background p-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />
                    </div>

                    {/* Inputs and Outputs */}
                    <div>
                      <span className="block text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                        Inputs and outputs
                      </span>
                      <div className="mt-2 space-y-2">
                        {selectedNode.fields.map((field) => (
                          <div
                            key={field.name}
                            className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2 text-sm"
                          >
                            <span className="font-mono font-medium text-foreground">
                              {field.name}
                            </span>
                            <span className="flex items-center gap-2 text-muted-foreground">
                              {field.source && (
                                <span className="rounded-md bg-card px-2 py-0.5 text-sm border border-border">
                                  {field.source}
                                </span>
                              )}
                              <span>{field.type}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Conditions */}
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                          Conditions
                        </span>
                        <button
                          type="button"
                          onClick={handleAddCondition}
                          className="inline-flex h-10 min-h-10 items-center gap-1 rounded-full px-2 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          <span>Add</span>
                        </button>
                      </div>
                      <div className="mt-1.5 space-y-2">
                        {selectedNode.conditions.length === 0 ? (
                          <p className="rounded-xl border border-dashed border-border p-3 text-sm text-muted-foreground">
                            No conditions attached to this step.
                          </p>
                        ) : (
                          selectedNode.conditions.map((cond) => (
                            <div
                              key={cond.id}
                              className="rounded-xl border border-border bg-secondary/60 p-3 text-sm"
                            >
                              <p className="font-medium text-foreground">
                                {cond.rule}
                              </p>
                              <p className="mt-0.5 text-muted-foreground">
                                {cond.target}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Model dropdown */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                          Model
                        </span>
                        {selectedNode.modelOverridden && (
                          <span className="text-sm text-muted-foreground">
                            Overridden
                          </span>
                        )}
                      </div>
                      <select
                        aria-label="Select node model"
                        value={selectedNode.model}
                        onChange={(e) =>
                          updateSelectedNode({
                            model: e.target.value as AgentWorkflowNode["model"],
                            modelOverridden: true,
                          })
                        }
                        className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <option value="Precise">Precise</option>
                        <option value="Balanced">Balanced</option>
                        <option value="Fast">Fast</option>
                      </select>
                    </div>

                    {/* Live Test This Node runner */}
                    <div className="space-y-2 border-t border-border pt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                          Test this node
                        </span>
                        <button
                          type="button"
                          onClick={handleRunNodeTest}
                          className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          <span>Run</span>
                        </button>
                      </div>

                      <input
                        type="text"
                        aria-label="Sample node input"
                        value={testInput}
                        onChange={(e) => setTestInput(e.target.value)}
                        className="min-h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />

                      <div className="rounded-xl border border-primary/30 bg-primary/10 p-3 text-sm">
                        <div className="flex items-center gap-2 font-semibold text-primary">
                          <Check className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          <span>Matched in {testResult.latency}</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-foreground">
                          <span className="font-mono text-muted-foreground">intent</span>
                          <span className="font-semibold">{testResult.intent}</span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-foreground">
                          <span className="font-mono text-muted-foreground">confidence</span>
                          <span className="font-semibold">{testResult.confidence}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {inspectorTab === "setup" && (
                  <div className="space-y-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-sm font-medium text-foreground">
                        Node title
                      </span>
                      <input
                        type="text"
                        value={selectedNode.title}
                        onChange={(e) =>
                          updateSelectedNode({ title: e.target.value })
                        }
                        className="min-h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-sm font-medium text-foreground">
                        Integration or role
                      </span>
                      <input
                        type="text"
                        value={selectedNode.subtitle}
                        onChange={(e) =>
                          updateSelectedNode({ subtitle: e.target.value })
                        }
                        className="min-h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-sm font-medium text-foreground">
                        Canvas description
                      </span>
                      <textarea
                        rows={3}
                        value={selectedNode.description ?? ""}
                        onChange={(e) =>
                          updateSelectedNode({ description: e.target.value })
                        }
                        className="rounded-xl border border-input bg-background p-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />
                    </label>
                  </div>
                )}

                {inspectorTab === "test" && (
                  <div className="space-y-3">
                    <p className="text-sm leading-normal text-muted-foreground">
                      Simulated workflow execution trace using the sample customer prompt.
                    </p>
                    <div className="space-y-2">
                      {nodes.slice(0, 5).map((node, idx) => (
                        <div
                          key={node.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2.5 text-sm"
                        >
                          <span className="font-medium text-foreground">
                            {idx + 1}. {node.title}
                          </span>
                          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-sm font-medium text-primary">
                            {workflowTraceStep ? "Passed" : "Ready"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleSave("Node saved")}
                className="inline-flex h-10 min-h-10 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Play className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>{saveMessage === "Node saved" ? "Node saved" : "Save node"}</span>
              </button>
            </aside>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default AgentWorkflowStudio;
