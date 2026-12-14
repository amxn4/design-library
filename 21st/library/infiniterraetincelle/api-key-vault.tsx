"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  CheckCircle2,
  Clipboard,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Undo2,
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

export type KeyStatus = "active" | "expiring" | "revoked";

export type ApiScope = {
  id: string;
  label: string;
  group: string;
  critical?: boolean;
};

export type ApiKeyRecord = {
  id: string;
  name: string;
  prefix: string;
  secret: string;
  scopes: string[];
  createdAt: string;
  lastUsed: string;
  status: KeyStatus;
  expiresAt?: string;
};

export type ApiKeyVaultProps = React.ComponentProps<"div"> & {
  initialKeys: ApiKeyRecord[];
  scopes: ApiScope[];
  title?: string;
  description?: string;
};

type Filter = "all" | "active" | "revoked";
type AuditEntry = { id: string; text: string; time: string };

const STATUS_META: Record<KeyStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300" },
  expiring: { label: "Expiring", className: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300" },
  revoked: { label: "Revoked", className: "border-border bg-muted text-muted-foreground" },
};

function makeSecret(prefix: string) {
  const body = Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 12);
  return `${prefix}_${body}`;
}

function maskSecret(secret: string) {
  return `${secret.slice(0, 8)}${"•".repeat(18)}${secret.slice(-4)}`;
}

