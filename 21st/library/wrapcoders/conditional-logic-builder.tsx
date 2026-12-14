"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Cloud,
  FolderPlus,
  GitBranch,
  GripVertical,
  Hash,
  Mail,
  MessageSquare,
  MoreVertical,
  Plus,
  Share,
  Trash2,
  UserCheck,
  Users,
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
 * Supported builder navigation tabs.
 */
export type BuilderTabId = "builder" | "settings";

/**
 * Supported condition branching modes.
 */
export type ConditionType = "if-else" | "if-only" | "switch";

/**
 * Logical combinator between conditions or rule groups.
 */
export type LogicCombinator = "And" | "Or";

/**
 * Comparison operator for a property rule.
 */
export type RuleOperator = "is" | "is not" | "is any of" | "contains";

/**
 * Collaborator badge shown in the top toolbar.
 */
export interface FlowCollaborator {
  /** Unique collaborator identifier. */
  id: string;
  /** Single or double character initials displayed in the avatar badge. */
  initials: string;
  /** Accessible full name for tooltips and screen readers. */
  name: string;
}

/**
 * Individual property rule inside a condition inspector.
 */
export interface ConditionRule {
  /** Unique identifier for the rule row. */
  id: string;
  /** Property field name (e.g., "Start date", "Team"). */
  field: string;
  /** Comparison operator applied to the field. */
  operator: RuleOperator;
  /** Selected comparison values rendered as removable chips. */
  values: string[];
}

/**
 * Nested group of property rules linked by a combinator.
 */
export interface ConditionRuleGroup {
  /** Unique identifier for the rule group. */
  id: string;
  /** Combinator connecting rules inside this group. */
  combinator: LogicCombinator;
  /** Rules contained within this group. */
  rules: ConditionRule[];
}

/**
 * Flow node represented on the automation canvas.
 */
export interface LogicFlowNode {
  /** Unique node identifier. */
  id: string;
  /** Visual category badge displayed above the node card. */
  kind: "trigger" | "action" | "condition";
  /** Category pill label (e.g., "Starts when", "Do this", "Check if / else"). */
  badgeLabel: string;
  /** Primary title displayed on the node card. */
  title: string;
  /** Optional inline tag pill rendered inside the title row. */
  highlightTag?: string;
  /** Optional trailing text after the highlight tag. */
  trailingText?: string;
  /** Optional overflow counter badge (e.g., "+4"). */
  extraCount?: string;
  /** Optional secondary description line. */
  description?: string;
  /** Branch membership for layout placement. */
  branch: "root" | "true" | "false";
}

/**
 * Workflow settings edited on the Settings tab.
 */
export interface WorkflowSettingsState {
  /** Human-readable workflow title. */
  workflowName: string;
  /** Execution timezone identifier. */
  timezone: string;
  /** Whether failed steps automatically retry once. */
  autoRetry: boolean;
  /** Whether audit notifications are sent to owners. */
  notifyOnFailure: boolean;
}

/**
 * Snapshot emitted when the user publishes or updates the logic flow.
 */
export interface ConditionalLogicSnapshot {
  /** Active condition branching mode. */
  conditionType: ConditionType;
  /** Combinator linking top-level rules and groups. */
  rootCombinator: LogicCombinator;
  /** Top-level property rules. */
  rules: ConditionRule[];
  /** Nested rule groups. */
  groups: ConditionRuleGroup[];
  /** Total steps across root, true, and false branches. */
  nodeCount: number;
}

/**
 * Props for {@link ConditionalLogicBuilder}.
 */
export interface ConditionalLogicBuilderProps {
  /** Initial active tab in the top switcher. */
  defaultTab?: BuilderTabId;
  /** Initial condition branching mode for the selected condition node. */
  defaultConditionType?: ConditionType;
  /** Collaborator badges rendered in the top toolbar. */
  collaborators?: FlowCollaborator[];
  /** Initial flow nodes displayed on the dotted canvas. */
  initialNodes?: LogicFlowNode[];
  /** Initial top-level condition rules for the selected condition node. */
  initialRules?: ConditionRule[];
  /** Initial nested rule groups for the selected condition node. */
  initialGroups?: ConditionRuleGroup[];
  /** Additional classes applied to the outer shell. */
  className?: string;
  /** Callback fired when the user clicks Publish. */
  onPublish?: (snapshot: ConditionalLogicSnapshot) => void;
  /** Callback fired whenever condition rules or nodes change. */
  onChange?: (snapshot: ConditionalLogicSnapshot) => void;
}

