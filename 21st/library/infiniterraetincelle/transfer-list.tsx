"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Inbox,
  RotateCcw,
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

export type TransferItem = {
  id: string;
  label: string;
  description?: string;
  /** Short badge, e.g. a priority or category. */
  badge?: string;
};

export type TransferListProps = React.ComponentProps<"div"> & {
  /** Items on the left, not assigned yet. */
  available: TransferItem[];
  /** Items already assigned. */
  selected?: TransferItem[];
  title?: string;
  description?: string;
  availableLabel?: string;
  selectedLabel?: string;
  /** Called with the new assigned list after any change. */
  onChange?: (selected: TransferItem[]) => void;
};

type Side = "left" | "right";

function TransferPanel({
  side,
  label,
  items,
  checked,
  query,
  reduce,
  onQuery,
  onToggle,
  onToggleAll,
  onReorder,
}: {
  side: Side;
  label: string;
  items: TransferItem[];
  checked: Set<string>;
  query: string;
  reduce: boolean;
  onQuery: (value: string) => void;
  onToggle: (id: string) => void;
  onToggleAll: (checked: boolean) => void;
  onReorder?: (index: number, offset: number) => void;
}) {
  const needle = query.trim().toLowerCase();
  const filtered = needle
    ? items.filter(
        (item) =>
          item.label.toLowerCase().includes(needle) ||
          (item.description ?? "").toLowerCase().includes(needle),
      )
    : items;
  const allChecked =
    filtered.length > 0 && filtered.every((item) => checked.has(item.id));
  const Icon = side === "left" ? Inbox : CheckCheck;

  return (
    <section className="flex min-h-[330px] flex-col rounded-xl border border-border bg-background">
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
        <h4 className="flex min-w-0 items-center gap-1.5 text-xs font-semibold">
          <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate">{label}</span>
          <span className="rounded-full bg-muted px-1.5 py-px text-[10px] font-medium tabular-nums text-muted-foreground">
            {items.length}
          </span>
        </h4>
        <button
          type="button"
          onClick={() => onToggleAll(!allChecked)}
          disabled={filtered.length === 0}
          className="shrink-0 rounded px-1 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {allChecked ? "Clear" : "Select all"}
        </button>
      </div>

      <div className="p-2">
        <label className="relative flex items-center">
          <span className="sr-only">{`Search ${label.toLowerCase()}`}</span>
          <Search
            className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Filter items"
            className="h-8 w-full rounded-md border border-border bg-background pl-8 pr-8 text-xs outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
          />
          {query ? (
            <button
              type="button"
              onClick={() => onQuery("")}
              aria-label="Clear filter"
              className="absolute right-1.5 grid size-5 place-items-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
          ) : null}
        </label>
      </div>

      <ul className="flex-1 space-y-1 overflow-y-auto px-2 pb-2" style={{ maxHeight: 280 }}>
        <AnimatePresence initial={false}>
          {filtered.map((item) => {
            const isChecked = checked.has(item.id);
            const index = items.findIndex((entry) => entry.id === item.id);
            return (
              <motion.li
                key={item.id}
                layout={reduce ? false : true}
                initial={reduce ? false : { opacity: 0, x: side === "left" ? -8 : 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={
                  reduce
                    ? { opacity: 0 }
                    : { opacity: 0, x: side === "left" ? -8 : 8, transition: { duration: 0.14 } }
                }
                transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
              >
                <div
                  className={cn(
                    "flex items-center gap-1 rounded-lg border transition-colors",
                    isChecked
                      ? "border-primary/35 bg-primary/[0.05]"
                      : "border-border/70 bg-background hover:bg-muted/40",
                  )}
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    onClick={() => onToggle(item.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    <span
                      className={cn(
                        "grid size-4 shrink-0 place-items-center rounded border",
                        isChecked
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/40 bg-background",
                      )}
                      aria-hidden="true"
                    >
                      <AnimatePresence initial={false}>
                        {isChecked ? (
                          <motion.span
                            key="check"
                            initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: reduce ? 0 : 0.14 }}
                          >
                            <Check className="size-3" strokeWidth={3} />
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-xs font-medium">{item.label}</span>
                      {item.description ? (
                        <span className="truncate text-[10px] text-muted-foreground">
                          {item.description}
                        </span>
                      ) : null}
                    </span>
                    {item.badge ? (
                      <span className="shrink-0 rounded-full bg-muted px-1.5 py-px text-[9px] font-medium uppercase tracking-wide text-muted-foreground">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>

                  {onReorder ? (
                    <div className="flex shrink-0 flex-col pr-1">
                      <button
                        type="button"
                        onClick={() => onReorder(index, -1)}
                        disabled={index <= 0}
                        aria-label={`Move ${item.label} up`}
                        className="grid size-5 place-items-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ChevronUp className="size-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onReorder(index, 1)}
                        disabled={index >= items.length - 1}
                        aria-label={`Move ${item.label} down`}
                        className="grid size-5 place-items-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ChevronDown className="size-3" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {filtered.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-4 py-8 text-center">
          <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
          <p className="text-xs font-medium">
            {needle ? "No matching items" : side === "left" ? "Nothing left" : "Nothing assigned yet"}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {needle
              ? "Try a shorter filter."
              : side === "left"
                ? "Everything is on the right."
                : "Pick items on the left and add them."}
          </p>
        </div>
      ) : null}
    </section>
  );
}

function filterItems(items: TransferItem[], query: string): TransferItem[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return items;
  return items.filter(
    (item) =>
      item.label.toLowerCase().includes(needle) ||
      (item.description ?? "").toLowerCase().includes(needle),
  );
}

function sameOrder(left: TransferItem[], right: TransferItem[]): boolean {
  return (
    left.length === right.length &&
    left.every((item, index) => item.id === right[index]?.id)
  );
}

/**
 * A dual-list transfer picker with per-panel filters, multi-selection, select
 * all, add and remove actions, reordering of the assigned list, animated rows,
 * live counts and a reset back to the initial lists.
 *
 * @requires react, motion/react, lucide-react
 */
export function TransferList({
  available,
  selected = [],
  title = "Assign items",
  description = "Move work into the current pass and order it from top to bottom.",
  availableLabel = "Available",
  selectedLabel = "Assigned",
  onChange,
  className,
  ...props
}: TransferListProps) {
  const reduce = useHydratedReducedMotion();
  const [left, setLeft] = React.useState<TransferItem[]>(available);
  const [right, setRight] = React.useState<TransferItem[]>(selected);
  const [leftChecked, setLeftChecked] = React.useState<Set<string>>(new Set());
  const [rightChecked, setRightChecked] = React.useState<Set<string>>(new Set());
  const [leftQuery, setLeftQuery] = React.useState("");
  const [rightQuery, setRightQuery] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");

  const dirty =
    !sameOrder(left, available) || !sameOrder(right, selected);

  const changeQuery = (side: Side, value: string) => {
    if (side === "left") {
      setLeftQuery(value);
      setLeftChecked(new Set());
    } else {
      setRightQuery(value);
      setRightChecked(new Set());
    }
  };

  const toggleChecked = (side: Side, id: string) => {
    const setter = side === "left" ? setLeftChecked : setRightChecked;
    setter((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = (side: Side, checked: boolean) => {
    const items = side === "left" ? left : right;
    const query = side === "left" ? leftQuery : rightQuery;
    const setter = side === "left" ? setLeftChecked : setRightChecked;
    const visible = filterItems(items, query);
    setter(
      checked ? new Set(visible.map((item) => item.id)) : new Set<string>(),
    );
  };

  const addSelected = () => {
    if (leftChecked.size === 0) return;
    const moving = left.filter((item) => leftChecked.has(item.id));
    if (moving.length === 0) return;
    const remaining = left.filter((item) => !leftChecked.has(item.id));
    const nextRight = [...right, ...moving];
    setLeft(remaining);
    setRight(nextRight);
    setLeftChecked(new Set());
    setRightChecked(new Set());
    setRightQuery("");
    onChange?.(nextRight);
    setAnnouncement(
      `${moving.length} ${moving.length === 1 ? "item" : "items"} added to ${selectedLabel.toLowerCase()}.`,
    );
  };

  const removeSelected = () => {
    if (rightChecked.size === 0) return;
    const moving = right.filter((item) => rightChecked.has(item.id));
    if (moving.length === 0) return;
    const remaining = right.filter((item) => !rightChecked.has(item.id));
    const nextLeft = [...left, ...moving];
    setLeft(nextLeft);
    setRight(remaining);
    setLeftChecked(new Set());
    setRightChecked(new Set());
    setLeftQuery("");
    onChange?.(remaining);
    setAnnouncement(
      `${moving.length} ${moving.length === 1 ? "item" : "items"} moved back to ${availableLabel.toLowerCase()}.`,
    );
  };

  const reorder = (index: number, offset: number) => {
    const target = index + offset;
    if (target < 0 || target >= right.length) return;
    const next = right.slice();
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(target, 0, item);
    setRight(next);
    onChange?.(next);
    setAnnouncement(`${item.label} moved ${offset < 0 ? "up" : "down"}.`);
  };

  const reset = () => {
    setLeft(available);
    setRight(selected);
    setLeftChecked(new Set());
    setRightChecked(new Set());
    setLeftQuery("");
    setRightQuery("");
    onChange?.(selected);
    setAnnouncement("Lists reset to their initial state.");
  };

  return (
    <div
      data-slot="transfer-list"
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
        <p className="text-sm leading-5 text-muted-foreground">{description}</p>
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-start">
        <TransferPanel
          side="left"
          label={availableLabel}
          items={left}
          checked={leftChecked}
          query={leftQuery}
          reduce={reduce}
          onQuery={(value) => changeQuery("left", value)}
          onToggle={(id) => toggleChecked("left", id)}
          onToggleAll={(checked) => toggleAll("left", checked)}
        />

        <div className="flex flex-row items-center justify-center gap-2 md:flex-col md:pt-24">
          <button
            type="button"
            onClick={addSelected}
            disabled={leftChecked.size === 0}
            aria-label={`Add selected items to ${selectedLabel}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 md:flex-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ArrowRight className="size-3.5" aria-hidden="true" />
            Add
            {leftChecked.size > 0 ? (
              <span className="rounded-full bg-primary-foreground/20 px-1 tabular-nums">
                {leftChecked.size}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            onClick={removeSelected}
            disabled={rightChecked.size === 0}
            aria-label={`Remove selected items from ${selectedLabel}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted disabled:opacity-40 md:flex-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Remove
            {rightChecked.size > 0 ? (
              <span className="rounded-full bg-muted px-1 tabular-nums">
                {rightChecked.size}
              </span>
            ) : null}
          </button>
        </div>

        <TransferPanel
          side="right"
          label={selectedLabel}
          items={right}
          checked={rightChecked}
          query={rightQuery}
          reduce={reduce}
          onQuery={(value) => changeQuery("right", value)}
          onToggle={(id) => toggleChecked("right", id)}
          onToggleAll={(checked) => toggleAll("right", checked)}
          onReorder={reorder}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p className="tabular-nums">
          {right.length} assigned · {left.length} available
        </p>
        <button
          type="button"
          onClick={reset}
          disabled={!dirty}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 font-medium transition-colors hover:text-foreground disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset lists
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default TransferList;

