"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import {
  ArrowUpDown,
  ChevronDown,
  FileText,
  Flame,
  FolderPlus,
  LayoutTemplate,
  ListFilter,
  Plus,
  Search,
} from "lucide-react";

/**
 * Merges conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Navigation item displayed in the top workspace header.
 */
export interface StudyWorkspaceNavItem {
  /** Unique identifier for the nav item. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Whether to show a trailing dropdown chevron. */
  hasDropdown?: boolean;
  /** Whether to show a primary status dot before the label. */
  hasIndicator?: boolean;
}

/**
 * Starter action row displayed in the workspace empty state.
 */
export interface StudyStarterAction {
  /** Unique identifier for the starter action. */
  id: string;
  /** Action row heading. */
  title: string;
  /** Concise single-line description beneath the heading. */
  description: string;
  /** Icon variant displayed on the left side of the row. */
  iconType: "test" | "template";
}

/**
 * Props for the StudyWorkspaceLauncher component.
 */
export interface StudyWorkspaceLauncherProps {
  /** User greeting displayed at the top-left of the workspace body. */
  greeting?: string;
  /** Two-line empty-state prompt above the starter action rows. */
  prompt?: string;
  /** User initials rendered in the top-right avatar badge. */
  userInitials?: string;
  /** Search input placeholder text. */
  searchPlaceholder?: string;
  /** Top navigation items. */
  navItems?: StudyWorkspaceNavItem[];
  /** Interactive starter actions rendered in the empty state. */
  actions?: StudyStarterAction[];
  /** Additional Tailwind classes applied to the outer wrapper. */
  className?: string;
  /** Callback fired when a top navigation item is clicked. */
  onNavigate?: (item: StudyWorkspaceNavItem) => void;
  /** Callback fired when a starter action row is selected. */
  onSelectAction?: (action: StudyStarterAction) => void;
  /** Callback fired when the primary Create study button is clicked. */
  onCreateStudy?: () => void;
  /** Callback fired when the Templates toolbar button is clicked. */
  onOpenTemplates?: () => void;
  /** Callback fired when the Create project toolbar button is clicked. */
  onCreateProject?: () => void;
}

const DEFAULT_NAV_ITEMS: StudyWorkspaceNavItem[] = [
  { id: "discover", label: "Discover", hasDropdown: true },
  { id: "updates", label: "Updates", hasDropdown: true },
  { id: "credits", label: "Buy credits", hasIndicator: true },
];

const DEFAULT_ACTIONS: StudyStarterAction[] = [
  {
    id: "create-test",
    title: "Create a test",
    description: "Usability tests, surveys, and card sorts",
    iconType: "test",
  },
  {
    id: "start-template",
    title: "Start with a template",
    description: "Browse templates to build your test",
    iconType: "template",
  },
];

