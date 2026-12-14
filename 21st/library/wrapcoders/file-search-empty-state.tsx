"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  Folder,
  Image as ImageIcon,
  LayoutGrid,
  ListFilter,
  PlayCircle,
  Plus,
  RotateCcw,
  Search,
  Table2,
  X,
} from "lucide-react";

/** Default referral destination for catalog and document creation links. */
export const TWENTY_FIRST_REFERRAL_URL = "#";

/** Merges class names while resolving conflicting Tailwind utilities. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Supported file category tabs in the explorer toolbar. */
export type FileCategory =
  | "all"
  | "documents"
  | "spreadsheets"
  | "pdfs"
  | "images";

/** Supported sort modes in the filters popover. */
export type FileSortOption = "updated" | "name" | "size";

/** Supported ownership scope options in the filters popover. */
export type FileScopeOption = "all" | "owned" | "shared";

/** Represents a single file item shown when search or filters match. */
export interface ExplorerFileItem {
  id: string;
  name: string;
  category: Exclude<FileCategory, "all">;
  folder: string;
  owner: string;
  scope: Exclude<FileScopeOption, "all">;
  sizeLabel: string;
  sizeBytes: number;
  updatedAt: string;
  updatedOrder: number;
  href?: string;
}

/** Represents a category tab displayed in the segmented tab list. */
export interface FileTabItem {
  id: FileCategory;
  label: string;
}

/** Props for configuring the FileSearchEmptyState explorer component. */
export interface FileSearchEmptyStateProps {
  /** Heading displayed at the top left of the explorer card. */
  title?: string;
  /** File dataset queried by the search bar, tabs, and filter popover. */
  files?: ExplorerFileItem[];
  /** Custom category tabs for the segmented tab bar. */
  tabs?: FileTabItem[];
  /** Initial active category tab. */
  defaultCategory?: FileCategory;
  /** Initial search string seeded into the search input. */
  initialQuery?: string;
  /** Placeholder text shown when the search input is empty. */
  searchPlaceholder?: string;
  /** Headline shown inside the empty state frame. */
  emptyTitle?: string;
  /** Optional custom helper message shown under the empty state headline. */
  emptyDescription?: string;
  /** Label for the reset action button in the empty state. */
  clearSearchLabel?: string;
  /** Label for the primary creation CTA in the empty state. */
  newDocumentLabel?: string;
  /** Destination URL for the primary creation CTA when onCreateDocument is omitted. */
  newDocumentHref?: string;
  /** Destination URL for the bottom catalog link. */
  catalogHref?: string;
  /** Controls visibility of the Filters popover button. */
  showFilterButton?: boolean;
  /** Controls visibility of the bottom 21st.dev catalog link. */
  showCatalogLink?: boolean;
  /** Enables floating motion on the orbital file nodes. */
  animateOrbit?: boolean;
  /** Callback fired whenever the search query updates. */
  onSearchChange?: (query: string) => void;
  /** Callback fired whenever the active category tab changes. */
  onCategoryChange?: (category: FileCategory) => void;
  /** Callback fired when the user clicks Clear search. */
  onClearSearch?: () => void;
  /** Optional click handler that intercepts the primary creation CTA. */
  onCreateDocument?: () => void;
  /** Optional callback fired when a file row is clicked. */
  onSelectFile?: (file: ExplorerFileItem) => void;
  /** Additional classes applied to the outer explorer container. */
  className?: string;
}

const DEFAULT_TABS: FileTabItem[] = [
  { id: "all", label: "View all" },
  { id: "documents", label: "Documents" },
  { id: "spreadsheets", label: "Spreadsheets" },
  { id: "pdfs", label: "PDFs" },
  { id: "images", label: "Images" },
];

