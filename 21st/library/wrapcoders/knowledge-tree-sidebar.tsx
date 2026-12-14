"use client";

import { useEffect, useId, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowLeftRight,
  BarChart2,
  ChevronDown,
  Database,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderOpen,
  Hash,
  Home,
  Layers,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Plus,
  Presentation,
  Search,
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
 * Supported icon keys for the leftmost workspace icon rail.
 */
export type KnowledgeRailIconKey = "home" | "knowledge" | "sync" | "analytics";

/**
 * Supported icon keys for mini connector badges inside folder preview cards.
 */
export type KnowledgeCardBadgeKey =
  | "docs"
  | "layers"
  | "plug"
  | "database"
  | "workflow"
  | "sheet"
  | "slides";

/**
 * Single node inside the hierarchical knowledge base folder tree.
 */
export interface KnowledgeTreeNode {
  /** Unique folder node identifier. */
  id: string;
  /** Visible folder name. */
  label: string;
  /** Optional item count badge shown on the right. */
  count?: number;
  /** Nested child folders. */
  children?: KnowledgeTreeNode[];
}

/**
 * Tag filter entry displayed inside the Tags tab.
 */
export interface KnowledgeTagItem {
  /** Unique tag identifier. */
  id: string;
  /** Visible tag label. */
  label: string;
  /** Number of matching files. */
  count: number;
}

/**
 * Folder summary card rendered in the right workspace Folders grid.
 */
export interface KnowledgeFolderCard {
  /** Unique folder card identifier (matching a tree folder id when linked). */
  id: string;
  /** Folder card title. */
  label: string;
  /** Number of files inside this folder. */
  fileCount: number;
  /** Whether tucked document previews peek from the top of the folder graphic. */
  hasDocumentPeek?: boolean;
  /** Mini semantic icon badges displayed on the folder graphic. */
  badges: KnowledgeCardBadgeKey[];
}

/**
 * File row rendered inside the right workspace Files table.
 */
export interface KnowledgeFileItem {
  /** Unique file identifier. */
  id: string;
  /** File name with extension. */
  name: string;
  /** Email address of the contributor who added the file. */
  addedBy: string;
  /** Contributor initials displayed inside the circular avatar. */
  initials: string;
  /** Linked folder identifier for filtering. */
  folderId: string;
  /** Linked tag identifiers for tag filtering. */
  tags: string[];
}

/**
 * Rail shortcut item rendered on the slim left bar.
 */
export interface KnowledgeRailItem {
  /** Unique rail item identifier. */
  id: string;
  /** Accessible label for the icon button. */
  label: string;
  /** Icon key rendered in the rail. */
  icon: KnowledgeRailIconKey;
}

/**
 * Props for the KnowledgeTreeSidebar component.
 */
export interface KnowledgeTreeSidebarProps {
  /** Sidebar heading shown at the top of the tree panel. */
  sidebarTitle?: string;
  /** Initial active rail item identifier. */
  defaultActiveRailId?: string;
  /** Rail navigation items. */
  railItems?: KnowledgeRailItem[];
  /** Hierarchical folder tree nodes. */
  tree?: KnowledgeTreeNode[];
  /** Tag filter items shown when the Tags tab is active. */
  tags?: KnowledgeTagItem[];
  /** Folder preview cards rendered in the right workspace pane. */
  folderCards?: KnowledgeFolderCard[];
  /** File entries displayed in the workspace table. */
  files?: KnowledgeFileItem[];
  /** Initial active tab in the sidebar ("folders" or "tags"). */
  defaultTab?: "folders" | "tags";
  /** Initial selected folder identifier. */
  defaultActiveFolderId?: string;
  /** Initial highlighted folder preview card identifier. */
  defaultHighlightedCardId?: string;
  /** Folder identifiers expanded initially inside the tree. */
  defaultExpandedIds?: string[];
  /** Additional Tailwind classes on the outer shell. */
  className?: string;
  /** Fired when a tree folder or folder card is selected. */
  onSelectFolder?: (folderId: string, label: string) => void;
  /** Fired when a file row is clicked. */
  onSelectFile?: (file: KnowledgeFileItem) => void;
  /** Fired when a new folder is created via the inline add form. */
  onCreateFolder?: (node: KnowledgeTreeNode) => void;
}

const DEFAULT_RAIL_ITEMS: KnowledgeRailItem[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "knowledge", label: "Knowledge Base", icon: "knowledge" },
  { id: "sync", label: "Connections", icon: "sync" },
  { id: "analytics", label: "Analytics", icon: "analytics" },
];

