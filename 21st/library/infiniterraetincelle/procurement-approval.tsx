"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  Ban,
  Building2,
  Check,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Clock3,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
  Undo2,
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

export type RequestStatus = "pending" | "approved" | "rejected" | "held";
export type Urgency = "low" | "normal" | "high";

export type RequestLine = {
  label: string;
  quantity: number;
  unitCost: number;
};

export type PurchaseRequest = {
  id: string;
  title: string;
  requester: string;
  department: string;
  category: string;
  vendor: string;
  amount: number;
  urgency: Urgency;
  submitted: string;
  budget: { total: number; spent: number };
  lines: RequestLine[];
  status?: RequestStatus;
  approvedSteps?: number;
};

export type Approvers = {
  manager: string;
  finance: string;
  director: string;
};

export type ProcurementApprovalProps = React.ComponentProps<"div"> & {
  requests: PurchaseRequest[];
  currency?: string;
  approvers?: Approvers;
  startingRequestId?: string;
  title?: string;
  description?: string;
  onDecision?: (payload: {
    requestId: string;
    status: RequestStatus;
    decision: "approve" | "changes" | "reject";
  }) => void;
};

type Decision = "approve" | "changes" | "reject";

type LogEntry = {
  id: number;
  at: string;
  role: string;
  decision: Decision;
  note: string;
};

type RequestState = {
  approvedSteps: number;
  status: RequestStatus;
  log: LogEntry[];
};

const DEFAULT_APPROVERS: Approvers = {
  manager: "J. Whitfield",
  finance: "P. Osei",
  director: "L. Grant",
};