export function ApiKeyVault({
  initialKeys,
  scopes,
  title = "API keys",
  description = "Create scoped credentials, reveal or copy a secret once, and revoke anything that no longer belongs in a client.",
  className,
  ...props
}: ApiKeyVaultProps) {
  const reduce = useHydratedReducedMotion();
  const [keys, setKeys] = React.useState<ApiKeyRecord[]>(initialKeys);
  const [selectedId, setSelectedId] = React.useState<string | null>(initialKeys[0]?.id ?? null);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("all");
  const [revealed, setRevealed] = React.useState<Record<string, boolean>>({});
  const [copied, setCopied] = React.useState<string | null>(null);
  const [creating, setCreating] = React.useState(false);
  const [name, setName] = React.useState("");
  const [pickedScopes, setPickedScopes] = React.useState<string[]>([]);
  const [expiry, setExpiry] = React.useState("90");
  const [error, setError] = React.useState("");
  const [audit, setAudit] = React.useState<AuditEntry[]>([
    { id: "audit-seed", text: "Vault opened for review.", time: "just now" },
  ]);
  const [notice, setNotice] = React.useState("");
  const [undo, setUndo] = React.useState<{ key: ApiKeyRecord; index: number } | null>(null);
  const undoTimer = React.useRef<number | null>(null);
  const noticeTimer = React.useRef<number | null>(null);
  const copiedTimer = React.useRef<number | null>(null);
  const filterRefs = React.useRef(new Map<Filter, HTMLButtonElement>());
  const nameRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (creating) nameRef.current?.focus();
  }, [creating]);

  React.useEffect(
    () => () => {
      if (undoTimer.current) window.clearTimeout(undoTimer.current);
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
      if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
    },
    [],
  );

  const announce = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3800);
  };

  const addAudit = (text: string) => {
    setAudit((current) => [
      { id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, text, time: "just now" },
      ...current,
    ]);
  };

  const selected = keys.find((key) => key.id === selectedId) ?? keys[0] ?? null;
  const visible = keys.filter((key) => {
    const matchesQuery = `${key.name} ${key.prefix}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter =
      filter === "all" ||
      (filter === "active" && key.status !== "revoked") ||
      (filter === "revoked" && key.status === "revoked");
    return matchesQuery && matchesFilter;
  });
  const activeCount = keys.filter((key) => key.status !== "revoked").length;
  const scopeGroups = Array.from(new Set(scopes.map((scope) => scope.group)));

  const toggleReveal = (id: string) => {
    setRevealed((current) => ({ ...current, [id]: !current[id] }));
  };

  const copySecret = async (key: ApiKeyRecord, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard access can be unavailable in preview sandboxes.
    }
    setCopied(key.id);
    if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(null), 2000);
    announce(`Secret for ${key.name} copied.`);
  };

  const revoke = (key: ApiKeyRecord) => {
    const index = keys.findIndex((entry) => entry.id === key.id);
    setKeys((current) => current.map((entry) => (entry.id === key.id ? { ...entry, status: "revoked" } : entry)));
    setRevealed((current) => ({ ...current, [key.id]: false }));
    setUndo({ key, index });
    addAudit(`${key.name} was revoked.`);
    announce(`${key.name} revoked. You can undo this for a moment.`);
    if (undoTimer.current) window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => setUndo(null), 6500);
  };

  const undoRevoke = () => {
    if (!undo) return;
    setKeys((current) => current.map((entry) => (entry.id === undo.key.id ? undo.key : entry)));
    addAudit(`${undo.key.name} was restored.`);
    announce(`${undo.key.name} restored.`);
    setUndo(null);
    if (undoTimer.current) window.clearTimeout(undoTimer.current);
  };

  const rotate = (key: ApiKeyRecord) => {
    const secret = makeSecret(key.prefix);
    setKeys((current) =>
      current.map((entry) => (entry.id === key.id ? { ...entry, secret, status: "active", lastUsed: "never" } : entry)),
    );
    setRevealed((current) => ({ ...current, [key.id]: true }));
    addAudit(`${key.name} secret was rotated.`);
    announce(`New secret generated for ${key.name}. Copy it now.`);
  };

  const startCreate = () => {
    setCreating(true);
    setName("");
    setPickedScopes([]);
    setExpiry("90");
    setError("");
  };

  const createKey = (event?: React.FormEvent) => {
    event?.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give the key a recognisable name.");
      nameRef.current?.focus();
      return;
    }
    if (keys.some((key) => key.name.toLowerCase() === trimmed.toLowerCase())) {
      setError("A key with that name already exists.");
      nameRef.current?.focus();
      return;
    }
    if (pickedScopes.length === 0) {
      setError("Choose at least one scope.");
      return;
    }
    const prefix = `pk_${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 10) || "live"}`;
    const record: ApiKeyRecord = {
      id: `key-${Date.now()}`,
      name: trimmed,
      prefix,
      secret: makeSecret(prefix),
      scopes: pickedScopes,
      createdAt: "Just now",
      lastUsed: "never",
      status: "active",
      expiresAt: expiry === "never" ? undefined : `in ${expiry} days`,
    };
    setKeys((current) => [record, ...current]);
    setSelectedId(record.id);
    setRevealed((current) => ({ ...current, [record.id]: true }));
    addAudit(`${trimmed} was created with ${pickedScopes.length} scopes.`);
    setCreating(false);
    announce(`${trimmed} created. The secret is visible once.`);
  };

  const onFilterKey = (event: React.KeyboardEvent, current: Filter) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const order: Filter[] = ["all", "active", "revoked"];
    const index = order.indexOf(current);
    event.preventDefault();
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = order.length - 1;
    else if (event.key === "ArrowRight") next = index === order.length - 1 ? 0 : index + 1;
    else next = index === 0 ? order.length - 1 : index - 1;
    const target = order[next] ?? "all";
    setFilter(target);
    filterRefs.current.get(target)?.focus();
  };

  return (
    <div
      data-slot="api-key-vault"
      data-key-count={keys.length}
      data-active={activeCount}
      data-selected={selected?.id ?? ""}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <KeyRound className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
            <p className="max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-border bg-background px-2 py-1 text-[10px] font-medium text-muted-foreground">
            {activeCount} active
          </span>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            New API key
          </button>
        </div>
      </header>

      <AnimatePresence initial={false}>
        {creating ? (
          <motion.form
            key="create"
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
            onSubmit={createKey}
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-primary/30 bg-primary/[0.03] p-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold">Create an API key</h4>
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  aria-label="Close the new key form"
                  className="grid size-6 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-2 grid gap-3 sm:grid-cols-[minmax(0,1fr)_150px]">
                <label className="flex flex-col gap-1 text-[11px] font-medium">
                  Key name
                  <input
                    ref={nameRef}
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setError("");
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setCreating(false);
                      if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) createKey();
                    }}
                    placeholder="Billing dashboard"
                    className="rounded-md border border-border bg-background px-2 py-1.5 text-xs font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-medium">
                  Expiration
                  <select
                    value={expiry}
                    onChange={(event) => setExpiry(event.target.value)}
                    className="rounded-md border border-border bg-background px-2 py-1.5 text-xs font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="30">30 days</option>
                    <option value="90">90 days</option>
                    <option value="365">1 year</option>
                    <option value="never">No expiry</option>
                  </select>
                </label>
              </div>

              <fieldset className="mt-2">
                <legend className="text-[11px] font-medium">Scopes</legend>
                <div className="mt-1 grid gap-2 sm:grid-cols-2">
                  {scopeGroups.map((group) => (
                    <div key={group} className="rounded-lg border border-border bg-background p-2">
                      <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">{group}</p>
                      <ul className="mt-1 space-y-0.5">
                        {scopes
                          .filter((scope) => scope.group === group)
                          .map((scope) => (
                            <li key={scope.id}>
                              <label className="flex cursor-pointer items-center gap-1.5 text-[10px]">
                                <input
                                  type="checkbox"
                                  checked={pickedScopes.includes(scope.id)}
                                  onChange={(event) => {
                                    setPickedScopes((current) =>
                                      event.target.checked
                                        ? [...current, scope.id]
                                        : current.filter((id) => id !== scope.id),
                                    );
                                    setError("");
                                  }}
                                  className="size-3 rounded border-border accent-primary"
                                />
                                <span className={cn(scope.critical ? "font-medium" : "")}>{scope.label}</span>
                                {scope.critical ? (
                                  <ShieldAlert className="size-2.5 text-amber-500" aria-label="Sensitive scope" />
                                ) : null}
                              </label>
                            </li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </fieldset>

              {error ? (
                <p role="alert" className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-rose-600 dark:text-rose-300">
                  <ShieldAlert className="size-3" aria-hidden="true" />
                  {error}
                </p>
              ) : null}

              <div className="mt-2 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Check className="size-3" aria-hidden="true" />
                  Create key
                </button>
              </div>
            </div>
          </motion.form>
        ) : null}
      </AnimatePresence>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="relative min-w-[190px] flex-1">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Search API keys</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search keys"
            aria-label="Search API keys"
            className="w-full rounded-lg border border-border bg-background py-1.5 pl-7 pr-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <div role="radiogroup" aria-label="Filter keys" className="flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5">
          {(["all", "active", "revoked"] as Filter[]).map((value) => {
            const label = value === "all" ? "All" : value === "active" ? "Active" : "Revoked";
            const selectedFilter = filter === value;
            return (
              <button
                key={value}
                ref={(node) => {
                  if (node) filterRefs.current.set(value, node);
                  else filterRefs.current.delete(value);
                }}
                type="button"
                role="radio"
                aria-checked={selectedFilter}
                tabIndex={selectedFilter ? 0 : -1}
                onClick={() => setFilter(value)}
                onKeyDown={(event) => onFilterKey(event, value)}
                className={cn(
                  "relative rounded-md px-2 py-1 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selectedFilter ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {selectedFilter ? (
                  <motion.span
                    layoutId={reduce ? undefined : "key-filter"}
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

      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start">
        <section className="min-w-0" aria-label="API key list">
          <ul className="space-y-1.5">
            <AnimatePresence initial={false}>
              {visible.map((key) => {
                const meta = STATUS_META[key.status];
                const isSelected = selected?.id === key.id;
                return (
                  <motion.li
                    key={key.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(key.id)}
                      aria-current={isSelected ? "true" : undefined}
                      className={cn(
                        "w-full rounded-xl border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSelected ? "border-primary/40 bg-primary/[0.04]" : "border-border bg-background hover:bg-muted/40",
                        key.status === "revoked" ? "opacity-70" : "",
                      )}
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <Lock className={cn("size-3.5 shrink-0", key.status === "revoked" ? "text-muted-foreground" : "text-emerald-500")} aria-hidden="true" />
                          <span className="truncate text-xs font-semibold">{key.name}</span>
                        </span>
                        <span className={cn("shrink-0 rounded-full border px-1.5 py-px text-[8px] font-medium uppercase tracking-wide", meta.className)}>
                          {meta.label}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[10px] text-muted-foreground">{key.prefix}…</span>
                      <span className="mt-1 flex items-center justify-between gap-2 text-[9px] text-muted-foreground">
                        <span>{key.scopes.length} scopes</span>
                        <span>Used {key.lastUsed}</span>
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          {visible.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center">
              <p className="text-xs font-medium">No key matches this view</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">Clear the search or switch the filter.</p>
            </div>
          ) : null}
        </section>

        <section className="min-w-0 rounded-xl border border-border bg-background" aria-label="Key details">
          {selected ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border p-3">
                <div className="min-w-0">
                  <h4 className="truncate text-sm font-semibold">{selected.name}</h4>
                  <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">{selected.prefix}_••••</p>
                </div>
                <span className={cn("rounded-full border px-1.5 py-px text-[9px] font-medium uppercase tracking-wide", STATUS_META[selected.status].className)}>
                  {STATUS_META[selected.status].label}
                </span>
              </div>

              <div className="space-y-3 p-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Secret</p>
                    {selected.status !== "revoked" ? (
                      <span className="inline-flex items-center gap-1 text-[9px] text-muted-foreground">
                        <Eye className="size-2.5" aria-hidden="true" />
                        Visible to your account
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2 py-1.5">
                    <code className="min-w-0 flex-1 truncate font-mono text-[11px]">
                      {selected.status === "revoked"
                        ? "Revoked — secret destroyed"
                        : revealed[selected.id]
                          ? selected.secret
                          : maskSecret(selected.secret)}
                    </code>
                    {selected.status !== "revoked" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleReveal(selected.id)}
                          aria-label={`${revealed[selected.id] ? "Hide" : "Reveal"} secret for ${selected.name}`}
                          className="grid size-6 shrink-0 place-items-center rounded text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {revealed[selected.id] ? <EyeOff className="size-3" aria-hidden="true" /> : <Eye className="size-3" aria-hidden="true" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => copySecret(selected, selected.secret)}
                          aria-label={`Copy secret for ${selected.name}`}
                          className="grid size-6 shrink-0 place-items-center rounded text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {copied === selected.id ? <Check className="size-3 text-emerald-500" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
                        </button>
                      </>
                    ) : null}
                  </div>
                  {selected.status !== "revoked" ? (
                    <p className="mt-1 text-[9px] text-muted-foreground">
                      Treat this value like a password. Rotating it immediately invalidates the old secret.
                    </p>
                  ) : (
                    <p className="mt-1 text-[9px] text-muted-foreground">This key can no longer authenticate requests.</p>
                  )}
                </div>

                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Scopes</p>
                  <ul className="mt-1 flex flex-wrap gap-1">
                    {selected.scopes.map((id) => {
                      const scope = scopes.find((entry) => entry.id === id);
                      return (
                        <li
                          key={id}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px]",
                            scope?.critical
                              ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                              : "border-border bg-muted text-muted-foreground",
                          )}
                        >
                          {scope?.critical ? <ShieldAlert className="size-2.5" aria-hidden="true" /> : <ShieldCheck className="size-2.5" aria-hidden="true" />}
                          {scope?.label ?? id}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <dl className="grid grid-cols-2 gap-2 text-[10px]">
                  <div className="rounded-lg border border-border p-1.5">
                    <dt className="text-muted-foreground">Created</dt>
                    <dd className="mt-0.5 font-medium">{selected.createdAt}</dd>
                  </div>
                  <div className="rounded-lg border border-border p-1.5">
                    <dt className="text-muted-foreground">Last used</dt>
                    <dd className="mt-0.5 font-medium">{selected.lastUsed}</dd>
                  </div>
                  <div className="rounded-lg border border-border p-1.5">
                    <dt className="text-muted-foreground">Expires</dt>
                    <dd className="mt-0.5 font-medium">{selected.expiresAt ?? "No expiry"}</dd>
                  </div>
                  <div className="rounded-lg border border-border p-1.5">
                    <dt className="text-muted-foreground">Scopes</dt>
                    <dd className="mt-0.5 font-medium">{selected.scopes.length}</dd>
                  </div>
                </dl>

                {selected.status !== "revoked" ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => rotate(selected)}
                      className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <RefreshCw className="size-3" aria-hidden="true" />
                      Rotate secret
                    </button>
                    <button
                      type="button"
                      onClick={() => revoke(selected)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2 py-1 text-[10px] font-medium text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-300"
                    >
                      <Trash2 className="size-3" aria-hidden="true" />
                      Revoke key
                    </button>
                  </div>
                ) : (
                  <div className="rounded-lg border border-border bg-muted/40 p-2 text-[10px] text-muted-foreground">
                    Revoked keys stay visible for your audit trail but cannot be used or restored permanently.
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex h-48 flex-col items-center justify-center gap-1 p-4 text-center">
              <KeyRound className="size-5 text-muted-foreground" aria-hidden="true" />
              <p className="text-xs font-medium">No key selected</p>
              <p className="text-[10px] text-muted-foreground">Pick a key to inspect its scopes and secret.</p>
            </div>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-border bg-background" aria-label="Key activity">
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
          <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <Clipboard className="size-3.5 text-muted-foreground" aria-hidden="true" />
            Activity
          </h4>
          <span className="text-[9px] text-muted-foreground">{audit.length} events</span>
        </div>
        <ul className="max-h-28 overflow-y-auto p-2">
          <AnimatePresence initial={false}>
            {audit.slice(0, 5).map((entry) => (
              <motion.li
                key={entry.id}
                initial={reduce ? false : { opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-1.5 py-0.5 text-[10px]"
              >
                <CheckCircle2 className="size-2.5 shrink-0 text-emerald-500" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-muted-foreground">{entry.text}</span>
                <span className="shrink-0 text-[9px] text-muted-foreground/70">{entry.time}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>

      <AnimatePresence>
        {undo ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs"
          >
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Trash2 className="size-3.5 text-rose-500" aria-hidden="true" />
              {undo.key.name} revoked
            </span>
            <button
              type="button"
              onClick={undoRevoke}
              className="inline-flex items-center gap-1 font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Undo2 className="size-3.5" aria-hidden="true" />
              Undo
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

export default ApiKeyVault;
