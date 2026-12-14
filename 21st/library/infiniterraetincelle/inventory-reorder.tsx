"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  Check,
  ClipboardList,
  PackageCheck,
  RotateCcw,
  Search,
  Truck,
  TriangleAlert,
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

export type InventoryItem = {
  id: string;
  name: string;
  sku: string;
  stock: number;
  reorderPoint: number;
  onOrder: number;
  leadTimeDays: number;
  unitCost: number;
  supplier: string;
};

export type InventoryReorderProps = React.ComponentProps<"div"> & {
  items: InventoryItem[];
  title?: string;
  currency?: string;
  onOrder?: (payload: { id: string; lines: { itemId: string; quantity: number }[] }) => void;
};

type Filter = "attention" | "all" | "out";

function statusOf(item: InventoryItem) {
  if (item.stock === 0) return { id: "out", label: "Out of stock", tone: "rose" as const };
  if (item.stock <= item.reorderPoint) return { id: "low", label: "Low stock", tone: "amber" as const };
  return { id: "ok", label: "Healthy", tone: "emerald" as const };
}

function Total({ value, reduce, currency }: { value: number; reduce: boolean; currency: string }) {
  const motionValue = useMotionValue(value);
  const text = useTransform(
    motionValue,
    (latest) => `${currency}${Math.round(latest).toLocaleString("en-US")}`,
  );
  React.useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 0.45, ease: EASE });
    return () => controls.stop();
  }, [motionValue, reduce, value]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