const DEFAULT_FILES: ExplorerFileItem[] = [
  {
    id: "file-roadmap",
    name: "Q4 product roadmap",
    category: "documents",
    folder: "Planning",
    owner: "Maya Lin",
    scope: "owned",
    sizeLabel: "2.4 MB",
    sizeBytes: 2_400_000,
    updatedAt: "2h ago",
    updatedOrder: 1,
  },
  {
    id: "file-mockups",
    name: "Mobile checkout mockups",
    category: "images",
    folder: "Product UI",
    owner: "Alex Rivera",
    scope: "shared",
    sizeLabel: "8.2 MB",
    sizeBytes: 8_200_000,
    updatedAt: "4h ago",
    updatedOrder: 2,
  },
  {
    id: "file-tokens",
    name: "Design system tokens",
    category: "documents",
    folder: "Foundations",
    owner: "Alex Rivera",
    scope: "shared",
    sizeLabel: "1.1 MB",
    sizeBytes: 1_100_000,
    updatedAt: "Yesterday",
    updatedOrder: 3,
  },
  {
    id: "file-forecast",
    name: "Annual revenue forecast",
    category: "spreadsheets",
    folder: "Finance",
    owner: "Jordan Patel",
    scope: "shared",
    sizeLabel: "4.8 MB",
    sizeBytes: 4_800_000,
    updatedAt: "3d ago",
    updatedOrder: 4,
  },
  {
    id: "file-vendors",
    name: "Vendor contract summary",
    category: "spreadsheets",
    folder: "Operations",
    owner: "Maya Lin",
    scope: "owned",
    sizeLabel: "920 KB",
    sizeBytes: 920_000,
    updatedAt: "5d ago",
    updatedOrder: 5,
  },
  {
    id: "file-icons",
    name: "Dark mode icon grid",
    category: "images",
    folder: "Brand assets",
    owner: "Maya Lin",
    scope: "owned",
    sizeLabel: "5.1 MB",
    sizeBytes: 5_100_000,
    updatedAt: "6d ago",
    updatedOrder: 6,
  },
  {
    id: "file-security",
    name: "Security review report",
    category: "pdfs",
    folder: "Compliance",
    owner: "Samira Khan",
    scope: "shared",
    sizeLabel: "3.6 MB",
    sizeBytes: 3_600_000,
    updatedAt: "1w ago",
    updatedOrder: 7,
  },
  {
    id: "file-sla",
    name: "Enterprise SLA addendum",
    category: "pdfs",
    folder: "Legal",
    owner: "Maya Lin",
    scope: "owned",
    sizeLabel: "1.8 MB",
    sizeBytes: 1_800_000,
    updatedAt: "2w ago",
    updatedOrder: 8,
  },
];

const CATEGORY_LABELS: Record<Exclude<FileCategory, "all">, string> = {
  documents: "Document",
  spreadsheets: "Spreadsheet",
  pdfs: "PDF",
  images: "Image",
};

const SORT_OPTIONS: { id: FileSortOption; label: string }[] = [
  { id: "updated", label: "Recent" },
  { id: "name", label: "Name" },
  { id: "size", label: "Size" },
];

const SCOPE_OPTIONS: { id: FileScopeOption; label: string }[] = [
  { id: "all", label: "All workspaces" },
  { id: "owned", label: "Owned by me" },
  { id: "shared", label: "Shared with me" },
];

interface OrbitalNodeConfig {
  id: string;
  positionClass: string;
  sizeClass: string;
  shapeClass: string;
  iconClass: string;
  delay: number;
  floatDistance: number;
  Icon: React.ComponentType<{ className?: string }>;
}

const ORBITAL_NODES: OrbitalNodeConfig[] = [
  {
    id: "node-table",
    positionClass: "left-[14%] top-[24%]",
    sizeClass: "h-7 w-7",
    shapeClass: "rounded-lg border border-border/55 bg-card/75 text-muted-foreground/70",
    iconClass: "h-3.5 w-3.5",
    delay: 0,
    floatDistance: -3,
    Icon: Table2,
  },
  {
    id: "node-doc-plus",
    positionClass: "left-[35%] top-[6%]",
    sizeClass: "h-8 w-8",
    shapeClass: "rounded-lg border border-border/65 bg-card/85 text-muted-foreground/85",
    iconClass: "h-4 w-4",
    delay: 0.4,
    floatDistance: -4,
    Icon: FilePlus2,
  },
  {
    id: "node-grid",
    positionClass: "right-[23%] top-[20%]",
    sizeClass: "h-9 w-9",
    shapeClass: "rounded-lg border border-border bg-card text-foreground/85 shadow-sm",
    iconClass: "h-4 w-4",
    delay: 0.8,
    floatDistance: -3.5,
    Icon: LayoutGrid,
  },
  {
    id: "node-image",
    positionClass: "right-[11%] top-[35%]",
    sizeClass: "h-7 w-7",
    shapeClass: "rounded-lg border border-border/55 bg-card/75 text-muted-foreground/70",
    iconClass: "h-3.5 w-3.5",
    delay: 1.1,
    floatDistance: 3,
    Icon: ImageIcon,
  },
  {
    id: "node-media",
    positionClass: "right-[15%] bottom-[16%]",
    sizeClass: "h-7 w-7",
    shapeClass: "rounded-full border border-border/60 bg-card/80 text-muted-foreground/75",
    iconClass: "h-3.5 w-3.5",
    delay: 0.6,
    floatDistance: 3.5,
    Icon: PlayCircle,
  },
  {
    id: "node-folder",
    positionClass: "left-[24%] bottom-[18%]",
    sizeClass: "h-9 w-9",
    shapeClass: "rounded-lg border border-border bg-card text-foreground/85 shadow-sm",
    iconClass: "h-4 w-4",
    delay: 0.2,
    floatDistance: 4,
    Icon: Folder,
  },
];

