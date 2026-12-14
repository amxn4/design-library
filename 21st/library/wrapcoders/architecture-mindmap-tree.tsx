"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  CornerDownRight,
  FolderTree,
  LayoutGrid,
  Minus,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Node visual tier in the information architecture tree.
 */
export type ArchitectureNodeTier = "root" | "category" | "group" | "leaf";

/**
 * Recursive node model for the architecture mind-map tree.
 */
export interface ArchitectureTreeNode {
  /** Unique node identifier. */
  id: string;
  /** Visible node label. */
  label: string;
  /** Optional short description shown in the inspector bar. */
  description?: string;
  /** Optional visual tier override; inferred from depth when omitted. */
  tier?: ArchitectureNodeTier;
  /** Nested child nodes. */
  children?: ArchitectureTreeNode[];
}

/**
 * Props for the ArchitectureMindmapTree component.
 */
export interface ArchitectureMindmapTreeProps {
  /** Optional section index badge rendered before the heading. */
  sectionNumber?: string;
  /** Primary title displayed in the header bar. */
  title?: string;
  /** Controlled or initial tree root node. */
  rootNode?: ArchitectureTreeNode;
  /** Controlled selected node ID. */
  selectedNodeId?: string;
  /** Initial selected node ID when uncontrolled. */
  defaultSelectedNodeId?: string;
  /** Initial search query string. */
  defaultSearchQuery?: string;
  /** Allow adding child nodes from the inline inspector bar. */
  allowAddNode?: boolean;
  /** Additional Tailwind classes on the outer frame. */
  className?: string;
  /** Callback fired whenever a node is selected. */
  onSelectNode?: (node: ArchitectureTreeNode, path: ArchitectureTreeNode[]) => void;
  /** Callback fired when a new child node is added. */
  onAddNode?: (parentId: string, newNode: ArchitectureTreeNode, updatedRoot: ArchitectureTreeNode) => void;
}

interface SvgEdge {
  key: string;
  fromId: string;
  toId: string;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  isActive: boolean;
}

/**
 * Default restaurant operations sitemap matching the 07 Information Architecture hierarchy.
 */
export const DEFAULT_ARCHITECTURE_ROOT: ArchitectureTreeNode = {
  id: "dashboard",
  label: "Dashboard",
  description: "Primary operations hub linking orders, menu catalog, kitchen display, and staff notes.",
  tier: "root",
  children: [
    {
      id: "orders",
      label: "Orders",
      description: "Live order tracking, revenue summaries, and fast register actions.",
      tier: "category",
      children: [
        {
          id: "active-orders",
          label: "Active Orders",
          description: "Currently open dine-in, pickup, and delivery tickets.",
        },
        {
          id: "sales-overview",
          label: "Sales Overview",
          description: "Intraday revenue metrics and product performance.",
          children: [
            { id: "daily-revenue", label: "Daily Revenue", description: "Net sales totals across payment channels." },
            { id: "peak-hours", label: "Peak Hours", description: "Hourly ticket volume and throughput windows." },
            { id: "best-sellers", label: "Best Sellers", description: "Top-ordered dishes by unit count." },
            { id: "order-volume", label: "Order Volume", description: "Completed ticket count compared with yesterday." },
          ],
        },
        {
          id: "quick-actions",
          label: "Quick Actions",
          description: "Shortcuts for refunds, comps, and table splits.",
        },
      ],
    },
    {
      id: "menu-categories",
      label: "Menu Categories",
      description: "Structured catalog for dishes, combos, and modifiers.",
      tier: "category",
      children: [
        { id: "menu-item", label: "Menu Item", description: "Core dishes with pricing and availability flags." },
        { id: "food-item", label: "Food Item", description: "Prepared kitchen plates and dietary tags." },
        { id: "add-ons", label: "Add Ons", description: "Optional sides, sauces, and size upgrades." },
      ],
    },
    {
      id: "kitchen",
      label: "Kitchen",
      description: "Station queues and pass-through handoff stages.",
      tier: "category",
      children: [
        {
          id: "cooking-queue",
          label: "Cooking Queue",
          description: "Live prep status across kitchen stations.",
          children: [
            { id: "queued", label: "Queued", description: "Newly fired tickets waiting on prep." },
            { id: "prepared", label: "Prepared", description: "Dishes plated and awaiting final check." },
            { id: "ready", label: "Ready", description: "Items cleared for runner pickup." },
          ],
        },
        {
          id: "ready-orders",
          label: "Ready Orders",
          description: "Tickets staged at the pass for handoff.",
          children: [
            { id: "order-number", label: "Order Number", description: "Ticket identifier displayed on pickup boards." },
            { id: "order-details", label: "Order Details", description: "Line items, modifiers, and allergen flags." },
          ],
        },
        {
          id: "completed-orders",
          label: "Completed Orders",
          description: "Closed tickets archived for shift reconciliation.",
        },
      ],
    },
    {
      id: "support-notes",
      label: "Support/Notes",
      description: "Guest instructions, table requests, and kitchen alerts.",
      tier: "category",
      children: [
        {
          id: "order-notes",
          label: "Order Notes",
          description: "Ticket-level guest preferences attached at checkout.",
          children: [
            { id: "priority-service", label: "Priority Service", description: "Expedite prep for time-sensitive tables." },
            { id: "add-cutlery", label: "Add Cutlery", description: "Include utensils and napkins for takeout." },
            { id: "birthday-message", label: "Birthday Message", description: "Dessert plate greeting requested by host." },
            { id: "table-change", label: "Table Change", description: "Guest relocated after initial seating." },
          ],
        },
        {
          id: "customer-request",
          label: "Customer Request",
          description: "Special dietary notes and substitution requests.",
        },
        {
          id: "staff-messages",
          label: "Staff Messages",
          description: "Real-time floor and kitchen status alerts.",
          children: [
            { id: "kitchen-delay", label: "Kitchen Delay", description: "Broadcast estimated prep wait time to hosts." },
            { id: "item-unavailable", label: "Item Unavailable", description: "Mark 86'd menu items out of stock." },
          ],
        },
      ],
    },
  ],
};

