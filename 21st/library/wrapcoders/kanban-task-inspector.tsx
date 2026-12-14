"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Edit3,
  FileText,
  Flag,
  Flame,
  FolderKanban,
  HelpCircle,
  LayoutGrid,
  ListTodo,
  Maximize2,
  Menu,
  MessageSquare,
  Minimize2,
  Paperclip,
  Plus,
  Send,
  Settings,
  Smile,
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
 * Kanban column status keys.
 */
export type KanbanColumnId = "todo" | "in-progress" | "done";

/**
 * Project view tabs in the header.
 */
export type KanbanViewTab = "overview" | "list" | "board" | "timeline" | "files";

/**
 * Inspector bottom tab keys.
 */
export type InspectorTab = "progress" | "file" | "comments";

/**
 * Semantic tone keys for task labels.
 */
export type KanbanLabelTone = "urgent" | "primary" | "neutral";

/**
 * Tag or category pill attached to a Kanban task.
 */
export interface KanbanTaskLabel {
  /** Unique label ID. */
  id: string;
  /** Visible tag text. */
  text: string;
  /** Semantic token tone. */
  tone: KanbanLabelTone;
}

/**
 * Checklist step inside a task's Progress tab.
 */
export interface KanbanSubtask {
  /** Unique subtask ID. */
  id: string;
  /** Subtask description. */
  label: string;
  /** Whether the subtask is complete. */
  completed: boolean;
}

/**
 * Threaded comment or reply inside the task inspector.
 */
export interface KanbanComment {
  /** Unique comment ID. */
  id: string;
  /** Author display name. */
  author: string;
  /** Author avatar initials. */
  initials: string;
  /** Relative timestamp text. */
  timeAgo: string;
  /** Comment body text. */
  body: string;
  /** Reaction count. */
  reactions: number;
  /** Whether the current user has reacted. */
  reacted?: boolean;
  /** Optional nested replies. */
  replies?: KanbanComment[];
}

/**
 * Kanban task card model.
 */
export interface KanbanTask {
  /** Unique task ID. */
  id: string;
  /** Column status ID. */
  columnId: KanbanColumnId;
  /** Card title. */
  title: string;
  /** Full inspector title (falls back to title if omitted). */
  inspectorTitle?: string;
  /** Category and priority labels. */
  labels: KanbanTaskLabel[];
  /** Optional short note snippet displayed on the card. */
  note?: string;
  /** Whether the card shows the geometric design system preview banner. */
  hasDesignPreview?: boolean;
  /** Short due date label on the card. */
  dueDate: string;
  /** Full due date label in the inspector. */
  fullDueDate?: string;
  /** Completed checklist count. */
  checklistDone: number;
  /** Total checklist count. */
  checklistTotal: number;
  /** Assignee initials array. */
  assignees: string[];
  /** Number of attached files. */
  attachmentCount: number;
  /** Detailed description shown in the inspector. */
  description: string;
  /** Checklist items rendered in the Progress tab. */
  subtasks: KanbanSubtask[];
  /** Threaded comments rendered in the Comments tab. */
  comments: KanbanComment[];
}

/**
 * Project entry displayed in the left sidebar tree.
 */
export interface KanbanProjectItem {
  /** Unique project ID. */
  id: string;
  /** Project name. */
  name: string;
}

/**
 * Props for KanbanTaskInspector.
 */
export interface KanbanTaskInspectorProps {
  /** Initial active project name. */
  projectName?: string;
  /** Projects displayed in the sidebar tree. */
  projects?: KanbanProjectItem[];
  /** Initial tasks across columns. */
  tasks?: KanbanTask[];
  /** Initial inspected task ID (pass null to start closed). */
  defaultInspectedTaskId?: string | null;
  /** Initial active project view tab. */
  defaultViewTab?: KanbanViewTab;
  /** Unread mentions count badge in the sidebar. */
  mentionsCount?: number;
  /** Optional additional class names for the root container. */
  className?: string;
  /** Callback fired when a task moves between columns. */
  onTaskStatusChange?: (taskId: string, nextStatus: KanbanColumnId) => void;
  /** Callback fired when a new comment is added. */
  onAddComment?: (taskId: string, comment: KanbanComment) => void;
}

const DEFAULT_PROJECTS: KanbanProjectItem[] = [
  { id: "all", name: "All project (6)" },
  { id: "nft", name: "NFT marketplace" },
  { id: "sao", name: "SAO web project" },
  { id: "uv", name: "UV charging apps" },
  { id: "crm", name: "Dashboard crm" },
  { id: "carbon", name: "Carbon tracker" },
  { id: "redesign", name: "Storefront redesign" },
];

