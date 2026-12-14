"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, ChevronDown, Copy, Link2, Loader2, Send, UserPlus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type InviteRole = "Viewer" | "Editor" | "Admin";

export interface WorkspaceMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: InviteRole | "Owner";
  pending?: boolean;
}

export interface InviteMembersCardProps {
  workspace?: string;
  members?: WorkspaceMember[];
  inviteLink?: string;
  defaultRole?: InviteRole;
  /** Called with the invited emails and role after the simulated request resolves. */
  onInvite?: (emails: string[], role: InviteRole) => void;
  className?: string;
}

const ROLES: { value: InviteRole; description: string }[] = [
  { value: "Viewer", description: "Can view and comment on projects" },
  { value: "Editor", description: "Can create and edit any project" },
  { value: "Admin", description: "Full access, billing and members" },
];

const ROLE_BADGE: Record<InviteRole | "Owner", string> = {
  Owner: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  Admin: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
  Editor: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
  Viewer: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
};

const INITIAL_TINTS = [
  "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
];

const DEFAULT_MEMBERS: WorkspaceMember[] = [
  { id: "m1", name: "Olivia Martin", email: "olivia@northwind.io", avatar: "https://cdn.21st.dev/assets/mirror/ff/ff69e06d986306dd387813d2e4f8afda62c6ee5f9fbc7bb83dc69b323b9d3869.jpg", role: "Owner" },
  { id: "m2", name: "Daniel Park", email: "daniel@northwind.io", avatar: "https://cdn.21st.dev/assets/mirror/1e/1eae7b973d325c8ed9241a4b11415e1f2b1b1ab8a21b7ae27889dc55766505d9.jpg", role: "Admin" },
  { id: "m3", name: "Sofia Reyes", email: "sofia@northwind.io", avatar: "https://cdn.21st.dev/assets/mirror/c0/c0343948e45281027b004b3ffe9dcff420da60fd519ffc5fb07aa3234748c0af.jpg", role: "Editor" },
];

const VISIBLE_MEMBERS = 3;

const EMAIL_RE =/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface Chip {
  id: string;
  email: string;
  valid: boolean;
}

function useOutside(open: boolean, ref: React.RefObject<HTMLElement>, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handle);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", handle);
      document.removeEventListener("keydown", key);
    };
  }, [open, ref, onClose]);
}

