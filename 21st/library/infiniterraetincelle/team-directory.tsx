"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Crown,
  Mail,
  RotateCcw,
  Search,
  Send,
  Trash2,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type TeamRole = "owner" | "admin" | "editor" | "viewer";

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  /** Members added through the invite form start as invited. @default "active" */
  status?: "active" | "invited";
};

export type TeamDirectoryProps = React.ComponentProps<"div"> & {
  members: TeamMember[];
  title?: string;
  description?: string;
  /** Called after a valid invitation is sent. */
  onInvite?: (email: string, role: TeamRole) => void;
  /** Called when an existing member changes role. */
  onRoleChange?: (member: TeamMember, role: TeamRole) => void;
  /** Called when a member is removed. */
  onRemove?: (member: TeamMember) => void;
};

const ROLES: Record<
  TeamRole,
  { label: string; badge: string; dot: string; hint: string }
> = {
  owner: {
    label: "Owner",
    badge: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
    hint: "Full access, including billing and deletion.",
  },
  admin: {
    label: "Admin",
    badge: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    dot: "bg-violet-500",
    hint: "Can manage members, settings and content.",
  },
  editor: {
    label: "Editor",
    badge: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    dot: "bg-sky-500",
    hint: "Can create and publish content.",
  },
  viewer: {
    label: "Viewer",
    badge: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
    hint: "Read-only access to shared content.",
  },
};

const ROLE_ORDER: TeamRole[] = ["owner", "admin", "editor", "viewer"];

const AVATAR_TONES = [
  "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  "bg-rose-500/15 text-rose-700 dark:text-rose-300",
];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function toneFor(value: string): string {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 9973;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length] ?? AVATAR_TONES[0];
}

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "New member";
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type RemovedMember = { member: TeamMember; index: number };

type Notice = { message: string } | null;

/**
 * A team directory with member cards, live search, role filters driven by a
 * keyboard radio group, an inline invitation form with validation, editable
 * roles, removal with undo and a polite announcement region.
 *
 * @requires react, motion/react, lucide-react
 */