const DEFAULT_COLLABORATORS: FlowCollaborator[] = [
  { id: "c1", initials: "B", name: "Ben Carter" },
  { id: "c2", initials: "G", name: "Grace Lin" },
  { id: "c3", initials: "R", name: "Ryan Patel" },
  { id: "c4", initials: "J", name: "Julia Vance" },
];

const DEFAULT_NODES: LogicFlowNode[] = [
  {
    id: "trigger-start",
    kind: "trigger",
    badgeLabel: "Starts when",
    title: "New hire",
    highlightTag: "#start date",
    trailingText: "is set",
    branch: "root",
  },
  {
    id: "action-welcome",
    kind: "action",
    badgeLabel: "Do this",
    title: "Send welcome email",
    description: "Include links to employee handbook & initial documents",
    branch: "root",
  },
  {
    id: "condition-main",
    kind: "condition",
    badgeLabel: "Check if / else",
    title: "Start date and team details",
    branch: "root",
  },
  {
    id: "action-meeting",
    kind: "action",
    badgeLabel: "Do this",
    title: "Schedule a meeting with",
    highlightTag: "#design team",
    branch: "true",
  },
  {
    id: "action-slack",
    kind: "action",
    badgeLabel: "Do this",
    title: "Add to slack channel",
    highlightTag: "#design team",
    extraCount: "+4",
    branch: "true",
  },
  {
    id: "condition-training",
    kind: "condition",
    badgeLabel: "Check if / else",
    title: "Initial training is completed",
    branch: "false",
  },
];

const DEFAULT_RULES: ConditionRule[] = [
  {
    id: "rule-start-date",
    field: "Start date",
    operator: "is",
    values: ["Tomorrow"],
  },
  {
    id: "rule-team",
    field: "Team",
    operator: "is any of",
    values: ["Design", "IT", "Research"],
  },
];

const DEFAULT_GROUPS: ConditionRuleGroup[] = [
  {
    id: "group-role",
    combinator: "Or",
    rules: [
      {
        id: "rule-position",
        field: "Position",
        operator: "is any of",
        values: ["Director", "Manager"],
      },
      {
        id: "rule-department",
        field: "Department",
        operator: "is not",
        values: ["Management"],
      },
    ],
  },
];

const FIELD_OPTIONS = [
  "Start date",
  "Team",
  "Position",
  "Department",
  "Location",
  "Employment type",
];

const OPERATOR_OPTIONS: RuleOperator[] = [
  "is",
  "is not",
  "is any of",
  "contains",
];

const VALUE_SUGGESTIONS: Record<string, string[]> = {
  "Start date": ["Tomorrow", "This week", "Next Monday", "Within 7 days"],
  Team: ["Design", "IT", "Research", "Engineering", "Operations"],
  Position: ["Director", "Manager", "Lead", "Coordinator"],
  Department: ["Management", "Product", "People Ops", "Finance"],
  Location: ["Remote", "New York", "London", "Berlin"],
  "Employment type": ["Full-time", "Contractor", "Intern"],
};

const CONDITION_TYPE_LABELS: Record<ConditionType, string> = {
  "if-else": "If / else",
  "if-only": "If only",
  switch: "Switch / match",
};

function getFieldIcon(field: string) {
  switch (field) {
    case "Start date":
      return Calendar;
    case "Team":
      return Users;
    case "Position":
      return UserCheck;
    case "Department":
      return Hash;
    default:
      return GitBranch;
  }
}

function getNodeIcon(node: LogicFlowNode) {
  if (node.kind === "trigger") return Zap;
  if (node.kind === "condition") return GitBranch;
  if (node.title.toLowerCase().includes("email")) return Mail;
  if (node.title.toLowerCase().includes("meeting")) return Calendar;
  if (node.title.toLowerCase().includes("slack")) return Hash;
  return CheckSquare;
}

/**
 * Interactive conditional automation flow canvas paired with a nested And/Or rule inspector.
 */