function RoleSelect({
  value,
  onChange,
  onRemove,
  direction = "down",
  compact,
  label,
}: {
  value: InviteRole;
  onChange: (r: InviteRole) => void;
  onRemove?: () => void;
  direction?: "up" | "down";
  compact?: boolean;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useOutside(open, ref, () => setOpen(false));

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex items-center gap-1 rounded-lg text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60",
          compact
            ? "px-2 py-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            : "h-8 border border-zinc-200 bg-white px-2.5 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800",
        )}
      >
        {value}
        <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: direction === "down" ? -4 : 4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: direction === "down" ? -4 : 4, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "absolute right-0 z-30 w-56 rounded-xl border border-zinc-200 bg-white p-1 shadow-lg shadow-zinc-200/50 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
              direction === "down" ? "top-full mt-1.5 origin-top-right" : "bottom-full mb-1.5 origin-bottom-right",
            )}
          >
            {ROLES.map((r) => (
              <button
                key={r.value}
                type="button"
                role="option"
                aria-selected={r.value === value}
                onClick={() => {
                  onChange(r.value);
                  setOpen(false);
                }}
                className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-zinc-100 focus-visible:bg-zinc-100 focus-visible:outline-none dark:hover:bg-zinc-800 dark:focus-visible:bg-zinc-800"
              >
                <span className="flex-1">
                  <span className="block text-xs font-medium text-zinc-800 dark:text-zinc-100">{r.value}</span>
                  <span className="block text-[11px] leading-snug text-zinc-500 dark:text-zinc-400">{r.description}</span>
                </span>
                {r.value === value && <Check className="mt-0.5 h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />}
              </button>
            ))}
            {onRemove && (
              <>
                <div className="my-1 h-px bg-zinc-100 dark:bg-zinc-800" />
                <button
                  type="button"
                  onClick={() => {
                    onRemove();
                    setOpen(false);
                  }}
                  className="w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 focus-visible:bg-rose-50 focus-visible:outline-none dark:text-rose-400 dark:hover:bg-rose-500/10 dark:focus-visible:bg-rose-500/10"
                >
                  Remove from workspace
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

let chipCounter = 0;

export function InviteMembersCard({
  workspace = "Northwind",
  members: initialMembers = DEFAULT_MEMBERS,
  inviteLink = "https://northwind.app/join/8fK2-xQ7p",
  defaultRole = "Editor",
  onInvite,
  className,
}: InviteMembersCardProps) {
  const [members, setMembers] = useState<WorkspaceMember[]>(initialMembers);
  const [chips, setChips] = useState<Chip[]>([]);
  const [draft, setDraft] = useState("");
  const [role, setRole] = useState<InviteRole>(defaultRole);
  const [sendState, setSendState] = useState<"idle" | "sending" | "sent">("idle");
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  const inputId = useId();
  const statusId = `${inputId}-status`;

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const addEmails = (raw: string) => {
    const parts = raw
      .split(/[\s,;]+/)
      .map((p) => p.trim().toLowerCase())
      .filter(Boolean);
    if (!parts.length) return;
    setChips((prev) => {
      const existing = new Set([...prev.map((c) => c.email), ...members.map((m) => m.email.toLowerCase())]);
      const next = [...prev];
      parts.forEach((email) => {
        if (existing.has(email)) return;
        existing.add(email);
        next.push({ id: `c${chipCounter++}`, email, valid: EMAIL_RE.test(email) });
      });
      return next;
    });
    setDraft("");
  };

  const validChips = chips.filter((c) => c.valid);
  const invalidCount = chips.length - validChips.length;
  const canSend = validChips.length > 0 && invalidCount === 0 && sendState === "idle";

  const send = () => {
    if (draft.trim()) {
      addEmails(draft);
      return;
    }
    if (!canSend) return;
    setSendState("sending");
    later(() => {
      const emails = validChips.map((c) => c.email);
      setExpanded(false);
      setMembers((prev) => [
        ...emails.map((email) => ({
          id: `inv-${email}`,
          name: email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()),
          email,
          role,
          pending: true,
        })),
        ...prev,
      ]);
      setChips([]);
      setSendState("sent");
      onInvite?.(emails, role);
      later(() => setSendState("idle"), 1800);
    }, 1100);
  };

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(inviteLink);
    } catch {
      /* clipboard unavailable — still show feedback */
    }
    setCopied(true);
    later(() => setCopied(false), 1800);
  };

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
          <UserPlus className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
        </div>
        <div>
          <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Invite to workspace</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Collaborate with your team on {workspace}.</p>
        </div>
      </div>

      <label htmlFor={inputId} className="mt-4 block text-[11px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
        Email addresses
      </label>
      <div
        onClick={() => inputRef.current?.focus()}
        className={cn(
          "mt-1.5 flex items-start gap-2 rounded-2xl border bg-zinc-50/60 p-1.5 pl-2 transition-colors",
          "focus-within:border-zinc-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-zinc-900/5",
          "dark:bg-zinc-800/40 dark:focus-within:border-zinc-500 dark:focus-within:bg-zinc-900 dark:focus-within:ring-white/5",
          invalidCount ? "border-rose-300 dark:border-rose-500/40" : "border-zinc-200 dark:border-zinc-700",
        )}
      >
        <div className="flex max-h-[76px] min-h-[32px] flex-1 flex-wrap items-center gap-1.5 overflow-y-auto">
          <AnimatePresence initial={false}>
            {chips.map((c) => (
              <motion.span
                key={c.id}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.12 } }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                title={c.valid ? c.email : "Not a valid email address"}
                className={cn(
                  "flex h-6 items-center gap-1 rounded-full border pl-2 pr-0.5 text-xs",
                  c.valid
                    ? "border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                    : "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300",
                )}
              >
                {!c.valid && <AlertCircle className="h-3 w-3" />}
                <span className="max-w-[150px] truncate">{c.email}</span>
                <button
                  type="button"
                  aria-label={`Remove ${c.email}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setChips((prev) => prev.filter((x) => x.id !== c.id));
                    inputRef.current?.focus();
                  }}
                  className={cn(
                    "grid h-5 w-5 place-items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60",
                    c.valid
                      ? "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                      : "text-rose-400 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-500/20",
                  )}
                >
                  <X className="h-3 w-3" />
                </button>
              </motion.span>
            ))}
          </AnimatePresence>
          <input
            ref={inputRef}
            id={inputId}
            value={draft}
            type="text"
            inputMode="email"
            autoComplete="off"
            placeholder={chips.length ? "Add another…" : "name@company.com, …"}
            aria-describedby={statusId}
            disabled={sendState === "sending"}
            onChange={(e) => {
              const v = e.target.value;
              if (/[,;\s]$/.test(v)) addEmails(v);
              else setDraft(v);
            }}
            onPaste={(e) => {
              const text = e.clipboardData.getData("text");
              if (/[,;\s]/.test(text.trim())) {
                e.preventDefault();
                addEmails(draft + text);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (draft.trim()) addEmails(draft);
                else send();
              } else if (e.key === "Backspace" && !draft && chips.length) {
                setChips((prev) => prev.slice(0, -1));
              }
            }}
            onBlur={() => draft.trim() && addEmails(draft)}
            className="h-7 min-w-[110px] flex-1 bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-50 dark:placeholder:text-zinc-500"
          />
        </div>
        <div onClick={(e) => e.stopPropagation()}>
          <RoleSelect value={role} onChange={setRole} label="Role for new invites" />
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-3">
        <p id={statusId} aria-live="polite" className="min-w-0 text-xs">
          {invalidCount > 0 ? (
            <span className="text-rose-500 dark:text-rose-400">
              Remove {invalidCount} invalid {invalidCount === 1 ? "address" : "addresses"} to continue
            </span>
          ) : sendState === "sent" ? (
            <span className="text-emerald-600 dark:text-emerald-400">Invitations are on their way</span>
          ) : (
            <span className="text-zinc-400 dark:text-zinc-500">
              {validChips.length ? `${validChips.length} ${validChips.length === 1 ? "person" : "people"} as ${role}` : "Press Enter or comma to add"}
            </span>
          )}
        </p>
        <motion.button
          type="button"
          onClick={send}
          disabled={!canSend && sendState !== "sent"}
          whileTap={canSend ? { scale: 0.97 } : undefined}
          layout
          className={cn(
            "flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-zinc-900",
            sendState === "sent"
              ? "bg-emerald-500 text-white focus-visible:ring-emerald-400"
              : "bg-zinc-900 text-white hover:bg-zinc-800 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-400 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={sendState}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-1.5"
            >
              {sendState === "sending" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Sending
                </>
              ) : sendState === "sent" ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={3} /> Sent
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" /> Send invite
                </>
              )}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">Members</span>
        {members.length > VISIBLE_MEMBERS ? (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            className="rounded-md text-[11px] font-medium text-zinc-500 transition-colors hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            {expanded ? "Show less" : `Show all ${members.length}`}
          </button>
        ) : (
          <span className="text-[11px] tabular-nums text-zinc-400 dark:text-zinc-500">{members.length}</span>
        )}
      </div>
      <ul className="mt-1.5 space-y-0.5">
        <AnimatePresence initial={false}>
          {(expanded ? members : members.slice(0, VISIBLE_MEMBERS)).map((m) => (
            <motion.li
              key={m.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                {m.avatar ? (
                  <img src={m.avatar} alt="" className="h-8 w-8 shrink-0 rounded-full object-cover" />
                ) : (
                  <span
                    aria-hidden
                    className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold uppercase", INITIAL_TINTS[m.email.length % INITIAL_TINTS.length])}
                  >
                    {m.email[0]}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-sm font-medium text-zinc-800 dark:text-zinc-100">
                    <span className="truncate">{m.name}</span>
                    {m.pending && (
                      <span className="shrink-0 rounded-md bg-amber-50 px-1.5 py-px text-[10px] font-medium text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                        Invited
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-zinc-400 dark:text-zinc-500">{m.email}</p>
                </div>
                {m.role === "Owner" ? (
                  <span className={cn("rounded-lg px-2 py-1 text-xs font-medium", ROLE_BADGE.Owner)}>Owner</span>
                ) : (
                  <RoleSelect
                    compact
                    direction="up"
                    value={m.role}
                    label={`Role for ${m.name}`}
                    onChange={(r) => setMembers((prev) => prev.map((x) => (x.id === m.id ? { ...x, role: r } : x)))}
                    onRemove={() => setMembers((prev) => prev.filter((x) => x.id !== m.id))}
                  />
                )}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <div className="mt-3 flex items-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-50/60 p-1.5 pl-3 dark:border-zinc-700 dark:bg-zinc-800/40">
        <Link2 className="h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500" />
        <span className="min-w-0 flex-1 truncate text-xs text-zinc-500 dark:text-zinc-400" title={inviteLink}>
          {inviteLink.replace(/^https?:\/\//, "")}
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Invite link copied" : "Copy invite link"}
          className={cn(
            "relative flex h-7 w-[78px] shrink-0 items-center justify-center gap-1 overflow-hidden rounded-lg border text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60",
            copied
              ? "border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800",
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? "y" : "n"}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-1"
            >
              {copied ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </div>
  );
}

export default InviteMembersCard;
