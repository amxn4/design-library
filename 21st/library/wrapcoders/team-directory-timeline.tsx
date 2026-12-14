"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Filter,
  FolderKanban,
  GripVertical,
  Home,
  Layers,
  LayoutGrid,
  List,
  Menu,
  PanelLeftClose,
  Plus,
  Search,
  Settings,
  Sparkles,
  UserPlus,
  Users,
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
 * Employment status for a team member.
 */
export type TeamMemberStatus = "Remote" | "Active" | "Part-time";

/**
 * Supported icon keys for sidebar navigation items.
 */
export type TeamNavIconKey =
  | "home"
  | "tasks"
  | "calendar"
  | "teams"
  | "docs"
  | "automations"
  | "reporting"
  | "project"
  | "settings"
  | "releases"
  | "app";

/**
 * Primary workspace view tabs in the header.
 */
export type TeamWorkspaceTabId = "department" | "overview" | "tasks";

/**
 * Timeline granularity options.
 */
export type TimelineScale = "Day" | "Week" | "Month" | "Year";

/**
 * Sidebar navigation entry.
 */
export interface TeamSidebarItem {
  /** Unique navigation item ID. */
  id: string;
  /** Visible item label. */
  label: string;
  /** Icon key for rendering a Lucide icon. */
  icon: TeamNavIconKey;
  /** Optional tone index for project badge styling. */
  tone?: "primary" | "secondary" | "accent" | "destructive";
}

/**
 * Individual team member record displayed in cards or list rows.
 */
export interface TeamMember {
  /** Unique member ID. */
  id: string;
  /** Full name of the member. */
  name: string;
  /** Role or job title. */
  role: string;
  /** Department name. */
  department: string;
  /** Formatted joining date string. */
  joiningDate: string;
  /** Work email address. */
  email: string;
  /** Formatted phone number. */
  phone: string;
  /** Current employment or location status. */
  status: TeamMemberStatus;
  /** Two-letter initials for the avatar badge. */
  initials: string;
}

/**
 * Scheduled allocation block on the hourly timeline.
 */
export interface TimelineAllocation {
  /** Unique allocation block ID. */
  id: string;
  /** Workstream row label (for example "Research" or "Wireframe"). */
  row: string;
  /** Start slot from 1 to 12 (1 = 10 AM, 12 = 9 PM). */
  startCol: number;
  /** Number of hourly columns spanned (1 to 12). */
  spanCols: number;
  /** Duration summary label shown inside the block. */
  durationLabel: string;
  /** Short initials of assigned team members. */
  assignees: string[];
  /** Optional scale bucket this block belongs to. */
  scale?: TimelineScale;
}

/**
 * Workspace owner summary displayed at the top of the sidebar.
 */
export interface TeamWorkspaceProfile {
  /** Owner display name. */
  name: string;
  /** Organization or company name. */
  organization: string;
  /** Two-letter initials for the profile badge. */
  initials: string;
}

/**
 * Props for the TeamDirectoryTimeline component.
 */
export interface TeamDirectoryTimelineProps {
  /** Workspace profile shown at the top of the sidebar. */
  profile?: TeamWorkspaceProfile;
  /** Page heading in the main header. */
  title?: string;
  /** Essentials navigation items in the sidebar. */
  essentialItems?: TeamSidebarItem[];
  /** Project links in the sidebar. */
  projectItems?: TeamSidebarItem[];
  /** Initial active sidebar item ID. */
  defaultActiveNavId?: string;
  /** Initial active main tab. */
  defaultActiveTab?: TeamWorkspaceTabId;
  /** Initial list of team members. */
  members?: TeamMember[];
  /** Initial timeline allocation blocks. */
  allocations?: TimelineAllocation[];
  /** Initial date label shown above the timeline. */
  initialDateLabel?: string;
  /** Callback fired when a team member is selected. */
  onSelectMember?: (member: TeamMember) => void;
  /** Callback fired when a new member is created via the inline drawer. */
  onCreateMember?: (member: TeamMember) => void;
  /** Callback fired when a timeline block is selected. */
  onSelectAllocation?: (allocation: TimelineAllocation) => void;
  /** Optional extra classes on the outer shell. */
  className?: string;
}

