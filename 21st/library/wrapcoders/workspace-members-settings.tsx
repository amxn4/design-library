"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Check,
  CreditCard,
  Download,
  GitBranch,
  HelpCircle,
  Layers,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Trash2,
  User,
  UserPlus,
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
 * Role assigned to a workspace member or guest account.
 */
export type WorkspaceMemberRole = "Administrator" | "Standard user";

/**
 * Account category for workspace directory rows.
 */
export type WorkspaceAccountKind = "member" | "guest";

/**
 * Navigation link displayed in the top workspace bar.
 */
export interface WorkspaceNavItem {
  /** Unique navigation item ID. */
  id: string;
  /** Visible navigation label. */
  label: string;
}

/**
 * Segmented settings tab entry.
 */
export interface WorkspaceSettingsTab {
  /** Unique tab identifier. */
  id: "personal" | "members" | "integrations" | "billing";
  /** Visible tab label. */
  label: string;
}

/**
 * Active workspace member or guest account record.
 */
export interface WorkspaceMemberRecord {
  /** Unique user identifier. */
  id: string;
  /** Full display name. */
  name: string;
  /** Email address. */
  email: string;
  /** Initials shown inside the avatar badge. */
  initials: string;
  /** Formatted join date. */
  joinedAt: string;
  /** Formatted last active date. */
  lastActiveAt: string;
  /** Assigned workspace permission role. */
  role: WorkspaceMemberRole;
  /** Whether the user is a full member or external guest. */
  kind: WorkspaceAccountKind;
}

/**
 * Pending workspace invitation entry.
 */
export interface WorkspacePendingInvite {
  /** Unique invite identifier. */
  id: string;
  /** Invited person's display name. */
  name: string;
  /** Invited email address. */
  email: string;
  /** Initials shown inside the avatar badge. */
  initials: string;
  /** Formatted invitation date. */
  invitedAt: string;
  /** Role that will be granted once accepted. */
  role: WorkspaceMemberRole;
  /** Target account category. */
  kind: WorkspaceAccountKind;
}

/**
 * Payload emitted when a new invite is submitted.
 */
export interface WorkspaceInvitePayload {
  /** Full name of the invitee. */
  name: string;
  /** Email address of the invitee. */
  email: string;
  /** Permission role assigned to the invitee. */
  role: WorkspaceMemberRole;
  /** Account type for the invitee. */
  kind: WorkspaceAccountKind;
}

/**
 * Props for the WorkspaceMembersSettings component.
 */
export interface WorkspaceMembersSettingsProps {
  /** Workspace brand title shown in the top bar. */
  brandName?: string;
  /** Settings page heading. */
  heading?: string;
  /** Top bar navigation links. */
  navItems?: WorkspaceNavItem[];
  /** Initial active top bar navigation ID. */
  defaultActiveNavId?: string;
  /** Initial active settings tab ID. */
  defaultTab?: WorkspaceSettingsTab["id"];
  /** Initial full members list. */
  initialMembers?: WorkspaceMemberRecord[];
  /** Initial guest accounts list. */
  initialGuests?: WorkspaceMemberRecord[];
  /** Initial pending invitations list. */
  initialInvites?: WorkspacePendingInvite[];
  /** Optional class name on the outer container. */
  className?: string;
  /** Fired when a member or guest role is updated. */
  onRoleChange?: (memberId: string, role: WorkspaceMemberRole, kind: WorkspaceAccountKind) => void;
  /** Fired when a member or guest account is removed. */
  onRemoveAccount?: (memberId: string, kind: WorkspaceAccountKind) => void;
  /** Fired when a CSV export is triggered. */
  onExportCsv?: (kind: WorkspaceAccountKind, rows: WorkspaceMemberRecord[]) => void;
  /** Fired when a new invite is submitted. */
  onInviteSubmit?: (invite: WorkspaceInvitePayload) => void;
  /** Fired when an invite reminder is resent. */
  onResendInvite?: (invite: WorkspacePendingInvite) => void;
  /** Fired when a pending invite is revoked. */
  onRevokeInvite?: (inviteId: string) => void;
}