const DEFAULT_TASKS: KanbanTask[] = [
  {
    id: "task-payment",
    columnId: "todo",
    title: "Payment method via e-commerce",
    labels: [
      { id: "l1", text: "Research", tone: "neutral" },
      { id: "l2", text: "UX", tone: "neutral" },
    ],
    dueDate: "Nov 16",
    fullDueDate: "Nov 16, 2025",
    checklistDone: 0,
    checklistTotal: 20,
    assignees: ["JC", "LZ", "DR"],
    attachmentCount: 0,
    description:
      "Evaluate card vaulting, Apple Pay, and regional bank transfer flows for checkout conversion without extra form steps.",
    subtasks: [
      { id: "st-1", label: "Audit current checkout drop-off steps", completed: false },
      { id: "st-2", label: "Draft express wallet button placement", completed: false },
    ],
    comments: [],
  },
  {
    id: "task-seo",
    columnId: "todo",
    title: "Setting up SEO for the main page",
    labels: [{ id: "l3", text: "UX Writer", tone: "neutral" }],
    note: "Note for UX Writer: check the structured metadata checklist before publishing.",
    dueDate: "Nov 20",
    fullDueDate: "Nov 20, 2025",
    checklistDone: 2,
    checklistTotal: 10,
    assignees: ["SN", "FK"],
    attachmentCount: 2,
    description:
      "Update page titles, Open Graph tags, and semantic landmark headings for the main marketing entry points.",
    subtasks: [
      { id: "st-3", label: "Confirm canonical URL tags", completed: true },
      { id: "st-4", label: "Review H1 and meta descriptions", completed: true },
    ],
    comments: [],
  },
  {
    id: "task-ux-writing",
    columnId: "todo",
    title: "Create home ux writing content",
    labels: [{ id: "l4", text: "UX Writer", tone: "neutral" }],
    dueDate: "Nov 20",
    fullDueDate: "Nov 20, 2025",
    checklistDone: 0,
    checklistTotal: 12,
    assignees: ["LZ", "DR"],
    attachmentCount: 0,
    description:
      "Write concise hero copy, onboarding microcopy, and empty-state guidance across the primary product tour.",
    subtasks: [
      { id: "st-5", label: "Draft headline variations", completed: false },
    ],
    comments: [],
  },
  {
    id: "task-button-web",
    columnId: "in-progress",
    title: "Component button web",
    inspectorTitle: "Create component button web",
    labels: [
      { id: "l5", text: "Urgent", tone: "urgent" },
      { id: "l6", text: "Design System", tone: "primary" },
      { id: "l7", text: "UI", tone: "neutral" },
    ],
    hasDesignPreview: true,
    dueDate: "Nov 30",
    fullDueDate: "Nov 30, 2025",
    checklistDone: 2,
    checklistTotal: 4,
    assignees: ["JC", "LZ"],
    attachmentCount: 1,
    description:
      "On the main page there are several banners displayed. The latest main products are displayed at the top. The need for a call to action must also be considered when it is on the top web banner. Enter the category tokens too.",
    subtasks: [
      { id: "st-6", label: "Define primary, secondary, and ghost states", completed: true },
      { id: "st-7", label: "Verify 44px touch targets on mobile", completed: true },
      { id: "st-8", label: "Document focus-visible ring tokens", completed: false },
      { id: "st-9", label: "Export token matrix to Storybook", completed: false },
    ],
    comments: [
      {
        id: "c-1",
        author: "Ji Chang-wook",
        initials: "JC",
        timeAgo: "2m ago",
        body: "Hi @Liz! I checked the results, there are some comments in the spec, can you review them now? Thanks.",
        reactions: 1,
        reacted: true,
        replies: [
          {
            id: "c-2",
            author: "Liz",
            initials: "LZ",
            timeAgo: "3s ago",
            body: "Okay noted! Reviewing the banner CTA states right now.",
            reactions: 0,
            reacted: false,
          },
        ],
      },
    ],
  },
  {
    id: "task-userflow",
    columnId: "in-progress",
    title: "Create userflow website",
    labels: [
      { id: "l8", text: "User Flow", tone: "neutral" },
      { id: "l9", text: "UX", tone: "neutral" },
    ],
    dueDate: "Nov 12",
    fullDueDate: "Nov 12, 2025",
    checklistDone: 3,
    checklistTotal: 6,
    assignees: ["JC", "LZ", "DR"],
    attachmentCount: 2,
    description:
      "Map signup, team invite, and billing recovery user flows for the web app.",
    subtasks: [
      { id: "st-10", label: "Map onboarding branching", completed: true },
    ],
    comments: [],
  },
  {
    id: "task-tokens",
    columnId: "done",
    title: "Audit semantic color tokens",
    labels: [{ id: "l10", text: "Design System", tone: "primary" }],
    dueDate: "Nov 08",
    fullDueDate: "Nov 08, 2025",
    checklistDone: 5,
    checklistTotal: 5,
    assignees: ["DR"],
    attachmentCount: 1,
    description:
      "Verified light and dark theme contrast pairs across card, popover, and border tokens.",
    subtasks: [
      { id: "st-11", label: "Check WCAG AA contrast ratios", completed: true },
    ],
    comments: [],
  },
];