const URGENCY: Record<Urgency, { label: string; badge: string }> = {
  low: { label: "Low", badge: "border-border bg-muted text-muted-foreground" },
  normal: { label: "Normal", badge: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300" },
  high: { label: "High", badge: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300" },
};

const STATUS: Record<RequestStatus, { label: string; badge: string }> = {
  pending: { label: "Pending", badge: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300" },
  approved: { label: "Approved", badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
  rejected: { label: "Rejected", badge: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300" },
  held: { label: "Changes requested", badge: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300" },
};

type ChainStep = { key: keyof Approvers; role: string };

function chainFor(amount: number): ChainStep[] {
  if (amount < 1500) return [{ key: "manager", role: "Line manager" }];
  if (amount < 12000)
    return [
      { key: "manager", role: "Line manager" },
      { key: "finance", role: "Finance partner" },
    ];
  return [
    { key: "manager", role: "Line manager" },
    { key: "finance", role: "Finance partner" },
    { key: "director", role: "Department director" },
  ];
}

function formatMoney(value: number, currency: string) {
  return `${currency}${Math.round(value).toLocaleString("en-US")}`;
}

function stamp(seq: number) {
  const base = 9 * 60 + 12 + seq * 3;
  const h = Math.floor(base / 60) % 24;
  const m = base % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

export function ProcurementApproval({
  requests,
  currency = "$",
  approvers = DEFAULT_APPROVERS,
  startingRequestId,
  title = "Purchase approvals",
  description = "Clear the queue, follow the money and keep an audit trail for every decision.",
  onDecision,
  className,
  ...props
}: ProcurementApprovalProps) {
  const reduce = useHydratedReducedMotion();
  const initialSelected = startingRequestId ?? requests[0]?.id ?? "";
  const [selectedId, setSelectedId] = React.useState(initialSelected);
  const [filter, setFilter] = React.useState<"active" | "decided" | "all">("active");
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [state, setState] = React.useState<Record<string, RequestState>>(() =>
    Object.fromEntries(
      requests.map((request) => [
        request.id,
        {
          approvedSteps: request.approvedSteps ?? 0,
          status: request.status ?? "pending",
          log: [],
        },
      ]),
    ),
  );
  const [announcement, setAnnouncement] = React.useState("");
  const seq = React.useRef(0);
  const listRef = React.useRef<Array<HTMLButtonElement | null>>([]);

  const selected = requests.find((request) => request.id === selectedId) ?? requests[0];

  const visible = React.useMemo(() => {
    if (filter === "active")
      return requests.filter((request) => {
        const status = state[request.id]?.status ?? "pending";
        return status === "pending" || status === "held";
      });
    if (filter === "decided")
      return requests.filter((request) => {
        const status = state[request.id]?.status ?? "pending";
        return status === "approved" || status === "rejected";
      });
    return requests;
  }, [requests, filter, state]);

  const visibleIds = visible.map((request) => request.id).join(",");

  React.useEffect(() => {
    if (!visible.some((request) => request.id === selectedId)) {
      setSelectedId(visible[0]?.id ?? requests[0]?.id ?? "");
    }
  }, [visibleIds, selectedId, visible, requests]);

  const counts = React.useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    let held = 0;
    for (const request of requests) {
      const status = state[request.id]?.status ?? "pending";
      if (status === "pending") pending += 1;
      else if (status === "approved") approved += 1;
      else if (status === "rejected") rejected += 1;
      else held += 1;
    }
    return { pending, approved, rejected, held };
  }, [requests, state]);

  if (!selected) {
    return (
      <div
        data-slot="procurement-approval"
        className={cn("rounded-2xl border bg-card p-6 text-sm text-muted-foreground", className)}
        {...props}
      >
        No requests in the queue.
      </div>
    );
  }

  const requestState = state[selected.id] ?? { approvedSteps: 0, status: "pending" as RequestStatus, log: [] };
  const chain = chainFor(selected.amount);
  const currentIndex = Math.min(requestState.approvedSteps, chain.length - 1);
  const currentStep = chain[currentIndex];
  const decided = requestState.status === "approved" || requestState.status === "rejected";
  const note = notes[selected.id] ?? "";
  const noteTrimmed = note.trim();

  const lineTotal = selected.lines.reduce((sum, line) => sum + line.quantity * line.unitCost, 0);
  const projected = selected.budget.spent + selected.amount;
  const remaining = selected.budget.total - selected.budget.spent;
  const overBudget = projected > selected.budget.total;
  const spentPct = Math.min(100, (selected.budget.spent / Math.max(1, selected.budget.total)) * 100);
  const requestPct = Math.min(100 - spentPct, (selected.amount / Math.max(1, selected.budget.total)) * 100);

  const decide = (decision: Decision) => {
    if (decided) return;
    if (decision !== "approve" && noteTrimmed.length === 0) return;
    seq.current += 1;
    const entry: LogEntry = {
      id: seq.current,
      at: stamp(seq.current),
      role: currentStep.role,
      decision,
      note: noteTrimmed,
    };
    setState((current) => {
      const prior = current[selected.id] ?? {
        approvedSteps: 0,
        status: "pending" as RequestStatus,
        log: [],
      };
      let nextStatus: RequestStatus = prior.status;
      let nextSteps = prior.approvedSteps;
      if (decision === "approve") {
        nextSteps = prior.approvedSteps + 1;
        nextStatus = nextSteps >= chain.length ? "approved" : "pending";
      } else if (decision === "changes") {
        nextStatus = "held";
      } else {
        nextStatus = "rejected";
      }
      return {
        ...current,
        [selected.id]: {
          approvedSteps: nextSteps,
          status: nextStatus,
          log: [entry, ...prior.log],
        },
      };
    });
    setNotes((current) => ({ ...current, [selected.id]: "" }));
    setAnnouncement(
      decision === "approve"
        ? `${selected.title} approved by ${currentStep.role}.`
        : decision === "changes"
          ? `${selected.title} returned for changes.`
          : `${selected.title} rejected.`,
    );
    const nextStatus: RequestStatus =
      decision === "approve"
        ? requestState.approvedSteps + 1 >= chain.length
          ? "approved"
          : "pending"
        : decision === "changes"
          ? "held"
          : "rejected";
    onDecision?.({ requestId: selected.id, status: nextStatus, decision });
  };

  const moveFocus = (index: number, direction: number) => {
    if (visible.length === 0) return;
    const next = (index + direction + visible.length) % visible.length;
    const id = visible[next]?.id;
    if (id) {
      setSelectedId(id);
      listRef.current[next]?.focus();
    }
  };

  const onRowKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      moveFocus(index, 1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocus(index, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveFocus(0, 0);
    } else if (event.key === "End") {
      event.preventDefault();
      moveFocus(visible.length - 1, 0);
    }
  };

  const reset = () => {
    setSelectedId(initialSelected);
    setFilter("active");
    setNotes({});
    setState(
      Object.fromEntries(
        requests.map((request) => [
          request.id,
          {
            approvedSteps: request.approvedSteps ?? 0,
            status: request.status ?? "pending",
            log: [],
          },
        ]),
      ),
    );
    setAnnouncement("Approval queue reset to its starting state.");
  };

  const FILTERS: Array<{ id: "active" | "decided" | "all"; label: string; count: number }> = [
    { id: "active", label: "Active", count: counts.pending + counts.held },
    { id: "decided", label: "Decided", count: counts.approved + counts.rejected },
    { id: "all", label: "All", count: requests.length },
  ];

  return (
    <div
      data-slot="procurement-approval"
      data-selected={selected.id}
      data-status={requestState.status}
      data-step={requestState.approvedSteps}
      data-chain={chain.length}
      data-pending={counts.pending + counts.held}
      data-approved={counts.approved}
      data-rejected={counts.rejected}
      data-filter={filter}
      data-amount={selected.amount}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-5",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <ClipboardList className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 font-medium text-amber-700 dark:text-amber-300">
            {counts.pending} pending
          </span>
          <span className="rounded-md border border-violet-500/30 bg-violet-500/10 px-2 py-1 font-medium text-violet-700 dark:text-violet-300">
            {counts.held} held
          </span>
          <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 font-medium text-emerald-700 dark:text-emerald-300">
            {counts.approved} approved
          </span>
          <span className="rounded-md border bg-muted px-2 py-1 font-medium text-muted-foreground">
            {counts.rejected} rejected
          </span>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <section className="flex min-w-0 flex-col gap-2" aria-label="Request queue">
          <div role="radiogroup" aria-label="Filter requests" className="flex gap-1">
            {FILTERS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={filter === option.id}
                onClick={() => setFilter(option.id)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                    event.preventDefault();
                    const order = ["active", "decided", "all"] as const;
                    const at = order.indexOf(filter);
                    setFilter(order[(at + (event.key === "ArrowRight" ? 1 : -1) + order.length) % order.length]);
                  }
                }}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  filter === option.id ? "bg-foreground text-background" : "bg-background hover:bg-muted",
                )}
              >
                {option.label}
                <span className="tabular-nums opacity-70">{option.count}</span>
              </button>
            ))}
          </div>

          <div
            role="radiogroup"
            aria-label="Purchase requests"
            className="flex max-h-[30rem] flex-col gap-1.5 overflow-y-auto pr-0.5"
          >
            <AnimatePresence initial={false}>
              {visible.length === 0 ? (
                <motion.p
                  key="empty"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-xl border border-dashed px-3 py-8 text-center text-xs text-muted-foreground"
                >
                  Nothing in this view. Try another filter.
                </motion.p>
              ) : (
                visible.map((request, index) => {
                  const rs = state[request.id] ?? { approvedSteps: 0, status: "pending" as RequestStatus, log: [] };
                  const isSelected = request.id === selected.id;
                  const chainLength = chainFor(request.amount).length;
                  return (
                    <motion.button
                      key={request.id}
                      ref={(node) => {
                        listRef.current[index] = node;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={isSelected ? 0 : -1}
                      layout={reduce ? false : true}
                      initial={reduce ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                      onClick={() => setSelectedId(request.id)}
                      onKeyDown={(event) => onRowKeyDown(event, index)}
                      className={cn(
                        "flex flex-col gap-1 rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isSelected ? "border-foreground/25 bg-muted/60" : "bg-background hover:bg-muted/50",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-muted-foreground">{request.id}</span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">{request.title}</span>
                        <span className="shrink-0 text-sm font-semibold tabular-nums">
                          {formatMoney(request.amount, currency)}
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Building2 className="size-3" aria-hidden="true" />
                        <span className="truncate">{request.department}</span>
                        <span className="ml-auto inline-flex items-center gap-1">
                          <span className="tabular-nums">
                            {Math.min(rs.approvedSteps, chainLength)}/{chainLength}
                          </span>
                          <ChevronRight className="size-3" aria-hidden="true" />
                        </span>
                      </span>
                      <span className="flex flex-wrap items-center gap-1">
                        <span className={cn("rounded-full border px-1.5 py-0.5 text-[10px] font-medium", STATUS[rs.status].badge)}>
                          {STATUS[rs.status].label}
                        </span>
                        <span className={cn("rounded-full border px-1.5 py-0.5 text-[10px] font-medium", URGENCY[request.urgency].badge)}>
                          {URGENCY[request.urgency].label}
                        </span>
                        <span className="text-[10px] text-muted-foreground">{request.category}</span>
                      </span>
                    </motion.button>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </section>

        <section aria-label="Request detail" className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selected.id}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
              className="flex flex-col gap-3 rounded-xl border bg-background p-3 sm:p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", STATUS[requestState.status].badge)}>
                      {STATUS[requestState.status].label}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">{selected.id}</span>
                  </div>
                  <h3 className="mt-1 text-base font-semibold">{selected.title}</h3>
                  <p className="text-[11px] text-muted-foreground">
                    {selected.requester} · {selected.department} · {selected.category} · {selected.vendor}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Requested</p>
                  <p className="text-xl font-semibold tabular-nums">{formatMoney(selected.amount, currency)}</p>
                  <p className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock3 className="size-3" aria-hidden="true" />
                    {selected.submitted}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border bg-muted/30 p-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <CircleDollarSign className="size-3.5" aria-hidden="true" />
                    Department budget
                  </span>
                  <span className={cn("font-medium tabular-nums", overBudget && "text-rose-600 dark:text-rose-400")}>
                    {formatMoney(remaining, currency)} left
                  </span>
                </div>
                <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className="h-full bg-foreground/50"
                    animate={{ width: `${spentPct}%` }}
                    transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
                  />
                  <motion.div
                    className={cn("h-full", overBudget ? "bg-rose-500" : "bg-sky-500")}
                    animate={{ width: `${requestPct}%` }}
                    transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>
                    {formatMoney(selected.budget.spent, currency)} committed
                  </span>
                  <span className={cn(overBudget && "text-rose-600 dark:text-rose-400")}>
                    {overBudget
                      ? `Over budget by ${formatMoney(projected - selected.budget.total, currency)}`
                      : `${formatMoney(projected, currency)} after this request`}
                  </span>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-muted/50 text-muted-foreground">
                    <tr>
                      <th scope="col" className="px-2 py-1.5 font-medium">Line</th>
                      <th scope="col" className="px-2 py-1.5 text-right font-medium">Qty</th>
                      <th scope="col" className="px-2 py-1.5 text-right font-medium">Unit</th>
                      <th scope="col" className="px-2 py-1.5 text-right font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.lines.map((line) => (
                      <tr key={line.label} className="border-t">
                        <td className="px-2 py-1.5">{line.label}</td>
                        <td className="px-2 py-1.5 text-right tabular-nums">{line.quantity}</td>
                        <td className="px-2 py-1.5 text-right tabular-nums">{formatMoney(line.unitCost, currency)}</td>
                        <td className="px-2 py-1.5 text-right font-medium tabular-nums">
                          {formatMoney(line.quantity * line.unitCost, currency)}
                        </td>
                      </tr>
                    ))}
                    <tr className="border-t bg-muted/30 font-medium">
                      <td className="px-2 py-1.5" colSpan={3}>Line total</td>
                      <td className="px-2 py-1.5 text-right tabular-nums">{formatMoney(lineTotal, currency)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  Approval chain
                </p>
                <ol className="flex flex-col gap-1">
                  {chain.map((step, index) => {
                    const done = index < requestState.approvedSteps;
                    const active = index === currentIndex && !decided && !done;
                    return (
                      <li
                        key={step.key}
                        className={cn(
                          "flex items-center gap-2 rounded-md border px-2 py-1.5 text-[11px]",
                          done && "border-emerald-500/30 bg-emerald-500/[0.06]",
                          active && "border-amber-500/40 bg-amber-500/[0.06]",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-5 shrink-0 place-items-center rounded-full border text-[9px] font-semibold",
                            done
                              ? "border-emerald-500/40 bg-emerald-500 text-white"
                              : active
                                ? "border-amber-500 text-amber-600 dark:text-amber-300"
                                : "border-border text-muted-foreground",
                          )}
                          aria-hidden="true"
                        >
                          {done ? <Check className="size-3" /> : index + 1}
                        </span>
                        <span className="flex-1">
                          <span className="font-medium">{step.role}</span>
                          <span className="text-muted-foreground"> · {approvers[step.key]}</span>
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {done ? "Approved" : active ? "Awaiting decision" : "Queued"}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="flex flex-col gap-1.5 rounded-lg border bg-card p-2.5">
                <label htmlFor={`procurement-note-${selected.id}`} className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <MessageSquare className="size-3.5" aria-hidden="true" />
                  Decision note
                </label>
                <p className="text-[10px] text-muted-foreground">
                  Required to reject or request changes.
                </p>
                <textarea
                  id={`procurement-note-${selected.id}`}
                  rows={2}
                  value={note}
                  disabled={decided}
                  onChange={(event) => setNotes((current) => ({ ...current, [selected.id]: event.target.value }))}
                  placeholder="Explain the decision for the audit trail."
                  className="resize-none rounded-md border bg-background px-2 py-1.5 text-[11px] leading-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                />
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => decide("approve")}
                    disabled={decided}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:flex-1"
                  >
                    <Check className="size-3.5" aria-hidden="true" />
                    Approve request
                  </button>
                  <button
                    type="button"
                    onClick={() => decide("changes")}
                    disabled={decided || noteTrimmed.length === 0}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Undo2 className="size-3.5" aria-hidden="true" />
                    Request changes
                  </button>
                  <button
                    type="button"
                    onClick={() => decide("reject")}
                    disabled={decided || noteTrimmed.length === 0}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-500/15 disabled:opacity-40 dark:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Ban className="size-3.5" aria-hidden="true" />
                    Reject
                  </button>
                </div>
              </div>

              <div className="rounded-lg border bg-muted/20 p-2.5">
                <p className="text-[11px] font-medium text-muted-foreground">Audit trail</p>
                <ul className="mt-1 flex flex-col gap-1">
                  <AnimatePresence initial={false}>
                    {requestState.log.length === 0 ? (
                      <motion.li
                        key="empty"
                        initial={reduce ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="text-[11px] text-muted-foreground"
                      >
                        No decisions recorded yet.
                      </motion.li>
                    ) : (
                      requestState.log.slice(0, 4).map((entry) => (
                        <motion.li
                          key={entry.id}
                          layout={reduce ? false : true}
                          initial={reduce ? false : { opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
                          className="flex items-start gap-1.5 text-[11px]"
                        >
                          <span className="font-mono text-muted-foreground">{entry.at}</span>
                          <BadgeCheck
                            className={cn(
                              "mt-0.5 size-3 shrink-0",
                              entry.decision === "approve"
                                ? "text-emerald-500"
                                : entry.decision === "changes"
                                  ? "text-violet-500"
                                  : "text-rose-500",
                            )}
                            aria-hidden="true"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="font-medium">{entry.role}</span>{" "}
                            {entry.decision === "approve"
                              ? "approved"
                              : entry.decision === "changes"
                                ? "requested changes"
                                : "rejected"}
                            {entry.note ? <span className="text-muted-foreground"> — {entry.note}</span> : null}
                          </span>
                        </motion.li>
                      ))
                    )}
                  </AnimatePresence>
                </ul>
              </div>

              {requestState.status === "approved" ? (
                <div className="flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] text-emerald-700 dark:text-emerald-300">
                  <BadgeCheck className="size-3.5 shrink-0" aria-hidden="true" />
                  Fully approved. Ready to raise the purchase order.
                  <ArrowRight className="ml-auto size-3.5" aria-hidden="true" />
                </div>
              ) : requestState.status === "held" ? (
                <div className="flex items-center gap-2 rounded-md border border-violet-500/30 bg-violet-500/10 px-2.5 py-1.5 text-[11px] text-violet-700 dark:text-violet-300">
                  <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />
                  Waiting on the requester. Approving again resumes the chain at {currentStep.role}.
                </div>
              ) : requestState.status === "rejected" ? (
                <div className="flex items-center gap-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] text-rose-700 dark:text-rose-300">
                  <Ban className="size-3.5 shrink-0" aria-hidden="true" />
                  Rejected. The requester can revise and resubmit.
                </div>
              ) : (
                <p className="text-[11px] text-muted-foreground">
                  Next: {currentStep.role} ({approvers[currentStep.key]}) · step {currentIndex + 1} of {chain.length}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <span className="text-[11px] text-muted-foreground">
          Chain adapts to the amount · under {formatMoney(1500, currency)}: manager · up to{" "}
          {formatMoney(12000, currency)}: manager and finance · above: director too.
        </span>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset queue
        </button>
      </footer>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default ProcurementApproval;