function WorkspaceBrandMark() {
  return (
    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <path
          d="M12 3.5A8.5 8.5 0 1 0 20.5 12H15.5A3.5 3.5 0 1 1 12 8.5V3.5Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

function EmptyStateDocumentBadge() {
  return (
    <div className="relative mb-5 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted/40 shadow-sm">
      <svg
        viewBox="0 0 80 80"
        fill="none"
        aria-hidden="true"
        className="h-14 w-14"
      >
        <path
          d="M22 14C22 11.7909 23.7909 10 26 10H45.1716C46.2324 10 47.2499 10.4214 48 11.1716L58.8284 22C59.5786 22.7501 60 23.7676 60 24.8284V62C60 64.2091 58.2091 66 56 66H26C23.7909 66 22 64.2091 22 62V14Z"
          className="fill-primary/20 stroke-primary"
          strokeWidth="2"
        />
        <path
          d="M46 11V21C46 22.6569 47.3431 24 49 24H59"
          className="stroke-primary"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M31 35H49M31 43H44"
          className="stroke-primary"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-9 rounded-t-xl border-t border-border/60 bg-card/65 backdrop-blur-[2px]"
      />
    </div>
  );
}

/**
 * Research workspace empty-state card with top navigation, search toolbar, and filterable starter actions.
 */
export function StudyWorkspaceLauncher({
  greeting = "Welcome, Jane.",
  prompt = "Get answers fast. Start your first study now.",
  userInitials = "JD",
  searchPlaceholder = "Search",
  navItems = DEFAULT_NAV_ITEMS,
  actions = DEFAULT_ACTIONS,
  className,
  onNavigate,
  onSelectAction,
  onCreateStudy,
  onOpenTemplates,
  onCreateProject,
}: StudyWorkspaceLauncherProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeNavId, setActiveNavId] = React.useState<string>("credits");
  const [selectedActionId, setSelectedActionId] = React.useState<string | null>(
    null
  );
  const [sortReversed, setSortReversed] = React.useState(false);
  const [filterTemplatesOnly, setFilterTemplatesOnly] = React.useState(false);

  const visibleActions = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = actions.filter((item) => {
      if (filterTemplatesOnly && item.iconType !== "template") {
        return false;
      }
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
      );
    });
    return sortReversed ? [...filtered].reverse() : filtered;
  }, [actions, filterTemplatesOnly, searchQuery, sortReversed]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Study workspace"
        className={cn("w-full px-4 py-10 sm:px-6", className)}
      >
        <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
            <WorkspaceBrandMark />

            <nav
              aria-label="Workspace navigation"
              className="flex items-center gap-3 sm:gap-5"
            >
              {navItems.map((item) => {
                const isActive = activeNavId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveNavId(item.id);
                      onNavigate?.(item);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs font-medium transition-colors",
                      FOCUS_RING,
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {item.hasIndicator && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-primary"
                      />
                    )}
                    <span>{item.label}</span>
                    {item.hasDropdown && (
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                  </button>
                );
              })}

              <div
                aria-label={`Signed in as ${userInitials}`}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-muted text-[11px] font-semibold text-foreground"
              >
                {userInitials}
              </div>
            </nav>
          </header>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-3">
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label="Search starter actions"
                  className={cn(
                    "h-9 w-48 rounded-lg border border-border bg-background pl-3 pr-8 text-xs text-foreground placeholder:text-muted-foreground sm:w-64",
                    FOCUS_RING
                  )}
                />
                <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              </div>

              <button
                type="button"
                aria-label="Filter templates"
                aria-pressed={filterTemplatesOnly}
                onClick={() => setFilterTemplatesOnly((prev) => !prev)}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg border transition-colors",
                  FOCUS_RING,
                  filterTemplatesOnly
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <ListFilter className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                aria-label="Sort starter actions"
                aria-pressed={sortReversed}
                onClick={() => setSortReversed((prev) => !prev)}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg border transition-colors",
                  FOCUS_RING,
                  sortReversed
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenTemplates}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted",
                  FOCUS_RING
                )}
              >
                <LayoutTemplate className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Templates</span>
              </button>

              <button
                type="button"
                onClick={onCreateProject}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted",
                  FOCUS_RING
                )}
              >
                <FolderPlus className="h-3.5 w-3.5 text-muted-foreground" />
                <span>Create project</span>
              </button>

              <button
                type="button"
                onClick={onCreateStudy}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90",
                  FOCUS_RING
                )}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create study</span>
              </button>
            </div>
          </div>

          <div className="space-y-8 px-6 py-10">
            <p className="text-lg font-medium tracking-tight text-foreground">
              {greeting}
            </p>

            <div className="mx-auto flex max-w-md flex-col items-center pb-4 text-center">
              <EmptyStateDocumentBadge />

              <h2 className="mb-6 max-w-[270px] text-lg font-semibold leading-snug tracking-tight text-foreground">
                {prompt}
              </h2>

              <div className="w-full max-w-sm space-y-2.5 text-left">
                {visibleActions.length > 0 ? (
                  visibleActions.map((action) => {
                    const isSelected = selectedActionId === action.id;
                    return (
                      <motion.button
                        key={action.id}
                        type="button"
                        whileHover={{ y: -1 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedActionId(action.id);
                          onSelectAction?.(action);
                        }}
                        className={cn(
                          "flex w-full items-center gap-3.5 rounded-xl border bg-background p-3.5 text-left transition-[border-color,background-color,box-shadow]",
                          FOCUS_RING,
                          isSelected
                            ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                            : "border-border hover:border-border/80 hover:bg-muted/40"
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                            action.iconType === "test"
                              ? "bg-primary/10 text-primary"
                              : "bg-muted text-foreground"
                          )}
                        >
                          {action.iconType === "test" ? (
                            <Flame className="h-4 w-4" />
                          ) : (
                            <FileText className="h-4 w-4" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-foreground">
                            {action.title}
                          </div>
                          <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
                            {action.description}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })
                ) : (
                  <div className="rounded-xl border border-dashed border-border bg-muted/20 p-5 text-center">
                    <p className="text-xs text-muted-foreground">
                      No matching starter actions found.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setFilterTemplatesOnly(false);
                      }}
                      className={cn(
                        "mt-2.5 inline-flex items-center rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted",
                        FOCUS_RING
                      )}
                    >
                      Clear search
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default StudyWorkspaceLauncher;
