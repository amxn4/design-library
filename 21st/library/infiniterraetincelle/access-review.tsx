"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Flag,
  Lock,
  RotateCcw,
  Save,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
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

export type AccessRole = {
  id: string;
  name: string;
  description: string;
  /** Role this one inherits grants from. Inherited cells cannot be edited directly. */
  inherits?: string;
  /** Owners and other protected roles keep every permission. */
  locked?: boolean;
};

export type AccessPermission = {
  id: string;
  label: string;
  description: string;
  group: string;
  critical?: boolean;
};

export type AccessGrants = Record<string, Record<string, boolean>>;

export type AccessReviewProps = React.ComponentProps<"div"> & {
  roles: AccessRole[];
  permissions: AccessPermission[];
  /** Grants shown in the editable matrix. */
  initialGrants: AccessGrants;
  /** Last saved grants used to highlight unsaved changes. Defaults to `initialGrants`. */
  savedGrants?: AccessGrants;
  title?: string;
  description?: string;
  /** Surface style: "plain" drops the card frame and "glass" adds a translucent backdrop. @default "card" */
  variant?: "card" | "plain" | "glass";
  /** Permission group shown on mount. @default "all" */
  defaultGroup?: string;
  /** Open the guided review on mount. @default false */
  defaultReviewing?: boolean;
  onSave?: (grants: AccessGrants) => void;
};

type Decision = "approved" | "flagged";

function cloneGrants(grants: AccessGrants): AccessGrants {
  return Object.fromEntries(
    Object.entries(grants).map(([roleId, permissions]) => [roleId, { ...permissions }]),
  );
}