function getFileIcon(category: Exclude<FileCategory, "all">) {
  switch (category) {
    case "spreadsheets":
      return FileSpreadsheet;
    case "images":
      return ImageIcon;
    case "pdfs":
      return FileText;
    case "documents":
    default:
      return FileText;
  }
}

function CentralFileBadge() {
  return (
    <div
      className="relative z-10 flex h-14 w-11 items-center justify-center drop-shadow-sm"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 44 54"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full text-primary"
      >
        <path
          d="M7 0H28.5C29.8 0 31.1 0.5 32 1.5L42.5 12C43.5 12.9 44 14.2 44 15.5V47C44 50.9 40.9 54 37 54H7C3.1 54 0 50.9 0 47V7C0 3.1 3.1 0 7 0Z"
          fill="currentColor"
        />
        <path
          d="M29 0.5V10.5C29 12.7 30.8 14.5 33 14.5H43.5L29 0.5Z"
          className="text-primary-foreground"
          fill="currentColor"
          fillOpacity={0.28}
        />
        <rect
          x="11"
          y="23"
          width="22"
          height="3"
          rx="1.5"
          className="text-primary-foreground"
          fill="currentColor"
          fillOpacity={0.92}
        />
        <rect
          x="11"
          y="30"
          width="22"
          height="3"
          rx="1.5"
          className="text-primary-foreground"
          fill="currentColor"
          fillOpacity={0.78}
        />
        <rect
          x="11"
          y="37"
          width="15"
          height="3"
          rx="1.5"
          className="text-primary-foreground"
          fill="currentColor"
          fillOpacity={0.68}
        />
      </svg>
    </div>
  );
}