const DEFAULT_PROFILE: TeamWorkspaceProfile = {
  name: "Courtney Henry",
  organization: "Northstar Studio",
  initials: "CH",
};

const DEFAULT_ESSENTIALS: TeamSidebarItem[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "tasks", label: "Tasks", icon: "tasks" },
  { id: "calendar", label: "Calendar", icon: "calendar" },
  { id: "teams", label: "Teams", icon: "teams" },
  { id: "docs", label: "Docs", icon: "docs" },
  { id: "automations", label: "Automations", icon: "automations" },
  { id: "reporting", label: "Reporting", icon: "reporting" },
];

const DEFAULT_PROJECTS: TeamSidebarItem[] = [
  { id: "atlas-crm", label: "Atlas CRM Revamp", icon: "project", tone: "primary" },
  { id: "nimbus-dash", label: "Nimbus Dashboard", icon: "project", tone: "accent" },
  { id: "orion-api", label: "Orion API Gateway", icon: "project", tone: "secondary" },
  { id: "helio-task", label: "Helio Task System", icon: "project", tone: "destructive" },
];

const DEFAULT_SUPPORT: TeamSidebarItem[] = [
  { id: "settings", label: "Settings", icon: "settings" },
  { id: "releases", label: "Releases", icon: "releases" },
];

const DEFAULT_APPS: TeamSidebarItem[] = [
  { id: "trello", label: "Trello", icon: "app", tone: "primary" },
  { id: "figma", label: "Figma", icon: "app", tone: "accent" },
];

const DEFAULT_MEMBERS: TeamMember[] = [
  {
    id: "m-esther",
    name: "Esther Howard",
    role: "UI Designer",
    department: "Product",
    joiningDate: "Feb 28, 2018",
    email: "binhan628@gmail.com",
    phone: "(209) 555-0104",
    status: "Remote",
    initials: "EH",
  },
  {
    id: "m-jacob",
    name: "Jacob Jones",
    role: "Chief Operating Officer",
    department: "Engineering",
    joiningDate: "Dec 2, 2018",
    email: "vuhaithuongnute@gmail.com",
    phone: "(405) 555-0128",
    status: "Active",
    initials: "JJ",
  },
  {
    id: "m-bessie",
    name: "Bessie Cooper",
    role: "Project Lead",
    department: "HR",
    joiningDate: "May 20, 2015",
    email: "manhhachkt08@gmail.com",
    phone: "(205) 555-0100",
    status: "Part-time",
    initials: "BC",
  },
  {
    id: "m-annette",
    name: "Annette Black",
    role: "Process Manager",
    department: "Operations",
    joiningDate: "Oct 31, 2017",
    email: "thuhang.nute@gmail.com",
    phone: "(671) 555-0110",
    status: "Remote",
    initials: "AB",
  },
  {
    id: "m-brooklyn",
    name: "Brooklyn Simmons",
    role: "Vice President",
    department: "Operations",
    joiningDate: "Mar 13, 2014",
    email: "nvt.isst.nute@gmail.com",
    phone: "(505) 555-0125",
    status: "Active",
    initials: "BS",
  },
  {
    id: "m-jerome",
    name: "Jerome Bell",
    role: "Executive",
    department: "Maintenance",
    joiningDate: "Oct 30, 2017",
    email: "danghoang87hl@gmail.com",
    phone: "(603) 555-0123",
    status: "Part-time",
    initials: "JB",
  },
  {
    id: "m-marvin",
    name: "Marvin McKinney",
    role: "Hiring Manager",
    department: "HSEQ",
    joiningDate: "Dec 29, 2012",
    email: "tienlapspktnd@gmail.com",
    phone: "(629) 555-0129",
    status: "Active",
    initials: "MM",
  },
  {
    id: "m-dianne",
    name: "Dianne Russell",
    role: "UX Engineer",
    department: "IT",
    joiningDate: "Mar 6, 2018",
    email: "tranthuy.nute@gmail.com",
    phone: "(704) 555-0127",
    status: "Part-time",
    initials: "DR",
  },
];