export function AccessReview({
  roles,
  permissions,
  initialGrants,
  savedGrants,
  title = "Access review",
  description,
  variant = "card",
  defaultGroup = "all",
  defaultReviewing = false,
  onSave,
  className,
  ...props
}: AccessReviewProps) {
  const reduce = useHydratedReducedMotion();
  const [grants, setGrants] = React.useState<AccessGrants>(() => cloneGrants(initialGrants));
  const [baseline, setBaseline] = React.useState<AccessGrants>(() =>
    cloneGrants(savedGrants ?? initialGrants),
  );
  const [query, setQuery] = React.useState("");
  const [group, setGroup] = React.useState(defaultGroup);
  const [reviewing, setReviewing] = React.useState(defaultReviewing);
  const [reviewIndex, setReviewIndex] = React.useState(0);
  const [decisions, setDecisions] = React.useState<Record<string, Decision>>({});
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [note, setNote] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const noticeTimer = React.useRef<number | null>(null);
  const groupRefs = React.useRef(new Map<string, HTMLButtonElement>());

  React.useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  const announce = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3800);
  };

  const effectiveGrant = React.useCallback(
    (roleId: string, permissionId: string, seen: Set<string> = new Set()): boolean => {
      const role = roles.find((entry) => entry.id === roleId);
      if (!role) return false;
      if (role.locked) return true;
      if (seen.has(roleId)) return false;
      if (grants[roleId]?.[permissionId]) return true;
      if (role.inherits) {
        seen.add(roleId);
        return effectiveGrant(role.inherits, permissionId, seen);
      }
      return false;
    },
    [grants, roles],
  );

  const isInherited = (role: AccessRole, permissionId: string) =>
    !role.locked &&
    Boolean(role.inherits) &&
    !grants[role.id]?.[permissionId] &&
    effectiveGrant(role.inherits ?? "", permissionId);

  const groups = ["all", ...Array.from(new Set(permissions.map((permission) => permission.group)))];
  const visiblePermissions = permissions.filter((permission) => {
    const matchesGroup = group === "all" || permission.group === group;
    const matchesQuery = `${permission.label} ${permission.description} ${permission.group}`
      .toLowerCase()
      .includes(query.toLowerCase());
    return matchesGroup && matchesQuery;
  });

  const changes = React.useMemo(() => {
    const list: { roleId: string; permissionId: string; next: boolean }[] = [];
    roles.forEach((role) => {
      permissions.forEach((permission) => {
        const before = Boolean(baseline[role.id]?.[permission.id]);
        const after = Boolean(grants[role.id]?.[permission.id]);
        if (before !== after) list.push({ roleId: role.id, permissionId: permission.id, next: after });
      });
    });
    return list;
  }, [baseline, grants, permissions, roles]);

  const criticalExposed = React.useMemo(() => {
    let count = 0;
    roles.forEach((role) => {
      if (role.locked) return;
      permissions.forEach((permission) => {
        if (permission.critical && effectiveGrant(role.id, permission.id)) count += 1;
      });
    });
    return count;
  }, [effectiveGrant, permissions, roles]);

  const decided = Object.keys(decisions).length;
  const currentRole = roles[reviewIndex] ?? null;

  const toggle = (role: AccessRole, permissionId: string) => {
    if (role.locked || isInherited(role, permissionId)) return;
    setGrants((current) => ({
      ...current,
      [role.id]: {
        ...current[role.id],
        [permissionId]: !current[role.id]?.[permissionId],
      },
    }));
  };

  const startReview = () => {
    setReviewing(true);
    setReviewIndex(0);
    setDecisions({});
    setNotes({});
    setNote("");
    announce(`Review started. ${roles.length} roles to walk.`);
  };

  const decide = (decision: Decision) => {
    if (!currentRole) return;
    setDecisions((current) => ({ ...current, [currentRole.id]: decision }));
    if (decision === "flagged") {
      setNotes((current) => ({
        ...current,
        [currentRole.id]: note.trim() || "Needs a follow-up before this role is approved.",
      }));
    }
    if (reviewIndex >= roles.length - 1) {
      setReviewIndex(roles.length);
      announce("Every role reviewed. Review the summary and save.");
    } else {
      setReviewIndex((current) => current + 1);
      setNote("");
      announce(
        `${currentRole.name} ${decision === "approved" ? "approved" : "flagged"}. Next role ready.`,
      );
    }
  };

  const cancelReview = () => {
    setReviewing(false);
    setReviewIndex(0);
    setDecisions({});
    setNotes({});
    announce("Review cancelled.");
  };

  const save = () => {
    setBaseline(cloneGrants(grants));
    setReviewing(false);
    setReviewIndex(0);
    setDecisions({});
    setNotes({});
    announce("Access changes saved.");
    onSave?.(cloneGrants(grants));
  };

  const reset = () => {
    setGrants(cloneGrants(baseline));
    setDecisions({});
    setNotes({});
    announce("Changes discarded.");
  };

  const onGroupKey = (event: React.KeyboardEvent, current: string) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const index = groups.indexOf(current);
    event.preventDefault();
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = groups.length - 1;
    else if (event.key === "ArrowRight") next = index === groups.length - 1 ? 0 : index + 1;
    else next = index === 0 ? groups.length - 1 : index - 1;
    const target = groups[next] ?? "all";
    setGroup(target);
    groupRefs.current.get(target)?.focus();
  };

  return (
    <div
      data-slot="access-review"
      data-variant={variant}
      data-changes={changes.length}
      data-critical={criticalExposed}
      data-review={reviewing ? "open" : "closed"}
      data-decided={decided}
      className={cn(
        "flex w-full max-w-6xl flex-col gap-4",
        variant === "plain"
          ? "text-foreground"
          : variant === "glass"
            ? "rounded-2xl border border-border/60 bg-card/70 p-4 text-card-foreground shadow-xl shadow-foreground/5 backdrop-blur-xl sm:p-6"
            : "rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 place-items-center rounded-xl bg-gradient-to-br from-teal-500/15 via-teal-500/10 to-teal-500/5 text-teal-600 ring-1 ring-inset ring-teal-500/10 dark:text-teal-300">
            <Shield className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
            {description ? (
              <p className="max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {reviewing ? (
            <button
              type="button"
              onClick={cancelReview}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-3.5" aria-hidden="true" />
              Exit review
            </button>
          ) : (
            <button
              type="button"
              onClick={startReview}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Start review
            </button>
          )}
          <button
            type="button"
            onClick={save}
            disabled={changes.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Save className="size-3.5" aria-hidden="true" />
            Save
          </button>
        </div>
      </header>

      <div className="grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-background p-3">
          <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Roles</p>
          <p className="mt-0.5 text-lg font-semibold">{roles.length}</p>
          <p className="text-sm text-muted-foreground">across {groups.length - 1} permission groups</p>
        </div>
        <div className={cn("rounded-xl border p-3", changes.length > 0 ? "border-primary/30 bg-primary/[0.04]" : "border-border bg-background")}>
          <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Unsaved changes</p>
          <p className="mt-0.5 text-lg font-semibold">{changes.length}</p>
          <p className="text-sm text-muted-foreground">{changes.length === 0 ? "matrix matches the saved state" : "review before saving"}</p>
        </div>
        <div className={cn("rounded-xl border p-3", criticalExposed > 0 ? "border-amber-500/30 bg-amber-500/10" : "border-emerald-500/30 bg-emerald-500/10")}>
          <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">Critical grants</p>
          <p className="mt-0.5 text-lg font-semibold">{criticalExposed}</p>
          <p className={cn("text-sm", criticalExposed > 0 ? "text-amber-700 dark:text-amber-300" : "text-emerald-700 dark:text-emerald-300")}>
            {criticalExposed > 0 ? "sensitive permissions are assigned" : "no sensitive permission outside the owner"}
          </p>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {reviewing ? (
          <motion.section
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
            aria-label="Guided access review"
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-primary/30 bg-primary/[0.03] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                    Guided review · {Math.min(decided, roles.length)} of {roles.length} roles
                  </p>
                  <h4 className="mt-0.5 text-sm font-semibold">
                    {currentRole ? currentRole.name : "Review summary"}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {currentRole
                      ? currentRole.description
                      : `${Object.values(decisions).filter((value) => value === "approved").length} approved, ${Object.values(decisions).filter((value) => value === "flagged").length} flagged.`}
                  </p>
                </div>
                <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-1 text-sm font-semibold text-primary">
                  {roles.length > 0 ? Math.round((Math.min(decided, roles.length) / roles.length) * 100) : 0}%
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full rounded-full bg-primary"
                  animate={{ width: `${roles.length > 0 ? (Math.min(decided, roles.length) / roles.length) * 100 : 0}%` }}
                  initial={false}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 150, damping: 24 }}
                />
              </div>

              {currentRole ? (
                <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                  <label className="flex flex-col gap-1 text-sm font-medium">
                    Review note (optional)
                    <input
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") decide("approved");
                        if (event.key === "Escape") cancelReview();
                      }}
                      placeholder="Add context for the audit trail"
                      className="rounded-md border border-border bg-background px-2 py-1.5 text-sm font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => decide("flagged")}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-sm font-semibold text-amber-700 transition-colors hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-amber-300"
                    >
                      <Flag className="size-3" aria-hidden="true" />
                      Flag role
                    </button>
                    <button
                      type="button"
                      onClick={() => decide("approved")}
                      className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Check className="size-3" aria-hidden="true" />
                      Approve role
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <ul className="space-y-0.5">
                    {roles.map((role) => (
                      <li key={role.id} className="flex items-center gap-1.5 text-sm">
                        {decisions[role.id] === "approved" ? (
                          <CheckCircle2 className="size-3 text-emerald-500" aria-hidden="true" />
                        ) : (
                          <Flag className="size-3 text-amber-500" aria-hidden="true" />
                        )}
                        <span className="font-medium">{role.name}</span>
                        <span className="text-muted-foreground">
                          {decisions[role.id] === "approved" ? "approved" : notes[role.id] ?? "flagged"}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={save}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Save className="size-3" aria-hidden="true" />
                    Save review
                  </button>
                </div>
              )}
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="relative min-w-[180px] flex-1">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Search permissions</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search permissions"
            aria-label="Search permissions"
            className="w-full rounded-lg border border-border bg-background py-1.5 pl-7 pr-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <div role="radiogroup" aria-label="Permission group" className="flex flex-wrap items-center gap-0.5 rounded-lg border border-border bg-background p-0.5">
          {groups.map((value) => {
            const label = value === "all" ? "All groups" : value;
            const selected = group === value;
            return (
              <button
                key={value}
                ref={(node) => {
                  if (node) groupRefs.current.set(value, node);
                  else groupRefs.current.delete(value);
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setGroup(value)}
                onKeyDown={(event) => onGroupKey(event, value)}
                className={cn(
                  "relative rounded-md px-2 py-1 text-sm font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId={reduce ? undefined : "access-group"}
                    className="absolute inset-0 rounded-md bg-primary"
                    transition={{ type: "spring", stiffness: 340, damping: 30 }}
                  />
                ) : null}
                <span className="relative">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-background">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className="sticky left-0 z-10 bg-background px-3 py-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Permission
              </th>
              {roles.map((role) => {
                const granted = permissions.filter((permission) =>
                  effectiveGrant(role.id, permission.id),
                ).length;
                const coverage = Math.round((granted / Math.max(1, permissions.length)) * 100);
                return (
                  <th key={role.id} scope="col" className="px-2 py-2 text-center">
                    <span className="flex flex-col items-center gap-0.5">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold">
                        {role.name}
                        {role.locked ? <Lock className="size-2.5 text-muted-foreground" aria-label="Protected role" /> : null}
                      </span>
                      <span className="text-sm font-normal text-muted-foreground">
                        {role.inherits ? `inherits ${roles.find((entry) => entry.id === role.inherits)?.name ?? "parent"}` : role.locked ? "full access" : "custom"}
                      </span>
                      <span className="mt-0.5 flex w-12 items-center gap-1">
                        <span className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                          <span
                            className="block h-full rounded-full bg-primary"
                            style={{ width: `${coverage}%` }}
                          />
                        </span>
                        <span className="text-[9px] tabular-nums text-muted-foreground">{coverage}%</span>
                      </span>
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visiblePermissions.map((permission, index) => {
              const previousGroup = visiblePermissions[index - 1]?.group;
              const showGroup = index === 0 || previousGroup !== permission.group;
              return (
                <React.Fragment key={permission.id}>
                  {showGroup ? (
                    <tr>
                      <th
                        colSpan={roles.length + 1}
                        scope="colgroup"
                        className="sticky left-0 bg-muted/60 px-3 py-1 text-left text-sm font-semibold uppercase tracking-wide text-muted-foreground"
                      >
                        {permission.group}
                      </th>
                    </tr>
                  ) : null}
                  <tr className="border-t border-border/70">
                    <th scope="row" className="sticky left-0 z-10 bg-background px-3 py-1.5 text-left font-normal">
                      <span className="flex items-start gap-1.5">
                        {permission.critical ? (
                          <ShieldAlert className="mt-0.5 size-3 shrink-0 text-amber-500" aria-label="Sensitive permission" />
                        ) : (
                          <span className="mt-1 size-1 shrink-0 rounded-full bg-muted-foreground/40" aria-hidden="true" />
                        )}
                        <span>
                          <span className="block text-sm font-medium leading-4">{permission.label}</span>
                          <span className="block text-sm leading-3 text-muted-foreground">{permission.description}</span>
                        </span>
                      </span>
                    </th>
                    {roles.map((role) => {
                      const own = Boolean(grants[role.id]?.[permission.id]);
                      const inherited = isInherited(role, permission.id);
                      const checked = role.locked ? true : own || inherited;
                      const changed = own !== Boolean(baseline[role.id]?.[permission.id]);
                      return (
                        <td key={role.id} className="px-2 py-1.5 text-center align-middle">
                          <label
                            className={cn(
                              "inline-flex size-5 items-center justify-center rounded border transition-colors",
                              checked
                                ? role.locked
                                  ? "border-primary/40 bg-primary/15 text-primary"
                                  : inherited
                                    ? "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300"
                                    : "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background",
                              changed ? "ring-2 ring-amber-500/40" : "",
                              role.locked || inherited ? "cursor-not-allowed opacity-80" : "cursor-pointer",
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={role.locked || inherited || reviewing}
                              onChange={() => toggle(role, permission.id)}
                              aria-label={`${role.name}: ${permission.label}`}
                              className="sr-only"
                            />
                            {checked ? (
                              inherited ? <Lock className="size-2.5" aria-hidden="true" /> : <Check className="size-3" aria-hidden="true" />
                            ) : null}
                          </label>
                        </td>
                      );
                    })}
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
        {visiblePermissions.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-sm font-medium">No permission matches this view</p>
            <p className="mt-0.5 text-sm text-muted-foreground">Clear the search or switch the group.</p>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Lock className="size-2.5 text-sky-500" aria-hidden="true" />
          Inherited grants are locked. Adjust the parent role to change them.
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="size-2 rounded-sm bg-amber-500/40" aria-hidden="true" />
          Highlighted cells differ from the saved matrix.
        </span>
      </div>

      <AnimatePresence>
        {changes.length > 0 ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm"
          >
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <AlertTriangle className="size-3.5 text-amber-500" aria-hidden="true" />
              {changes.length} unsaved grant{changes.length === 1 ? "" : "s"}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1 font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                Discard
              </button>
              <button
                type="button"
                onClick={save}
                className="inline-flex items-center gap-1 font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Save className="size-3" aria-hidden="true" />
                Save matrix
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.p
            initial={false}
            className="inline-flex items-center gap-1 text-sm text-emerald-600 dark:text-emerald-300"
          >
            <CheckCircle2 className="size-3" aria-hidden="true" />
            The matrix matches the last saved review.
          </motion.p>
        )}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

export default AccessReview;