function collectAllNodeIds(node: ArchitectureTreeNode): string[] {
  const ids = [node.id];
  if (node.children) {
    for (const child of node.children) {
      ids.push(...collectAllNodeIds(child));
    }
  }
  return ids;
}

function collectExpandableNodeIds(node: ArchitectureTreeNode): string[] {
  const ids: string[] = [];
  if (node.children && node.children.length > 0) {
    ids.push(node.id);
    for (const child of node.children) {
      ids.push(...collectExpandableNodeIds(child));
    }
  }
  return ids;
}

function findNodePath(
  node: ArchitectureTreeNode,
  targetId: string,
  trail: ArchitectureTreeNode[] = []
): ArchitectureTreeNode[] | null {
  const nextTrail = [...trail, node];
  if (node.id === targetId) return nextTrail;
  if (!node.children) return null;
  for (const child of node.children) {
    const match = findNodePath(child, targetId, nextTrail);
    if (match) return match;
  }
  return null;
}

function filterTreeByQuery(
  node: ArchitectureTreeNode,
  normalizedQuery: string
): ArchitectureTreeNode | null {
  if (!normalizedQuery) return node;
  const selfMatches =
    node.label.toLowerCase().includes(normalizedQuery) ||
    (node.description?.toLowerCase().includes(normalizedQuery) ?? false);

  const filteredChildren = (node.children ?? [])
    .map((child) => filterTreeByQuery(child, normalizedQuery))
    .filter((child): child is ArchitectureTreeNode => child !== null);

  if (selfMatches) {
    return {
      ...node,
      children: filteredChildren.length > 0 ? filteredChildren : node.children,
    };
  }

  if (filteredChildren.length > 0) {
    return {
      ...node,
      children: filteredChildren,
    };
  }

  return null;
}

function insertChildNode(
  node: ArchitectureTreeNode,
  parentId: string,
  newChild: ArchitectureTreeNode
): ArchitectureTreeNode {
  if (node.id === parentId) {
    return {
      ...node,
      children: [...(node.children ?? []), newChild],
    };
  }
  if (!node.children) return node;
  return {
    ...node,
    children: node.children.map((child) => insertChildNode(child, parentId, newChild)),
  };
}