const COLUMNS: Array<{ id: KanbanColumnId; label: string }> = [
  { id: "todo", label: "To Do" },
  { id: "in-progress", label: "In Progress" },
  { id: "done", label: "Done" },
];

const SPRING_TRANSITION = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
};

function getLabelClasses(tone: KanbanLabelTone): string {
  switch (tone) {
    case "urgent":
      return "border-destructive/40 bg-destructive/15 text-foreground";
    case "primary":
      return "border-primary/30 bg-primary/10 text-primary";
    case "neutral":
    default:
      return "border-border bg-secondary text-secondary-foreground";
  }
}

function getColumnTitle(columnId: KanbanColumnId): string {
  return COLUMNS.find((c) => c.id === columnId)?.label ?? "To Do";
}

function DesignSystemPreviewGlyph() {
  return (
    <div className="mt-3 flex h-24 w-full items-center justify-center rounded-xl border border-border bg-muted/50">
      <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 shadow-sm">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold text-foreground">Button</span>
      </div>
    </div>
  );
}

interface SidebarTreeProps {
  projects: KanbanProjectItem[];
  activeProjectId: string;
  onSelectProject: (project: KanbanProjectItem) => void;
  onAddProject: (name: string) => void;
  mentionsCount: number;
  statusFilter: "all" | KanbanColumnId;
  onSelectStatusFilter: (filter: "all" | KanbanColumnId) => void;
  totalTasksCount: number;
  onCloseMobile?: () => void;
}