const DEFAULT_NAV_ITEMS: WorkspaceNavItem[] = [
  { id: "overview", label: "Overview" },
  { id: "products", label: "Products" },
  { id: "analytics", label: "Analytics" },
  { id: "audience", label: "Audience" },
  { id: "reporting", label: "Reporting" },
];

const SETTINGS_TABS: WorkspaceSettingsTab[] = [
  { id: "personal", label: "Personal" },
  { id: "members", label: "Members" },
  { id: "integrations", label: "Integrations" },
  { id: "billing", label: "Billing" },
];

const DEFAULT_MEMBERS: WorkspaceMemberRecord[] = [
  {
    id: "mem-1",
    name: "Alicia Martin",
    email: "alicia@riddleui.com",
    initials: "AM",
    joinedAt: "May 02, 2023",
    lastActiveAt: "Aug 28, 2023",
    role: "Administrator",
    kind: "member",
  },
  {
    id: "mem-2",
    name: "Harper Davis",
    email: "harper@riddleui.com",
    initials: "HD",
    joinedAt: "Jun 15, 2023",
    lastActiveAt: "Aug 28, 2023",
    role: "Administrator",
    kind: "member",
  },
  {
    id: "mem-3",
    name: "Mandy Zhang",
    email: "mandy@riddleui.com",
    initials: "MZ",
    joinedAt: "Jun 15, 2023",
    lastActiveAt: "Aug 28, 2023",
    role: "Standard user",
    kind: "member",
  },
  {
    id: "mem-4",
    name: "Lisa Riddle",
    email: "lisa@riddleui.com",
    initials: "LR",
    joinedAt: "Jun 23, 2023",
    lastActiveAt: "Aug 27, 2023",
    role: "Standard user",
    kind: "member",
  },
];

const DEFAULT_GUESTS: WorkspaceMemberRecord[] = [
  {
    id: "gst-1",
    name: "John Moccy",
    email: "john@riddleui.com",
    initials: "JM",
    joinedAt: "May 02, 2023",
    lastActiveAt: "Aug 28, 2023",
    role: "Administrator",
    kind: "guest",
  },
  {
    id: "gst-2",
    name: "Eva Rodriguez",
    email: "eva@riddleui.com",
    initials: "ER",
    joinedAt: "Jun 15, 2023",
    lastActiveAt: "Aug 28, 2023",
    role: "Administrator",
    kind: "guest",
  },
];

const DEFAULT_INVITES: WorkspacePendingInvite[] = [
  {
    id: "inv-1",
    name: "James Boram",
    email: "james@riddleui.com",
    initials: "JB",
    invitedAt: "May 02, 2023",
    role: "Standard user",
    kind: "member",
  },
  {
    id: "inv-2",
    name: "Christian Dven",
    email: "christian@riddleui.com",
    initials: "CD",
    invitedAt: "Jun 15, 2023",
    role: "Standard user",
    kind: "member",
  },
  {
    id: "inv-3",
    name: "Emily Lee",
    email: "emily@riddleui.com",
    initials: "EL",
    invitedAt: "Jun 15, 2023",
    role: "Standard user",
    kind: "guest",
  },
  {
    id: "inv-4",
    name: "Kristal Torres",
    email: "kristal@riddleui.com",
    initials: "KT",
    invitedAt: "Jun 23, 2023",
    role: "Administrator",
    kind: "member",
  },
];

function buildInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatCurrentDate(): string {
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function downloadCsvFile(filename: string, rows: WorkspaceMemberRecord[]) {
  if (typeof window === "undefined") return;
  const header = ["Name", "Email", "Joined", "Last Active", "Role", "Type"];
  const lines = rows.map((row) =>
    [row.name, row.email, row.joinedAt, row.lastActiveAt, row.role, row.kind]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(",")
  );
  const csvContent = [header.join(","), ...lines].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function renderTabIcon(tabId: WorkspaceSettingsTab["id"]) {
  switch (tabId) {
    case "personal":
      return <User className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "members":
      return <Users className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "integrations":
      return <GitBranch className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "billing":
      return <CreditCard className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

interface MemberRowProps {
  record: WorkspaceMemberRecord;
  onRoleChange: (id: string, role: WorkspaceMemberRole) => void;
  onRemove: (id: string) => void;
}

function MemberRow({ record, onRoleChange, onRemove }: MemberRowProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18 }}
      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold leading-normal text-secondary-foreground"
          aria-hidden="true"
        >
          {record.initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-medium leading-normal text-foreground">
            {record.name}
          </p>
          <p className="truncate text-sm leading-normal text-muted-foreground">
            {record.email}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:justify-end">
        <div className="flex flex-wrap items-center gap-4 text-sm leading-normal text-muted-foreground">
          <span>{record.joinedAt}</span>
          <span>{record.lastActiveAt}</span>
        </div>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={`role-${record.id}`}>
            Role for {record.name}
          </label>
          <select
            id={`role-${record.id}`}
            value={record.role}
            onChange={(e) => onRoleChange(record.id, e.target.value as WorkspaceMemberRole)}
            className="min-h-10 rounded-xl border border-input bg-background px-3 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <option value="Administrator">Administrator</option>
            <option value="Standard user">Standard user</option>
          </select>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onRemove(record.id)}
            aria-label={`Remove ${record.name}`}
            className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full border border-transparent text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/15 hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Trash2 className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Workspace team and permissions settings panel with live search, segmented tabs,
 * CSV exports, interactive invite creation, role updates, and pending invite controls.
 */
export function WorkspaceMembersSettings({
  brandName = "Riddle UI",
  heading = "Settings",
  navItems = DEFAULT_NAV_ITEMS,
  defaultActiveNavId = "audience",
  defaultTab = "members",
  initialMembers = DEFAULT_MEMBERS,
  initialGuests = DEFAULT_GUESTS,
  initialInvites = DEFAULT_INVITES,
  className,
  onRoleChange,
  onRemoveAccount,
  onExportCsv,
  onInviteSubmit,
  onResendInvite,
  onRevokeInvite,
}: WorkspaceMembersSettingsProps) {
  const layoutPrefix = useId();
  const searchInputId = useId();

  const [activeNavId, setActiveNavId] = useState(defaultActiveNavId);
  const [activeTab, setActiveTab] = useState<WorkspaceSettingsTab["id"]>(defaultTab);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [members, setMembers] = useState<WorkspaceMemberRecord[]>(initialMembers);
  const [guests, setGuests] = useState<WorkspaceMemberRecord[]>(initialGuests);
  const [invites, setInvites] = useState<WorkspacePendingInvite[]>(initialInvites);

  const [resentMap, setResentMap] = useState<Record<string, boolean>>({});
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<WorkspaceMemberRole>("Standard user");
  const [inviteKind, setInviteKind] = useState<WorkspaceAccountKind>("member");
  const [inviteError, setInviteError] = useState<string | null>(null);

  useEffect(() => {
    setActiveNavId(defaultActiveNavId);
  }, [defaultActiveNavId]);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    if (!inviteDialogOpen && !mobileNavOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setInviteDialogOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inviteDialogOpen, mobileNavOpen]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredMembers = useMemo(() => {
    if (!normalizedQuery) return members;
    return members.filter(
      (item) =>
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.email.toLowerCase().includes(normalizedQuery) ||
        item.role.toLowerCase().includes(normalizedQuery)
    );
  }, [members, normalizedQuery]);

  const filteredGuests = useMemo(() => {
    if (!normalizedQuery) return guests;
    return guests.filter(
      (item) =>
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.email.toLowerCase().includes(normalizedQuery) ||
        item.role.toLowerCase().includes(normalizedQuery)
    );
  }, [guests, normalizedQuery]);

  const filteredInvites = useMemo(() => {
    if (!normalizedQuery) return invites;
    return invites.filter(
      (item) =>
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.email.toLowerCase().includes(normalizedQuery)
    );
  }, [invites, normalizedQuery]);

  const handleRoleUpdate = (
    memberId: string,
    nextRole: WorkspaceMemberRole,
    kind: WorkspaceAccountKind
  ) => {
    if (kind === "member") {
      setMembers((prev) =>
        prev.map((row) => (row.id === memberId ? { ...row, role: nextRole } : row))
      );
    } else {
      setGuests((prev) =>
        prev.map((row) => (row.id === memberId ? { ...row, role: nextRole } : row))
      );
    }
    onRoleChange?.(memberId, nextRole, kind);
  };

  const handleRemoveRow = (memberId: string, kind: WorkspaceAccountKind) => {
    if (kind === "member") {
      setMembers((prev) => prev.filter((row) => row.id !== memberId));
    } else {
      setGuests((prev) => prev.filter((row) => row.id !== memberId));
    }
    onRemoveAccount?.(memberId, kind);
  };

  const handleExport = (kind: WorkspaceAccountKind) => {
    const rows = kind === "member" ? filteredMembers : filteredGuests;
    const filename =
      kind === "member" ? "workspace-members.csv" : "workspace-guest-accounts.csv";
    downloadCsvFile(filename, rows);
    onExportCsv?.(kind, rows);
    setExportNotice(
      `Exported ${rows.length} ${kind === "member" ? "member" : "guest"} record${
        rows.length === 1 ? "" : "s"
      }.`
    );
    window.setTimeout(() => setExportNotice(null), 2600);
  };

  const openInviteModal = (kind: WorkspaceAccountKind) => {
    setInviteKind(kind);
    setInviteRole("Standard user");
    setInviteName("");
    setInviteEmail("");
    setInviteError(null);
    setInviteDialogOpen(true);
  };

  const handleSubmitInvite = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = inviteName.trim();
    const trimmedEmail = inviteEmail.trim();
    if (!trimmedName) {
      setInviteError("Enter a full name for the invitee.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setInviteError("Enter a valid email address.");
      return;
    }

    const newInvite: WorkspacePendingInvite = {
      id: `inv-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      initials: buildInitials(trimmedName),
      invitedAt: formatCurrentDate(),
      role: inviteRole,
      kind: inviteKind,
    };

    setInvites((prev) => [newInvite, ...prev]);
    onInviteSubmit?.({
      name: trimmedName,
      email: trimmedEmail,
      role: inviteRole,
      kind: inviteKind,
    });
    setInviteDialogOpen(false);
  };

  const handleResend = (invite: WorkspacePendingInvite) => {
    setResentMap((prev) => ({ ...prev, [invite.id]: true }));
    onResendInvite?.(invite);
    window.setTimeout(() => {
      setResentMap((prev) => ({ ...prev, [invite.id]: false }));
    }, 2400);
  };

  const handleRevoke = (inviteId: string) => {
    setInvites((prev) => prev.filter((item) => item.id !== inviteId));
    onRevokeInvite?.(inviteId);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm",
          className
        )}
      >
        {/* Top workspace bar */}
        <header className="border-b border-border bg-primary text-primary-foreground dark:bg-muted/60 dark:text-foreground">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-4 sm:gap-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-foreground/15 dark:bg-primary dark:text-primary-foreground">
                  <Layers className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="text-base font-semibold leading-normal tracking-tight">
                  {brandName}
                </span>
              </div>

              <nav
                aria-label="Workspace primary navigation"
                className="hidden items-center gap-1 lg:flex"
              >
                {navItems.map((item) => {
                  const isActive = item.id === activeNavId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveNavId(item.id)}
                      className={cn(
                        "relative inline-flex h-10 min-h-10 items-center rounded-full px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isActive
                          ? "bg-primary-foreground/15 text-primary-foreground dark:bg-card dark:text-foreground"
                          : "text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground dark:text-muted-foreground dark:hover:bg-card/60 dark:hover:text-foreground"
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Focus member search"
                onClick={() => {
                  const el = document.getElementById(searchInputId);
                  el?.focus();
                }}
                className="hidden min-h-10 min-w-10 items-center justify-center rounded-xl text-primary-foreground/80 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground dark:text-muted-foreground dark:hover:bg-card dark:hover:text-foreground sm:inline-flex outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Search className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Workspace messages"
                className="hidden min-h-10 min-w-10 items-center justify-center rounded-xl text-primary-foreground/80 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground dark:text-muted-foreground dark:hover:bg-card dark:hover:text-foreground sm:inline-flex outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <MessageSquare className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Workspace help"
                className="hidden min-h-10 min-w-10 items-center justify-center rounded-xl text-primary-foreground/80 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground dark:text-muted-foreground dark:hover:bg-card dark:hover:text-foreground md:inline-flex outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <HelpCircle className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Workspace settings"
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full bg-primary-foreground/15 text-primary-foreground dark:bg-card dark:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Settings className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>

              <div
                className="ml-1 flex h-10 w-10 items-center justify-center rounded-full border border-primary-foreground/25 bg-primary-foreground/15 text-sm font-semibold leading-normal text-primary-foreground dark:border-border dark:bg-card dark:text-foreground"
                aria-label="Signed in as Alicia Martin"
              >
                AM
              </div>

              <button
                type="button"
                onClick={() => setMobileNavOpen((prev) => !prev)}
                aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={mobileNavOpen}
                className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-primary-foreground/80 transition-colors hover:bg-primary-foreground/10 hover:text-primary-foreground dark:text-muted-foreground dark:hover:bg-card dark:hover:text-foreground lg:hidden outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {mobileNavOpen ? (
                  <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {mobileNavOpen && (
              <motion.nav
                aria-label="Mobile workspace navigation"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden border-t border-primary-foreground/15 px-4 py-3 dark:border-border lg:hidden"
              >
                <div className="flex flex-wrap gap-2">
                  {navItems.map((item) => {
                    const isActive = item.id === activeNavId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveNavId(item.id);
                          setMobileNavOpen(false);
                        }}
                        className={cn(
                          "inline-flex h-10 min-h-10 items-center rounded-full px-3 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          isActive
                            ? "bg-primary-foreground/20 text-primary-foreground dark:bg-card dark:text-foreground"
                            : "text-primary-foreground/80 hover:bg-primary-foreground/10 dark:text-muted-foreground dark:hover:bg-card"
                        )}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>

        {/* Settings Body */}
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Title + Search */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-2xl font-semibold leading-normal tracking-tight text-foreground">
              {heading}
            </h2>

            <div className="relative w-full sm:w-72">
              <label htmlFor={searchInputId} className="sr-only">
                Search members, guests, or pending invites
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                id={searchInputId}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                className="min-h-10 w-full rounded-xl border border-input bg-muted/40 py-2 pl-10 pr-10 text-sm leading-normal text-foreground placeholder:text-muted-foreground transition-colors focus:bg-background outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search filter"
                  className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Settings sections"
            className="mt-5 flex flex-wrap items-center gap-2 border-b border-border pb-1"
          >
            {SETTINGS_TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative inline-flex h-8 min-h-8 items-center gap-2 rounded-full px-3.5 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    isSelected
                      ? "text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  {renderTabIcon(tab.id)}
                  <span>{tab.label}</span>
                  {isSelected && (
                    <motion.span
                      layoutId={`${layoutPrefix}-active-tab`}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-x-2 -bottom-1 h-0.5 rounded-full bg-foreground"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Export status banner */}
          <AnimatePresence>
            {exportNotice && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                role="status"
                className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary px-4 py-2.5 text-sm font-medium leading-normal text-secondary-foreground"
              >
                <span className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  {exportNotice}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tab Panels */}
          <AnimatePresence mode="wait" initial={false}>
            {activeTab === "members" ? (
              <motion.div
                key="members-panel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="mt-6 space-y-8"
              >
                {/* Section 1: Members */}
                <section
                  aria-labelledby={`${layoutPrefix}-members-title`}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                  <div className="space-y-4 lg:col-span-4">
                    <div>
                      <h3
                        id={`${layoutPrefix}-members-title`}
                        className="text-lg font-semibold leading-normal text-foreground"
                      >
                        Members
                      </h3>
                      <p className="mt-1 text-sm leading-normal text-muted-foreground">
                        Invite team members to share projects, assign ownership, and manage workspace permissions.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleExport("member")}
                        className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <Download className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                        <span>Download CSV</span>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => openInviteModal("member")}
                        className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <UserPlus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                        <span>Invite a new member</span>
                      </motion.button>
                    </div>
                  </div>

                  <div className="lg:col-span-8">
                    <div className="overflow-hidden rounded-2xl border border-border bg-muted/30 divide-y divide-border">
                      <AnimatePresence initial={false}>
                        {filteredMembers.length > 0 ? (
                          filteredMembers.map((member) => (
                            <MemberRow
                              key={member.id}
                              record={member}
                              onRoleChange={(id, role) =>
                                handleRoleUpdate(id, role, "member")
                              }
                              onRemove={(id) => handleRemoveRow(id, "member")}
                            />
                          ))
                        ) : (
                          <div className="p-6 text-center text-sm leading-normal text-muted-foreground">
                            No workspace members match your current filter.
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </section>

                {/* Section 2: Guest accounts */}
                <section
                  aria-labelledby={`${layoutPrefix}-guests-title`}
                  className="grid grid-cols-1 gap-6 border-t border-border pt-8 lg:grid-cols-12"
                >
                  <div className="space-y-4 lg:col-span-4">
                    <div>
                      <h3
                        id={`${layoutPrefix}-guests-title`}
                        className="text-lg font-semibold leading-normal text-foreground"
                      >
                        Guest accounts
                      </h3>
                      <p className="mt-1 text-sm leading-normal text-muted-foreground">
                        Guest accounts allow external partners to review deliverables and reply inside shared channels.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleExport("guest")}
                        className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <Download className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                        <span>Download CSV</span>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => openInviteModal("guest")}
                        className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <UserPlus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                        <span>Invite a new member</span>
                      </motion.button>
                    </div>
                  </div>

                  <div className="lg:col-span-8">
                    <div className="overflow-hidden rounded-2xl border border-border bg-muted/30 divide-y divide-border">
                      <AnimatePresence initial={false}>
                        {filteredGuests.length > 0 ? (
                          filteredGuests.map((guest) => (
                            <MemberRow
                              key={guest.id}
                              record={guest}
                              onRoleChange={(id, role) =>
                                handleRoleUpdate(id, role, "guest")
                              }
                              onRemove={(id) => handleRemoveRow(id, "guest")}
                            />
                          ))
                        ) : (
                          <div className="p-6 text-center text-sm leading-normal text-muted-foreground">
                            No guest accounts match your current filter.
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </section>

                {/* Section 3: Pending invites */}
                <section
                  aria-labelledby={`${layoutPrefix}-invites-title`}
                  className="grid grid-cols-1 gap-6 border-t border-border pt-8 lg:grid-cols-12"
                >
                  <div className="space-y-2 lg:col-span-4">
                    <h3
                      id={`${layoutPrefix}-invites-title`}
                      className="text-lg font-semibold leading-normal text-foreground"
                    >
                      Pending invites
                    </h3>
                    <p className="text-sm leading-normal text-muted-foreground">
                      Follow up on open workspace invitations or cancel pending access before an invite is accepted.
                    </p>
                  </div>

                  <div className="lg:col-span-8">
                    <div className="overflow-hidden rounded-2xl border border-border bg-muted/30 divide-y divide-border">
                      <AnimatePresence initial={false}>
                        {filteredInvites.length > 0 ? (
                          filteredInvites.map((invite) => {
                            const wasResent = Boolean(resentMap[invite.id]);
                            return (
                              <motion.div
                                key={invite.id}
                                layout
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: 0.18 }}
                                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <div
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold leading-normal text-secondary-foreground"
                                    aria-hidden="true"
                                  >
                                    {invite.initials}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-base font-medium leading-normal text-foreground">
                                      {invite.name}
                                    </p>
                                    <p className="truncate text-sm leading-normal text-muted-foreground">
                                      {invite.email}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                                  <span className="text-sm leading-normal text-muted-foreground">
                                    {invite.invitedAt}
                                  </span>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <motion.button
                                      type="button"
                                      whileTap={{ scale: 0.97 }}
                                      onClick={() => handleResend(invite)}
                                      className={cn(
                                        "inline-flex h-10 min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                                        wasResent
                                          ? "border-primary/40 bg-primary/10 text-foreground"
                                          : "border-border bg-background text-foreground hover:bg-muted"
                                      )}
                                    >
                                      {wasResent && (
                                        <Check
                                          className="h-4 w-4 shrink-0"
                                          strokeWidth={2}
                                          aria-hidden="true"
                                        />
                                      )}
                                      <span>{wasResent ? "Invite sent" : "Resend invite"}</span>
                                    </motion.button>

                                    <motion.button
                                      type="button"
                                      whileTap={{ scale: 0.97 }}
                                      onClick={() => handleRevoke(invite.id)}
                                      className="inline-flex h-10 min-h-10 items-center rounded-full bg-primary px-3.5 py-2 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                    >
                                      Revoke invite
                                    </motion.button>
                                  </div>
                                </div>
                              </motion.div>
                            );
                          })
                        ) : (
                          <div className="p-6 text-center text-sm leading-normal text-muted-foreground">
                            No pending invitations match your current filter.
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </section>
              </motion.div>
            ) : (
              <motion.div
                key={`panel-${activeTab}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="mt-6 rounded-2xl border border-border bg-muted/30 p-6"
              >
                <h3 className="text-lg font-semibold leading-normal text-foreground capitalize">
                  {activeTab} settings
                </h3>
                <p className="mt-1 text-sm leading-normal text-muted-foreground">
                  {activeTab === "personal" &&
                    "Update your profile name, notification digest cadence, and default workspace timezone."}
                  {activeTab === "integrations" &&
                    "Connect version control repositories, webhook endpoints, and directory sync providers."}
                  {activeTab === "billing" &&
                    "Review active workspace seats, download past invoices, and update your billing contact."}
                </p>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab("members")}
                    className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Users className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>Return to Members</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Invite Member Modal */}
        <AnimatePresence>
          {inviteDialogOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
              onClick={() => setInviteDialogOpen(false)}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby={`${layoutPrefix}-invite-modal-title`}
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 8 }}
                transition={{ duration: 0.16 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3
                      id={`${layoutPrefix}-invite-modal-title`}
                      className="text-lg font-semibold leading-normal text-foreground"
                    >
                      Invite a new {inviteKind === "guest" ? "guest" : "member"}
                    </h3>
                    <p className="mt-1 text-sm leading-normal text-muted-foreground">
                      Send an invitation to join the {brandName} workspace.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInviteDialogOpen(false)}
                    aria-label="Close invite dialog"
                    className="inline-flex h-10 min-h-10 min-w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                <form onSubmit={handleSubmitInvite} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor={`${layoutPrefix}-invite-name`}
                      className="block text-sm font-medium leading-normal text-foreground"
                    >
                      Full name
                    </label>
                    <input
                      id={`${layoutPrefix}-invite-name`}
                      type="text"
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      placeholder="Jordan Patel"
                      className="mt-1.5 min-h-10 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`${layoutPrefix}-invite-email`}
                      className="block text-sm font-medium leading-normal text-foreground"
                    >
                      Work email
                    </label>
                    <input
                      id={`${layoutPrefix}-invite-email`}
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="jordan@riddleui.com"
                      className="mt-1.5 min-h-10 w-full rounded-xl border border-input bg-background px-3.5 py-2 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`${layoutPrefix}-invite-kind`}
                        className="block text-sm font-medium leading-normal text-foreground"
                      >
                        Account type
                      </label>
                      <select
                        id={`${layoutPrefix}-invite-kind`}
                        value={inviteKind}
                        onChange={(e) =>
                          setInviteKind(e.target.value as WorkspaceAccountKind)
                        }
                        className="mt-1.5 min-h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <option value="member">Member</option>
                        <option value="guest">Guest account</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`${layoutPrefix}-invite-role`}
                        className="block text-sm font-medium leading-normal text-foreground"
                      >
                        Permission role
                      </label>
                      <select
                        id={`${layoutPrefix}-invite-role`}
                        value={inviteRole}
                        onChange={(e) =>
                          setInviteRole(e.target.value as WorkspaceMemberRole)
                        }
                        className="mt-1.5 min-h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <option value="Standard user">Standard user</option>
                        <option value="Administrator">Administrator</option>
                      </select>
                    </div>
                  </div>

                  {inviteError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-destructive/40 bg-destructive/15 px-3 py-2 text-sm font-medium leading-normal text-foreground"
                    >
                      {inviteError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setInviteDialogOpen(false)}
                      className="inline-flex h-10 min-h-10 items-center rounded-full border border-border bg-background px-4 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex h-10 min-h-10 items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>Send invite</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