/** Interactive file explorer card with an orbital search empty state. */
export function FileSearchEmptyState({
  title = "All files",
  files = DEFAULT_FILES,
  tabs = DEFAULT_TABS,
  defaultCategory = "all",
  initialQuery = "wireframe kit",
  searchPlaceholder = "Search files",
  emptyTitle = "No files found",
  emptyDescription,
  clearSearchLabel = "Clear search",
  newDocumentLabel = "New document",
  newDocumentHref = TWENTY_FIRST_REFERRAL_URL,
  catalogHref = TWENTY_FIRST_REFERRAL_URL,
  showFilterButton = true,
  showCatalogLink = true,
  animateOrbit = true,
  onSearchChange,
  onCategoryChange,
  onClearSearch,
  onCreateDocument,
  onSelectFile,
  className,
}: FileSearchEmptyStateProps) {
  const [activeCategory, setActiveCategory] =
    React.useState<FileCategory>(defaultCategory);
  const [query, setQuery] = React.useState<string>(initialQuery);
  const [sortBy, setSortBy] = React.useState<FileSortOption>("updated");
  const [scope, setScope] = React.useState<FileScopeOption>("all");
  const [filtersOpen, setFiltersOpen] = React.useState<boolean>(false);

  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const filterWrapperRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  React.useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  React.useEffect(() => {
    setActiveCategory(defaultCategory);
  }, [defaultCategory]);

  React.useEffect(() => {
    if (!filtersOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        filterWrapperRef.current &&
        !filterWrapperRef.current.contains(event.target as Node)
      ) {
        setFiltersOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFiltersOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [filtersOpen]);

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    onSearchChange?.(nextQuery);
  };

  const handleCategorySelect = (nextCategory: FileCategory) => {
    setActiveCategory(nextCategory);
    onCategoryChange?.(nextCategory);
  };

  const handleClearAll = () => {
    setQuery("");
    if (files.length > 0 && activeCategory !== "all") {
      setActiveCategory("all");
      onCategoryChange?.("all");
    }
    setScope("all");
    onSearchChange?.("");
    onClearSearch?.();
    searchInputRef.current?.focus();
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (tabs.length === 0) return;

    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetTab = tabs[nextIndex];
      handleCategorySelect(targetTab.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const activeFilterCount =
    (sortBy !== "updated" ? 1 : 0) + (scope !== "all" ? 1 : 0);

  const filteredFiles = React.useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const matching = files.filter((file) => {
      const categoryMatches =
        activeCategory === "all" || file.category === activeCategory;
      const scopeMatches = scope === "all" || file.scope === scope;
      const queryMatches =
        normalizedQuery.length === 0 ||
        file.name.toLowerCase().includes(normalizedQuery) ||
        file.folder.toLowerCase().includes(normalizedQuery) ||
        file.owner.toLowerCase().includes(normalizedQuery) ||
        CATEGORY_LABELS[file.category].toLowerCase().includes(normalizedQuery);

      return categoryMatches && scopeMatches && queryMatches;
    });

    return [...matching].sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === "size") {
        return b.sizeBytes - a.sizeBytes;
      }
      return a.updatedOrder - b.updatedOrder;
    });
  }, [files, activeCategory, scope, query, sortBy]);

  const trimmedQuery = query.trim();
  const resolvedEmptyDescription =
    emptyDescription ??
    (trimmedQuery.length > 0
      ? `Your search "${trimmedQuery}" did not match any projects. Please try again.`
      : "No files match the selected filters. Try clearing your filters or creating a new file.");

  const resetActionLabel =
    trimmedQuery.length > 0 ? clearSearchLabel : "Reset filters";

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={title}
        className={cn(
          "w-full max-w-5xl rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-lg sm:p-6",
          className
        )}
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              {title}
            </h2>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Filter files by type"
              className="inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-lg border border-border/60 bg-muted/65 p-1"
            >
              {tabs.map((tab, index) => {
                const isSelected = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`file-tab-${tab.id}`}
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => handleCategorySelect(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-60 sm:flex-initial">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label="Search files"
                  className="h-9 w-full rounded-lg border border-border bg-background pl-8 pr-8 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm [&::-webkit-search-cancel-button]:hidden"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleQueryChange("")}
                    aria-label="Clear search query"
                    className="absolute right-2 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {showFilterButton && (
                <div ref={filterWrapperRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setFiltersOpen((prev) => !prev)}
                    aria-expanded={filtersOpen}
                    aria-haspopup="dialog"
                    className={cn(
                      "inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm",
                      filtersOpen && "bg-muted/60"
                    )}
                  >
                    <ListFilter
                      className="h-3.5 w-3.5 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                      <span className="inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground tabular-nums">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {filtersOpen && (
                      <motion.div
                        role="dialog"
                        aria-label="Filter and sort files"
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full z-30 mt-2 w-64 rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-lg"
                      >
                        <div className="flex flex-col gap-3.5">
                          <div>
                            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                              Sort by
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {SORT_OPTIONS.map((option) => {
                                const active = sortBy === option.id;
                                return (
                                  <button
                                    key={option.id}
                                    type="button"
                                    onClick={() => setSortBy(option.id)}
                                    className={cn(
                                      "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                      active
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-border bg-background text-foreground hover:bg-muted/60"
                                    )}
                                  >
                                    {active && (
                                      <Check
                                        className="h-3 w-3"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span>{option.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                              Ownership
                            </p>
                            <div className="flex flex-col gap-1">
                              {SCOPE_OPTIONS.map((option) => {
                                const active = scope === option.id;
                                return (
                                  <button
                                    key={option.id}
                                    type="button"
                                    onClick={() => setScope(option.id)}
                                    className={cn(
                                      "flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                      active
                                        ? "bg-muted text-foreground"
                                        : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                                    )}
                                  >
                                    <span>{option.label}</span>
                                    {active && (
                                      <Check
                                        className="h-3.5 w-3.5 text-primary"
                                        aria-hidden="true"
                                      />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {activeFilterCount > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setSortBy("updated");
                                setScope("all");
                              }}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <RotateCcw
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              <span>Reset filter options</span>
                            </button>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>

          <div
            role="tabpanel"
            aria-labelledby={`file-tab-${activeCategory}`}
            className="rounded-xl border border-border/70 bg-background/60"
          >
            <AnimatePresence mode="wait" initial={false}>
              {filteredFiles.length === 0 ? (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="flex min-h-[380px] flex-col items-center justify-center px-6 py-12 text-center sm:min-h-[410px]"
                >
                  <div
                    className="relative mb-5 flex h-44 w-72 items-center justify-center sm:h-48 sm:w-80"
                    aria-hidden="true"
                  >
                    <div className="pointer-events-none absolute h-[108px] w-[108px] rounded-full border border-border/55" />
                    <div className="pointer-events-none absolute h-[168px] w-[168px] rounded-full border border-dashed border-border/70" />
                    <div className="pointer-events-none absolute h-[228px] w-[228px] rounded-full border border-border/35" />

                    <CentralFileBadge />

                    {ORBITAL_NODES.map((node) => {
                      const NodeIcon = node.Icon;
                      return (
                        <motion.div
                          key={node.id}
                          animate={
                            animateOrbit
                              ? { y: [0, node.floatDistance, 0] }
                              : { y: 0 }
                          }
                          transition={
                            animateOrbit
                              ? {
                                  duration: 3.8,
                                  repeat: Infinity,
                                  repeatType: "mirror",
                                  ease: "easeInOut",
                                  delay: node.delay,
                                }
                              : { duration: 0.2 }
                          }
                          className={cn(
                            "absolute flex items-center justify-center",
                            node.positionClass,
                            node.sizeClass,
                            node.shapeClass
                          )}
                        >
                          <NodeIcon className={node.iconClass} />
                        </motion.div>
                      );
                    })}
                  </div>

                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {emptyTitle}
                  </h3>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {resolvedEmptyDescription}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-4 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                    >
                      {resetActionLabel}
                    </button>

                    <a
                      href={newDocumentHref}
                      target={newDocumentHref.startsWith("http") ? "_blank" : undefined}
                      rel={newDocumentHref.startsWith("http") ? "noopener noreferrer" : undefined}
                      onClick={(e) => {
                        if (onCreateDocument) {
                          e.preventDefault();
                          onCreateDocument();
                        }
                      }}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{newDocumentLabel}</span>
                    </a>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="results-list"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="min-h-[380px] sm:min-h-[410px]"
                >
                  <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
                    <span className="text-xs font-medium text-muted-foreground tabular-nums">
                      Showing {filteredFiles.length} of {files.length} files
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleQueryChange(initialQuery)}
                        className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Test empty state
                      </button>
                      <a
                        href={newDocumentHref}
                        target={newDocumentHref.startsWith("http") ? "_blank" : undefined}
                        rel={newDocumentHref.startsWith("http") ? "noopener noreferrer" : undefined}
                        onClick={(e) => {
                          if (onCreateDocument) {
                            e.preventDefault();
                            onCreateDocument();
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        <span>{newDocumentLabel}</span>
                      </a>
                    </div>
                  </div>

                  <ul className="divide-y divide-border/60">
                    {filteredFiles.map((file) => {
                      const RowIcon = getFileIcon(file.category);
                      return (
                        <li key={file.id}>
                          <button
                            type="button"
                            onClick={() => onSelectFile?.(file)}
                            className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-muted/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground/85"
                                aria-hidden="true"
                              >
                                <RowIcon className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-foreground">
                                  {file.name}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                  {file.folder} &middot; {file.owner}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-3 sm:gap-5">
                              <span className="hidden rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline-flex">
                                {CATEGORY_LABELS[file.category]}
                              </span>
                              <span className="w-16 text-right text-xs text-muted-foreground tabular-nums">
                                {file.sizeLabel}
                              </span>
                              <span className="hidden w-20 text-right text-xs text-muted-foreground tabular-nums md:inline">
                                {file.updatedAt}
                              </span>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
            <span className="tabular-nums">
              {filteredFiles.length} matching{" "}
              {filteredFiles.length === 1 ? "file" : "files"}
            </span>
            {showCatalogLink && (
              <a
                href={catalogHref}
                target={catalogHref.startsWith("http") ? "_blank" : undefined}
                rel={catalogHref.startsWith("http") ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-1 rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Browse UI components on 21st.dev</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default FileSearchEmptyState;
