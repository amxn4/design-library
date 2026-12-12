// Notchset tree-view 1.0.0 · https://notchset.dev/changelog
"use client";
import * as React from "react";
import { ChevronRight, type LucideIcon } from "@/lib/notchset/icons";
import { cn } from "@/lib/utils";
import { useControllable } from "@/lib/notchset/controllable";
import { HIT_AREA } from "@/lib/notchset/hit-area";
import { formatTally } from "@/lib/notchset/count";
import { Tooltip } from "@/components/ui/notchset/tooltip";
import { FIELD } from "@/components/ui/notchset/field-parts";

/*
 * Tree view: things that live inside other things, a level at a time (folders and their files, teams and their
 * projects), where you open a branch to see what it holds and pick one row. Hierarchy is drawn by indent alone, never
 * by guide lines: each level steps in by one chevron's slot and its gap, so a child's chevron sits under its parent's
 * icon and its icon under the parent's name. The chosen row wears the selected wash, full width, so washes always line
 * up; a long name is cut with an ellipsis and shown whole in a tooltip. A branch opening lets its rows in one after
 * another; with less motion they appear at once.
 *
 * `value` is the chosen row's id (or `defaultValue`), with `onValueChange`; `open` lists the open branches' ids (or
 * `defaultOpen`), with `onOpenChange`. The keys are the tree pattern's: ↑ ↓ move, → opens a branch then enters it, ←
 * closes it then climbs to the parent, Home and End go to the first and last row, Enter or Space picks the row, *
 * opens every branch beside the focused one, and typing a name's first letters jumps to it.
 */
type TreeItem = {
  /** unique across the whole tree */
  id: string;
  label: string;
  /** a Lucide icon before the name */
  icon?: LucideIcon | undefined;
  /** a figure at the row's end (files in a folder, open tasks in a project) */
  count?: number | undefined;
  /** the rows inside it; a row with children (even none yet) is a branch */
  children?: readonly TreeItem[] | undefined;
};

type TreeViewProps = {
  /** the tree: each item with its id, label and children */
  items: readonly TreeItem[];
  /** names the tree for screen readers ("Files") */
  label: string;
  /** the chosen row's id (controlled), with onValueChange */
  value?: string | null | undefined;
  /** the row chosen at first (uncontrolled) */
  defaultValue?: string | null | undefined;
  /** called with the id of the item picked */
  onValueChange?: ((id: string) => void) | undefined;
  /** the open branches' ids (controlled), with onOpenChange */
  open?: readonly string[] | undefined;
  /** the branches open at first (uncontrolled) */
  defaultOpen?: readonly string[] | undefined;
  /** called with the ids of the open branches after one opens or closes */
  onOpenChange?: ((open: string[]) => void) | undefined;
  /** how the counts are written (en-US by default) */
  locale?: string | undefined;
  className?: string | undefined;
};

type Row = { item: TreeItem; depth: number; parent: string | null; size: number; index: number };

/** The rows a reader sees: every top-level row, and the children of each open branch, in order. */
export function visibleRows(items: readonly TreeItem[], open: ReadonlySet<string>, depth = 0, parent: string | null = null, out: Row[] = []): Row[] {
  items.forEach((item, index) => {
    out.push({ item, depth, parent, size: items.length, index });
    if (item.children && open.has(item.id)) visibleRows(item.children, open, depth + 1, item.id, out);
  });
  return out;
}

/* one level's step: the chevron's 16px slot and its 4px gap */
const INDENT = 20;
const TYPE_AHEAD_MS = 500;