const DEFAULT_TREE: KnowledgeTreeNode[] = [
  {
    id: "general-knowledge",
    label: "General Knowledge",
    count: 10,
    children: [
      {
        id: "onboarding",
        label: "Onboarding",
        count: 3,
        children: [
          { id: "subfolder-1", label: "Subfolder 1", count: 5 },
          { id: "subfolder-2", label: "Subfolder 2", count: 10 },
        ],
      },
      { id: "integrations", label: "Integrations" },
      { id: "documents", label: "Documents" },
    ],
  },
  { id: "onboarding-design", label: "Onboarding Design" },
  { id: "team-interviews", label: "Team Interviews" },
];

const DEFAULT_TAGS: KnowledgeTagItem[] = [
  { id: "onboarding", label: "Onboarding", count: 15 },
  { id: "integrations", label: "Integrations", count: 5 },
  { id: "documents", label: "Documents", count: 10 },
  { id: "roadmap", label: "Product Roadmap", count: 4 },
];

const DEFAULT_FOLDER_CARDS: KnowledgeFolderCard[] = [
  {
    id: "onboarding",
    label: "Onboarding",
    fileCount: 15,
    hasDocumentPeek: true,
    badges: ["docs", "layers"],
  },
  {
    id: "integrations",
    label: "Integrations",
    fileCount: 5,
    hasDocumentPeek: false,
    badges: ["plug", "database", "workflow"],
  },
  {
    id: "documents",
    label: "Documents",
    fileCount: 10,
    hasDocumentPeek: false,
    badges: ["sheet", "slides"],
  },
];

const DEFAULT_FILES: KnowledgeFileItem[] = [
  {
    id: "onboarding-guide",
    name: "Onboarding-Guide.pdf",
    addedBy: "kevin@mail.com",
    initials: "KM",
    folderId: "onboarding",
    tags: ["onboarding", "documents"],
  },
  {
    id: "product-roadmap",
    name: "Product-Roadmap.docx",
    addedBy: "antonwe@gmail.com",
    initials: "AW",
    folderId: "onboarding",
    tags: ["onboarding", "roadmap"],
  },
  {
    id: "webhook-setup",
    name: "Webhook-Integration-Guide.md",
    addedBy: "maya@northstar.app",
    initials: "MN",
    folderId: "integrations",
    tags: ["integrations"],
  },
  {
    id: "workspace-checklist",
    name: "Workspace-Setup-Checklist.pdf",
    addedBy: "daniel@northstar.app",
    initials: "DN",
    folderId: "documents",
    tags: ["documents", "onboarding"],
  },
];

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function renderRailIcon(icon: KnowledgeRailIconKey) {
  const props = { className: "h-4 w-4 shrink-0", strokeWidth: 2 };
  switch (icon) {
    case "home":
      return <Home {...props} />;
    case "knowledge":
      return <Database {...props} />;
    case "sync":
      return <ArrowLeftRight {...props} />;
    case "analytics":
      return <BarChart2 {...props} />;
  }
}