function SidebarTree({
  projects,
  activeProjectId,
  onSelectProject,
  onAddProject,
  mentionsCount,
  statusFilter,
  onSelectStatusFilter,
  totalTasksCount,
  onCloseMobile,
}: SidebarTreeProps) {
  const [projectsOpen, setProjectsOpen] = useState(true);
  const [tasksOpen, setTasksOpen] = useState(true);
  const [addingProject, setAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");

  function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newProjectName.trim();
    if (!trimmed) return;
    onAddProject(trimmed);
    setNewProjectName("");
    setAddingProject(false);
  }

  return (
    <div className="flex h-full flex-col justify-between bg-muted/20 p-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setAddingProject((prev) => !prev)}
            className="inline-flex min-h-11 flex-1 items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 text-sm font-semibold leading-normal text-foreground shadow-sm transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>New Project</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </span>
          </button>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:bg-muted lg:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>

        <AnimatePresence>
          {addingProject && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleCreateProject}
              className="space-y-2 overflow-hidden"
            >
              <input
                type="text"
                required
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                placeholder="Project name..."
                aria-label="New project name"
                className="min-h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddingProject(false)}
                  className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Create
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="flex min-h-11 items-center justify-between rounded-xl px-2 text-sm font-medium text-muted-foreground">
          <span>My Team</span>
          <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </div>

        <div>
          <button
            type="button"
            onClick={() => setProjectsOpen((prev) => !prev)}
            aria-expanded={projectsOpen}
            className="flex min-h-11 w-full items-center justify-between rounded-xl px-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted/60 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Projects</span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform",
                !projectsOpen && "-rotate-90"
              )}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
          {projectsOpen && (
            <div className="mt-1 space-y-1 border-l border-border pl-3 ml-2">
              {projects.map((proj) => {
                const isActive = proj.id === activeProjectId;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      onSelectProject(proj);
                      onCloseMobile?.();
                    }}
                    className={cn(
                      "flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "bg-card font-semibold text-foreground shadow-sm border border-border"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <span className="truncate">{proj.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-1 border-t border-border pt-3">
          <div className="flex min-h-11 items-center justify-between rounded-xl px-2 text-sm font-medium text-muted-foreground">
            <span>Reminder</span>
            <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="flex min-h-11 items-center justify-between rounded-xl px-2 text-sm font-medium text-muted-foreground">
            <span className="flex items-center gap-2">
              <span>Mentions</span>
              <span className="rounded-full bg-primary px-2 py-0.5 text-sm font-semibold text-primary-foreground">
                {mentionsCount}
              </span>
            </span>
            <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </div>
        </div>

        <div className="border-t border-border pt-3">
          <button
            type="button"
            onClick={() => setTasksOpen((prev) => !prev)}
            aria-expanded={tasksOpen}
            className="flex min-h-11 w-full items-center justify-between rounded-xl px-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted/60 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span>Task</span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform",
                !tasksOpen && "-rotate-90"
              )}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
          {tasksOpen && (
            <div className="mt-1 space-y-1 border-l border-border pl-3 ml-2">
              {(
                [
                  { id: "all", label: `All task (${totalTasksCount})` },
                  { id: "todo", label: "To do" },
                  { id: "in-progress", label: "In progress" },
                  { id: "done", label: "Done" },
                ] as Array<{ id: "all" | KanbanColumnId; label: string }>
              ).map((entry) => {
                const isSelected = statusFilter === entry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      onSelectStatusFilter(entry.id);
                      onCloseMobile?.();
                    }}
                    className={cn(
                      "flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "bg-primary/10 font-semibold text-primary"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    {entry.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Project Kanban workspace featuring a collapsible sidebar tree, board and list views,
 * task cards with metadata badges, and an animated slide-over Task Detail Inspector.
 */
export function KanbanTaskInspector({
  projectName: initialProjectName = "SAO web project",
  projects: initialProjects = DEFAULT_PROJECTS,
  tasks: initialTasks = DEFAULT_TASKS,
  defaultInspectedTaskId = "task-button-web",
  defaultViewTab = "board",
  mentionsCount = 8,
  className,
  onTaskStatusChange,
  onAddComment,
}: KanbanTaskInspectorProps) {
  const layoutNamespace = useId();
  const [projects, setProjects] = useState<KanbanProjectItem[]>(initialProjects);
  const [activeProjectId, setActiveProjectId] = useState("sao");
  const [projectTitle, setProjectTitle] = useState(initialProjectName);
  const [editingProjectTitle, setEditingProjectTitle] = useState(false);

  const [tasks, setTasks] = useState<KanbanTask[]>(initialTasks);
  const [viewTab, setViewTab] = useState<KanbanViewTab>(defaultViewTab);
  const [statusFilter, setStatusFilter] = useState<"all" | KanbanColumnId>("all");
  const [inspectedTaskId, setInspectedTaskId] = useState<string | null>(
    defaultInspectedTaskId
  );
  const [inspectorExpanded, setInspectorExpanded] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("comments");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Task creation inside a column
  const [addingInColumn, setAddingInColumn] = useState<KanbanColumnId | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  // Inspector inline editors
  const [editingDescription, setEditingDescription] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState("");
  const [addingLabel, setAddingLabel] = useState(false);
  const [labelDraft, setLabelDraft] = useState("");
  const [commentDraft, setCommentDraft] = useState("");
  const [memberAddedNotice, setMemberAddedNotice] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setInspectedTaskId(null);
        setMobileSidebarOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const inspectedTask = useMemo(
    () => tasks.find((t) => t.id === inspectedTaskId) ?? null,
    [tasks, inspectedTaskId]
  );

  const visibleColumns = useMemo(() => {
    if (statusFilter === "all") return COLUMNS;
    return COLUMNS.filter((c) => c.id === statusFilter);
  }, [statusFilter]);

  function openInspector(task: KanbanTask) {
    setInspectedTaskId(task.id);
    setDescriptionDraft(task.description);
    setEditingDescription(false);
    setAddingLabel(false);
  }

  function handleSelectProject(proj: KanbanProjectItem) {
    setActiveProjectId(proj.id);
    if (proj.id !== "all") {
      setProjectTitle(proj.name);
    }
  }

  function handleAddProject(name: string) {
    const newProj: KanbanProjectItem = {
      id: `proj-${Date.now()}`,
      name,
    };
    setProjects((prev) => [...prev, newProj]);
    setActiveProjectId(newProj.id);
    setProjectTitle(newProj.name);
  }

  function handleCreateTask(e: React.FormEvent, columnId: KanbanColumnId) {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    const created: KanbanTask = {
      id: `task-${Date.now()}`,
      columnId,
      title: trimmed,
      labels: [{ id: `lbl-${Date.now()}`, text: "UI", tone: "primary" }],
      dueDate: "Dec 04",
      fullDueDate: "Dec 04, 2025",
      checklistDone: 0,
      checklistTotal: 2,
      assignees: ["DR"],
      attachmentCount: 0,
      description: "Task created directly on the project Kanban board.",
      subtasks: [
        { id: `sub-${Date.now()}-1`, label: "Confirm acceptance criteria", completed: false },
      ],
      comments: [],
    };
    setTasks((prev) => [created, ...prev]);
    setNewTaskTitle("");
    setAddingInColumn(null);
    openInspector(created);
  }

  function handleStatusChange(taskId: string, nextStatus: KanbanColumnId) {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, columnId: nextStatus } : t))
    );
    onTaskStatusChange?.(taskId, nextStatus);
  }

  function handleSaveDescription(taskId: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, description: descriptionDraft } : t
      )
    );
    setEditingDescription(false);
  }

  function handleAddLabel(e: React.FormEvent, taskId: string) {
    e.preventDefault();
    const trimmed = labelDraft.trim();
    if (!trimmed) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              labels: [
                ...t.labels,
                { id: `lbl-${Date.now()}`, text: trimmed, tone: "primary" },
              ],
            }
          : t
      )
    );
    setLabelDraft("");
    setAddingLabel(false);
  }

  function handleToggleSubtask(taskId: string, subtaskId: string) {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const nextSubtasks = t.subtasks.map((s) =>
          s.id === subtaskId ? { ...s, completed: !s.completed } : s
        );
        const doneCount = nextSubtasks.filter((s) => s.completed).length;
        return {
          ...t,
          subtasks: nextSubtasks,
          checklistDone: doneCount,
          checklistTotal: nextSubtasks.length,
        };
      })
    );
  }

  function handleToggleReaction(taskId: string, commentId: string) {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          comments: t.comments.map((c) => {
            if (c.id !== commentId) return c;
            const nextReacted = !c.reacted;
            return {
              ...c,
              reacted: nextReacted,
              reactions: nextReacted ? c.reactions + 1 : Math.max(0, c.reactions - 1),
            };
          }),
        };
      })
    );
  }

  function handlePostComment(e: React.FormEvent, taskId: string) {
    e.preventDefault();
    const trimmed = commentDraft.trim();
    if (!trimmed) return;

    const newComment: KanbanComment = {
      id: `c-${Date.now()}`,
      author: "Dianne Russell",
      initials: "DR",
      timeAgo: "Just now",
      body: trimmed,
      reactions: 0,
      reacted: false,
    };

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, comments: [...t.comments, newComment] }
          : t
      )
    );
    onAddComment?.(taskId, newComment);
    setCommentDraft("");
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative flex min-h-screen w-full overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-md lg:min-h-0",
          className
        )}
      >
        {/* Left icon rail */}
        <div className="hidden w-16 shrink-0 flex-col items-center justify-between border-r border-border bg-card py-4 sm:flex">
          <div className="flex flex-col items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <FolderKanban className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="mt-2 flex flex-col items-center gap-2">
              <button
                type="button"
                aria-label="Board workspace"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <LayoutGrid className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewTab("list")}
                aria-label="Task list"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ListTodo className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewTab("timeline")}
                aria-label="Schedule timeline"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Calendar className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewTab("files")}
                aria-label="Project files"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <FileText className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              aria-label="Project settings"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Settings className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Help center"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <HelpCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Desktop collapsible project sidebar */}
        <aside className="hidden w-60 shrink-0 border-r border-border lg:block">
          <SidebarTree
            projects={projects}
            activeProjectId={activeProjectId}
            onSelectProject={handleSelectProject}
            onAddProject={handleAddProject}
            mentionsCount={mentionsCount}
            statusFilter={statusFilter}
            onSelectStatusFilter={setStatusFilter}
            totalTasksCount={tasks.length}
          />
        </aside>

        {/* Mobile slide-over sidebar */}
        <AnimatePresence>
          {mobileSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex lg:hidden"
            >
              <button
                type="button"
                aria-label="Dismiss project sidebar"
                onClick={() => setMobileSidebarOpen(false)}
                className="fixed inset-0 bg-background/80 backdrop-blur-sm"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={SPRING_TRANSITION}
                className="relative z-10 h-full w-72 max-w-full border-r border-border bg-card shadow-lg"
              >
                <SidebarTree
                  projects={projects}
                  activeProjectId={activeProjectId}
                  onSelectProject={handleSelectProject}
                  onAddProject={handleAddProject}
                  mentionsCount={mentionsCount}
                  statusFilter={statusFilter}
                  onSelectStatusFilter={setStatusFilter}
                  totalTasksCount={tasks.length}
                  onCloseMobile={() => setMobileSidebarOpen(false)}
                />
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main project board + docked/overlay inspector */}
        <div className="relative flex min-w-0 flex-1 flex-col bg-muted/20">
          {/* Project header */}
          <div className="border-b border-border bg-card px-4 pt-4 sm:px-6 sm:pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(true)}
                  aria-label="Open projects navigation"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted lg:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Menu className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>

                {editingProjectTitle ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setEditingProjectTitle(false);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      aria-label="Edit project title"
                      className="min-h-11 rounded-xl border border-input bg-background px-3 text-lg font-bold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center rounded-full bg-primary px-3 text-sm font-semibold text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Save
                    </button>
                  </form>
                ) : (
                  <div className="flex min-w-0 items-center gap-2">
                    <h2 className="truncate text-xl font-bold leading-normal text-foreground sm:text-2xl">
                      {projectTitle}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingProjectTitle(true)}
                      aria-label="Rename project"
                      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Edit3 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span className="hidden sm:inline">Assign to project</span>
                  <div className="flex items-center -space-x-2">
                    {["JC", "LZ", "DR"].map((initials) => (
                      <span
                        key={initials}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-secondary text-sm font-semibold text-secondary-foreground"
                      >
                        {initials}
                      </span>
                    ))}
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-muted text-sm font-semibold text-foreground">
                      10+
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMemberAddedNotice((prev) => !prev)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/20 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{memberAddedNotice ? "Invite sent" : "Add member"}</span>
                  <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* View tabs */}
            <div
              role="tablist"
              aria-label="Project views"
              className="mt-4 flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: "overview", label: "Overview" },
                  { id: "list", label: "List" },
                  { id: "board", label: "Board" },
                  { id: "timeline", label: "Timeline" },
                  { id: "files", label: "Files" },
                ] as Array<{ id: KanbanViewTab; label: string }>
              ).map((tab) => {
                const isActive = viewTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setViewTab(tab.id)}
                    className={cn(
                      "relative inline-flex min-h-11 items-center px-3 text-sm font-semibold leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span>{tab.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId={`${layoutNamespace}-view-tab`}
                        transition={SPRING_TRANSITION}
                        className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main board / list / overview content */}
          <div className="flex-1 p-4 sm:p-6">
            {viewTab === "board" ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {visibleColumns.map((col) => {
                  const colTasks = tasks.filter((t) => t.columnId === col.id);
                  return (
                    <section
                      key={col.id}
                      aria-label={`${col.label} column`}
                      className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/40 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 px-1">
                        <div>
                          <h3 className="text-base font-bold leading-normal text-foreground">
                            {col.label}
                          </h3>
                          <p className="text-sm leading-normal text-muted-foreground">
                            {colTasks.length} {colTasks.length === 1 ? "Card task" : "Card tasks"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setAddingInColumn(col.id);
                            setNewTaskTitle("");
                          }}
                          aria-label={`Add task to ${col.label}`}
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>

                      <AnimatePresence>
                        {addingInColumn === col.id && (
                          <motion.form
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            onSubmit={(e) => handleCreateTask(e, col.id)}
                            className="space-y-2 overflow-hidden rounded-2xl border border-border bg-card p-3"
                          >
                            <input
                              type="text"
                              required
                              value={newTaskTitle}
                              onChange={(e) => setNewTaskTitle(e.target.value)}
                              placeholder="New task title..."
                              aria-label={`New task in ${col.label}`}
                              className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setAddingInColumn(null)}
                                className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                Add
                              </button>
                            </div>
                          </motion.form>
                        )}
                      </AnimatePresence>

                      <div className="space-y-3">
                        {colTasks.map((task) => {
                          const isInspected = task.id === inspectedTaskId;
                          return (
                            <motion.button
                              key={task.id}
                              type="button"
                              layout
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => openInspector(task)}
                              className={cn(
                                "flex w-full flex-col rounded-2xl border bg-card p-4 text-left shadow-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                isInspected
                                  ? "border-primary ring-1 ring-primary/30"
                                  : "border-border hover:border-primary/40"
                              )}
                            >
                              <div className="flex flex-wrap items-center gap-1.5">
                                {task.labels.map((lbl) => (
                                  <span
                                    key={lbl.id}
                                    className={cn(
                                      "rounded-full border px-2.5 py-0.5 text-sm font-medium leading-normal",
                                      getLabelClasses(lbl.tone)
                                    )}
                                  >
                                    {lbl.text}
                                  </span>
                                ))}
                              </div>

                              {task.hasDesignPreview && <DesignSystemPreviewGlyph />}

                              <h4 className="mt-3 text-base font-semibold leading-normal text-foreground">
                                {task.title}
                              </h4>

                              {task.note && (
                                <p className="mt-1.5 text-sm leading-normal text-muted-foreground">
                                  {task.note}
                                </p>
                              )}

                              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                                <span className="inline-flex items-center gap-1.5">
                                  <Flag className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                  <span>{task.dueDate}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <CheckSquare className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                  <span>
                                    {task.checklistDone}/{task.checklistTotal}
                                  </span>
                                </span>
                              </div>

                              <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                                <div className="flex items-center -space-x-2">
                                  {task.assignees.map((initials) => (
                                    <span
                                      key={initials}
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-secondary text-sm font-semibold text-secondary-foreground"
                                    >
                                      {initials}
                                    </span>
                                  ))}
                                </div>

                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                  <span className="inline-flex items-center gap-1">
                                    <Paperclip className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                    <span>{task.attachmentCount}</span>
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                                    <span>{task.comments.length}</span>
                                  </span>
                                </div>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <h3 className="text-base font-bold text-foreground capitalize">
                    {viewTab} view
                  </h3>
                  <span className="text-sm text-muted-foreground">
                    Click any task to inspect details
                  </span>
                </div>
                {tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => openInspector(task)}
                    className="flex min-h-11 w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-left transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {task.title}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {getColumnTitle(task.columnId)} • Due {task.dueDate}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {task.labels.slice(0, 2).map((lbl) => (
                        <span
                          key={lbl.id}
                          className={cn(
                            "rounded-full border px-2.5 py-0.5 text-sm font-medium",
                            getLabelClasses(lbl.tone)
                          )}
                        >
                          {lbl.text}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Animated Slide-over Task Detail Inspector Sheet */}
          <AnimatePresence initial={false}>
            {inspectedTask && (
              <motion.aside
                role="dialog"
                aria-modal="false"
                aria-label={inspectedTask.inspectorTitle ?? inspectedTask.title}
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={SPRING_TRANSITION}
                className={cn(
                  "fixed inset-y-0 right-0 z-40 flex w-full flex-col justify-between overflow-y-auto border-l border-border bg-card p-5 text-card-foreground shadow-xl sm:p-6 lg:absolute lg:inset-y-3 lg:right-3 lg:rounded-3xl lg:border",
                  inspectorExpanded ? "max-w-2xl" : "max-w-md"
                )}
              >
                <div className="space-y-5">
                  {/* Sheet top bar */}
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm leading-normal text-muted-foreground">
                      in list{" "}
                      <span className="font-semibold text-foreground underline underline-offset-4">
                        {getColumnTitle(inspectedTask.columnId)}
                      </span>
                    </p>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setInspectorExpanded((prev) => !prev)}
                        aria-label={
                          inspectorExpanded
                            ? "Collapse inspector width"
                            : "Expand inspector width"
                        }
                        className="hidden min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {inspectorExpanded ? (
                          <Minimize2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <Maximize2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setInspectedTaskId(null)}
                        aria-label="Close task inspector"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Large task title */}
                  <h3 className="text-2xl font-bold leading-normal tracking-tight text-foreground">
                    {inspectedTask.inspectorTitle ?? inspectedTask.title}
                  </h3>

                  {/* Key metadata grid */}
                  <div className="space-y-3 rounded-2xl border border-border bg-muted/20 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        Status
                      </span>
                      <select
                        value={inspectedTask.columnId}
                        aria-label="Task status"
                        onChange={(e) =>
                          handleStatusChange(
                            inspectedTask.id,
                            e.target.value as KanbanColumnId
                          )
                        }
                        className="min-h-11 rounded-xl border border-input bg-card px-3 text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        Assignee
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center -space-x-2">
                          {inspectedTask.assignees.map((initials) => (
                            <span
                              key={initials}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-secondary text-sm font-semibold text-secondary-foreground"
                            >
                              {initials}
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setTasks((prev) =>
                              prev.map((t) =>
                                t.id === inspectedTask.id &&
                                !t.assignees.includes("SN")
                                  ? { ...t, assignees: [...t.assignees, "SN"] }
                                  : t
                              )
                            )
                          }
                          aria-label="Assign team member"
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        Due date
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                        <Calendar className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                        <span>{inspectedTask.fullDueDate ?? inspectedTask.dueDate}</span>
                      </span>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-sm font-medium text-muted-foreground">
                        Label
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {inspectedTask.labels.map((lbl) => (
                          <span
                            key={lbl.id}
                            className={cn(
                              "rounded-full border px-3 py-1 text-sm font-medium leading-normal",
                              getLabelClasses(lbl.tone)
                            )}
                          >
                            {lbl.text}
                          </span>
                        ))}
                        <button
                          type="button"
                          onClick={() => setAddingLabel((prev) => !prev)}
                          className="inline-flex min-h-11 items-center gap-1 rounded-full border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span>Add label</span>
                          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>
                      {addingLabel && (
                        <form
                          onSubmit={(e) => handleAddLabel(e, inspectedTask.id)}
                          className="flex items-center gap-2 pt-1"
                        >
                          <input
                            type="text"
                            required
                            value={labelDraft}
                            onChange={(e) => setLabelDraft(e.target.value)}
                            placeholder="Label name..."
                            aria-label="New label name"
                            className="min-h-11 flex-1 rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                          <button
                            type="submit"
                            className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Add
                          </button>
                        </form>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-base font-bold leading-normal text-foreground">
                        Description
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          setDescriptionDraft(inspectedTask.description);
                          setEditingDescription((prev) => !prev);
                        }}
                        aria-label="Edit task description"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Edit3 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>

                    {editingDescription ? (
                      <div className="mt-2 space-y-2">
                        <textarea
                          rows={4}
                          value={descriptionDraft}
                          onChange={(e) => setDescriptionDraft(e.target.value)}
                          aria-label="Task description editor"
                          className="w-full rounded-xl border border-input bg-background p-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingDescription(false)}
                            className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveDescription(inspectedTask.id)}
                            className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-1.5 text-sm leading-normal text-muted-foreground">
                        {inspectedTask.description}
                      </p>
                    )}
                  </div>

                  {/* Inspector Tabs: Progress | File | Comments */}
                  <div>
                    <div
                      role="tablist"
                      aria-label="Inspector sections"
                      className="flex items-center gap-4 border-b border-border"
                    >
                      {(
                        [
                          { id: "progress", label: "Progress" },
                          { id: "file", label: "File" },
                          {
                            id: "comments",
                            label: "Comments",
                            badge: inspectedTask.comments.length + 4,
                          },
                        ] as Array<{
                          id: InspectorTab;
                          label: string;
                          badge?: number;
                        }>
                      ).map((tab) => {
                        const isActive = inspectorTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setInspectorTab(tab.id)}
                            className={cn(
                              "relative inline-flex min-h-11 items-center gap-2 px-1 text-sm font-semibold leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              isActive
                                ? "text-foreground"
                                : "text-muted-foreground hover:text-foreground"
                            )}
                          >
                            <span>{tab.label}</span>
                            {tab.badge !== undefined && (
                              <span className="rounded-full bg-primary px-2 py-0.5 text-sm font-semibold text-primary-foreground">
                                {tab.badge}
                              </span>
                            )}
                            {isActive && (
                              <motion.span
                                layoutId={`${layoutNamespace}-inspector-tab`}
                                transition={SPRING_TRANSITION}
                                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-primary"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-4">
                      {inspectorTab === "progress" && (
                        <div className="space-y-2">
                          {inspectedTask.subtasks.map((sub) => (
                            <button
                              key={sub.id}
                              type="button"
                              role="checkbox"
                              aria-checked={sub.completed}
                              onClick={() =>
                                handleToggleSubtask(inspectedTask.id, sub.id)
                              }
                              className="flex min-h-11 w-full items-center gap-3 rounded-xl border border-border bg-background px-3 py-2 text-left transition-colors hover:bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <span
                                className={cn(
                                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                                  sub.completed
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-input bg-card"
                                )}
                              >
                                {sub.completed && (
                                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                                )}
                              </span>
                              <span
                                className={cn(
                                  "text-sm leading-normal",
                                  sub.completed
                                    ? "text-muted-foreground line-through"
                                    : "text-foreground"
                                )}
                              >
                                {sub.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {inspectorTab === "file" && (
                        <div className="rounded-2xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                          <div className="flex items-center justify-between gap-2 text-foreground">
                            <span className="font-semibold">
                              button-variants-spec.fig
                            </span>
                            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-sm font-medium text-secondary-foreground">
                              1.4 MB
                            </span>
                          </div>
                          <p className="mt-1">
                            Attached by Ji Chang-wook • Updated 2 hours ago
                          </p>
                        </div>
                      )}

                      {inspectorTab === "comments" && (
                        <div className="space-y-4">
                          <h4 className="text-base font-bold text-foreground">
                            Comment
                          </h4>
                          {inspectedTask.comments.length === 0 ? (
                            <p className="rounded-2xl border border-border bg-muted/20 p-4 text-sm text-muted-foreground">
                              No comments yet. Add a note for the assignees below.
                            </p>
                          ) : (
                            <div className="space-y-4">
                              {inspectedTask.comments.map((comment) => (
                                <div key={comment.id} className="space-y-3">
                                  <div className="rounded-2xl border border-border bg-background p-3.5">
                                    <div className="flex items-center gap-2.5">
                                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
                                        {comment.initials}
                                      </span>
                                      <span className="text-sm font-semibold text-foreground">
                                        {comment.author}
                                      </span>
                                      <span className="text-sm text-muted-foreground">
                                        • {comment.timeAgo}
                                      </span>
                                    </div>
                                    <p className="mt-2 text-sm leading-normal text-foreground">
                                      {comment.body}
                                    </p>
                                    <div className="mt-3 flex items-center justify-between gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleToggleReaction(
                                            inspectedTask.id,
                                            comment.id
                                          )
                                        }
                                        aria-pressed={Boolean(comment.reacted)}
                                        className={cn(
                                          "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                          comment.reacted
                                            ? "border-primary/30 bg-primary/10 text-primary"
                                            : "border-border bg-card text-muted-foreground hover:bg-muted"
                                        )}
                                      >
                                        <Flame className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                                        <span>{comment.reactions}</span>
                                      </button>
                                      <span className="text-sm text-muted-foreground">
                                        {comment.replies?.length ?? 0}{" "}
                                        {(comment.replies?.length ?? 0) === 1
                                          ? "reply"
                                          : "replies"}
                                      </span>
                                    </div>
                                  </div>

                                  {comment.replies && comment.replies.length > 0 && (
                                    <div className="ml-6 space-y-2 border-l-2 border-border pl-4">
                                      {comment.replies.map((reply) => (
                                        <div
                                          key={reply.id}
                                          className="rounded-2xl border border-border bg-muted/30 p-3"
                                        >
                                          <div className="flex items-center gap-2">
                                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground">
                                              {reply.initials}
                                            </span>
                                            <span className="text-sm font-semibold text-foreground">
                                              {reply.author}
                                            </span>
                                            <span className="text-sm text-muted-foreground">
                                              • {reply.timeAgo}
                                            </span>
                                          </div>
                                          <p className="mt-1.5 text-sm leading-normal text-foreground">
                                            {reply.body}
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Live comment composer */}
                <form
                  onSubmit={(e) => handlePostComment(e, inspectedTask.id)}
                  className="mt-5 flex items-center gap-2 border-t border-border pt-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
                    DR
                  </span>
                  <div className="relative flex flex-1 items-center">
                    <input
                      type="text"
                      value={commentDraft}
                      onChange={(e) => setCommentDraft(e.target.value)}
                      placeholder="Comment here..."
                      aria-label="Write a task comment"
                      className="min-h-11 w-full rounded-full border border-input bg-background pl-4 pr-10 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <Smile
                      className="pointer-events-none absolute right-3 h-4 w-4 text-muted-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </div>
                  <button
                    type="submit"
                    aria-label="Post comment"
                    className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Send className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </form>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