export function ConditionalLogicBuilder({
  defaultTab = "builder",
  defaultConditionType = "if-else",
  collaborators = DEFAULT_COLLABORATORS,
  initialNodes = DEFAULT_NODES,
  initialRules = DEFAULT_RULES,
  initialGroups = DEFAULT_GROUPS,
  className,
  onPublish,
  onChange,
}: ConditionalLogicBuilderProps) {
  const patternId = useId();
  const [activeTab, setActiveTab] = useState<BuilderTabId>(defaultTab);
  const [conditionType, setConditionType] =
    useState<ConditionType>(defaultConditionType);
  const [nodes, setNodes] = useState<LogicFlowNode[]>(initialNodes);
  const [selectedNodeId, setSelectedNodeId] = useState<string>("condition-main");
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(true);
  const [propertiesExpanded, setPropertiesExpanded] = useState<boolean>(true);
  const [rootCombinator, setRootCombinator] = useState<LogicCombinator>("And");
  const [rules, setRules] = useState<ConditionRule[]>(initialRules);
  const [groups, setGroups] = useState<ConditionRuleGroup[]>(initialGroups);
  const [saveState, setSaveState] = useState<"saved" | "published">("saved");
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const [commentOpen, setCommentOpen] = useState<boolean>(false);
  const [workflowSettings, setWorkflowSettings] =
    useState<WorkflowSettingsState>({
      workflowName: "New hire onboarding automation",
      timezone: "UTC (Coordinated Universal Time)",
      autoRetry: true,
      notifyOnFailure: true,
    });

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    setConditionType(defaultConditionType);
  }, [defaultConditionType]);

  const selectedNode =
    nodes.find((item) => item.id === selectedNodeId) ??
    nodes.find((item) => item.kind === "condition") ??
    nodes[0];

  const rootNodes = nodes.filter((node) => node.branch === "root");
  const trueBranchNodes = nodes.filter((node) => node.branch === "true");
  const falseBranchNodes = nodes.filter((node) => node.branch === "false");

  const emitChange = (
    nextConditionType: ConditionType,
    nextCombinator: LogicCombinator,
    nextRules: ConditionRule[],
    nextGroups: ConditionRuleGroup[],
    nextNodes: LogicFlowNode[]
  ) => {
    setSaveState("saved");
    onChange?.({
      conditionType: nextConditionType,
      rootCombinator: nextCombinator,
      rules: nextRules,
      groups: nextGroups,
      nodeCount: nextNodes.length,
    });
  };

  const handleSelectNode = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    setInspectorOpen(true);
  };

  const handleAddBranchStep = (branch: "true" | "false") => {
    const stepIndex =
      nodes.filter((item) => item.branch === branch).length + 1;
    const newNode: LogicFlowNode =
      branch === "true"
        ? {
            id: `action-true-${Date.now()}`,
            kind: "action",
            badgeLabel: "Do this",
            title: `Assign onboarding task #${stepIndex}`,
            highlightTag: "#new-hires",
            branch: "true",
          }
        : {
            id: `action-false-${Date.now()}`,
            kind: "action",
            badgeLabel: "Do this",
            title: `Send training reminder #${stepIndex}`,
            highlightTag: "#pending",
            branch: "false",
          };
    const nextNodes = [...nodes, newNode];
    setNodes(nextNodes);
    setSelectedNodeId(newNode.id);
    setInspectorOpen(true);
    emitChange(conditionType, rootCombinator, rules, groups, nextNodes);
  };

  const handleUpdateTopRule = (
    ruleId: string,
    patch: Partial<ConditionRule>
  ) => {
    const nextRules = rules.map((rule) =>
      rule.id === ruleId ? { ...rule, ...patch } : rule
    );
    setRules(nextRules);
    emitChange(conditionType, rootCombinator, nextRules, groups, nodes);
  };

  const handleRemoveTopRuleValue = (ruleId: string, valueToRemove: string) => {
    const nextRules = rules.map((rule) =>
      rule.id === ruleId
        ? {
            ...rule,
            values: rule.values.filter((val) => val !== valueToRemove),
          }
        : rule
    );
    setRules(nextRules);
    emitChange(conditionType, rootCombinator, nextRules, groups, nodes);
  };

  const handleAddTopRuleValue = (ruleId: string, field: string) => {
    const candidates = VALUE_SUGGESTIONS[field] ?? ["Option"];
    const nextRules = rules.map((rule) => {
      if (rule.id !== ruleId) return rule;
      const available =
        candidates.find((item) => !rule.values.includes(item)) ??
        `Tag ${rule.values.length + 1}`;
      return { ...rule, values: [...rule.values, available] };
    });
    setRules(nextRules);
    emitChange(conditionType, rootCombinator, nextRules, groups, nodes);
  };

  const handleDeleteTopRule = (ruleId: string) => {
    if (rules.length <= 1) return;
    const nextRules = rules.filter((rule) => rule.id !== ruleId);
    setRules(nextRules);
    emitChange(conditionType, rootCombinator, nextRules, groups, nodes);
  };

  const handleUpdateGroupRule = (
    groupId: string,
    ruleId: string,
    patch: Partial<ConditionRule>
  ) => {
    const nextGroups = groups.map((group) =>
      group.id === groupId
        ? {
            ...group,
            rules: group.rules.map((rule) =>
              rule.id === ruleId ? { ...rule, ...patch } : rule
            ),
          }
        : group
    );
    setGroups(nextGroups);
    emitChange(conditionType, rootCombinator, rules, nextGroups, nodes);
  };

  const handleRemoveGroupRuleValue = (
    groupId: string,
    ruleId: string,
    valueToRemove: string
  ) => {
    const nextGroups = groups.map((group) =>
      group.id === groupId
        ? {
            ...group,
            rules: group.rules.map((rule) =>
              rule.id === ruleId
                ? {
                    ...rule,
                    values: rule.values.filter((val) => val !== valueToRemove),
                  }
                : rule
            ),
          }
        : group
    );
    setGroups(nextGroups);
    emitChange(conditionType, rootCombinator, rules, nextGroups, nodes);
  };

  const handleAddGroupRuleValue = (
    groupId: string,
    ruleId: string,
    field: string
  ) => {
    const candidates = VALUE_SUGGESTIONS[field] ?? ["Option"];
    const nextGroups = groups.map((group) => {
      if (group.id !== groupId) return group;
      return {
        ...group,
        rules: group.rules.map((rule) => {
          if (rule.id !== ruleId) return rule;
          const available =
            candidates.find((item) => !rule.values.includes(item)) ??
            `Tag ${rule.values.length + 1}`;
          return { ...rule, values: [...rule.values, available] };
        }),
      };
    });
    setGroups(nextGroups);
    emitChange(conditionType, rootCombinator, rules, nextGroups, nodes);
  };

  const handleDeleteGroupRule = (groupId: string, ruleId: string) => {
    const nextGroups = groups
      .map((group) =>
        group.id === groupId
          ? {
              ...group,
              rules: group.rules.filter((rule) => rule.id !== ruleId),
            }
          : group
      )
      .filter((group) => group.rules.length > 0);
    setGroups(nextGroups);
    emitChange(conditionType, rootCombinator, rules, nextGroups, nodes);
  };

  const handleToggleGroupCombinator = (groupId: string) => {
    const nextGroups = groups.map((group) =>
      group.id === groupId
        ? {
            ...group,
            combinator: (group.combinator === "And"
              ? "Or"
              : "And") as LogicCombinator,
          }
        : group
    );
    setGroups(nextGroups);
    emitChange(conditionType, rootCombinator, rules, nextGroups, nodes);
  };

  const handleAddCondition = () => {
    const nextRule: ConditionRule = {
      id: `rule-${Date.now()}`,
      field: "Location",
      operator: "is",
      values: ["Remote"],
    };
    const nextRules = [...rules, nextRule];
    setRules(nextRules);
    setPropertiesExpanded(true);
    emitChange(conditionType, rootCombinator, nextRules, groups, nodes);
  };

  const handleAddGroup = () => {
    const nextGroup: ConditionRuleGroup = {
      id: `group-${Date.now()}`,
      combinator: "And",
      rules: [
        {
          id: `rule-group-${Date.now()}-1`,
          field: "Employment type",
          operator: "is any of",
          values: ["Full-time"],
        },
      ],
    };
    const nextGroups = [...groups, nextGroup];
    setGroups(nextGroups);
    setPropertiesExpanded(true);
    emitChange(conditionType, rootCombinator, rules, nextGroups, nodes);
  };

  const handlePublish = () => {
    setSaveState("published");
    onPublish?.({
      conditionType,
      rootCombinator,
      rules,
      groups,
      nodeCount: nodes.length,
    });
  };

  const renderNodeCard = (node: LogicFlowNode) => {
    const isSelected = node.id === selectedNodeId && inspectorOpen;
    const NodeIcon = getNodeIcon(node);

    const badgeClasses =
      node.kind === "trigger"
        ? "border-primary/25 bg-primary/10 text-foreground"
        : node.kind === "condition"
          ? "border-primary/35 bg-primary/15 text-foreground"
          : "border-border bg-secondary text-secondary-foreground";

    return (
      <motion.button
        key={node.id}
        type="button"
        onClick={() => handleSelectNode(node.id)}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.99 }}
        className={cn(
          "group relative w-full rounded-2xl border bg-card p-3 text-left shadow-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background min-h-10",
          isSelected
            ? "border-primary ring-2 ring-primary/30 shadow-md"
            : "border-border hover:border-primary/50"
        )}
      >
        <div className="mb-2 flex items-center justify-center">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium leading-normal",
              badgeClasses
            )}
          >
            <NodeIcon
              className="h-4 w-4 shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span>{node.badgeLabel}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 text-sm font-medium leading-normal text-card-foreground">
          <NodeIcon
            className="h-4 w-4 shrink-0 text-primary"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span>{node.title}</span>
          {node.highlightTag && (
            <span className="inline-flex items-center rounded-md border border-border bg-muted px-2 py-0.5 text-sm font-medium leading-normal text-foreground">
              {node.highlightTag}
            </span>
          )}
          {node.trailingText && (
            <span className="text-muted-foreground">{node.trailingText}</span>
          )}
          {node.extraCount && (
            <span className="inline-flex items-center rounded-md border border-border bg-secondary px-2 py-0.5 text-sm font-semibold leading-normal text-secondary-foreground">
              {node.extraCount}
            </span>
          )}
        </div>

        {node.description && (
          <p className="mt-1.5 text-center text-sm leading-normal text-muted-foreground">
            {node.description}
          </p>
        )}
      </motion.button>
    );
  };

  const renderRuleRow = (
    rule: ConditionRule,
    onUpdate: (patch: Partial<ConditionRule>) => void,
    onRemoveValue: (value: string) => void,
    onAddValue: () => void,
    onDelete: () => void,
    canDelete: boolean
  ) => {
    const FieldIcon = getFieldIcon(rule.field);

    return (
      <div className="flex items-start gap-2 rounded-xl border border-border bg-card p-3 shadow-sm">
        <div className="mt-2.5 hidden sm:flex shrink-0 text-muted-foreground">
          <GripVertical className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="relative flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-input bg-background px-2.5">
              <FieldIcon
                className="h-4 w-4 shrink-0 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
              <select
                aria-label={`Property field for ${rule.field}`}
                value={rule.field}
                onChange={(event) => onUpdate({ field: event.target.value })}
                className="min-h-10 w-full appearance-none bg-transparent pr-6 text-sm font-medium leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {FIELD_OPTIONS.map((option) => (
                  <option key={option} value={option} className="bg-popover text-popover-foreground">
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 h-4 w-4 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
            </div>

            {canDelete && (
              <button
                type="button"
                onClick={onDelete}
                aria-label={`Remove ${rule.field} condition`}
                className="inline-flex h-10 min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Trash2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex items-center rounded-lg border border-input bg-background px-2.5">
              <select
                aria-label={`Operator for ${rule.field}`}
                value={rule.operator}
                onChange={(event) =>
                  onUpdate({ operator: event.target.value as RuleOperator })
                }
                className="min-h-10 appearance-none bg-transparent pr-6 text-sm font-medium leading-normal text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {OPERATOR_OPTIONS.map((operator) => (
                  <option key={operator} value={operator} className="bg-popover text-popover-foreground">
                    {operator}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2 h-4 w-4 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {rule.values.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => onRemoveValue(value)}
                  aria-label={`Remove value ${value}`}
                  className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full border border-border bg-secondary px-3 text-sm font-medium leading-normal text-secondary-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span>{value}</span>
                  <X
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
              ))}

              <button
                type="button"
                onClick={onAddValue}
                aria-label={`Add value to ${rule.field}`}
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-dashed border-border bg-background text-muted-foreground transition-colors hover:border-primary/50 hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Conditional logic automation builder"
        className={cn(
          "w-full overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
          <div className="inline-flex items-center rounded-full border border-border bg-muted/60 p-1">
            {(["builder", "settings"] as const).map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "relative inline-flex min-h-10 items-center justify-center rounded-full px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="logic-builder-tab"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full border border-border bg-card shadow-sm"
                    />
                  )}
                  <span className="relative z-10 capitalize">{tab}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center -space-x-1.5 pr-1">
              {collaborators.map((person, index) => {
                const avatarTone =
                  index % 4 === 0
                    ? "bg-primary/15 text-foreground"
                    : index % 4 === 1
                      ? "bg-secondary text-secondary-foreground"
                      : index % 4 === 2
                        ? "bg-accent text-accent-foreground"
                        : "bg-muted text-foreground";
                return (
                  <span
                    key={person.id}
                    title={person.name}
                    aria-label={person.name}
                    className={cn(
                      "inline-flex h-9 w-9 items-center justify-center rounded-lg border-2 border-card text-sm font-semibold leading-normal",
                      avatarTone
                    )}
                  >
                    {person.initials}
                  </span>
                );
              })}
            </div>

            <span className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium leading-normal text-muted-foreground">
              {saveState === "published" ? (
                <Check className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Cloud className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              )}
              <span>{saveState === "published" ? "Published" : "Saved"}</span>
            </span>

            <button
              type="button"
              onClick={() => {
                setCommentOpen((prev) => !prev);
                setShareOpen(false);
              }}
              aria-label="Toggle workflow comments"
              aria-expanded={commentOpen}
              className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <MessageSquare className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setShareOpen((prev) => !prev);
                setCommentOpen(false);
              }}
              className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-background px-3.5 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Share className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Share</span>
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={handlePublish}
              className="inline-flex h-10 min-h-10 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Publish
            </motion.button>
          </div>
        </header>

        <AnimatePresence>
          {(commentOpen || shareOpen) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden border-b border-border bg-muted/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                <p className="text-sm leading-normal text-foreground">
                  {commentOpen
                    ? "Comment thread: Grace asked to include Research alongside Design and IT."
                    : "Share link ready for 4 workspace collaborators with edit access."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCommentOpen(false);
                    setShareOpen(false);
                  }}
                  aria-label="Dismiss notice"
                  className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {activeTab === "settings" ? (
            <motion.div
              key="settings-view"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="p-4 sm:p-6"
            >
              <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-border bg-background p-4 sm:p-6">
                <div>
                  <h2 className="text-lg font-semibold leading-normal text-foreground">
                    Automation settings
                  </h2>
                  <p className="text-sm leading-normal text-muted-foreground">
                    Configure schedule defaults and retry behavior for this conditional flow.
                  </p>
                </div>

                <div className="space-y-4">
                  <label className="block space-y-1.5">
                    <span className="text-sm font-medium leading-normal text-foreground">
                      Workflow name
                    </span>
                    <input
                      type="text"
                      value={workflowSettings.workflowName}
                      onChange={(event) =>
                        setWorkflowSettings((prev) => ({
                          ...prev,
                          workflowName: event.target.value,
                        }))
                      }
                      className="min-h-10 w-full rounded-xl border border-input bg-card px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-sm font-medium leading-normal text-foreground">
                      Evaluation timezone
                    </span>
                    <select
                      value={workflowSettings.timezone}
                      onChange={(event) =>
                        setWorkflowSettings((prev) => ({
                          ...prev,
                          timezone: event.target.value,
                        }))
                      }
                      className="min-h-10 w-full rounded-xl border border-input bg-card px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <option value="UTC (Coordinated Universal Time)">
                        UTC (Coordinated Universal Time)
                      </option>
                      <option value="America/New_York">America/New_York</option>
                      <option value="Europe/London">Europe/London</option>
                    </select>
                  </label>

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-3">
                    <div>
                      <p className="text-sm font-medium leading-normal text-foreground">
                        Retry failed branch actions
                      </p>
                      <p className="text-sm leading-normal text-muted-foreground">
                        Automatically re-run failed webhook or email steps once.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={workflowSettings.autoRetry}
                      aria-label="Retry failed branch actions"
                      onClick={() =>
                        setWorkflowSettings((prev) => ({
                          ...prev,
                          autoRetry: !prev.autoRetry,
                        }))
                      }
                      className="inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-full px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <span
                        className={cn(
                          "relative inline-flex h-6 w-11 items-center rounded-full border transition-colors",
                          workflowSettings.autoRetry
                            ? "border-primary bg-primary"
                            : "border-border bg-input"
                        )}
                      >
                        <motion.span
                          layout
                          transition={{ type: "spring", stiffness: 500, damping: 32 }}
                          className={cn(
                            "block h-5 w-5 rounded-full bg-background shadow-sm ring-1 ring-border/40",
                            workflowSettings.autoRetry ? "translate-x-5" : "translate-x-0.5"
                          )}
                        />
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="builder-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="grid grid-cols-1 lg:grid-cols-12"
            >
              <div
                className={cn(
                  "relative overflow-hidden bg-muted/20 p-4 sm:p-6",
                  inspectorOpen
                    ? "border-b border-border lg:col-span-7 lg:border-b-0 lg:border-r"
                    : "lg:col-span-12"
                )}
              >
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

                {!inspectorOpen && (
                  <div className="relative z-10 mb-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setInspectorOpen(true)}
                      className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium leading-normal text-foreground shadow-sm transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <GitBranch className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Open Condition Inspector</span>
                    </button>
                  </div>
                )}

                <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
                  <div className="w-full max-w-sm space-y-0">
                    {rootNodes.map((node, index) => (
                      <div key={node.id} className="flex flex-col items-center">
                        {renderNodeCard(node)}
                        {index < rootNodes.length - 1 && (
                          <div className="flex h-8 flex-col items-center justify-center" aria-hidden="true">
                            <span className="h-full w-0.5 bg-border" />
                            <ChevronDown className="-mt-2 h-4 w-4 text-muted-foreground" strokeWidth={2} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="relative mt-2 w-full" aria-hidden="true">
                    <div className="mx-auto h-4 w-0.5 bg-border" />
                    <div className="mx-auto hidden h-0.5 w-1/2 bg-border sm:block" />
                  </div>

                  <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="flex flex-col items-center">
                      <div className="hidden h-3 w-0.5 bg-border sm:block" aria-hidden="true" />
                      <span className="mb-3 inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-sm font-medium leading-normal text-muted-foreground shadow-sm">
                        is true
                      </span>

                      <div className="w-full space-y-0">
                        {trueBranchNodes.map((node, index) => (
                          <div key={node.id} className="flex flex-col items-center">
                            {renderNodeCard(node)}
                            {index < trueBranchNodes.length - 1 && (
                              <div className="flex h-7 flex-col items-center justify-center" aria-hidden="true">
                                <span className="h-full w-0.5 bg-border" />
                                <ChevronDown className="-mt-2 h-4 w-4 text-muted-foreground" strokeWidth={2} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 flex flex-col items-center">
                        <span className="h-3 w-0.5 bg-border" aria-hidden="true" />
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleAddBranchStep("true")}
                          aria-label="Add step to true branch"
                          className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:border-primary/50 hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </motion.button>
                      </div>
                    </div>

                    <div className="flex flex-col items-center">
                      <div className="hidden h-3 w-0.5 bg-border sm:block" aria-hidden="true" />
                      <span className="mb-3 inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-sm font-medium leading-normal text-muted-foreground shadow-sm">
                        is false
                      </span>

                      <div className="w-full space-y-0">
                        {falseBranchNodes.map((node, index) => (
                          <div key={node.id} className="flex flex-col items-center">
                            {renderNodeCard(node)}
                            {index < falseBranchNodes.length - 1 && (
                              <div className="flex h-7 flex-col items-center justify-center" aria-hidden="true">
                                <span className="h-full w-0.5 bg-border" />
                                <ChevronDown className="-mt-2 h-4 w-4 text-muted-foreground" strokeWidth={2} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 flex flex-col items-center">
                        <span className="h-3 w-0.5 bg-border" aria-hidden="true" />
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleAddBranchStep("false")}
                          aria-label="Add step to false branch"
                          className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:border-primary/50 hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {inspectorOpen && (
                <aside
                  aria-label="Condition rule inspector"
                  className="flex flex-col bg-card lg:col-span-5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5 sm:px-5">
                    <button
                      type="button"
                      onClick={() => setSelectedNodeId("condition-main")}
                      className="inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full px-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>back</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setInspectorOpen(false)}
                      aria-label="Close inspector"
                      className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex h-10 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/15 text-foreground">
                        <GitBranch className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm leading-normal text-muted-foreground">
                          {selectedNode?.kind === "trigger"
                            ? "Trigger"
                            : selectedNode?.kind === "action"
                              ? "Action"
                              : "Condition"}
                        </p>
                        <h2 className="truncate text-base font-semibold leading-normal text-foreground">
                          {selectedNode?.title ?? "Start date and team details"}
                        </h2>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPropertiesExpanded((prev) => !prev)}
                      aria-label="Toggle node options"
                      className="inline-flex h-10 min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <MoreVertical className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex-1 space-y-5 p-4 sm:p-5">
                    <div className="space-y-2">
                      <label
                        htmlFor="condition-type-select"
                        className="block text-sm font-semibold leading-normal text-foreground"
                      >
                        Condition type
                      </label>
                      <div className="relative flex items-center rounded-xl border border-input bg-background px-3">
                        <GitBranch
                          className="mr-2.5 h-4 w-4 shrink-0 text-muted-foreground"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <select
                          id="condition-type-select"
                          value={conditionType}
                          onChange={(event) => {
                            const nextType = event.target.value as ConditionType;
                            setConditionType(nextType);
                            emitChange(
                              nextType,
                              rootCombinator,
                              rules,
                              groups,
                              nodes
                            );
                          }}
                          className="min-h-10 w-full appearance-none bg-transparent pr-7 text-sm font-medium leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          {(
                            Object.entries(CONDITION_TYPE_LABELS) as [
                              ConditionType,
                              string,
                            ][]
                          ).map(([value, label]) => (
                            <option key={value} value={value} className="bg-popover text-popover-foreground">
                              {label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute right-3 h-4 w-4 text-muted-foreground"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => setPropertiesExpanded((prev) => !prev)}
                        aria-expanded={propertiesExpanded}
                        className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full px-1 text-sm font-semibold leading-normal text-foreground transition-colors hover:text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        {propertiesExpanded ? (
                          <ChevronDown className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <ChevronUp className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        )}
                        <span>Properties</span>
                      </button>

                      <AnimatePresence initial={false}>
                        {propertiesExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.18 }}
                            className="space-y-3 overflow-hidden"
                          >
                            <div className="rounded-2xl border border-border bg-muted/30 p-3 space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center rounded-md border border-border bg-card px-2.5 py-1 text-sm font-medium leading-normal text-muted-foreground">
                                  Check {CONDITION_TYPE_LABELS[conditionType].toLowerCase()}
                                </span>

                                <button
                                  type="button"
                                  onClick={() => {
                                    const next =
                                      rootCombinator === "And" ? "Or" : "And";
                                    setRootCombinator(next);
                                    emitChange(
                                      conditionType,
                                      next,
                                      rules,
                                      groups,
                                      nodes
                                    );
                                  }}
                                  className="inline-flex h-10 min-h-10 items-center rounded-full border border-border bg-card px-3 text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                >
                                  Match: {rootCombinator}
                                </button>
                              </div>

                              <div className="space-y-3">
                                {rules.map((rule, index) => (
                                  <div key={rule.id} className="space-y-3">
                                    {index > 0 && (
                                      <div className="flex items-center gap-2 pl-2">
                                        <span className="h-0.5 w-3 bg-border" aria-hidden="true" />
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const next =
                                              rootCombinator === "And"
                                                ? "Or"
                                                : "And";
                                            setRootCombinator(next);
                                            emitChange(
                                              conditionType,
                                              next,
                                              rules,
                                              groups,
                                              nodes
                                            );
                                          }}
                                          className="inline-flex h-10 min-h-10 items-center rounded-full border border-border bg-card px-3 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                        >
                                          {rootCombinator}
                                        </button>
                                      </div>
                                    )}

                                    {renderRuleRow(
                                      rule,
                                      (patch) =>
                                        handleUpdateTopRule(rule.id, patch),
                                      (value) =>
                                        handleRemoveTopRuleValue(rule.id, value),
                                      () =>
                                        handleAddTopRuleValue(
                                          rule.id,
                                          rule.field
                                        ),
                                      () => handleDeleteTopRule(rule.id),
                                      rules.length > 1
                                    )}
                                  </div>
                                ))}

                                {groups.map((group) => (
                                  <div
                                    key={group.id}
                                    className="space-y-3 border-l-2 border-border pl-3"
                                  >
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleToggleGroupCombinator(group.id)
                                        }
                                        className="inline-flex h-10 min-h-10 items-center rounded-full border border-border bg-card px-3 text-sm font-semibold leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                      >
                                        {group.combinator}
                                      </button>
                                      <span className="text-sm leading-normal text-muted-foreground">
                                        Nested group
                                      </span>
                                    </div>

                                    <div className="space-y-2.5">
                                      {group.rules.map((rule) => (
                                        <div key={rule.id}>
                                          {renderRuleRow(
                                            rule,
                                            (patch) =>
                                              handleUpdateGroupRule(
                                                group.id,
                                                rule.id,
                                                patch
                                              ),
                                            (value) =>
                                              handleRemoveGroupRuleValue(
                                                group.id,
                                                rule.id,
                                                value
                                              ),
                                            () =>
                                              handleAddGroupRuleValue(
                                                group.id,
                                                rule.id,
                                                rule.field
                                              ),
                                            () =>
                                              handleDeleteGroupRule(
                                                group.id,
                                                rule.id
                                              ),
                                            true
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.98 }}
                                onClick={handleAddCondition}
                                className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-medium leading-normal text-foreground shadow-sm transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                              >
                                <GitBranch
                                  className="h-4 w-4 shrink-0"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                                <span>Add condition</span>
                              </motion.button>

                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.98 }}
                                onClick={handleAddGroup}
                                className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-medium leading-normal text-foreground shadow-sm transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                              >
                                <FolderPlus
                                  className="h-4 w-4 shrink-0"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                                <span>Add group</span>
                              </motion.button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </aside>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