const DEFAULT_ALLOCATIONS: TimelineAllocation[] = [
  {
    id: "a-research",
    row: "Research",
    startCol: 1,
    spanCols: 4,
    durationLabel: "About 4 hours",
    assignees: ["EH", "JJ", "BC"],
    scale: "Day",
  },
  {
    id: "a-wireframe-am",
    row: "Wireframe",
    startCol: 2,
    spanCols: 4,
    durationLabel: "About 3 hours",
    assignees: ["EH", "AB"],
    scale: "Day",
  },
  {
    id: "a-wireframe-pm",
    row: "Wireframe",
    startCol: 7,
    spanCols: 5,
    durationLabel: "About 6 hours",
    assignees: ["BC", "BS", "DR", "MM"],
    scale: "Day",
  },
  {
    id: "a-ui-design",
    row: "UI Design",
    startCol: 3,
    spanCols: 4,
    durationLabel: "About 3 hours",
    assignees: ["EH", "DR"],
    scale: "Day",
  },
  {
    id: "a-testing-mid",
    row: "Usability Testing",
    startCol: 4,
    spanCols: 4,
    durationLabel: "About 4 hours",
    assignees: ["JJ", "JB", "AB"],
    scale: "Day",
  },
  {
    id: "a-testing-eve",
    row: "Usability Testing",
    startCol: 9,
    spanCols: 4,
    durationLabel: "About 3 hours",
    assignees: ["MM", "BS"],
    scale: "Day",
  },
];

const TIMELINE_HOURS = [
  "10 AM",
  "11 AM",
  "12 PM",
  "1 PM",
  "2 PM",
  "3 PM",
  "4 PM",
  "5 PM",
  "6 PM",
  "7 PM",
  "8 PM",
  "9 PM",
];

const TIMELINE_ROWS = ["Research", "Wireframe", "UI Design", "Usability Testing"];

const COL_START_CLASSES: Record<number, string> = {
  1: "col-start-1",
  2: "col-start-2",
  3: "col-start-3",
  4: "col-start-4",
  5: "col-start-5",
  6: "col-start-6",
  7: "col-start-7",
  8: "col-start-8",
  9: "col-start-9",
  10: "col-start-10",
  11: "col-start-11",
  12: "col-start-12",
};

const COL_SPAN_CLASSES: Record<number, string> = {
  1: "col-span-1",
  2: "col-span-2",
  3: "col-span-3",
  4: "col-span-4",
  5: "col-span-5",
  6: "col-span-6",
  7: "col-span-7",
  8: "col-span-8",
  9: "col-span-9",
  10: "col-span-10",
  11: "col-span-11",
  12: "col-span-12",
};

const DATE_PRESETS = [
  "December 11, 2024",
  "December 12, 2024",
  "December 13, 2024",
  "December 14, 2024",
];

const STATUS_FILTERS: Array<"All" | TeamMemberStatus> = [
  "All",
  "Active",
  "Remote",
  "Part-time",
];

const STATUS_BADGE_STYLES: Record<TeamMemberStatus, string> = {
  Remote: "border-border bg-accent text-accent-foreground",
  Active: "border-primary/30 bg-primary/15 text-foreground",
  "Part-time": "border-border bg-secondary text-secondary-foreground",
};

const AVATAR_TONES = [
  "bg-primary/15 text-primary border-primary/20",
  "bg-secondary text-secondary-foreground border-border",
  "bg-accent text-accent-foreground border-border",
  "bg-muted text-foreground border-border",
  "bg-destructive/20 text-foreground border-destructive/40",
];