const TreeView = React.forwardRef<HTMLDivElement, TreeViewProps>(function TreeView({ items, label, value: given, defaultValue = null, onValueChange, open: openGiven, defaultOpen = [], onOpenChange, locale, className }, ref) {
  const [value, setValue] = useControllable<string | null>({ value: given, defaultValue, onChange: (v) => v !== null && onValueChange?.(v) });
  const [openList, setOpenList] = useControllable<readonly string[]>({ value: openGiven, defaultValue: defaultOpen, onChange: (v) => onOpenChange?.([...v]) });
  const open = React.useMemo(() => new Set(openList), [openList]);
  const rows = visibleRows(items, open);
  const [focus, setFocus] = React.useState<string | null>(null);
  /* branches opened by the person here: their rows come in one after another as they mount */
  const [opened, setOpened] = React.useState<ReadonlySet<string>>(() => new Set());
  const box = React.useRef<HTMLDivElement>(null);
  const typed = React.useRef({ text: "", at: 0 });

  const stop = rows.some((r) => r.item.id === focus) ? focus : rows.some((r) => r.item.id === value) ? value : (rows[0]?.item.id ?? null);
  const moveFocus = (id: string | undefined) => {
    if (!id) return;
    setFocus(id);
    box.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(id)}"]`)?.focus();
  };
  const toggle = (id: string, to: boolean) => {
    if (open.has(id) === to) return;
    setOpenList((now) => (to ? [...now, id] : now.filter((x) => x !== id)));
    if (to) setOpened((s) => new Set(s).add(id));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, r: Row) => {
    const i = rows.indexOf(r);
    const branch = !!r.item.children;
    const isOpen = open.has(r.item.id);
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const inward = rtl ? "ArrowLeft" : "ArrowRight", outward = rtl ? "ArrowRight" : "ArrowLeft";
    let handled = true;
    if (e.key === "ArrowDown") moveFocus(rows[i + 1]?.item.id);
    else if (e.key === "ArrowUp") moveFocus(rows[i - 1]?.item.id);
    else if (e.key === "Home") moveFocus(rows[0]?.item.id);
    else if (e.key === "End") moveFocus(rows.at(-1)?.item.id);
    else if (e.key === inward) {
      if (branch && !isOpen) toggle(r.item.id, true);
      else if (branch && r.item.children?.length) moveFocus(rows[i + 1]?.item.id);
    } else if (e.key === outward) {
      if (branch && isOpen) toggle(r.item.id, false);
      else moveFocus(r.parent ?? undefined);
    } else if (e.key === "Enter" || e.key === " ") setValue(r.item.id);
    else if (e.key === "*") {
      const siblings = rows.filter((x) => x.parent === r.parent && x.item.children && !open.has(x.item.id)).map((x) => x.item.id);
      if (siblings.length) {
        setOpenList((now) => [...now, ...siblings]);
        setOpened((s) => new Set([...s, ...siblings]));
      }
    } else if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const now = e.timeStamp;
      const t = typed.current;
      t.text = now - t.at < TYPE_AHEAD_MS ? t.text + e.key.toLowerCase() : e.key.toLowerCase();
      t.at = now;
      /* from the row after this one, round to the top, so pressing a letter again walks the rows that start with it */
      const order = [...rows.slice(i + (t.text.length > 1 ? 0 : 1)), ...rows.slice(0, i + (t.text.length > 1 ? 0 : 1))];
      moveFocus(order.find((x) => x.item.label.toLowerCase().startsWith(t.text))?.item.id);
    } else handled = false;
    if (handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  /* each row of a branch the person just opened arrives a step after the one above it */
  const arrival = new Map<string, number>();
  rows.forEach((r) => {
    if (r.parent && opened.has(r.parent)) arrival.set(r.item.id, r.index);
  });

  return (
    <div ref={ref} data-slot="tree-view" className={cn("min-w-0 p-1", className)}>
      <div ref={box} role="tree" aria-label={label} className="flex min-w-0 flex-col">
        {rows.map((r) => {
          const { item } = r;
          const branch = !!item.children;
          const isOpen = branch && open.has(item.id);
          const chosen = value === item.id;
          const Icon = item.icon;
          const step = arrival.get(item.id);
          return (
            <div
              key={item.id}
              data-row={item.id}
              role="treeitem"
              aria-level={r.depth + 1}
              aria-setsize={r.size}
              aria-posinset={r.index + 1}
              aria-expanded={branch ? isOpen : undefined}
              aria-selected={chosen}
              tabIndex={item.id === stop ? 0 : -1}
              data-ns-press=""
              {...(step !== undefined ? { "data-ns-moves": "" } : {})}
              onFocus={() => setFocus(item.id)}
              onKeyDown={(e) => onKeyDown(e, r)}
              onClick={() => {
                setValue(item.id);
                if (branch) toggle(item.id, !isOpen);
              }}
              style={{ paddingInlineStart: 8 + r.depth * INDENT, ...(step !== undefined ? { animationDelay: `calc(min(${step}, 12) * var(--ns-stagger))` } : {}) }}
              className={cn(
                HIT_AREA,
                `flex ${FIELD.height.md} min-w-0 cursor-pointer items-center gap-1 rounded-[var(--ns-radius-sm)] pe-2 text-[length:var(--ns-text-body)] text-[var(--ns-ink-2)] outline-hidden select-none [--ns-press-scale:0.99]`,
                "ns-focus-inset",
                step !== undefined && "[animation:ns-rise_var(--ns-time-normal)_var(--ns-ease-out)_both]",
                chosen ? "bg-[var(--ns-selected)] font-[number:var(--ns-weight-medium)] text-[var(--ns-ink)] hover:bg-[color-mix(in_oklab,var(--ns-ink)_4%,var(--ns-selected))]" : "hover:bg-[color-mix(in_oklab,var(--ns-ink)_4%,transparent)]",
              )}
            >
              <span aria-hidden className="grid size-4 shrink-0 place-items-center text-[var(--ns-ink-3)]">
                {branch && <ChevronRight data-ns-glide="" className={cn("size-3 [transition:rotate_var(--ns-time-normal)_var(--ns-ease-in-out)] rtl:-scale-x-100", isOpen && "rotate-90 rtl:-rotate-90")} />}
              </span>
              {Icon && <Icon aria-hidden className={cn("size-4 shrink-0", chosen ? "text-[var(--ns-ink-2)]" : "text-[var(--ns-ink-3)]")} />}
              <Tooltip label={item.label} truncated side="inline-end">
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
              </Tooltip>
              {item.count !== undefined && <span className="ms-2 shrink-0 text-[length:var(--ns-text-meta)] font-[number:var(--ns-weight-regular)] text-[var(--ns-ink-3)] tabular-nums">{formatTally(item.count, locale)}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
});

export { TreeView, type TreeItem, type TreeViewProps };