function collectParentEdges(
  node: ArchitectureTreeNode,
  expandedSet: Set<string>,
  edges: Array<{ fromId: string; toId: string }>
) {
  if (!node.children || node.children.length === 0 || !expandedSet.has(node.id)) {
    return;
  }
  for (const child of node.children) {
    edges.push({ fromId: node.id, toId: child.id });
    collectParentEdges(child, expandedSet, edges);
  }
}

function resolveTier(node: ArchitectureTreeNode, depth: number): ArchitectureNodeTier {
  if (node.tier) return node.tier;
  if (depth === 0) return "root";
  if (depth === 1) return "category";
  if (node.children && node.children.length > 0) return "group";
  return "leaf";
}

interface HorizontalBranchProps {
  node: ArchitectureTreeNode;
  depth: number;
  expandedSet: Set<string>;
  selectedId: string;
  selectedPathIds: Set<string>;
  searchQuery: string;
  layoutGroupId: string;
  registerNodeRef: (id: string, el: HTMLElement | null) => void;
  onNodeClick: (node: ArchitectureTreeNode) => void;
  onToggleCollapse: (nodeId: string) => void;
}

function HorizontalBranch({
  node,
  depth,
  expandedSet,
  selectedId,
  selectedPathIds,
  searchQuery,
  layoutGroupId,
  registerNodeRef,
  onNodeClick,
  onToggleCollapse,
}: HorizontalBranchProps) {
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const isExpanded = hasChildren && (expandedSet.has(node.id) || searchQuery.length > 0);
  const isSelected = node.id === selectedId;
  const isInPath = selectedPathIds.has(node.id);
  const tier = resolveTier(node, depth);

  const isMatch =
    searchQuery.length > 0 &&
    node.label.toLowerCase().includes(searchQuery.toLowerCase());

  return (
    <div className="flex items-center gap-8 lg:gap-12">
      <div
        ref={(el) => registerNodeRef(node.id, el)}
        className="relative z-10 flex items-center gap-1.5 shrink-0"
      >
        <motion.button
          type="button"
          onClick={() => onNodeClick(node)}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          aria-pressed={isSelected}
          className={cn(
            "relative inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium leading-normal whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            tier === "root" &&
              "bg-primary px-5 text-primary-foreground shadow-sm hover:bg-primary/90",
            tier === "category" &&
              "border border-border bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground",
            (tier === "group" || tier === "leaf") &&
              "border border-border bg-card text-card-foreground shadow-sm hover:bg-accent hover:text-accent-foreground",
            isInPath &&
              tier !== "root" &&
              "border-primary/60 bg-accent text-accent-foreground",
            isSelected &&
              tier !== "root" &&
              "border-primary bg-primary/10 text-foreground font-semibold",
            isSelected &&
              tier === "root" &&
              "ring-2 ring-ring ring-offset-2 ring-offset-background",
            isMatch && "border-primary bg-primary/15 text-foreground"
          )}
        >
          {isSelected && tier !== "root" && (
            <motion.span
              layoutId={`mindmap-active-${layoutGroupId}`}
              className="absolute inset-0 rounded-full border-2 border-primary pointer-events-none"
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            />
          )}
          <span className="relative z-10">{node.label}</span>
          {tier === "root" && (
            <LayoutGrid className="relative z-10 h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          )}
        </motion.button>

        {hasChildren && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCollapse(node.id);
            }}
            aria-label={isExpanded ? `Collapse ${node.label}` : `Expand ${node.label}`}
            aria-expanded={isExpanded}
            className={cn(
              "inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              isInPath && "border-primary/40 text-foreground"
            )}
          >
            {isExpanded ? (
              <Minus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {hasChildren && isExpanded && (
          <motion.div
            key={`${node.id}-children`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.18 }}
            className={cn("flex flex-col", depth === 0 ? "gap-3" : "gap-1.5")}
          >
            {node.children!.map((child) => (
              <HorizontalBranch
                key={child.id}
                node={child}
                depth={depth + 1}
                expandedSet={expandedSet}
                selectedId={selectedId}
                selectedPathIds={selectedPathIds}
                searchQuery={searchQuery}
                layoutGroupId={layoutGroupId}
                registerNodeRef={registerNodeRef}
                onNodeClick={onNodeClick}
                onToggleCollapse={onToggleCollapse}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface MobileBranchProps {
  node: ArchitectureTreeNode;
  depth: number;
  expandedSet: Set<string>;
  selectedId: string;
  selectedPathIds: Set<string>;
  searchQuery: string;
  onNodeClick: (node: ArchitectureTreeNode) => void;
  onToggleCollapse: (nodeId: string) => void;
}

function MobileBranch({
  node,
  depth,
  expandedSet,
  selectedId,
  selectedPathIds,
  searchQuery,
  onNodeClick,
  onToggleCollapse,
}: MobileBranchProps) {
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const isExpanded = hasChildren && (expandedSet.has(node.id) || searchQuery.length > 0);
  const isSelected = node.id === selectedId;
  const isInPath = selectedPathIds.has(node.id);
  const tier = resolveTier(node, depth);

  return (
    <div className="flex flex-col gap-2 min-w-0">
      <div className="flex items-center gap-2 min-w-0">
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onToggleCollapse(node.id)}
            aria-label={isExpanded ? `Collapse ${node.label}` : `Expand ${node.label}`}
            aria-expanded={isExpanded}
            className="inline-flex h-10 min-h-10 min-w-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            ) : (
              <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        ) : (
          <span className="inline-flex min-h-10 w-6 shrink-0 items-center justify-center text-muted-foreground">
            <CornerDownRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </span>
        )}

        <button
          type="button"
          onClick={() => onNodeClick(node)}
          aria-pressed={isSelected}
          className={cn(
            "flex min-h-10 flex-1 min-w-0 items-center justify-between gap-2 rounded-full border px-4 py-2 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            tier === "root" &&
              "border-primary bg-primary text-primary-foreground",
            tier === "category" &&
              "border-border bg-secondary text-secondary-foreground",
            (tier === "group" || tier === "leaf") &&
              "border-border bg-card text-card-foreground",
            isInPath && tier !== "root" && "border-primary/60 bg-accent text-accent-foreground",
            isSelected && tier !== "root" && "border-2 border-primary font-semibold"
          )}
        >
          <span className="truncate">{node.label}</span>
          {hasChildren && (
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-sm font-medium leading-normal",
                tier === "root"
                  ? "bg-primary-foreground/15 text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {node.children!.length}
            </span>
          )}
        </button>
      </div>

      {hasChildren && isExpanded && (
        <div className="ml-4 flex flex-col gap-2 border-l border-border pl-3">
          {node.children!.map((child) => (
            <MobileBranch
              key={child.id}
              node={child}
              depth={depth + 1}
              expandedSet={expandedSet}
              selectedId={selectedId}
              selectedPathIds={selectedPathIds}
              searchQuery={searchQuery}
              onNodeClick={onNodeClick}
              onToggleCollapse={onToggleCollapse}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Horizontal information architecture mind-map and sitemap tree with smooth SVG Bezier curves,
 * search filtering, branch collapse controls, root-to-node path highlighting, and inline child node creation.
 */
export function ArchitectureMindmapTree({
  sectionNumber = "07",
  title = "Information Architecture",
  rootNode,
  selectedNodeId: controlledSelectedId,
  defaultSelectedNodeId = "sales-overview",
  defaultSearchQuery = "",
  allowAddNode = true,
  className,
  onSelectNode,
  onAddNode,
}: ArchitectureMindmapTreeProps) {
  const layoutGroupId = useId();
  const searchInputId = useId();
  const addNodeInputId = useId();

  const [internalRoot, setInternalRoot] = useState<ArchitectureTreeNode>(
    rootNode ?? DEFAULT_ARCHITECTURE_ROOT
  );

  useEffect(() => {
    if (rootNode) {
      setInternalRoot(rootNode);
    }
  }, [rootNode]);

  const activeRoot = rootNode ?? internalRoot;

  const allExpandableIds = useMemo(
    () => collectExpandableNodeIds(activeRoot),
    [activeRoot]
  );

  const [expandedIds, setExpandedIds] = useState<string[]>(() =>
    collectExpandableNodeIds(rootNode ?? DEFAULT_ARCHITECTURE_ROOT)
  );
  const [internalSelectedId, setInternalSelectedId] = useState<string>(
    defaultSelectedNodeId
  );
  const [searchQuery, setSearchQuery] = useState<string>(defaultSearchQuery);

  useEffect(() => {
    setInternalSelectedId(defaultSelectedNodeId);
  }, [defaultSelectedNodeId]);

  useEffect(() => {
    setSearchQuery(defaultSearchQuery);
  }, [defaultSearchQuery]);
  const [newChildLabel, setNewChildLabel] = useState<string>("");
  const [edges, setEdges] = useState<SvgEdge[]>([]);
  const [svgSize, setSvgSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const selectedId = controlledSelectedId ?? internalSelectedId;
  const expandedSet = useMemo(() => new Set(expandedIds), [expandedIds]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleRoot = useMemo(() => {
    if (!normalizedQuery) return activeRoot;
    return filterTreeByQuery(activeRoot, normalizedQuery);
  }, [activeRoot, normalizedQuery]);

  const totalNodeCount = useMemo(
    () => collectAllNodeIds(activeRoot).length,
    [activeRoot]
  );
  const visibleNodeCount = useMemo(
    () => (visibleRoot ? collectAllNodeIds(visibleRoot).length : 0),
    [visibleRoot]
  );

  const selectedPath = useMemo(
    () => findNodePath(activeRoot, selectedId) ?? [activeRoot],
    [activeRoot, selectedId]
  );

  const selectedNode = selectedPath[selectedPath.length - 1] ?? activeRoot;

  const selectedPathIds = useMemo(
    () => new Set(selectedPath.map((n) => n.id)),
    [selectedPath]
  );

  const selectedEdgeKeys = useMemo(() => {
    const keys = new Set<string>();
    for (let i = 0; i < selectedPath.length - 1; i += 1) {
      keys.add(`${selectedPath[i].id}->${selectedPath[i + 1].id}`);
    }
    return keys;
  }, [selectedPath]);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Record<string, HTMLElement | null>>({});

  const registerNodeRef = useCallback(
    (id: string, el: HTMLElement | null) => {
      nodeRefs.current[id] = el;
    },
    []
  );

  const recomputeEdges = useCallback(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl || !visibleRoot) {
      setEdges([]);
      return;
    }

    const canvasRect = canvasEl.getBoundingClientRect();
    if (canvasRect.width === 0 || canvasRect.height === 0) {
      return;
    }

    const effectiveExpanded = normalizedQuery
      ? new Set(collectExpandableNodeIds(visibleRoot))
      : expandedSet;

    const pairs: Array<{ fromId: string; toId: string }> = [];
    collectParentEdges(visibleRoot, effectiveExpanded, pairs);

    const nextEdges: SvgEdge[] = [];
    for (const pair of pairs) {
      const fromEl = nodeRefs.current[pair.fromId];
      const toEl = nodeRefs.current[pair.toId];
      if (!fromEl || !toEl) continue;

      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();

      const x1 = fromRect.right - canvasRect.left;
      const y1 = fromRect.top + fromRect.height / 2 - canvasRect.top;
      const x2 = toRect.left - canvasRect.left;
      const y2 = toRect.top + toRect.height / 2 - canvasRect.top;
      const dx = Math.max(24, (x2 - x1) * 0.55);

      const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
      const key = `${pair.fromId}->${pair.toId}`;

      nextEdges.push({
        key,
        fromId: pair.fromId,
        toId: pair.toId,
        d,
        x1,
        y1,
        x2,
        y2,
        isActive: selectedEdgeKeys.has(key),
      });
    }

    setSvgSize({
      width: Math.ceil(canvasEl.scrollWidth),
      height: Math.ceil(canvasEl.scrollHeight),
    });
    setEdges(nextEdges);
  }, [visibleRoot, normalizedQuery, expandedSet, selectedEdgeKeys]);

  useLayoutEffect(() => {
    recomputeEdges();
    const timer = window.setTimeout(recomputeEdges, 220);
    return () => window.clearTimeout(timer);
  }, [recomputeEdges]);

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      recomputeEdges();
    });
    observer.observe(canvasEl);
    return () => observer.disconnect();
  }, [recomputeEdges]);

  const handleToggleCollapse = useCallback((nodeId: string) => {
    setExpandedIds((prev) =>
      prev.includes(nodeId)
        ? prev.filter((id) => id !== nodeId)
        : [...prev, nodeId]
    );
  }, []);

  const handleNodeClick = useCallback(
    (node: ArchitectureTreeNode) => {
      if (controlledSelectedId === undefined) {
        setInternalSelectedId(node.id);
      }
      if (node.children && node.children.length > 0 && selectedId === node.id) {
        handleToggleCollapse(node.id);
      } else if (node.children && node.children.length > 0 && !expandedSet.has(node.id)) {
        setExpandedIds((prev) => (prev.includes(node.id) ? prev : [...prev, node.id]));
      }
      const nextPath = findNodePath(activeRoot, node.id) ?? [node];
      onSelectNode?.(node, nextPath);
    },
    [activeRoot, controlledSelectedId, expandedSet, handleToggleCollapse, onSelectNode, selectedId]
  );

  const handleExpandAll = useCallback(() => {
    setExpandedIds(allExpandableIds);
  }, [allExpandableIds]);

  const handleCollapseAll = useCallback(() => {
    setExpandedIds([activeRoot.id]);
  }, [activeRoot.id]);

  const handleAddChild = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      const trimmed = newChildLabel.trim();
      if (!trimmed) return;

      const slug = trimmed
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const newChild: ArchitectureTreeNode = {
        id: `${slug || "node"}-${Date.now().toString(36)}`,
        label: trimmed,
        description: `Added under ${selectedNode.label}.`,
      };

      const updated = insertChildNode(activeRoot, selectedNode.id, newChild);
      if (!rootNode) {
        setInternalRoot(updated);
      }
      setExpandedIds((prev) =>
        prev.includes(selectedNode.id) ? prev : [...prev, selectedNode.id]
      );
      if (controlledSelectedId === undefined) {
        setInternalSelectedId(newChild.id);
      }
      setNewChildLabel("");
      onAddNode?.(selectedNode.id, newChild, updated);
    },
    [
      activeRoot,
      controlledSelectedId,
      newChildLabel,
      onAddNode,
      rootNode,
      selectedNode.id,
      selectedNode.label,
    ]
  );

  const allExpanded = allExpandableIds.every((id) => expandedSet.has(id));

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={title}
        className={cn(
          "w-full max-w-full overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        {/* Header bar */}
        <div className="flex flex-col gap-4 border-b border-border bg-background/60 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              {sectionNumber && (
                <span className="text-2xl sm:text-3xl font-light leading-normal tracking-tight text-muted-foreground">
                  {sectionNumber}
                </span>
              )}
              <h2 className="text-xl sm:text-2xl font-semibold leading-normal tracking-tight text-foreground">
                {title}
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-sm font-medium leading-normal text-secondary-foreground">
                <FolderTree className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                <span>
                  {normalizedQuery
                    ? `${visibleNodeCount} / ${totalNodeCount} nodes`
                    : `${totalNodeCount} nodes`}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExpandAll}
                disabled={allExpanded}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Expand all
              </button>
              <button
                type="button"
                onClick={handleCollapseAll}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Collapse
              </button>
            </div>
          </div>

          {/* Search & active breadcrumb */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-sm">
              <label htmlFor={searchInputId} className="sr-only">
                Filter architecture nodes
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                id={searchInputId}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter nodes by name..."
                className="min-h-10 w-full rounded-full border border-input bg-background pl-10 pr-10 text-sm leading-normal text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear node filter"
                  className="absolute right-1 top-1/2 inline-flex min-h-10 min-w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </div>

            <nav aria-label="Selected node path" className="flex flex-wrap items-center gap-1.5 text-sm leading-normal text-muted-foreground min-w-0">
              {selectedPath.map((segment, index) => {
                const isLast = index === selectedPath.length - 1;
                return (
                  <span key={segment.id} className="inline-flex items-center gap-1.5">
                    {index > 0 && (
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                    )}
                    <button
                      type="button"
                      onClick={() => handleNodeClick(segment)}
                      className={cn(
                        "inline-flex min-h-10 items-center rounded-full px-2.5 text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isLast
                          ? "bg-primary/10 font-semibold text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {segment.label}
                    </button>
                  </span>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Mind-map canvas */}
        <div className="p-4 sm:p-5">
          {!visibleRoot ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/30 p-8 text-center">
              <p className="text-base font-medium leading-normal text-foreground">
                No nodes match &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="inline-flex min-h-10 items-center rounded-full border border-border bg-card px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Reset search
              </button>
            </div>
          ) : (
            <>
              {/* Mobile nested accordion branch view (<md) */}
              <div className="md:hidden">
                <MobileBranch
                  node={visibleRoot}
                  depth={0}
                  expandedSet={expandedSet}
                  selectedId={selectedId}
                  selectedPathIds={selectedPathIds}
                  searchQuery={normalizedQuery}
                  onNodeClick={handleNodeClick}
                  onToggleCollapse={handleToggleCollapse}
                />
              </div>

              {/* Desktop horizontal Bezier mind-map (md+) */}
              <div className="hidden md:block w-full max-w-full overflow-x-auto pb-1">
                <div
                  ref={canvasRef}
                  className="relative inline-flex min-w-full items-center justify-start py-2 pr-4"
                >
                  <svg
                    aria-hidden="true"
                    width={svgSize.width || undefined}
                    height={svgSize.height || undefined}
                    className="pointer-events-none absolute left-0 top-0 overflow-visible"
                  >
                    {edges
                      .filter((edge) => !edge.isActive)
                      .map((edge) => (
                        <g key={edge.key}>
                          <path
                            d={edge.d}
                            fill="none"
                            strokeWidth={1.5}
                            className="stroke-border transition-colors"
                          />
                          <circle cx={edge.x1} cy={edge.y1} r={3} className="fill-border" />
                          <circle cx={edge.x2} cy={edge.y2} r={3} className="fill-border" />
                        </g>
                      ))}
                    {edges
                      .filter((edge) => edge.isActive)
                      .map((edge) => (
                        <g key={edge.key}>
                          <path
                            d={edge.d}
                            fill="none"
                            strokeWidth={2}
                            className="stroke-primary transition-colors"
                          />
                          <circle cx={edge.x1} cy={edge.y1} r={3.5} className="fill-primary" />
                          <circle cx={edge.x2} cy={edge.y2} r={3.5} className="fill-primary" />
                        </g>
                      ))}
                  </svg>

                  <HorizontalBranch
                    node={visibleRoot}
                    depth={0}
                    expandedSet={expandedSet}
                    selectedId={selectedId}
                    selectedPathIds={selectedPathIds}
                    searchQuery={normalizedQuery}
                    layoutGroupId={layoutGroupId}
                    registerNodeRef={registerNodeRef}
                    onNodeClick={handleNodeClick}
                    onToggleCollapse={handleToggleCollapse}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Inline node inspector & add child bar */}
        <div className="border-t border-border bg-muted/30 p-4 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold leading-normal text-foreground">
                  <Sparkles className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
                  <span>{selectedNode.label}</span>
                </span>
                <span className="text-sm leading-normal text-muted-foreground">
                  {selectedNode.children?.length
                    ? `${selectedNode.children.length} direct child ${
                        selectedNode.children.length === 1 ? "node" : "nodes"
                      }`
                    : "Leaf endpoint"}
                </span>
              </div>
              {selectedNode.description && (
                <p className="text-sm leading-normal text-muted-foreground">
                  {selectedNode.description}
                </p>
              )}
            </div>

            {allowAddNode && (
              <form
                onSubmit={handleAddChild}
                className="flex flex-col gap-2 sm:flex-row sm:items-center"
              >
                <label htmlFor={addNodeInputId} className="sr-only">
                  Add child node under {selectedNode.label}
                </label>
                <input
                  id={addNodeInputId}
                  type="text"
                  value={newChildLabel}
                  onChange={(e) => setNewChildLabel(e.target.value)}
                  placeholder={`Add child under ${selectedNode.label}...`}
                  className="min-h-10 w-full sm:w-64 rounded-full border border-input bg-background px-4 text-sm leading-normal text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                />
                <button
                  type="submit"
                  disabled={!newChildLabel.trim()}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span>Add node</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