function renderNavIcon(icon: TeamNavIconKey) {
  switch (icon) {
    case "home":
      return <Home className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "tasks":
      return <CheckSquare className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "calendar":
      return <Calendar className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "teams":
      return <Users className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "docs":
      return <FileText className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "automations":
      return <Workflow className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "reporting":
      return <BarChart3 className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "project":
      return <FolderKanban className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "settings":
      return <Settings className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "releases":
      return <Sparkles className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "app":
      return <Layers className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

function getInitialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Team directory and hourly allocation timeline workspace.
 * Combines a collapsible workspace sidebar, searchable member cards,
 * department groupings, and an interactive daily allocation schedule.
 */
export function TeamDirectoryTimeline({
  profile = DEFAULT_PROFILE,
  title = "Teams",
  essentialItems = DEFAULT_ESSENTIALS,
  projectItems = DEFAULT_PROJECTS,
  defaultActiveNavId = "teams",
  defaultActiveTab = "overview",
  members: initialMembers = DEFAULT_MEMBERS,
  allocations: initialAllocations = DEFAULT_ALLOCATIONS,
  initialDateLabel = "December 12, 2024",
  onSelectMember,
  onCreateMember,
  onSelectAllocation,
  className,
}: TeamDirectoryTimelineProps) {
  const instanceId = useId();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState(defaultActiveNavId);
  const [activeTab, setActiveTab] = useState<TeamWorkspaceTabId>(defaultActiveTab);
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [memberSearch, setMemberSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | TeamMemberStatus>("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [projectsExpanded, setProjectsExpanded] = useState(true);
  const [managementExpanded, setManagementExpanded] = useState(false);
  const [supportExpanded, setSupportExpanded] = useState(true);
  const [appsExpanded, setAppsExpanded] = useState(true);

  const [members, setMembers] = useState<TeamMember[]>(initialMembers);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("");
  const [newMemberDept, setNewMemberDept] = useState("Product");
  const [newMemberStatus, setNewMemberStatus] = useState<TeamMemberStatus>("Active");
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const [timelineScale, setTimelineScale] = useState<TimelineScale>("Day");
  const [dateIndex, setDateIndex] = useState(() => {
    const idx = DATE_PRESETS.indexOf(initialDateLabel);
    return idx >= 0 ? idx : 1;
  });
  const [selectedAllocationId, setSelectedAllocationId] = useState<string | null>(null);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileNavOpen]);

  const filteredEssentials = useMemo(() => {
    const query = sidebarSearch.trim().toLowerCase();
    if (!query) return essentialItems;
    return essentialItems.filter((item) => item.label.toLowerCase().includes(query));
  }, [essentialItems, sidebarSearch]);

  const filteredProjects = useMemo(() => {
    const query = sidebarSearch.trim().toLowerCase();
    if (!query) return projectItems;
    return projectItems.filter((item) => item.label.toLowerCase().includes(query));
  }, [projectItems, sidebarSearch]);

  const filteredMembers = useMemo(() => {
    const query = memberSearch.trim().toLowerCase();
    return members.filter((member) => {
      const matchesStatus = statusFilter === "All" || member.status === statusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        member.name.toLowerCase().includes(query) ||
        member.role.toLowerCase().includes(query) ||
        member.department.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query)
      );
    });
  }, [members, memberSearch, statusFilter]);

  const groupedByDepartment = useMemo(() => {
    const groups: Record<string, TeamMember[]> = {};
    for (const member of filteredMembers) {
      if (!groups[member.department]) {
        groups[member.department] = [];
      }
      groups[member.department].push(member);
    }
    return Object.entries(groups);
  }, [filteredMembers]);

  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedMemberId) ?? null,
    [members, selectedMemberId]
  );

  const selectedAllocation = useMemo(
    () => initialAllocations.find((a) => a.id === selectedAllocationId) ?? null,
    [initialAllocations, selectedAllocationId]
  );

  const activeDateLabel =
    timelineScale === "Day"
      ? DATE_PRESETS[dateIndex]
      : timelineScale === "Week"
        ? "Week of Dec 9 - 15, 2024"
        : timelineScale === "Month"
          ? "December 2024"
          : "FY 2024";

  function handleSelectMember(member: TeamMember) {
    setSelectedMemberId((prev) => (prev === member.id ? null : member.id));
    onSelectMember?.(member);
  }

  function handleAddMemberSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmedName = newMemberName.trim();
    if (!trimmedName) return;

    const created: TeamMember = {
      id: `m-${Date.now()}`,
      name: trimmedName,
      role: newMemberRole.trim() || "Product Specialist",
      department: newMemberDept.trim() || "Product",
      joiningDate: "December 12, 2024",
      email: `${trimmedName.toLowerCase().replace(/\s+/g, ".")}@northstar.io`,
      phone: "(415) 555-0192",
      status: newMemberStatus,
      initials: getInitialsFromName(trimmedName),
    };

    setMembers((prev) => [created, ...prev]);
    onCreateMember?.(created);
    setNewMemberName("");
    setNewMemberRole("");
    setComposerOpen(false);
    setActionNotice(`Added ${created.name} to ${created.department}`);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-4 p-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3 shadow-sm">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
              {profile.initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-normal text-foreground">
                {profile.name}
              </p>
              <p className="truncate text-sm leading-normal text-muted-foreground">
                {profile.organization}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close workspace navigation"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <PanelLeftClose className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={2}
            aria-hidden="true"
          />
          <input
            type="search"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="Search workspace"
            aria-label="Search workspace navigation"
            className="min-h-11 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          />
        </div>

        <div>
          <p className="px-2 pb-1 text-sm font-medium leading-normal text-muted-foreground">
            Essentials
          </p>
          <nav aria-label="Essentials" className="space-y-1">
            {filteredEssentials.map((item) => {
              const isActive = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNavId(item.id);
                    setMobileNavOpen(false);
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={`${instanceId}-nav-pill`}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl border border-border bg-card shadow-sm"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    {renderNavIcon(item.icon)}
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-border pt-3">
          <div className="flex items-center justify-between px-2">
            <button
              type="button"
              onClick={() => setProjectsExpanded((prev) => !prev)}
              aria-expanded={projectsExpanded}
              className="flex min-h-11 items-center gap-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  !projectsExpanded && "-rotate-90"
                )}
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>Projects</span>
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActionNotice("Project creator ready")}
                aria-label="Add project"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <GripVertical
                className="h-4 w-4 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
            </div>
          </div>

          <AnimatePresence initial={false}>
            {projectsExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-1 overflow-hidden"
              >
                {filteredProjects.map((project) => {
                  const isActive = activeNavId === project.id;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => {
                        setActiveNavId(project.id);
                        setMobileNavOpen(false);
                      }}
                      className={cn(
                        "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isActive
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-sm font-semibold",
                          project.tone === "primary" && "border-primary/30 bg-primary/15 text-primary",
                          project.tone === "accent" && "border-border bg-accent text-accent-foreground",
                          project.tone === "secondary" && "border-border bg-secondary text-secondary-foreground",
                          project.tone === "destructive" && "border-destructive/40 bg-destructive/20 text-foreground"
                        )}
                      >
                        {project.label.slice(0, 1)}
                      </span>
                      <span className="truncate">{project.label}</span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="border-t border-border pt-2">
          <button
            type="button"
            onClick={() => setManagementExpanded((prev) => !prev)}
            aria-expanded={managementExpanded}
            className="flex min-h-11 w-full items-center justify-between px-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="flex items-center gap-2">
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  !managementExpanded && "-rotate-90"
                )}
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>Management</span>
            </span>
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
          <AnimatePresence initial={false}>
            {managementExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-1 overflow-hidden pl-2"
              >
                <button
                  type="button"
                  onClick={() => setActiveNavId("capacity")}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Briefcase className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Capacity Plan</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="border-t border-border pt-2">
          <button
            type="button"
            onClick={() => setSupportExpanded((prev) => !prev)}
            aria-expanded={supportExpanded}
            className="flex min-h-11 w-full items-center justify-between px-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="flex items-center gap-2">
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  !supportExpanded && "-rotate-90"
                )}
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>Support</span>
            </span>
          </button>
          <AnimatePresence initial={false}>
            {supportExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-1 overflow-hidden"
              >
                {DEFAULT_SUPPORT.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNavId(item.id)}
                    className={cn(
                      "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      activeNavId === item.id
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    {renderNavIcon(item.icon)}
                    <span>{item.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="border-t border-border pt-2">
          <button
            type="button"
            onClick={() => setAppsExpanded((prev) => !prev)}
            aria-expanded={appsExpanded}
            className="flex min-h-11 w-full items-center justify-between px-2 text-sm font-medium leading-normal text-muted-foreground transition-colors hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="flex items-center gap-2">
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  !appsExpanded && "-rotate-90"
                )}
                strokeWidth={2}
                aria-hidden="true"
              />
              <span>Apps</span>
            </span>
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
          <AnimatePresence initial={false}>
            {appsExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-1 overflow-hidden"
              >
                {DEFAULT_APPS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNavId(item.id)}
                    className={cn(
                      "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      activeNavId === item.id
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    {renderNavIcon(item.icon)}
                    <span>{item.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "w-full rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3 lg:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
              {profile.initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{profile.name}</p>
              <p className="truncate text-sm text-muted-foreground">{title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open workspace navigation"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <AnimatePresence>
          {mobileNavOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileNavOpen(false)}
                className="fixed inset-0 bg-foreground/30 backdrop-blur-sm"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 340, damping: 32 }}
                aria-label="Mobile workspace sidebar"
                className="relative z-10 h-full w-72 max-w-full overflow-y-auto border-r border-border bg-muted/95"
              >
                {sidebarContent}
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <aside
            aria-label="Workspace navigation"
            className="hidden border-r border-border bg-muted/40 lg:col-span-3 lg:block"
          >
            {sidebarContent}
          </aside>

          <section className="min-w-0 p-4 sm:p-6 lg:col-span-9">
            <div className="flex flex-col gap-4 border-b border-border pb-4">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-medium leading-normal text-muted-foreground">
                    {title}
                  </p>
                  <h2 className="text-2xl font-bold leading-normal tracking-tight text-foreground sm:text-3xl">
                    {title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setComposerOpen((prev) => !prev)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <UserPlus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>New Member</span>
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => setActionNotice("Project modal shortcut triggered")}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <FolderKanban className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>New Project</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActionNotice("Task draft opened in All tasks")}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <CheckSquare className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>New Task</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "department", label: "Department Board", icon: "project" as const },
                    { id: "overview", label: "Team Overview", icon: "teams" as const },
                    { id: "tasks", label: "All tasks", icon: "tasks" as const },
                  ] as const
                ).map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "relative flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                      )}
                    >
                      {renderNavIcon(tab.icon)}
                      <span>{tab.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId={`${instanceId}-header-tab`}
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence>
              {composerOpen && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleAddMemberSubmit}
                  className="mt-4 overflow-hidden rounded-2xl border border-border bg-muted/40 p-4"
                >
                  <div className="flex items-center justify-between gap-2 pb-3">
                    <p className="text-base font-semibold text-foreground">
                      Add team member
                    </p>
                    <button
                      type="button"
                      onClick={() => setComposerOpen(false)}
                      aria-label="Close new member form"
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <input
                      type="text"
                      required
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      placeholder="Full name"
                      aria-label="Member full name"
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                    <input
                      type="text"
                      value={newMemberRole}
                      onChange={(e) => setNewMemberRole(e.target.value)}
                      placeholder="Role (e.g. Product Designer)"
                      aria-label="Member role"
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                    <input
                      type="text"
                      value={newMemberDept}
                      onChange={(e) => setNewMemberDept(e.target.value)}
                      placeholder="Department"
                      aria-label="Member department"
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                    <div className="flex gap-2">
                      <select
                        value={newMemberStatus}
                        onChange={(e) => setNewMemberStatus(e.target.value as TeamMemberStatus)}
                        aria-label="Member status"
                        className="min-h-11 flex-1 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <option value="Active">Active</option>
                        <option value="Remote">Remote</option>
                        <option value="Part-time">Part-time</option>
                      </select>
                      <button
                        type="submit"
                        className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {actionNotice && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-border bg-muted/50 px-4 py-2 text-sm text-foreground">
                <span>{actionNotice}</span>
                <button
                  type="button"
                  onClick={() => setActionNotice(null)}
                  aria-label="Dismiss notification"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="mt-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold leading-normal text-foreground">
                  Members
                </h3>
                <span className="rounded-full border border-border bg-muted px-3 py-1 text-sm font-medium text-muted-foreground">
                  {filteredMembers.length}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:flex-initial">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    placeholder="Search members"
                    aria-label="Search members"
                    className="min-h-11 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground sm:w-56 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setFilterOpen((prev) => !prev)}
                  aria-expanded={filterOpen}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    statusFilter !== "All"
                      ? "border-primary/40 bg-primary/10 text-foreground"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  )}
                >
                  <Filter className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>{statusFilter === "All" ? "Filter" : statusFilter}</span>
                </button>

                <div className="flex items-center rounded-xl border border-border bg-muted/40 p-1">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    aria-pressed={viewMode === "grid"}
                    className={cn(
                      "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      viewMode === "grid"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <LayoutGrid className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    aria-pressed={viewMode === "list"}
                    className={cn(
                      "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      viewMode === "list"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <List className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {filterOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 flex flex-wrap items-center gap-2 overflow-hidden"
                >
                  {STATUS_FILTERS.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={cn(
                        "min-h-11 rounded-full border px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        statusFilter === status
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      {status}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {activeTab === "tasks" ? (
              <div className="mt-4 space-y-2">
                {initialAllocations.map((allocation) => (
                  <div
                    key={allocation.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background p-4"
                  >
                    <div>
                      <p className="text-base font-semibold text-foreground">{allocation.row}</p>
                      <p className="text-sm text-muted-foreground">{allocation.durationLabel}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {allocation.assignees.map((initials) => (
                        <span
                          key={`${allocation.id}-${initials}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-muted text-sm font-semibold text-foreground"
                        >
                          {initials}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : activeTab === "department" ? (
              <div className="mt-4 space-y-4">
                {groupedByDepartment.map(([department, deptMembers]) => (
                  <div
                    key={department}
                    className="rounded-2xl border border-border bg-muted/20 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="text-base font-semibold text-foreground">{department}</h4>
                      <span className="rounded-full border border-border bg-card px-3 py-1 text-sm font-medium text-muted-foreground">
                        {deptMembers.length}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {deptMembers.map((member, index) => (
                        <MemberCard
                          key={member.id}
                          member={member}
                          toneIndex={index}
                          selected={selectedMemberId === member.id}
                          onSelect={handleSelectMember}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className={cn(
                  "mt-4 grid gap-3",
                  viewMode === "grid"
                    ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
                    : "grid-cols-1"
                )}
              >
                {filteredMembers.map((member, index) =>
                  viewMode === "grid" ? (
                    <MemberCard
                      key={member.id}
                      member={member}
                      toneIndex={index}
                      selected={selectedMemberId === member.id}
                      onSelect={handleSelectMember}
                    />
                  ) : (
                    <div
                      key={member.id}
                      className={cn(
                        "flex flex-col justify-between gap-3 rounded-2xl border bg-background p-4 transition-colors sm:flex-row sm:items-center",
                        selectedMemberId === member.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={cn(
                            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-sm font-bold",
                            AVATAR_TONES[index % AVATAR_TONES.length]
                          )}
                        >
                          {member.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-base font-semibold text-foreground">
                            {member.name}
                          </p>
                          <p className="truncate text-sm text-muted-foreground">
                            {member.role} · {member.department}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={cn(
                            "rounded-full border px-3 py-1 text-sm font-medium",
                            STATUS_BADGE_STYLES[member.status]
                          )}
                        >
                          {member.status}
                        </span>
                        <span className="truncate text-sm text-muted-foreground">
                          {member.email}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSelectMember(member)}
                          aria-label={`Inspect ${member.name}`}
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )
                )}
              </div>
            )}

            <AnimatePresence>
              {selectedMember && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/10 p-4"
                >
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-foreground">
                      {selectedMember.name} — {selectedMember.role}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {selectedMember.department} · Joined {selectedMember.joiningDate} · {selectedMember.phone}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMemberId(null)}
                    aria-label="Close member details"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-6 rounded-2xl border border-border bg-background p-4">
              <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDateIndex((prev) => (prev - 1 + DATE_PRESETS.length) % DATE_PRESETS.length)
                    }
                    aria-label="Previous date"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <p className="text-base font-semibold leading-normal text-foreground">
                    {activeDateLabel}
                  </p>
                  <button
                    type="button"
                    onClick={() => setDateIndex((prev) => (prev + 1) % DATE_PRESETS.length)}
                    aria-label="Next date"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted/40 p-1">
                  {(["Day", "Week", "Month", "Year"] as const).map((scale) => {
                    const isSelected = timelineScale === scale;
                    return (
                      <button
                        key={scale}
                        type="button"
                        onClick={() => setTimelineScale(scale)}
                        className={cn(
                          "relative min-h-11 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          isSelected
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId={`${instanceId}-timeline-scale`}
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            className="absolute inset-0 rounded-lg border border-border bg-card shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{scale}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 w-full overflow-x-auto">
                <div className="min-w-max sm:min-w-full space-y-3">
                  {TIMELINE_ROWS.map((rowLabel) => {
                    const rowBlocks = initialAllocations.filter((item) => item.row === rowLabel);
                    return (
                      <div
                        key={rowLabel}
                        className="grid grid-cols-12 items-center gap-2 border-b border-border/60 pb-3 last:border-b-0"
                      >
                        <div className="col-span-3 pr-2 text-sm font-medium leading-normal text-muted-foreground sm:col-span-2">
                          {rowLabel}
                        </div>
                        <div className="col-span-9 grid grid-cols-12 gap-1 sm:col-span-10">
                          {rowBlocks.map((block) => {
                            const startClass = COL_START_CLASSES[block.startCol] ?? "col-start-1";
                            const spanClass = COL_SPAN_CLASSES[block.spanCols] ?? "col-span-3";
                            const isSelected = selectedAllocationId === block.id;
                            return (
                              <motion.button
                                key={block.id}
                                type="button"
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.99 }}
                                onClick={() => {
                                  setSelectedAllocationId((prev) =>
                                    prev === block.id ? null : block.id
                                  );
                                  onSelectAllocation?.(block);
                                }}
                                className={cn(
                                  "flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                                  startClass,
                                  spanClass,
                                  isSelected
                                    ? "border-primary bg-primary/15 text-foreground shadow-sm"
                                    : "border-border bg-card text-foreground shadow-sm hover:border-primary/40"
                                )}
                              >
                                <span className="truncate text-sm font-medium text-muted-foreground">
                                  {block.durationLabel}
                                </span>
                                <span className="flex shrink-0 -space-x-2">
                                  {block.assignees.map((initials, idx) => (
                                    <span
                                      key={`${block.id}-${initials}-${idx}`}
                                      className={cn(
                                        "inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-card text-sm font-semibold",
                                        AVATAR_TONES[idx % AVATAR_TONES.length]
                                      )}
                                    >
                                      {initials.slice(0, 1)}
                                    </span>
                                  ))}
                                </span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  <div className="grid grid-cols-12 items-center gap-2 pt-1">
                    <div className="col-span-3 sm:col-span-2" />
                    <div className="col-span-9 grid grid-cols-12 gap-1 sm:col-span-10">
                      {TIMELINE_HOURS.map((hour) => (
                        <div
                          key={hour}
                          className="text-center text-sm font-medium leading-normal text-muted-foreground"
                        >
                          {hour}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {selectedAllocation && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2 text-sm text-foreground">
                  <span>
                    Selected slot: <strong>{selectedAllocation.row}</strong> ({selectedAllocation.durationLabel})
                  </span>
                  <span className="text-muted-foreground">
                    Assigned: {selectedAllocation.assignees.join(", ")}
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </MotionConfig>
  );
}

interface MemberCardProps {
  member: TeamMember;
  toneIndex: number;
  selected: boolean;
  onSelect: (member: TeamMember) => void;
}

function MemberCard({ member, toneIndex, selected, onSelect }: MemberCardProps) {
  return (
    <motion.article
      whileHover={{ y: -2 }}
      className={cn(
        "flex flex-col justify-between gap-3 rounded-2xl border bg-background p-4 shadow-sm transition-colors",
        selected ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
      )}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-sm font-bold",
              AVATAR_TONES[toneIndex % AVATAR_TONES.length]
            )}
          >
            {member.initials}
          </div>
          <span
            className={cn(
              "rounded-full border px-3 py-1 text-sm font-medium leading-normal",
              STATUS_BADGE_STYLES[member.status]
            )}
          >
            {member.status}
          </span>
        </div>

        <div className="min-w-0">
          <h4 className="truncate text-base font-semibold leading-normal text-foreground">
            {member.name}
          </h4>
          <p className="truncate text-sm leading-normal text-muted-foreground">
            {member.role}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
          <div className="min-w-0">
            <p className="text-sm leading-normal text-muted-foreground">Department</p>
            <p className="truncate text-sm font-medium leading-normal text-foreground">
              {member.department}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-sm leading-normal text-muted-foreground">Joining</p>
            <p className="truncate text-sm font-medium leading-normal text-foreground">
              {member.joiningDate}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-end justify-between gap-2 border-t border-border pt-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm leading-normal text-foreground">{member.email}</p>
          <p className="truncate text-sm leading-normal text-muted-foreground">{member.phone}</p>
        </div>
        <button
          type="button"
          onClick={() => onSelect(member)}
          aria-label={`View details for ${member.name}`}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}
