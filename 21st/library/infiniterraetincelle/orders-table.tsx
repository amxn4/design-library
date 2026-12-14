"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  Minus,
  Search,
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

export type OrderStatus = "paid" | "pending" | "refunded" | "failed";

export type Order = {
  id: string;
  customer: string;
  email: string;
  /** Amount in the smallest display unit, e.g. dollars. */
  amount: number;
  status: OrderStatus;
  /** ISO date string, e.g. "2026-02-14". */
  date: string;
  /** Number of line items in the order. */
  items: number;
};

export type OrdersTableProps = React.ComponentProps<"div"> & {
  /** Orders rendered in the table. */
  orders: Order[];
  /** Heading of the panel. */
  title?: string;
  /** Supporting sentence under the heading. */
  description?: string;
  /** Rows per page. @default 6 */
  pageSize?: number;
  /** ISO 4217 currency code used by the formatter. @default "USD" */
  currency?: string;
  /** BCP 47 locale used by the formatters. @default "en-US" */
  locale?: string;
  /** Called after a bulk status change with the affected ids. */
  onStatusChange?: (ids: string[], status: OrderStatus) => void;
  /** Called when the visitor opens a row. */
  onRowOpen?: (order: Order) => void;
};

type SortKey = "customer" | "date" | "amount" | "status";

const STATUS: Record<
  OrderStatus,
  { label: string; badge: string; dot: string }