export function TeamDirectory({
  members,
  title = "Team",
  description = "Everyone with access to this workspace, and what they can do.",
  onInvite,
  onRoleChange,
  onRemove,
  className,
  ...props
}: TeamDirectoryProps) {
  const reduce = useHydratedReducedMotion();
  const [roster, setRoster] = React.useState<TeamMember[]>(members);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<TeamRole | "all">("all");
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState<TeamRole>("editor");
  const [inviteError, setInviteError] = React.useState("");
  const [removed, setRemoved] = React.useState<RemovedMember | null>(null);
  const [notice, setNotice] = React.useState<Notice>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const inviteInputRef = React.useRef<HTMLInputElement | null>(null);
  const chipRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const undoTimer = React.useRef<number | null>(null);
  const noticeTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    setRoster(members);
  }, [members]);

  React.useEffect(() => {
    if (!inviteOpen) return;
    const timer = window.setTimeout(() => inviteInputRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [inviteOpen]);

  React.useEffect(
    () => () => {
      if (undoTimer.current !== null) window.clearTimeout(undoTimer.current);
      if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  const showNotice = (message: string) => {
    setNotice({ message });
    if (noticeTimer.current !== null) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 3200);
  };

  const counts = React.useMemo(() => {
    const result: Record<TeamRole | "all", number> = {
      all: roster.length,
      owner: 0,
      admin: 0,
      editor: 0,
      viewer: 0,
    };
    roster.forEach((member) => {
      result[member.role] += 1;
    });
    return result;
  }, [roster]);

  const needle = query.trim().toLowerCase();
  const filtered = roster.filter((member) => {
    if (filter !== "all" && member.role !== filter) return false;
    if (!needle) return true;
    return (
      member.name.toLowerCase().includes(needle) ||
      member.email.toLowerCase().includes(needle)
    );
  });

  const invitedCount = roster.filter(
    (member) => member.status === "invited",
  ).length;

  const chips: { id: TeamRole | "all"; label: string }[] = [
    { id: "all", label: "Everyone" },
    ...ROLE_ORDER.map((role) => ({ id: role, label: ROLES[role].label })),
  ];

  const changeFilter = (next: TeamRole | "all") => {
    setFilter(next);
    setQuery("");
  };

  const handleChipKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    id: TeamRole | "all",
  ) => {
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight" &&
      event.key !== "ArrowUp" &&
      event.key !== "ArrowDown"
    ) {
      return;
    }
    event.preventDefault();
    const index = chips.findIndex((chip) => chip.id === id);
    const offset =
      event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    const next = chips[(index + offset + chips.length) % chips.length];
    if (next) {
      changeFilter(next.id);
      chipRefs.current.get(next.id)?.focus();
    }
  };

  const sendInvite = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = inviteEmail.trim();
    if (!EMAIL_PATTERN.test(email)) {
      setInviteError("Enter a valid email address.");
      return;
    }
    if (
      roster.some(
        (member) => member.email.toLowerCase() === email.toLowerCase(),
      )
    ) {
      setInviteError("Someone with this email is already in the workspace.");
      return;
    }
    const member: TeamMember = {
      id: `invite-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: nameFromEmail(email),
      email,
      role: inviteRole,
      status: "invited",
    };
    setRoster((current) => [...current, member]);
    onInvite?.(email, inviteRole);
    setInviteEmail("");
    setInviteRole("editor");
    setInviteError("");
    setInviteOpen(false);
    setFilter("all");
    setQuery("");
    showNotice(`Invitation sent to ${email}.`);
    setAnnouncement(`Invitation sent to ${email} as ${ROLES[inviteRole].label}.`);
  };

  const changeRole = (member: TeamMember, role: TeamRole) => {
    setRoster((current) =>
      current.map((entry) =>
        entry.id === member.id ? { ...entry, role } : entry,
      ),
    );
    onRoleChange?.(member, role);
    showNotice(`${member.name} is now ${ROLES[role].label.toLowerCase()}.`);
    setAnnouncement(`${member.name} is now ${ROLES[role].label}.`);
  };

  const removeMember = (member: TeamMember) => {
    if (member.role === "owner") return;
    const index = roster.findIndex((entry) => entry.id === member.id);
    if (index < 0) return;
    setRoster((current) => current.filter((entry) => entry.id !== member.id));
    setRemoved({ member, index });
    if (undoTimer.current !== null) window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setRemoved(null), 5000);
    onRemove?.(member);
    setAnnouncement(`${member.name} was removed from the workspace.`);
  };

  const undoRemove = () => {
    if (!removed) return;
    setRoster((current) => {
      const next = current.slice();
      next.splice(Math.min(removed.index, next.length), 0, removed.member);
      return next;
    });
    showNotice(`${removed.member.name} was restored.`);
    setRemoved(null);
    if (undoTimer.current !== null) window.clearTimeout(undoTimer.current);
  };

  const clearFilters = () => {
    setQuery("");
    setFilter("all");
  };

  return (
    <div
      data-slot="team-directory"
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <UsersRound className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
            <p className="text-sm leading-5 text-muted-foreground">{description}</p>
            <p className="text-xs text-muted-foreground">
              {roster.length} {roster.length === 1 ? "person" : "people"}
              {invitedCount > 0 ? ` · ${invitedCount} invitation pending` : ""}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setInviteOpen((value) => !value);
            setInviteError("");
          }}
          aria-expanded={inviteOpen}
          aria-controls="team-invite-panel"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {inviteOpen ? (
            <X className="size-3.5" aria-hidden="true" />
          ) : (
            <UserPlus className="size-3.5" aria-hidden="true" />
          )}
          {inviteOpen ? "Close" : "Invite people"}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {inviteOpen ? (
          <motion.div
            id="team-invite-panel"
            key="invite"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
            className="overflow-hidden"
          >
            <form
              onSubmit={sendInvite}
              noValidate
              className="flex flex-col gap-2 rounded-xl border border-dashed border-border bg-muted/30 p-3"
            >
              <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_150px_auto]">
                <label className="relative flex items-center">
                  <span className="sr-only">Email address</span>
                  <Mail
                    className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    ref={inviteInputRef}
                    type="email"
                    value={inviteEmail}
                    onChange={(event) => {
                      setInviteEmail(event.target.value);
                      if (inviteError) setInviteError("");
                    }}
                    placeholder="name@example.com"
                    aria-invalid={inviteError ? true : undefined}
                    aria-describedby={inviteError ? "invite-error" : "invite-hint"}
                    className="h-8 w-full rounded-md border border-border bg-background pl-8 pr-2.5 text-xs outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
                  />
                </label>
                <label className="flex flex-col">
                  <span className="sr-only">Role for the invitation</span>
                  <select
                    value={inviteRole}
                    onChange={(event) =>
                      setInviteRole(event.target.value as TeamRole)
                    }
                    className="h-8 rounded-md border border-border bg-background px-2 text-xs outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
                  >
                    <option value="admin">Admin</option>
                    <option value="editor">Editor</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </label>
                <button
                  type="submit"
                  disabled={inviteEmail.trim().length === 0}
                  className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Send className="size-3" aria-hidden="true" />
                  Send invite
                </button>
              </div>
              {inviteError ? (
                <p
                  id="invite-error"
                  role="alert"
                  className="text-[11px] font-medium text-rose-600 dark:text-rose-400"
                >
                  {inviteError}
                </p>
              ) : (
                <p id="invite-hint" className="text-[11px] text-muted-foreground">
                  {ROLES[inviteRole].hint}
                </p>
              )}
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative flex w-full max-w-xs items-center">
            <span className="sr-only">Search team members</span>
            <Search
              className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name or email"
              className="h-8 w-full rounded-md border border-border bg-background pl-8 pr-8 text-xs outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-1.5 grid size-5 place-items-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            ) : null}
          </label>

          <div
            role="radiogroup"
            aria-label="Filter by role"
            className="flex flex-wrap items-center gap-1"
          >
            {chips.map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  ref={(element) => {
                    if (element) chipRefs.current.set(chip.id, element);
                    else chipRefs.current.delete(chip.id);
                  }}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => changeFilter(chip.id)}
                  onKeyDown={(event) => handleChipKeyDown(event, chip.id)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    active
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:text-foreground",
                  )}
                >
                  {chip.label}
                  <span className="tabular-nums opacity-70">{counts[chip.id]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence initial={false}>
          {notice ? (
            <motion.div
              key={notice.message}
              initial={reduce ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
              role="status"
              className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/[0.07] px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300"
            >
              <Check className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="flex-1">{notice.message}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss message"
                className="grid size-5 place-items-center rounded text-emerald-700/70 hover:text-emerald-700 dark:text-emerald-300/70 dark:hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {removed ? (
            <motion.div
              key="undo"
              initial={reduce ? false : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
              className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs"
            >
              <span className="truncate">
                Removed <span className="font-medium">{removed.member.name}</span>
              </span>
              <button
                type="button"
                onClick={undoRemove}
                className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                Undo
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-10 text-center">
          <UsersRound className="size-5 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium">Nobody matches these filters</p>
          <p className="text-xs text-muted-foreground">
            Try another search, or show the whole directory.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="grid gap-2.5 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {filtered.map((member) => {
              const role = ROLES[member.role];
              const invited = member.status === "invited";
              return (
                <motion.li
                  key={member.id}
                  layout={reduce ? false : true}
                  initial={reduce ? false : { opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.97, transition: { duration: 0.16 } }
                  }
                  transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3"
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold",
                        toneFor(member.id),
                      )}
                      aria-hidden="true"
                    >
                      {initials(member.name)}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-medium">
                          {member.name}
                        </span>
                        {member.role === "owner" ? (
                          <Crown
                            className="size-3 shrink-0 text-amber-500"
                            aria-label="Workspace owner"
                          />
                        ) : null}
                        {invited ? (
                          <span className="rounded-full bg-amber-500/10 px-1.5 py-px text-[9px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                            Invited
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-[9px] font-medium uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                            <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                            Active
                          </span>
                        )}
                      </div>
                      <span className="truncate text-xs text-muted-foreground">
                        {member.email}
                      </span>
                    </div>
                    {member.role !== "owner" ? (
                      <button
                        type="button"
                        onClick={() => removeMember(member)}
                        aria-label={`Remove ${member.name} from the workspace`}
                        className="grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                      Role
                    </span>
                    {member.role === "owner" ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          role.badge,
                        )}
                      >
                        <Crown className="size-2.5" aria-hidden="true" />
                        {role.label}
                      </span>
                    ) : (
                      <select
                        value={member.role}
                        onChange={(event) =>
                          changeRole(member, event.target.value as TeamRole)
                        }
                        aria-label={`Role for ${member.name}`}
                        className="h-7 rounded-md border border-border bg-background px-1.5 text-xs font-medium outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
                      >
                        <option value="admin">Admin</option>
                        <option value="editor">Editor</option>
                        <option value="viewer">Viewer</option>
                      </select>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      <p className="text-xs text-muted-foreground">
        Showing {filtered.length} of {roster.length} people.
      </p>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default TeamDirectory;

