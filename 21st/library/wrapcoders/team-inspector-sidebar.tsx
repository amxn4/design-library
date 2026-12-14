"use client";

import { useEffect, useId, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Archive,
  BarChart3,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  Folder,
  FolderOpen,
  Home,
  Info,
  Layers,
  ListChecks,
  Menu,
  Moon,
  MoreVertical,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Sun,
  TrendingUp,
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
 * Supported icon keys for primary workspace and inspector navigation items.
 */
export type TeamInspectorIconKey =
  | "home"
  | "dashboard"
  | "tasks"
  | "users"
  | "reporting"
  | "projects"
  | "progress"
  | "team"
  | "in-progress"
  | "all-tasks"
  | "next-up"
  | "backlog"
  | "archived"
  | "settings";

/**
 * Color-free semantic theme mode supported by the workspace switcher.
 */
export type TeamInspectorTheme = "light" | "dark";

/**
 * Primary navigation link inside the icon rail and workspace panel.
 */
export interface TeamInspectorNavItem {
  /** Unique navigation item identifier. */
  id: string;
  /** Visible navigation label. */
  label: string;
  /** Target URL or anchor. */
  href: string;
  /** Lucide icon key. */
  icon: TeamInspectorIconKey;
  /** Optional numeric badge count. */
  count?: number;
}

/**
 * Child item inside a collapsible workspace folder.
 */
export interface TeamInspectorFolderChild {
  /** Unique child item identifier. */
  id: string;
  /** Visible child label. */
  label: string;
  /** Target URL or anchor. */
  href: string;
}

/**
 * Collapsible folder group displayed under the workspace Folders tree.
 */
export interface TeamInspectorFolder {
  /** Unique folder identifier. */
  id: string;
  /** Visible folder title. */
  label: string;
  /** Nested links inside this folder. */
  children: TeamInspectorFolderChild[];
}

/**
 * Team member entry rendered inside the right project inspector drawer.
 */
export interface TeamInspectorMember {
  /** Unique member identifier. */
  id: string;
  /** Member full name. */
  name: string;
  /** Member email address. */
  email: string;
  /** Short initials rendered inside the circular avatar. */
  initials: string;
  /** Optional role label shown in accessibility text or detail callback. */
  role?: string;
}

/**
 * Signed-in workspace profile summary shown in the rail and workspace footer.
 */
export interface TeamInspectorUser {
  /** Display name. */
  name: string;
  /** Account email address. */
  email: string;
  /** Two-letter avatar initials. */
  initials: string;
}

/**
 * Props for the TeamInspectorSidebar component.
 */
export interface TeamInspectorSidebarProps {
  /** Workspace brand name displayed in the panel header. */
  brandName?: string;
  /** Right inspector project title. */
  projectTitle?: string;
  /** Right inspector project reference URL label. */
  projectDomainLabel?: string;
  /** Right inspector project external URL. */
  projectHref?: string;
  /** Primary workspace navigation items shared with the left icon rail. */
  navItems?: TeamInspectorNavItem[];
  /** Collapsible workspace folders shown below primary navigation. */
  folders?: TeamInspectorFolder[];
  /** Project inspector navigation items shown in the right drawer. */
  inspectorItems?: TeamInspectorNavItem[];
  /** Team members listed inside the project inspector drawer. */
  members?: TeamInspectorMember[];
  /** Signed-in user profile shown in the bottom rail and panel footer. */
  user?: TeamInspectorUser;
  /** Initial active navigation item id. */
  defaultActiveNavId?: string;
  /** Initial active inspector item id. */
  defaultActiveInspectorId?: string;
  /** Initial active team member id. */
  defaultActiveMemberId?: string;
  /** Initial expanded workspace panel state on desktop. */
  defaultWorkspaceOpen?: boolean;
  /** Initial visible inspector drawer state on desktop. */
  defaultInspectorOpen?: boolean;
  /** Initial expanded folders tree state. */
  defaultFoldersOpen?: boolean;
  /** Initial theme value shown on the Light/Dark toggle pill. */
  theme?: TeamInspectorTheme;
  /** Initial rail tooltip preview item id (set for static previews or hover focus). */
  defaultRailTooltipId?: string | null;
  /** Additional Tailwind classes on the outer container. */
  className?: string;
  /** Fired when a primary navigation or rail item is selected. */
  onSelectNav?: (item: TeamInspectorNavItem) => void;
  /** Fired when an inspector item is selected. */
  onSelectInspectorItem?: (item: TeamInspectorNavItem) => void;
  /** Fired when a team member row is selected. */
  onSelectMember?: (member: TeamInspectorMember) => void;
  /** Fired when a new team member is added from the inspector form. */
  onAddMember?: (member: TeamInspectorMember) => void;
  /** Fired when the Light/Dark theme switcher is toggled. */
  onThemeChange?: (theme: TeamInspectorTheme) => void;
}

const DEFAULT_NAV_ITEMS: TeamInspectorNavItem[] = [
  { id: "home", label: "Home", href: "#home", icon: "home" },
  { id: "dashboard", label: "Dashboard", href: "#dashboard", icon: "dashboard" },
  { id: "tasks", label: "Tasks", href: "#tasks", icon: "tasks", count: 10 },
  { id: "users", label: "Users", href: "#users", icon: "users" },
  { id: "reporting", label: "Reporting", href: "#reporting", icon: "reporting" },
  { id: "projects", label: "Projects", href: "#projects", icon: "projects" },
];

const DEFAULT_FOLDERS: TeamInspectorFolder[] = [
  {
    id: "marketing-site",
    label: "Marketing Site",
    children: [
      { id: "landing-hero", label: "Landing hero", href: "#landing-hero" },
      { id: "pricing-cards", label: "Pricing cards", href: "#pricing-cards" },
    ],
  },
  {
    id: "blog-navigation",
    label: "Blog Navigation",
    children: [
      { id: "category-bar", label: "Category bar", href: "#category-bar" },
      { id: "article-drawer", label: "Article drawer", href: "#article-drawer" },
    ],
  },
  {
    id: "design-system",
    label: "Design system",
    children: [
      { id: "token-matrix", label: "Token matrix", href: "#token-matrix" },
      { id: "component-kit", label: "Component kit", href: "#component-kit" },
    ],
  },
  {
    id: "waitlist-pages",
    label: "Waitlist pages",
    children: [
      { id: "early-access", label: "Early access", href: "#early-access" },
      { id: "invite-flow", label: "Invite flow", href: "#invite-flow" },
    ],
  },
];

const DEFAULT_INSPECTOR_ITEMS: TeamInspectorNavItem[] = [
  { id: "progress", label: "Progress", href: "#progress", icon: "progress" },
  { id: "team-members", label: "Team members", href: "#team-members", icon: "team" },
  {
    id: "in-progress",
    label: "In progress",
    href: "#in-progress",
    icon: "in-progress",
    count: 10,
  },
  { id: "all-tasks", label: "All tasks", href: "#all-tasks", icon: "all-tasks" },
  { id: "next-up", label: "Next up", href: "#next-up", icon: "next-up" },
  { id: "backlog", label: "Backlog", href: "#backlog", icon: "backlog" },
  { id: "archived", label: "Archived", href: "#archived", icon: "archived" },
  {
    id: "project-settings",
    label: "Project settings",
    href: "#project-settings",
    icon: "settings",
  },
];

const DEFAULT_MEMBERS: TeamInspectorMember[] = [
  {
    id: "aizi-man",
    name: "Aizi Man",
    email: "aiziman@vastds.app",
    initials: "AM",
    role: "Design Lead",
  },
  {
    id: "design-bae",
    name: "Design Bae",
    email: "designbae@vastds.app",
    initials: "DB",
    role: "UI Systems",
  },
  {
    id: "segun-babs",
    name: "Segun Babs",
    email: "segunbabs@vastds.app",
    initials: "SB",
    role: "Product Designer",
  },
  {
    id: "daniel-alison",
    name: "Daniel Alison",
    email: "danielalison@vastds.app",
    initials: "DA",
    role: "Frontend Engineer",
  },
  {
    id: "pb-product",
    name: "Pb Product",
    email: "pbproduct@vastds.app",
    initials: "PB",
    role: "Design Ops",
  },
];

const DEFAULT_USER: TeamInspectorUser = {
  name: "Kems Design",
  email: "kems@vastds.app",
  initials: "KD",
};

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function renderNavIcon(icon: TeamInspectorIconKey) {
  const iconProps = { className: "h-4 w-4 shrink-0", strokeWidth: 2 };
  switch (icon) {
    case "home":
      return <Home {...iconProps} />;
    case "dashboard":
      return <TrendingUp {...iconProps} />;
    case "tasks":
      return <CheckSquare {...iconProps} />;
    case "users":
      return <Users {...iconProps} />;
    case "reporting":
      return <Clock {...iconProps} />;
    case "projects":
      return <Layers {...iconProps} />;
    case "progress":
      return <BarChart3 {...iconProps} />;
    case "team":
      return <Users {...iconProps} />;
    case "in-progress":
      return <Info {...iconProps} />;
    case "all-tasks":
      return <ListChecks {...iconProps} />;
    case "next-up":
      return <Sparkles {...iconProps} />;
    case "backlog":
      return <FolderOpen {...iconProps} />;
    case "archived":
      return <Archive {...iconProps} />;
    case "settings":
      return <Settings {...iconProps} />;
  }
}

function BrandVectorMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-5 w-5 shrink-0 text-foreground"
    >
      <path
        d="M4 11.5L20 4L14.5 20L11.5 13L4 11.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Multi-rail design system and project team inspector sidebar with icon rail tooltips,
 * collapsible folders tree, semantic theme switcher, and searchable team drawer.
 */
export function TeamInspectorSidebar({
  brandName = "VAST DS",
  projectTitle = "Design system 2.0",
  projectDomainLabel = "vastdesign.app/vast",
  projectHref = "#design-system",
  navItems = DEFAULT_NAV_ITEMS,
  folders = DEFAULT_FOLDERS,
  inspectorItems = DEFAULT_INSPECTOR_ITEMS,
  members: initialMembers = DEFAULT_MEMBERS,
  user = DEFAULT_USER,
  defaultActiveNavId = "users",
  defaultActiveInspectorId = "all-tasks",
  defaultActiveMemberId = "aizi-man",
  defaultWorkspaceOpen = true,
  defaultInspectorOpen = true,
  defaultFoldersOpen = true,
  theme: controlledTheme,
  defaultRailTooltipId = "users",
  className,
  onSelectNav,
  onSelectInspectorItem,
  onSelectMember,
  onAddMember,
  onThemeChange,
}: TeamInspectorSidebarProps) {
  const baseId = useId();
  const [activeNavId, setActiveNavId] = useState(defaultActiveNavId);
  const [activeInspectorId, setActiveInspectorId] = useState(
    defaultActiveInspectorId
  );
  const [activeMemberId, setActiveMemberId] = useState(defaultActiveMemberId);
  const [activeFolderChildId, setActiveFolderChildId] = useState<string | null>(
    null
  );
  const [workspaceOpen, setWorkspaceOpen] = useState(defaultWorkspaceOpen);
  const [inspectorOpen, setInspectorOpen] = useState(defaultInspectorOpen);
  const [foldersOpen, setFoldersOpen] = useState(defaultFoldersOpen);
  const [expandedFolderIds, setExpandedFolderIds] = useState<string[]>([]);
  const [hoveredRailId, setHoveredRailId] = useState<string | null>(
    defaultRailTooltipId
  );
  const [internalTheme, setInternalTheme] =
    useState<TeamInspectorTheme>("light");
  const [searchQuery, setSearchQuery] = useState("");
  const [members, setMembers] = useState<TeamInspectorMember[]>(initialMembers);
  const [addingMember, setAddingMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<
    "none" | "workspace" | "inspector"
  >("none");

  const activeTheme = controlledTheme ?? internalTheme;

  useEffect(() => {
    setMembers(initialMembers);
  }, [initialMembers]);

  useEffect(() => {
    if (mobilePanel === "none" && !profileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobilePanel("none");
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobilePanel, profileMenuOpen]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredInspectorItems = inspectorItems.filter((item) =>
    item.label.toLowerCase().includes(normalizedQuery)
  );

  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(normalizedQuery) ||
      member.email.toLowerCase().includes(normalizedQuery)
  );

  const handleNavSelect = (item: TeamInspectorNavItem) => {
    setActiveNavId(item.id);
    if (item.id === "projects" && !inspectorOpen) {
      setInspectorOpen(true);
    }
    onSelectNav?.(item);
  };

  const handleInspectorSelect = (item: TeamInspectorNavItem) => {
    setActiveInspectorId(item.id);
    onSelectInspectorItem?.(item);
  };

  const handleMemberSelect = (member: TeamInspectorMember) => {
    setActiveMemberId(member.id);
    onSelectMember?.(member);
  };

  const toggleFolderId = (folderId: string) => {
    setExpandedFolderIds((prev) =>
      prev.includes(folderId)
        ? prev.filter((id) => id !== folderId)
        : [...prev, folderId]
    );
  };

  const handleThemeSwitch = (nextTheme: TeamInspectorTheme) => {
    if (controlledTheme === undefined) {
      setInternalTheme(nextTheme);
    }
    onThemeChange?.(nextTheme);
  };

  const handleCreateMember = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = newMemberName.trim();
    const trimmedEmail = newMemberEmail.trim();
    if (!trimmedName || !trimmedEmail) return;
    const initials = trimmedName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");
    const created: TeamInspectorMember = {
      id: `${trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      initials: initials || "TM",
      role: "Contributor",
    };
    setMembers((prev) => [created, ...prev]);
    setActiveMemberId(created.id);
    setNewMemberName("");
    setNewMemberEmail("");
    setAddingMember(false);
    onAddMember?.(created);
  };

  const renderWorkspacePanelBody = (scopeId: string) => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between gap-2 pb-4">
          <div className="flex items-center gap-2.5 px-2">
            <BrandVectorMark />
            <span className="text-base font-bold tracking-tight leading-normal text-foreground">
              {brandName}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (mobilePanel === "workspace") {
                setMobilePanel("none");
              } else {
                setWorkspaceOpen(false);
              }
            }}
            aria-label="Collapse workspace sidebar"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <PanelLeftClose className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeNavId === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleNavSelect(item)}
                className={cn(
                  "relative flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  isActive
                    ? "font-medium text-foreground"
                    : "font-normal text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${baseId}-${scopeId}-workspace-active`}
                    transition={SPRING_TRANSITION}
                    className="absolute inset-0 rounded-xl bg-muted"
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  {renderNavIcon(item.icon)}
                  <span>{item.label}</span>
                </span>
                {typeof item.count === "number" && (
                  <span className="relative z-10 inline-flex min-w-6 items-center justify-center rounded-full bg-background px-2 py-0.5 text-sm font-medium leading-normal text-muted-foreground border border-border">
                    {item.count}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>

        <div className="mt-4 border-t border-border pt-4">
          <button
            type="button"
            onClick={() => setFoldersOpen((prev) => !prev)}
            aria-expanded={foldersOpen}
            className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-accent/60 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {foldersOpen ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" strokeWidth={2} />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" strokeWidth={2} />
            )}
            <span>Folders</span>
          </button>

          <AnimatePresence initial={false}>
            {foldersOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden pl-3 pt-1"
              >
                {folders.map((folder) => {
                  const isFolderOpen = expandedFolderIds.includes(folder.id);
                  return (
                    <div key={folder.id} className="space-y-1">
                      <motion.button
                        type="button"
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => toggleFolderId(folder.id)}
                        aria-expanded={isFolderOpen}
                        className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-normal leading-normal text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                      >
                        {isFolderOpen ? (
                          <ChevronDown className="h-4 w-4 shrink-0" strokeWidth={2} />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0" strokeWidth={2} />
                        )}
                        <Folder className="h-4 w-4 shrink-0" strokeWidth={2} />
                        <span className="truncate">{folder.label}</span>
                      </motion.button>

                      <AnimatePresence initial={false}>
                        {isFolderOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.18 }}
                            className="ml-6 space-y-1 overflow-hidden border-l border-border pl-3"
                          >
                            {folder.children.map((child) => {
                              const isChildActive = activeFolderChildId === child.id;
                              return (
                                <button
                                  key={child.id}
                                  type="button"
                                  onClick={() => setActiveFolderChildId(child.id)}
                                  className={cn(
                                    "flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                                    isChildActive
                                      ? "bg-accent font-medium text-accent-foreground"
                                      : "font-normal text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                                  )}
                                >
                                  <span className="truncate">{child.label}</span>
                                </button>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <div
          role="group"
          aria-label="Theme mode"
          className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-muted p-1"
        >
          {(["light", "dark"] as const).map((mode) => {
            const selected = activeTheme === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => handleThemeSwitch(mode)}
                aria-pressed={selected}
                className={cn(
                  "relative flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted",
                  selected
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {selected && (
                  <motion.span
                    layoutId={`${baseId}-${scopeId}-theme-pill`}
                    transition={SPRING_TRANSITION}
                    className="absolute inset-0 rounded-lg bg-card shadow-sm"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  {mode === "light" ? (
                    <Sun className="h-4 w-4" strokeWidth={2} />
                  ) : (
                    <Moon className="h-4 w-4" strokeWidth={2} />
                  )}
                  <span className="capitalize">{mode}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative border-t border-border pt-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold leading-normal text-primary-foreground">
                {user.initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium leading-normal text-foreground">
                  {user.name}
                </p>
                <p className="truncate text-sm font-normal leading-normal text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-label="Open profile options"
              aria-expanded={profileMenuOpen}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <MoreVertical className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {profileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.16 }}
                className="absolute bottom-16 right-0 z-30 w-52 rounded-xl border border-border bg-popover p-1.5 shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen(false)}
                  className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-normal leading-normal text-popover-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover"
                >
                  <SlidersHorizontal className="h-4 w-4" strokeWidth={2} />
                  <span>Workspace settings</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );

  const renderInspectorPanelBody = (scopeId: string) => (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-start justify-between gap-2 pb-4">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold leading-normal text-foreground">
              {projectTitle}
            </h2>
            <a
              href={projectHref}
              className="mt-0.5 inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-normal leading-normal text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <span className="truncate">{projectDomainLabel}</span>
              <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={2} />
            </a>
          </div>
          {mobilePanel === "inspector" && (
            <button
              type="button"
              onClick={() => setMobilePanel("none")}
              aria-label="Close project inspector"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          )}
        </div>

        <div className="relative mb-3">
          <Search
            className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted-foreground"
            strokeWidth={2}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search"
            aria-label="Search project views and team members"
            className="min-h-11 w-full rounded-xl border border-input bg-muted/50 pl-9 pr-9 text-sm font-normal leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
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

        <nav aria-label="Project views" className="space-y-1">
          {filteredInspectorItems.map((item) => {
            const isActive = activeInspectorId === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleInspectorSelect(item)}
                className={cn(
                  "relative flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  isActive
                    ? "font-medium text-foreground"
                    : "font-normal text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${baseId}-${scopeId}-inspector-active`}
                    transition={SPRING_TRANSITION}
                    className="absolute inset-0 rounded-xl bg-muted"
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  {renderNavIcon(item.icon)}
                  <span>{item.label}</span>
                </span>
                {typeof item.count === "number" && (
                  <span className="relative z-10 inline-flex min-w-6 items-center justify-center rounded-full bg-background px-2 py-0.5 text-sm font-medium leading-normal text-muted-foreground border border-border">
                    {item.count}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 border-t border-border pt-4">
        <div className="mb-2 flex items-center justify-between gap-2 px-1">
          <span className="text-sm font-medium leading-normal text-foreground">
            Project settings
          </span>
          <button
            type="button"
            onClick={() => setAddingMember((prev) => !prev)}
            aria-label="Add project team member"
            aria-expanded={addingMember}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {addingMember && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleCreateMember}
              className="mb-3 space-y-2 overflow-hidden rounded-xl border border-border bg-muted/40 p-3"
            >
              <input
                type="text"
                value={newMemberName}
                onChange={(event) => setNewMemberName(event.target.value)}
                placeholder="Member name"
                aria-label="New member name"
                className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              />
              <input
                type="email"
                value={newMemberEmail}
                onChange={(event) => setNewMemberEmail(event.target.value)}
                placeholder="member@vastds.app"
                aria-label="New member email"
                className="min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddingMember(false)}
                  className="min-h-11 rounded-lg px-3 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-11 rounded-lg bg-primary px-3 text-sm font-medium leading-normal text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  Add
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="space-y-1">
          {filteredMembers.length === 0 ? (
            <p className="px-2 py-3 text-sm font-normal leading-normal text-muted-foreground">
              No matching team members.
            </p>
          ) : (
            filteredMembers.map((member) => {
              const isSelected = activeMemberId === member.id;
              return (
                <motion.button
                  key={member.id}
                  type="button"
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleMemberSelect(member)}
                  className={cn(
                    "relative flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-2 py-1.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                    isSelected
                      ? "bg-muted text-foreground"
                      : "text-foreground hover:bg-accent/60"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold leading-normal text-secondary-foreground">
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium leading-normal text-foreground">
                        {member.name}
                      </p>
                      <p className="truncate text-sm font-normal leading-normal text-muted-foreground">
                        {member.email}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                    strokeWidth={2}
                  />
                </motion.button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Design system workspace and project team inspector"
        className={cn("w-full max-w-full font-sans", className)}
      >
        {/* Mobile controls bar for 320px-1023px viewports */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3 shadow-sm lg:hidden">
          <button
            type="button"
            onClick={() => setMobilePanel("workspace")}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-3 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Menu className="h-4 w-4" strokeWidth={2} />
            <span>{brandName}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobilePanel("inspector")}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-3 text-sm font-medium leading-normal text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Users className="h-4 w-4" strokeWidth={2} />
            <span>{projectTitle}</span>
          </button>
        </div>

        {/* Mobile slide-over drawer */}
        <AnimatePresence initial={false}>
          {mobilePanel !== "none" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex lg:hidden"
            >
              <button
                type="button"
                aria-label="Dismiss navigation drawer"
                onClick={() => setMobilePanel("none")}
                className="fixed inset-0 bg-foreground/20 backdrop-blur-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
              <motion.div
                initial={{ x: -24, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -24, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="relative z-10 h-full w-80 max-w-full overflow-y-auto border-r border-border bg-card shadow-lg"
              >
                {mobilePanel === "workspace"
                  ? renderWorkspacePanelBody("mobile")
                  : renderInspectorPanelBody("mobile")}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop multi-rail composition */}
        <div className="hidden lg:flex lg:items-stretch lg:justify-center lg:gap-16">
          {/* Slim Icon Rail with hover/focus floating tooltip */}
          <aside
            aria-label="Quick icon rail"
            className="relative flex w-16 shrink-0 flex-col items-center justify-between rounded-2xl border border-border bg-card py-4 shadow-sm"
          >
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setWorkspaceOpen((prev) => !prev)}
                aria-label={
                  workspaceOpen
                    ? "Collapse workspace panel"
                    : "Expand workspace panel"
                }
                aria-expanded={workspaceOpen}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                {workspaceOpen ? (
                  <PanelLeftClose className="h-4 w-4" strokeWidth={2} />
                ) : (
                  <PanelLeftOpen className="h-4 w-4" strokeWidth={2} />
                )}
              </button>

              <div className="my-1 h-px w-8 bg-border" />

              {navItems.map((item) => {
                const isActive = activeNavId === item.id;
                const showTooltip = hoveredRailId === item.id;
                return (
                  <div
                    key={item.id}
                    className="relative flex items-center"
                    onMouseEnter={() => setHoveredRailId(item.id)}
                    onMouseLeave={() => setHoveredRailId(null)}
                  >
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleNavSelect(item)}
                      onFocus={() => setHoveredRailId(item.id)}
                      onBlur={() => setHoveredRailId(null)}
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
                          className="absolute inset-0 rounded-xl bg-muted"
                        />
                      )}
                      <span className="relative z-10">
                        {renderNavIcon(item.icon)}
                      </span>
                    </motion.button>

                    <AnimatePresence initial={false}>
                      {showTooltip && (
                        <motion.div
                          initial={{ opacity: 0, x: -4 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -4 }}
                          transition={{ duration: 0.15 }}
                          role="tooltip"
                          className="pointer-events-none absolute left-14 z-30 whitespace-nowrap rounded-xl border border-border bg-popover px-3 py-1.5 text-sm font-medium leading-normal text-popover-foreground shadow-md"
                        >
                          {item.label}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setWorkspaceOpen(true)}
              aria-label={`Open profile for ${user.name}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-primary text-sm font-semibold leading-normal text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {user.initials}
            </button>
          </aside>

          {/* Dual Expanded Workspace Panel + Project Inspector Drawer */}
          <div className="flex overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <AnimatePresence initial={false}>
              {workspaceOpen && (
                <motion.aside
                  key="workspace-panel"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 256, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  aria-label="Workspace panel"
                  className="shrink-0 overflow-hidden border-r border-border"
                >
                  <div className="h-full w-64">
                    {renderWorkspacePanelBody("desktop")}
                  </div>
                </motion.aside>
              )}
            </AnimatePresence>

            <AnimatePresence initial={false}>
              {inspectorOpen && (
                <motion.aside
                  key="inspector-drawer"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 288, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  aria-label="Project team inspector"
                  className="shrink-0 overflow-hidden bg-muted/20"
                >
                  <div className="h-full w-72">
                    {renderInspectorPanelBody("desktop")}
                  </div>
                </motion.aside>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default TeamInspectorSidebar;