export function InventoryReorder({
  items,
  title = "Stock and reorder",
  currency = "$",
  onOrder,
  className,
  ...props
}: InventoryReorderProps) {
  const reduce = useHydratedReducedMotion();
  const [filter, setFilter] = React.useState<Filter>("attention");
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [quantities, setQuantities] = React.useState<Record<string, number>>({});
  const [step, setStep] = React.useState<"list" | "preview" | "submitted">("list");
  const [poNumber, setPoNumber] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");

  const suggested = (item: InventoryItem) =>
    Math.max(item.reorderPoint * 2 - item.stock - item.onOrder, 1);
  const quantityOf = (item: InventoryItem) => quantities[item.id] ?? suggested(item);

  const attention = items.filter((item) => item.stock <= item.reorderPoint);
  const lowOnly = attention.filter((item) => item.stock > 0);
  const outOfStock = items.filter((item) => item.stock === 0);

  const visible = items.filter((item) => {
    const matchesQuery =
      item.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      item.sku.toLowerCase().includes(query.trim().toLowerCase()) ||
      item.supplier.toLowerCase().includes(query.trim().toLowerCase());
    const matchesFilter =
      filter === "all" ||
      (filter === "out" ? item.stock === 0 : item.stock <= item.reorderPoint);
    return matchesQuery && matchesFilter;
  });

  const selectedItems = items.filter((item) => selected.has(item.id));
  const totalUnits = selectedItems.reduce((sum, item) => sum + quantityOf(item), 0);
  const totalCost = selectedItems.reduce(
    (sum, item) => sum + quantityOf(item) * item.unitCost,
    0,
  );

  const toggle = (item: InventoryItem) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
    setAnnouncement(
      `${item.name} ${selected.has(item.id) ? "removed from" : "added to"} the draft order.`,
    );
  };

  const selectAllVisible = () => {
    setSelected((current) => {
      const next = new Set(current);
      visible.forEach((item) => next.add(item.id));
      return next;
    });
  };

  const submitted = () => {
    const id = `PO-${Math.floor(10000 + Math.random() * 90000)}`;
    setPoNumber(id);
    setStep("submitted");
    onOrder?.({
      id,
      lines: selectedItems.map((item) => ({ itemId: item.id, quantity: quantityOf(item) })),
    });
    setAnnouncement(`Purchase order ${id} submitted to suppliers.`);
  };

  const reset = () => {
    setSelected(new Set());
    setQuantities({});
    setStep("list");
    setFilter("attention");
    setQuery("");
    setPoNumber("");
    setAnnouncement("Reorder draft cleared.");
  };

  const supplyEstimate = selectedItems.length
    ? Math.max(...selectedItems.map((item) => item.leadTimeDays))
    : 0;

  const selectedBySupplier = React.useMemo(() => {
    const groups = new Map<string, InventoryItem[]>();
    selectedItems.forEach((item) => {
      const list = groups.get(item.supplier) ?? [];
      list.push(item);
      groups.set(item.supplier, list);
    });
    return Array.from(groups.entries())
      .map(([supplier, lines]) => ({
        supplier,
        lines,
        units: lines.reduce((sum, item) => sum + quantityOf(item), 0),
        cost: lines.reduce((sum, item) => sum + quantityOf(item) * item.unitCost, 0),
      }))
      .sort((a, b) => a.supplier.localeCompare(b.supplier));
  }, [selectedItems, quantities]);

  return (
    <div
      data-slot="inventory-reorder"
      data-step={step}
      data-selected={selected.size}
      data-low={attention.length}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Boxes className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              Keep the shelves stocked without over-ordering.
            </p>
          </div>
        </div>
        <div className="flex gap-3 text-right">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Low</span>
            <span className="text-sm font-semibold text-amber-600 dark:text-amber-300">{lowOnly.length}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Out</span>
            <span className="text-sm font-semibold text-rose-600 dark:text-rose-300">{outOfStock.length}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Units</span>
            <span className="text-sm font-semibold tabular-nums">
              {items.reduce((sum, item) => sum + item.stock, 0)}
            </span>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {step === "list" ? (
          <motion.div
            key="list"
            initial={reduce ? false : { opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0, x: -10 } : undefined}
            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
            className="flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-40 flex-1">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search items, SKUs or suppliers"
                  aria-label="Search inventory"
                  className="w-full rounded-lg border bg-background py-1.5 pl-8 pr-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div role="radiogroup" aria-label="Inventory filter" className="flex rounded-lg border bg-background p-0.5">
                {(
                  [
                    ["attention", "Needs reorder"],
                    ["out", "Out of stock"],
                    ["all", "All items"],
                  ] as [Filter, string][]
                ).map(([id, label]) => (
                  <label
                    key={id}
                    className={cn(
                      "cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
                      filter === id
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <input
                      type="radio"
                      name="inventory-filter"
                      className="sr-only"
                      checked={filter === id}
                      onChange={() => setFilter(id)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            <div className="hidden overflow-x-auto rounded-xl border sm:block">
              <table className="w-full min-w-[40rem] border-collapse text-xs">
                <caption className="sr-only">Inventory items and reorder suggestions</caption>
                <thead>
                  <tr className="bg-muted/50 text-left text-[11px] text-muted-foreground">
                    <th scope="col" className="w-8 px-2 py-2">
                      <span className="sr-only">Select</span>
                    </th>
                    <th scope="col" className="px-2 py-2 font-medium">Item</th>
                    <th scope="col" className="px-2 py-2 font-medium">Stock</th>
                    <th scope="col" className="hidden px-2 py-2 font-medium sm:table-cell">Status</th>
                    <th scope="col" className="px-2 py-2 text-right font-medium">Order qty</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((item) => {
                    const status = statusOf(item);
                    const isOn = selected.has(item.id);
                    const capacity = Math.max(item.reorderPoint * 2, item.stock, 1);
                    return (
                      <tr
                        key={item.id}
                        className={cn(
                          "border-t align-middle transition-colors",
                          isOn && "bg-primary/[0.04]",
                        )}
                      >
                        <td className="px-2 py-2">
                          <input
                            type="checkbox"
                            checked={isOn}
                            onChange={() => toggle(item)}
                            aria-label={`Select ${item.name} for reorder`}
                            className="size-3.5 accent-[var(--primary)] dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <span className="flex flex-col">
                            <span className="font-medium">{item.name}</span>
                            <span className="text-[10px] text-muted-foreground">
                              {item.sku} · {item.supplier} · {item.leadTimeDays}d lead
                            </span>
                          </span>
                        </td>
                        <td className="px-2 py-2">
                          <span className="flex w-28 flex-col gap-1">
                            <span className="flex items-baseline justify-between gap-1 tabular-nums">
                              <span className="font-semibold">{item.stock}</span>
                              <span className="text-[10px] text-muted-foreground">
                                / {item.reorderPoint} min
                              </span>
                            </span>
                            <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                              <motion.span
                                className={cn(
                                  "block h-full rounded-full",
                                  status.tone === "rose"
                                    ? "bg-rose-500"
                                    : status.tone === "amber"
                                      ? "bg-amber-500"
                                      : "bg-emerald-500",
                                )}
                                initial={reduce ? false : { width: 0 }}
                                animate={{ width: `${Math.min(100, (item.stock / capacity) * 100)}%` }}
                                transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                              />
                            </span>
                          </span>
                        </td>
                        <td className="hidden px-2 py-2 sm:table-cell">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                              status.tone === "rose" && "bg-rose-500/10 text-rose-700 dark:text-rose-300",
                              status.tone === "amber" && "bg-amber-500/10 text-amber-700 dark:text-amber-300",
                              status.tone === "emerald" && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                            )}
                          >
                            {status.tone !== "emerald" ? (
                              <TriangleAlert className="size-2.5" aria-hidden="true" />
                            ) : (
                              <Check className="size-2.5" aria-hidden="true" />
                            )}
                            {status.label}
                          </span>
                          {item.onOrder > 0 ? (
                            <span className="mt-0.5 block text-[10px] text-muted-foreground">
                              {item.onOrder} on order
                            </span>
                          ) : null}
                        </td>
                        <td className="px-2 py-2 text-right">
                          {isOn ? (
                            <motion.input
                              initial={reduce ? false : { opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              type="number"
                              min={1}
                              value={quantityOf(item)}
                              aria-label={`Reorder quantity for ${item.name}`}
                              onChange={(event) => {
                                const next = Math.max(1, Number(event.target.value) || 1);
                                setQuantities((current) => ({
                                  ...current,
                                  [item.id]: next,
                                }));
                              }}
                              className="w-16 rounded-md border bg-background px-1.5 py-1 text-right text-xs tabular-nums dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                          ) : (
                            <span className="text-[10px] text-muted-foreground">
                              {suggested(item)} suggested
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {visible.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-3 py-8 text-center text-xs text-muted-foreground">
                        No items match this view.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <ul className="flex flex-col gap-2 sm:hidden">
              {visible.map((item) => {
                const status = statusOf(item);
                const isOn = selected.has(item.id);
                const capacity = Math.max(item.reorderPoint * 2, item.stock, 1);
                return (
                  <li
                    key={item.id}
                    className={cn(
                      "rounded-xl border p-3 transition-colors",
                      isOn && "border-primary/50 bg-primary/[0.04]",
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={isOn}
                        onChange={() => toggle(item)}
                        aria-label={`Select ${item.name} for reorder`}
                        className="mt-0.5 size-4 shrink-0 accent-[var(--primary)] dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <span className="flex min-w-0 flex-col">
                            <span className="truncate text-xs font-semibold">{item.name}</span>
                            <span className="truncate text-[10px] text-muted-foreground">
                              {item.sku} · {item.supplier} · {item.leadTimeDays}d lead
                            </span>
                          </span>
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                              status.tone === "rose" && "bg-rose-500/10 text-rose-700 dark:text-rose-300",
                              status.tone === "amber" && "bg-amber-500/10 text-amber-700 dark:text-amber-300",
                              status.tone === "emerald" && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                            )}
                          >
                            {status.tone !== "emerald" ? (
                              <TriangleAlert className="size-2.5" aria-hidden="true" />
                            ) : (
                              <Check className="size-2.5" aria-hidden="true" />
                            )}
                            {status.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="flex flex-1 flex-col gap-1">
                            <span className="flex items-baseline justify-between gap-1 text-[10px] tabular-nums">
                              <span className="font-semibold text-foreground">{item.stock}</span>
                              <span className="text-muted-foreground">/ {item.reorderPoint} min</span>
                            </span>
                            <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                              <motion.span
                                className={cn(
                                  "block h-full rounded-full",
                                  status.tone === "rose"
                                    ? "bg-rose-500"
                                    : status.tone === "amber"
                                      ? "bg-amber-500"
                                      : "bg-emerald-500",
                                )}
                                initial={reduce ? false : { width: 0 }}
                                animate={{ width: `${Math.min(100, (item.stock / capacity) * 100)}%` }}
                                transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                              />
                            </span>
                          </span>
                          {item.onOrder > 0 ? (
                            <span className="text-[10px] text-muted-foreground">
                              {item.onOrder} on order
                            </span>
                          ) : null}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] text-muted-foreground">
                            {isOn ? "Order qty" : `${suggested(item)} suggested`}
                          </span>
                          {isOn ? (
                            <input
                              type="number"
                              min={1}
                              value={quantityOf(item)}
                              aria-label={`Reorder quantity for ${item.name}`}
                              onChange={(event) => {
                                const next = Math.max(1, Number(event.target.value) || 1);
                                setQuantities((current) => ({
                                  ...current,
                                  [item.id]: next,
                                }));
                              }}
                              className="w-16 rounded-md border bg-background px-1.5 py-1 text-right text-xs tabular-nums dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
              {visible.length === 0 ? (
                <li className="rounded-xl border border-dashed px-3 py-8 text-center text-xs text-muted-foreground">
                  No items match this view.
                </li>
              ) : null}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={selectAllVisible}
                className="rounded-md border bg-background px-2 py-1 text-[11px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Select all shown
              </button>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-muted-foreground">
                  {selected.size} selected · {totalUnits} units
                </span>
                <span className="text-xs font-semibold">
                  <Total value={totalCost} reduce={reduce} currency={currency} />
                </span>
                <button
                  type="button"
                  disabled={selected.size === 0}
                  onClick={() => setStep("preview")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Review order
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}

        {step === "preview" ? (
          <motion.div
            key="preview"
            initial={reduce ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0, x: 14 } : undefined}
            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
            className="flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">Draft purchase order</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                <Truck className="size-3" aria-hidden="true" />
                Supplies in {supplyEstimate} days
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {selectedBySupplier.map((group) => (
                <section
                  key={group.supplier}
                  aria-label={`${group.supplier} lines`}
                  className="overflow-hidden rounded-xl border"
                >
                  <header className="flex items-center justify-between gap-2 bg-muted/40 px-3 py-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold">
                      <Truck className="size-3 text-muted-foreground" aria-hidden="true" />
                      {group.supplier}
                    </span>
                    <span className="text-[10px] tabular-nums text-muted-foreground">
                      {group.lines.length} line{group.lines.length > 1 ? "s" : ""} · {group.units}{" "}
                      units · {currency}
                      {group.cost.toLocaleString("en-US")}
                    </span>
                  </header>
                  <ul className="divide-y">
                    {group.lines.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-3 px-3 py-2">
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate text-xs font-medium">{item.name}</span>
                          <span className="text-[10px] text-muted-foreground">
                            {item.leadTimeDays} days lead · {item.sku}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-3 text-xs tabular-nums">
                          <span className="text-muted-foreground">×{quantityOf(item)}</span>
                          <span className="w-16 text-right font-semibold">
                            {currency}
                            {(quantityOf(item) * item.unitCost).toLocaleString("en-US")}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <div className="rounded-lg border bg-muted/30 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Lines</p>
                <p className="text-sm font-semibold">{selectedItems.length}</p>
              </div>
              <div className="rounded-lg border bg-muted/30 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Units</p>
                <p className="text-sm font-semibold tabular-nums">{totalUnits}</p>
              </div>
              <div className="rounded-lg border bg-muted/30 px-3 py-2">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Total</p>
                <p className="text-sm font-semibold">
                  <Total value={totalCost} reduce={reduce} currency={currency} />
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setStep("list")}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                Back to items
              </button>
              <button
                type="button"
                onClick={submitted}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <ClipboardList className="size-3.5" aria-hidden="true" />
                Submit purchase order
              </button>
            </div>
          </motion.div>
        ) : null}

        {step === "submitted" ? (
          <motion.div
            key="submitted"
            initial={reduce ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
            className="flex flex-col items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-4 py-8 text-center"
          >
            <span className="grid size-10 place-items-center rounded-full bg-emerald-500 text-white">
              <PackageCheck className="size-5" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              Purchase order {poNumber} submitted
            </h3>
            <p className="max-w-sm text-xs leading-5 text-muted-foreground">
              {selectedItems.length} lines and {totalUnits} units sent to suppliers. Expected
              delivery in {supplyEstimate} days.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-1 inline-flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              New reorder
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default InventoryReorder;