> = {
  paid: {
    label: "Paid",
    badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  pending: {
    label: "Pending",
    badge: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  refunded: {
    label: "Refunded",
    badge: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    dot: "bg-sky-500",
  },
  failed: {
    label: "Failed",
    badge: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    dot: "bg-rose-500",
  },
};

const STATUS_ORDER: OrderStatus[] = ["paid", "pending", "refunded", "failed"];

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

function toneFor(name: string): string {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) % 9973;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length] ?? AVATAR_TONES[0];
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const meta = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
        meta.badge,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

function SelectionBox({
  checked,
  mixed = false,
  label,
  onToggle,
  reduce,
}: {
  checked: boolean;
  mixed?: boolean;
  label: string;
  onToggle: () => void;
  reduce: boolean;
}) {
  const active = checked || mixed;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={mixed ? "mixed" : checked}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        "grid size-4 place-items-center rounded border transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-muted-foreground/40 bg-background hover:border-primary",
      )}
    >
      <AnimatePresence initial={false} mode="wait">
        {mixed ? (
          <motion.span
            key="mixed"
            initial={reduce ? false : { scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.14 }}
          >
            <Minus className="size-3" strokeWidth={3} aria-hidden="true" />
          </motion.span>
        ) : checked ? (
          <motion.span
            key="checked"
            initial={reduce ? false : { scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.14 }}
          >
            <Check className="size-3" strokeWidth={3} aria-hidden="true" />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}

/**
 * A filterable and sortable orders table with status chips, multi-row
 * selection, a bulk action bar that slides in, a mixed select-all state,
 * pagination, an empty state and an animated announcement region.
 *
 * @requires react, motion/react, lucide-react
 */
export function OrdersTable({
  orders,
  title = "Orders",
  description = "Every payment across the workspace, newest first.",
  pageSize = 6,
  currency = "USD",
  locale = "en-US",
  onStatusChange,
  onRowOpen,
  className,
  ...props
}: OrdersTableProps) {
  const reduce = useHydratedReducedMotion();
  const [rows, setRows] = React.useState<Order[]>(orders);
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<OrderStatus | "all">("all");
  const [sort, setSort] = React.useState<{ key: SortKey; direction: "asc" | "desc" }>({
    key: "date",
    direction: "desc",
  });
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [page, setPage] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState("");
  const chipRefs = React.useRef(new Map<string, HTMLButtonElement>());

  React.useEffect(() => {
    setRows(orders);
  }, [orders]);

  const currencyFormatter = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }),
    [locale, currency],
  );

  const dateFormatter = React.useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    [locale],
  );

  const counts = React.useMemo(() => {
    const result: Record<OrderStatus | "all", number> = {
      all: rows.length,
      paid: 0,
      pending: 0,
      refunded: 0,
      failed: 0,
    };
    rows.forEach((order) => {
      result[order.status] += 1;
    });
    return result;
  }, [rows]);

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = rows.filter((order) => {
      const matchesStatus = status === "all" || order.status === status;
      if (!matchesStatus) return false;
      if (!needle) return true;
      return (
        order.customer.toLowerCase().includes(needle) ||
        order.email.toLowerCase().includes(needle) ||
        order.id.toLowerCase().includes(needle)
      );
    });

    list.sort((left, right) => {
      let result = 0;
      if (sort.key === "amount") result = left.amount - right.amount;
      else if (sort.key === "date")
        result = new Date(left.date).getTime() - new Date(right.date).getTime();
      else if (sort.key === "status")
        result = STATUS_ORDER.indexOf(left.status) - STATUS_ORDER.indexOf(right.status);
      else result = left.customer.localeCompare(right.customer, locale);
      return sort.direction === "asc" ? result : -result;
    });

    return list;
  }, [rows, query, status, sort, locale]);

  const size = Math.max(1, pageSize);
  const pageCount = Math.max(1, Math.ceil(filtered.length / size));
  const currentPage = Math.min(page, pageCount - 1);
  const pageRows = filtered.slice(currentPage * size, currentPage * size + size);
  const pageIds = pageRows.map((order) => order.id);
  const allPageSelected =
    pageRows.length > 0 && pageRows.every((order) => selected.has(order.id));
  const somePageSelected =
    !allPageSelected && pageRows.some((order) => selected.has(order.id));
  const allFilteredSelected =
    filtered.length > 0 && filtered.every((order) => selected.has(order.id));

  const changeStatus = (next: OrderStatus | "all") => {
    setStatus(next);
    setPage(0);
    setSelected(new Set());
  };

  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(0);
    setSelected(new Set());
  };

  const toggleSort = (key: SortKey) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key, direction: key === "customer" ? "asc" : "desc" },
    );
  };

  const togglePage = () => {
    setSelected((current) => {
      const next = new Set(current);
      if (allPageSelected) pageIds.forEach((id) => next.delete(id));
      else pageIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const bulkStatus = (next: OrderStatus) => {
    if (selected.size === 0) return;
    const ids = Array.from(selected);
    setRows((current) =>
      current.map((order) =>
        selected.has(order.id) ? { ...order, status: next } : order,
      ),
    );
    onStatusChange?.(ids, next);
    setAnnouncement(
      `${ids.length} ${ids.length === 1 ? "order" : "orders"} marked ${STATUS[next].label.toLowerCase()}.`,
    );
    setSelected(new Set());
  };

  const chips: { id: OrderStatus | "all"; label: string }[] = [
    { id: "all", label: "All" },
    ...STATUS_ORDER.map((id) => ({ id, label: STATUS[id].label })),
  ];

  const handleChipKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    id: OrderStatus | "all",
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
      changeStatus(next.id);
      chipRefs.current.get(next.id)?.focus();
    }
  };

  const sortIcon = (key: SortKey) => {
    if (sort.key !== key) {
      return <ChevronDown className="size-3 opacity-30" aria-hidden="true" />;
    }
    return sort.direction === "asc" ? (
      <ChevronUp className="size-3" aria-hidden="true" />
    ) : (
      <ChevronDown className="size-3" aria-hidden="true" />
    );
  };

  const headerLabel = (key: SortKey) =>
    key === "customer"
      ? "Customer"
      : key === "date"
        ? "Date"
        : key === "amount"
          ? "Total"
          : "Status";

  return (
    <div
      data-slot="orders-table"
      className={cn(
        "relative flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <ClipboardList className="size-4" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
              <p className="text-sm leading-5 text-muted-foreground">{description}</p>
            </div>
          </div>
          <div className="hidden shrink-0 flex-col items-end gap-0.5 sm:flex">
            <span className="text-lg font-semibold tabular-nums">
              {currencyFormatter.format(
                rows
                  .filter((order) => order.status === "paid")
                  .reduce((total, order) => total + order.amount, 0),
              )}
            </span>
            <span className="text-xs text-muted-foreground">Collected</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative flex w-full max-w-xs items-center">
            <span className="sr-only">Search orders</span>
            <Search
              className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              placeholder="Search customer, email or order"
              className="h-9 w-full rounded-lg border border-border bg-background pl-8 pr-8 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
            />
            {query ? (
              <button
                type="button"
                onClick={() => changeQuery("")}
                aria-label="Clear search"
                className="absolute right-1.5 grid size-6 place-items-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </label>

          <div
            role="radiogroup"
            aria-label="Filter orders by status"
            className="flex flex-wrap items-center gap-1"
          >
            {chips.map((chip) => {
              const active = status === chip.id;
              return (
                <button
                  key={chip.id}
                  ref={(node) => {
                    if (node) chipRefs.current.set(chip.id, node);
                    else chipRefs.current.delete(chip.id);
                  }}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => changeStatus(chip.id)}
                  onKeyDown={(event) => handleChipKeyDown(event, chip.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    active
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:text-foreground",
                  )}
                >
                  {chip.label}
                  <span
                    className={cn(
                      "rounded-full px-1 text-[10px] tabular-nums",
                      active ? "bg-primary/15" : "bg-muted",
                    )}
                  >
                    {counts[chip.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {selected.size > 0 ? (
          <motion.div
            key="bulk"
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/25 bg-primary/[0.06] px-3 py-2"
          >
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-full bg-primary px-1.5 py-0.5 font-semibold text-primary-foreground tabular-nums">
                {selected.size}
              </span>
              <span className="font-medium">selected</span>
              {!allFilteredSelected ? (
                <button
                  type="button"
                  onClick={() =>
                    setSelected(new Set(filtered.map((order) => order.id)))
                  }
                  className="text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Select all {filtered.length}
                </button>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => bulkStatus("paid")}
                className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Check className="size-3" aria-hidden="true" />
                Mark paid
              </button>
              <button
                type="button"
                onClick={() => bulkStatus("refunded")}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Refund
              </button>
              <button
                type="button"
                onClick={() => setSelected(new Set())}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3" aria-hidden="true" />
                Clear
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left">
              <th scope="col" className="w-10 px-3 py-2.5">
                <SelectionBox
                  checked={allPageSelected}
                  mixed={somePageSelected}
                  label={allPageSelected ? "Clear page selection" : "Select page"}
                  onToggle={togglePage}
                  reduce={reduce}
                />
              </th>
              {(["customer", "date", "amount", "status"] as SortKey[]).map((key) => (
                <th
                  key={key}
                  scope="col"
                  aria-sort={
                    sort.key === key
                      ? sort.direction === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                  className={cn(
                    "px-3 py-2.5 text-xs font-medium text-muted-foreground",
                    key === "amount" && "text-right",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleSort(key)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      key === "amount" && "flex-row-reverse",
                    )}
                  >
                    {headerLabel(key)}
                    {sortIcon(key)}
                  </button>
                </th>
              ))}
              <th scope="col" className="px-3 py-2.5 text-xs font-medium text-muted-foreground">
                Order
              </th>
              <th scope="col" className="w-10 px-3 py-2.5">
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {pageRows.map((order) => {
                const isSelected = selected.has(order.id);
                return (
                  <motion.tr
                    key={order.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.18 }}
                    className={cn(
                      "border-b border-border/70 last:border-0 transition-colors",
                      isSelected ? "bg-primary/[0.05]" : "hover:bg-muted/40",
                    )}
                  >
                    <td className="px-3 py-3 align-middle">
                      <SelectionBox
                        checked={isSelected}
                        label={
                          isSelected
                            ? `Deselect order ${order.id}`
                            : `Select order ${order.id}`
                        }
                        onToggle={() =>
                          setSelected((current) => {
                            const next = new Set(current);
                            if (next.has(order.id)) next.delete(order.id);
                            else next.add(order.id);
                            return next;
                          })
                        }
                        reduce={reduce}
                      />
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "grid size-8 shrink-0 place-items-center rounded-full text-[10px] font-semibold",
                            toneFor(order.customer),
                          )}
                          aria-hidden="true"
                        >
                          {initials(order.customer)}
                        </span>
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate font-medium text-foreground">
                            {order.customer}
                          </span>
                          <span className="truncate text-xs text-muted-foreground">
                            {order.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 align-middle text-xs text-muted-foreground">
                      {dateFormatter.format(new Date(order.date))}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right align-middle font-medium tabular-nums">
                      {currencyFormatter.format(order.amount)}
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 align-middle">
                      <span className="font-mono text-xs text-muted-foreground">
                        #{order.id}
                      </span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        {order.items} {order.items === 1 ? "item" : "items"}
                      </span>
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <button
                        type="button"
                        onClick={() => onRowOpen?.(order)}
                        aria-label={`Open order ${order.id} for ${order.customer}`}
                        className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>

        {pageRows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
            <span className="grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
              <Search className="size-4" aria-hidden="true" />
            </span>
            <p className="text-sm font-medium">No orders match these filters</p>
            <p className="max-w-xs text-xs text-muted-foreground">
              Try a different search term or clear the status filter to see every
              order again.
            </p>
            <button
              type="button"
              onClick={() => {
                changeQuery("");
                changeStatus("all");
              }}
              className="mt-1 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Clear filters
            </button>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p className="tabular-nums">
          {filtered.length === 0
            ? "No results"
            : `Showing ${currentPage * size + 1}–${Math.min(
                currentPage * size + size,
                filtered.length,
              )} of ${filtered.length}`}
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(0, current - 1))}
            disabled={currentPage === 0}
            aria-label="Previous page"
            className="grid size-7 place-items-center rounded-md border border-border bg-background transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
          </button>
          <span className="px-1 tabular-nums" aria-live="polite">
            Page {currentPage + 1} of {pageCount}
          </span>
          <button
            type="button"
            onClick={() =>
              setPage((current) => Math.min(pageCount - 1, current + 1))
            }
            disabled={currentPage >= pageCount - 1}
            aria-label="Next page"
            className="grid size-7 place-items-center rounded-md border border-border bg-background transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default OrdersTable;