function renderCardBadgeIcon(badge: KnowledgeCardBadgeKey) {
  const props = { className: "h-4 w-4 shrink-0", strokeWidth: 2 };
  switch (badge) {
    case "docs":
      return <FileText {...props} />;
    case "layers":
      return <Layers {...props} />;
    case "plug":
      return <Plug {...props} />;
    case "database":
      return <Database {...props} />;
    case "workflow":
      return <Workflow {...props} />;
    case "sheet":
      return <FileSpreadsheet {...props} />;
    case "slides":
      return <Presentation {...props} />;
  }
}

function BrandClusterMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-6 w-6 shrink-0 text-foreground"
    >
      <path
        d="M12 3L17 6V11L12 14L7 11V6L12 3Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
      <path
        d="M7 13L12 16V21L7 18V13Z"
        fill="currentColor"
        fillOpacity="0.6"
      />
      <path
        d="M17 13L12 16V21L17 18V13Z"
        fill="currentColor"
        fillOpacity="0.4"
      />
    </svg>
  );
}

function FolderIllustration({
  hasDocumentPeek,
}: {
  hasDocumentPeek?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 120 92"
      fill="none"
      aria-hidden="true"
      className="h-24 w-32 text-muted-foreground"
    >
      {/* Back folder tab */}
      <path
        d="M12 22C12 17.5817 15.5817 14 20 14H44L52 22H100C104.418 22 108 25.5817 108 30V74C108 78.4183 104.418 82 100 82H20C15.5817 82 12 78.4183 12 74V22Z"
        fill="currentColor"
        fillOpacity="0.35"
      />
      {/* Optional tucked document sheets */}
      {hasDocumentPeek && (
        <g>
          <rect
            x="24"
            y="8"
            width="36"
            height="34"
            rx="4"
            className="fill-card stroke-border"
            strokeWidth="1.5"
          />
          <rect
            x="56"
            y="10"
            width="40"
            height="32"
            rx="4"
            className="fill-card stroke-border"
            strokeWidth="1.5"
          />
          <line
            x1="31"
            y1="17"
            x2="51"
            y2="17"
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="64"
            y1="19"
            x2="86"
            y2="19"
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}
      {/* Front folder body */}
      <path
        d="M12 32C12 27.5817 15.5817 24 20 24H46L54 31H100C104.418 31 108 34.5817 108 39V74C108 78.4183 104.418 82 100 82H20C15.5817 82 12 78.4183 12 74V32Z"
        fill="currentColor"
        fillOpacity="0.72"
      />
    </svg>
  );
}

function filterTreeNodes(
  nodes: KnowledgeTreeNode[],
  query: string
): KnowledgeTreeNode[] {
  if (!query) return nodes;
  return nodes.reduce<KnowledgeTreeNode[]>((acc, node) => {
    const filteredChildren = node.children
      ? filterTreeNodes(node.children, query)
      : undefined;
    const matchesSelf = node.label.toLowerCase().includes(query);
    if (matchesSelf || (filteredChildren && filteredChildren.length > 0)) {
      acc.push({
        ...node,
        children: filteredChildren,
      });
    }
    return acc;
  }, []);
}

function flattenTreeLabels(
  nodes: KnowledgeTreeNode[],
  map: Record<string, string> = {}
): Record<string, string> {
  for (const node of nodes) {
    map[node.id] = node.label;
    if (node.children) {
      flattenTreeLabels(node.children, map);
    }
  }
  return map;
}

/**
 * Knowledge base folder tree sidebar with slim icon rail, live search filter,
 * segmented Folders/Tags tabs, interactive folder cards, and contributor file table.
 */
export function KnowledgeTreeSidebar({
  sidebarTitle = "Knowledge Base",
  defaultActiveRailId = "knowledge",
  railItems = DEFAULT_RAIL_ITEMS,
  tree: initialTree = DEFAULT_TREE,
  tags = DEFAULT_TAGS,
  folderCards = DEFAULT_FOLDER_CARDS,
  files = DEFAULT_FILES,
  defaultTab = "folders",
  defaultActiveFolderId = "general-knowledge",
  defaultHighlightedCardId = "onboarding",
  defaultExpandedIds = ["general-knowledge", "onboarding"],
  className,
  onSelectFolder,
  onSelectFile,
  onCreateFolder,
}: KnowledgeTreeSidebarProps) {
  const baseId = useId();
  const [tree, setTree] = useState<KnowledgeTreeNode[]>(initialTree);
  const [activeRailId, setActiveRailId] = useState(defaultActiveRailId);
  const [activeTab, setActiveTab] = useState<"folders" | "tags">(defaultTab);
  const [activeFolderId, setActiveFolderId] = useState(defaultActiveFolderId);
  const [highlightedCardId, setHighlightedCardId] = useState(
    defaultHighlightedCardId
  );
  const [activeTagId, setActiveTagId] = useState<string | null>(null);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<string[]>(defaultExpandedIds);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [addingFolder, setAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);

  useEffect(() => {
    setTree(initialTree);
  }, [initialTree]);

  useEffect(() => {
    if (!mobileDrawerOpen && !headerMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileDrawerOpen(false);
        setHeaderMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileDrawerOpen, headerMenuOpen]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleTree = filterTreeNodes(tree, normalizedQuery);
  const visibleTags = tags.filter((tag) =>
    tag.label.toLowerCase().includes(normalizedQuery)
  );
  const labelMap = flattenTreeLabels(tree);
  const currentBreadcrumbLabel =
    labelMap[activeFolderId] ?? "General Knowledge";

  const visibleFiles = files.filter((file) => {
    const matchesSearch =
      !normalizedQuery ||
      file.name.toLowerCase().includes(normalizedQuery) ||
      file.addedBy.toLowerCase().includes(normalizedQuery);
    if (!matchesSearch) return false;
    if (activeTab === "tags" && activeTagId) {
      return file.tags.includes(activeTagId);
    }
    if (
      activeFolderId !== "general-knowledge" &&
      folderCards.some((card) => card.id === activeFolderId)
    ) {
      return file.folderId === activeFolderId;
    }
    return true;
  });

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]
    );
  };

  const handleSelectFolderNode = (nodeId: string, label: string) => {
    setActiveFolderId(nodeId);
    if (folderCards.some((card) => card.id === nodeId)) {
      setHighlightedCardId(nodeId);
    }
    onSelectFolder?.(nodeId, label);
  };

  const handleCreateFolderSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    const created: KnowledgeTreeNode = {
      id: `${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      label: trimmed,
      count: 0,
    };
    setTree((prev) => [...prev, created]);
    setActiveFolderId(created.id);
    setNewFolderName("");
    setAddingFolder(false);
    onCreateFolder?.(created);
  };

  const renderTreeNodes = (
    nodes: KnowledgeTreeNode[],
    depth: number,
    scopeId: string
  ) => {
    return (
      <div
        className={cn(
          "space-y-1",
          depth > 0 && "ml-4 border-l border-border pl-3 pt-1"
        )}
      >
        {nodes.map((node) => {
          const hasChildren = Boolean(node.children && node.children.length > 0);
          const isExpanded =
            normalizedQuery.length > 0 || expandedIds.includes(node.id);
          const isActive = activeFolderId === node.id;

          return (
            <div key={node.id} className="space-y-1">
              <div className="flex items-center gap-1">
                <motion.button
                  type="button"
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    handleSelectFolderNode(node.id, node.label);
                    if (hasChildren) {
                      toggleExpanded(node.id);
                    }
                  }}
                  aria-expanded={hasChildren ? isExpanded : undefined}
                  className={cn(
                    "relative flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-2.5 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    isActive
                      ? "font-semibold text-foreground"
                      : "font-normal text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`${baseId}-${scopeId}-tree-active`}
                      transition={SPRING_TRANSITION}
                      className="absolute inset-0 rounded-xl bg-muted"
                    />
                  )}
                  <span className="relative z-10 flex min-w-0 items-center gap-2">
                    {isActive || (hasChildren && isExpanded) ? (
                      <FolderOpen className="h-4 w-4 shrink-0" strokeWidth={2} />
                    ) : (
                      <Folder className="h-4 w-4 shrink-0" strokeWidth={2} />
                    )}
                    <span className="truncate">{node.label}</span>
                  </span>

                  {typeof node.count === "number" && (
                    <span className="relative z-10 inline-flex min-w-6 shrink-0 items-center justify-center rounded-full border border-border bg-background px-2 py-0.5 text-sm font-medium leading-normal text-muted-foreground">
                      {node.count}
                    </span>
                  )}
                </motion.button>
              </div>

              <AnimatePresence initial={false}>
                {hasChildren && isExpanded && node.children && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden"
                  >
                    {renderTreeNodes(node.children, depth + 1, scopeId)}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    );
  };

  const renderSidebarPanelBody = (scopeId: string, isMobile: boolean) => (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="truncate text-base font-semibold leading-normal text-foreground">
          {sidebarTitle}
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setAddingFolder((prev) => !prev)}
            aria-label="Create new folder"
            aria-expanded={addingFolder}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => {
              if (isMobile) {
                setMobileDrawerOpen(false);
              } else {
                setSidebarOpen(false);
              }
            }}
            aria-label={
              isMobile ? "Close knowledge sidebar" : "Collapse knowledge sidebar"
            }
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {isMobile ? (
              <X className="h-4 w-4" strokeWidth={2} />
            ) : (
              <PanelLeftClose className="h-4 w-4" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {addingFolder && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            onSubmit={handleCreateFolderSubmit}
            className="space-y-2 overflow-hidden rounded-xl border border-border bg-muted/40 p-2.5"
          >
            <input
              type="text"
              value={newFolderName}
              onChange={(event) => setNewFolderName(event.target.value)}
              placeholder="New folder name"
              aria-label="New folder name"
              className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddingFolder(false)}
                className="min-h-11 rounded-lg px-3 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-11 rounded-lg bg-primary px-3 text-sm font-medium leading-normal text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                Create
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground"
          strokeWidth={2}
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search..."
          aria-label="Search knowledge base folders and files"
          className="min-h-11 w-full rounded-xl border border-input bg-background pl-9 pr-9 text-sm font-normal leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        />
        {searchQuery.length > 0 && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            aria-label="Clear search query"
            className="absolute right-0 top-0 inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        )}
      </div>

      {/* Segmented Folders | Tags tab control */}
      <div
        role="tablist"
        aria-label="Knowledge view mode"
        className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted p-1"
      >
        {(
          [
            { id: "folders", label: "Folders" },
            { id: "tags", label: "Tags" },
          ] as const
        ).map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative min-h-11 rounded-lg px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted",
                isSelected
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId={`${baseId}-${scopeId}-view-tab`}
                  transition={SPRING_TRANSITION}
                  className="absolute inset-0 rounded-lg bg-card shadow-sm"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tree or Tags list */}
      <div className="flex-1 overflow-y-auto pt-1">
        {activeTab === "folders" ? (
          visibleTree.length === 0 ? (
            <p className="px-2 py-4 text-sm font-normal leading-normal text-muted-foreground">
              No folders match your search.
            </p>
          ) : (
            renderTreeNodes(visibleTree, 0, scopeId)
          )
        ) : (
          <div className="space-y-1">
            {visibleTags.length === 0 ? (
              <p className="px-2 py-4 text-sm font-normal leading-normal text-muted-foreground">
                No tags match your search.
              </p>
            ) : (
              visibleTags.map((tag) => {
                const selected = activeTagId === tag.id;
                return (
                  <motion.button
                    key={tag.id}
                    type="button"
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() =>
                      setActiveTagId((prev) =>
                        prev === tag.id ? null : tag.id
                      )
                    }
                    className={cn(
                      "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                      selected
                        ? "bg-muted font-medium text-foreground"
                        : "font-normal text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Hash className="h-4 w-4 shrink-0" strokeWidth={2} />
                      <span>{tag.label}</span>
                    </span>
                    <span className="inline-flex min-w-6 items-center justify-center rounded-full border border-border bg-background px-2 py-0.5 text-sm font-medium leading-normal text-muted-foreground">
                      {tag.count}
                    </span>
                  </motion.button>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Knowledge base tree sidebar and document workspace"
        className={cn(
          "w-full max-w-full overflow-hidden rounded-2xl border border-border bg-card font-sans shadow-sm",
          className
        )}
      >
        {/* Mobile slide-over drawer for < 1024px */}
        <AnimatePresence initial={false}>
          {mobileDrawerOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex lg:hidden"
            >
              <button
                type="button"
                aria-label="Dismiss knowledge drawer"
                onClick={() => setMobileDrawerOpen(false)}
                className="fixed inset-0 bg-foreground/20 backdrop-blur-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
              <motion.aside
                initial={{ x: -24, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -24, opacity: 0 }}
                transition={{ duration: 0.2 }}
                aria-label="Mobile knowledge tree"
                className="relative z-10 h-full w-80 max-w-full overflow-y-auto border-r border-border bg-card shadow-lg"
              >
                {renderSidebarPanelBody("mobile", true)}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top workspace bar across rail + header */}
        <div className="flex items-stretch">
          {/* Desktop Left Icon Rail */}
          <aside
            aria-label="Workspace rail"
            className="hidden lg:flex lg:w-16 lg:shrink-0 lg:flex-col lg:items-center lg:gap-3 lg:border-r lg:border-border lg:bg-muted/20 lg:py-4"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl">
              <BrandClusterMark />
            </div>

            <div className="h-px w-8 bg-border" />

            <div className="flex flex-col items-center gap-2">
              {railItems.map((item) => {
                const isActive = activeRailId === item.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      setActiveRailId(item.id);
                      if (item.id === "knowledge" && !sidebarOpen) {
                        setSidebarOpen(true);
                      }
                    }}
                    aria-label={item.label}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={`${baseId}-rail-active`}
                        transition={SPRING_TRANSITION}
                        className="absolute inset-0 rounded-xl border border-border bg-card shadow-sm"
                      />
                    )}
                    <span className="relative z-10">
                      {renderRailIcon(item.icon)}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </aside>

          {/* Desktop Knowledge Tree Sidebar */}
          <AnimatePresence initial={false}>
            {sidebarOpen && (
              <motion.aside
                key="knowledge-sidebar"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 288, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                aria-label="Knowledge Base tree sidebar"
                className="hidden shrink-0 overflow-hidden border-r border-border bg-card lg:block"
              >
                <div className="h-full w-72">
                  {renderSidebarPanelBody("desktop", false)}
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Main Knowledge Workspace Pane */}
          <div className="flex min-w-0 flex-1 flex-col bg-background/40">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  aria-label="Open knowledge tree menu"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-accent lg:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  <Menu className="h-4 w-4" strokeWidth={2} />
                </button>

                {!sidebarOpen && (
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    aria-label="Expand knowledge tree sidebar"
                    className="hidden min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-accent lg:inline-flex outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <PanelLeftOpen className="h-4 w-4" strokeWidth={2} />
                  </button>
                )}

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setHeaderMenuOpen((prev) => !prev)}
                    aria-expanded={headerMenuOpen}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-base font-medium leading-normal text-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span className="truncate">{currentBreadcrumbLabel}</span>
                    <ChevronDown
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                      strokeWidth={2}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {headerMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 top-12 z-20 w-56 rounded-xl border border-border bg-popover p-1.5 shadow-md"
                      >
                        {Object.entries(labelMap).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              handleSelectFolderNode(id, label);
                              setHeaderMenuOpen(false);
                            }}
                            className={cn(
                              "flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
                              activeFolderId === id
                                ? "bg-muted font-medium text-foreground"
                                : "font-normal text-popover-foreground hover:bg-accent"
                            )}
                          >
                            <Folder className="h-4 w-4 shrink-0" strokeWidth={2} />
                            <span className="truncate">{label}</span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {activeFolderId !== "general-knowledge" && (
                <button
                  type="button"
                  onClick={() =>
                    handleSelectFolderNode(
                      "general-knowledge",
                      "General Knowledge"
                    )
                  }
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  <span>All folders</span>
                </button>
              )}
            </div>

            <div className="space-y-8 p-4 sm:p-6">
              {/* Folders Preview Grid */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold leading-normal tracking-tight text-foreground">
                  Folders
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {folderCards.map((card) => {
                    const isHighlighted = highlightedCardId === card.id;
                    return (
                      <motion.button
                        key={card.id}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() =>
                          handleSelectFolderNode(card.id, card.label)
                        }
                        className={cn(
                          "group relative flex min-h-11 flex-col items-center justify-between rounded-2xl border p-5 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          isHighlighted
                            ? "border-border bg-muted/70 shadow-sm"
                            : "border-transparent bg-card/60 hover:border-border hover:bg-muted/40"
                        )}
                      >
                        <div className="relative flex items-center justify-center py-2">
                          <FolderIllustration
                            hasDocumentPeek={card.hasDocumentPeek}
                          />
                          <div className="absolute bottom-4 left-4 flex items-center gap-1">
                            {card.badges.map((badge, index) => (
                              <span
                                key={`${card.id}-${badge}-${index}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm"
                              >
                                {renderCardBadgeIcon(badge)}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-2 space-y-0.5">
                          <p className="text-base font-medium leading-normal text-foreground">
                            {card.label}
                          </p>
                          <p className="text-sm font-normal leading-normal text-muted-foreground">
                            {card.fileCount} Files
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Files Table */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xl font-semibold leading-normal tracking-tight text-foreground">
                    Files
                  </h3>
                  <span className="text-sm font-normal leading-normal text-muted-foreground">
                    {visibleFiles.length}{" "}
                    {visibleFiles.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="overflow-hidden rounded-2xl border border-border bg-card">
                  <div className="grid grid-cols-1 gap-2 border-b border-border bg-muted/40 px-4 py-3 text-sm font-medium leading-normal text-muted-foreground sm:grid-cols-12">
                    <div className="sm:col-span-7">Name</div>
                    <div className="hidden sm:col-span-5 sm:block">Added By</div>
                  </div>

                  {visibleFiles.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm font-normal leading-normal text-muted-foreground">
                      No files match the current filter.
                    </div>
                  ) : (
                    <div className="divide-y divide-border">
                      {visibleFiles.map((file) => {
                        const isSelected = activeFileId === file.id;
                        return (
                          <motion.button
                            key={file.id}
                            type="button"
                            whileHover={{ x: 2 }}
                            onClick={() => {
                              setActiveFileId(file.id);
                              onSelectFile?.(file);
                            }}
                            className={cn(
                              "grid min-h-11 w-full grid-cols-1 items-center gap-2 px-4 py-3 text-left transition-colors sm:grid-cols-12 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                              isSelected
                                ? "bg-muted/70"
                                : "hover:bg-accent/50"
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-3 sm:col-span-7">
                              <FileText
                                className="h-4 w-4 shrink-0 text-muted-foreground"
                                strokeWidth={2}
                              />
                              <span className="truncate text-sm font-medium leading-normal text-foreground">
                                {file.name}
                              </span>
                            </div>
                            <div className="flex min-w-0 items-center gap-2.5 sm:col-span-5">
                              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-sm font-medium leading-normal text-secondary-foreground">
                                {file.initials}
                              </span>
                              <span className="truncate text-sm font-normal leading-normal text-muted-foreground">
                                {file.addedBy}
                              </span>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default KnowledgeTreeSidebar;
