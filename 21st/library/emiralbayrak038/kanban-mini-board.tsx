"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, Reorder, motion, type PanInfo } from "framer-motion";
import { Calendar, CheckCircle2, GripVertical, MoreHorizontal, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type KanbanColumnId = "todo" | "progress" | "done";
export type KanbanTag = "Design" | "Bug" | "Feature" | "Research" | "Docs";

export interface KanbanCard {
  id: string;
  title: string;
  tag: KanbanTag;
  due: string;
  assignees: number[];
}

export interface KanbanMiniBoardProps {
  title?: string;
  subtitle?: string;
  cards?: KanbanCard[];
  columns?: Record<KanbanColumnId, string[]>;
  className?: string;
}

const COLUMN_META: Record<KanbanColumnId, { label: string; dot: string }> = {
  todo: { label: "Todo", dot: "bg-zinc-400 dark:bg-zinc-500" },
  progress: { label: "In progress", dot: "bg-amber-400 dark:bg-amber-400" },
  done: { label: "Done", dot: "bg-emerald-500 dark:bg-emerald-400" },
};

const COLUMN_ORDER: KanbanColumnId[] = ["todo", "progress", "done"];

const TAG_STYLES: Record<KanbanTag, string> = {
  Design: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
  Bug: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
  Feature: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
  Research: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  Docs: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
};

const NEW_TAGS: KanbanTag[] = ["Feature", "Design", "Research", "Docs", "Bug"];

const DEFAULT_CARDS: KanbanCard[] = [
  { id: "c1", title: "Redesign pricing page", tag: "Design", due: "Dec 2", assignees: [47, 12] },
  { id: "c2", title: "Fix Safari date picker", tag: "Bug", due: "Nov 29", assignees: [33] },
  { id: "c3", title: "Interview five beta users", tag: "Research", due: "Dec 5", assignees: [44, 15, 5] },
  { id: "c4", title: "Billing webhooks", tag: "Feature", due: "Nov 30", assignees: [8, 47] },
  { id: "c5", title: "Dark mode tokens", tag: "Design", due: "Dec 1", assignees: [45] },
  { id: "c6", title: "Changelog for v2.4", tag: "Docs", due: "Nov 26", assignees: [12] },
  { id: "c7", title: "Audit color contrast", tag: "Design", due: "Nov 25", assignees: [44, 33] },
];

const DEFAULT_COLUMNS: Record<KanbanColumnId, string[]> = {
  todo: ["c1", "c2", "c3"],
  progress: ["c4", "c5"],
  done: ["c6", "c7"],
};

type DropTarget = { col: KanbanColumnId; index: number } | null;

function AddCard({ onAdd }: { onAdd: (title: string) => void }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  const submit = () => {
    const v = value.trim();
    if (v) onAdd(v);
    setValue("");
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {open ? (
        <motion.div
          key="input"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15 }}
          className="rounded-xl border border-zinc-200 bg-white p-1.5 shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
        >
          <input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
              if (e.key === "Escape") {
                setValue("");
                setOpen(false);
              }
            }}
            onBlur={() => {
              if (!value.trim()) setOpen(false);
            }}
            placeholder="Card title…"
            aria-label="New card title"
            className="w-full bg-transparent px-1.5 py-1 text-[13px] text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-100 dark:placeholder:text-zinc-600"
          />
          <div className="mt-1 flex items-center justify-between">
            <span className="px-1.5 text-[10px] text-zinc-400 dark:text-zinc-500">Enter to add</span>
            <div className="flex gap-1">
              <button
                type="button"
                aria-label="Cancel"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setValue("");
                  setOpen(false);
                }}
                className="grid h-6 w-6 place-items-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 dark:focus-visible:ring-white/30"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={submit}
                className="rounded-md bg-zinc-900 px-2 text-[11px] font-medium text-white hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Add
              </button>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.button
          key="button"
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          onClick={() => setOpen(true)}
          className="flex w-full items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:bg-white hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 dark:focus-visible:ring-white/30"
        >
          <Plus className="h-3.5 w-3.5" /> Add card
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export function KanbanMiniBoard({
  title = "Sprint 24",
  subtitle = "Website refresh · ends Dec 6",
  cards: initialCards = DEFAULT_CARDS,
  columns: initialColumns = DEFAULT_COLUMNS,
  className,
}: KanbanMiniBoardProps) {
  const [cards, setCards] = useState<Record<string, KanbanCard>>(() =>
    Object.fromEntries(initialCards.map((c) => [c.id, c])),
  );
  const [columns, setColumns] = useState(initialColumns);
  const [drop, setDrop] = useState<DropTarget>(null);
  const colRefs = useRef<Partial<Record<KanbanColumnId, HTMLDivElement | null>>>({});
  const dropRef = useRef<DropTarget>(null);
  const focusAfter = useRef<string | null>(null);
  const counter = useRef(initialCards.length);

  const total = COLUMN_ORDER.reduce((n, c) => n + columns[c].length, 0);
  const doneShare = total ? Math.round((columns.done.length / total) * 100) : 0;

  useEffect(() => {
    if (!focusAfter.current) return;
    const el = document.querySelector<HTMLElement>(`[data-kanban-card="${focusAfter.current}"]`);
    el?.focus({ preventScroll: true });
    focusAfter.current = null;
  }, [columns]);

  const findColumn = (id: string) => COLUMN_ORDER.find((c) => columns[c].includes(id))!;

  const hitTest = (x: number, y: number, dragId: string): DropTarget => {
    for (const col of COLUMN_ORDER) {
      const el = colRefs.current[col];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top - 24 || y > r.bottom + 24) continue;
      const items = Array.from(el.querySelectorAll<HTMLElement>("[data-kanban-card]")).filter(
        (n) => n.dataset.kanbanCard !== dragId,
      );
      const index = items.filter((n) => {
        const b = n.getBoundingClientRect();
        return b.top + b.height / 2 < y;
      }).length;
      return { col, index };
    }
    return null;
  };

  const handleDrag = (id: string, info: PanInfo) => {
    const x = info.point.x - window.scrollX;
    const y = info.point.y - window.scrollY;
    const hit = hitTest(x, y, id);
    const source = findColumn(id);
    const next = hit && hit.col !== source ? hit : null;
    const prev = dropRef.current;
    if (prev?.col !== next?.col || prev?.index !== next?.index) {
      dropRef.current = next;
      setDrop(next);
    }
  };

  const moveCard = (id: string, to: KanbanColumnId, index: number) => {
    setColumns((prev) => {
      const from = COLUMN_ORDER.find((c) => prev[c].includes(id));
      if (!from) return prev;
      const next = { ...prev, [from]: prev[from].filter((x) => x !== id) };
      const list = [...next[to]];
      list.splice(Math.max(0, Math.min(index, list.length)), 0, id);
      next[to] = list;
      return next;
    });
  };

  const handleDragEnd = (id: string) => {
    const target = dropRef.current;
    dropRef.current = null;
    setDrop(null);
    if (target) moveCard(id, target.col, target.index);
  };

  const onCardKey = (e: KeyboardEvent<HTMLElement>, id: string) => {
    const col = findColumn(id);
    const ci = COLUMN_ORDER.indexOf(col);
    const idx = columns[col].indexOf(id);
    let handled = true;
    if (e.key === "ArrowRight" && ci < COLUMN_ORDER.length - 1) moveCard(id, COLUMN_ORDER[ci + 1], idx);
    else if (e.key === "ArrowLeft" && ci > 0) moveCard(id, COLUMN_ORDER[ci - 1], idx);
    else if (e.key === "ArrowUp" && idx > 0) moveCard(id, col, idx - 1);
    else if (e.key === "ArrowDown" && idx < columns[col].length - 1) moveCard(id, col, idx + 1);
    else handled = false;
    if (handled) {
      e.preventDefault();
      focusAfter.current = id;
    }
  };

  const addCard = (col: KanbanColumnId, text: string) => {
    counter.current += 1;
    const id = `new-${counter.current}`;
    const card: KanbanCard = {
      id,
      title: text,
      tag: NEW_TAGS[counter.current % NEW_TAGS.length],
      due: "Dec 6",
      assignees: [(counter.current * 9) % 70 || 1],
    };
    setCards((p) => ({ ...p, [id]: card }));
    setColumns((p) => ({ ...p, [col]: [...p[col], id] }));
  };

  return (
    <div
      className={cn(
        "w-full max-w-[680px] rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h3>
          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 sm:flex">
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500"
                initial={false}
                animate={{ width: `${doneShare}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              />
            </div>
            <span className="w-8 text-xs tabular-nums text-zinc-500 dark:text-zinc-400">{doneShare}%</span>
          </div>
          <div className="flex -space-x-1.5">
            {[47, 12, 44, 33].map((n) => (
              <img
                key={n}
                src={`https://i.pravatar.cc/80?img=${n}`}
                alt=""
                className="h-6 w-6 rounded-full object-cover ring-2 ring-white dark:ring-zinc-900"
              />
            ))}
          </div>
        </div>
      </div>

      <div className="-mx-4 mt-3 overflow-x-auto overflow-y-hidden px-4 py-1 [scrollbar-width:thin]">
        <div className="flex w-max gap-2.5">
          {COLUMN_ORDER.map((col) => {
            const meta = COLUMN_META[col];
            const ids = columns[col];
            const isTarget = drop?.col === col;
            return (
              <div
                key={col}
                ref={(el) => {
                  colRefs.current[col] = el;
                }}
                className={cn(
                  "flex w-[200px] shrink-0 flex-col rounded-2xl border p-2 transition-colors duration-200",
                  isTarget
                    ? "border-sky-200 bg-sky-50/70 dark:border-sky-500/30 dark:bg-sky-500/[0.07]"
                    : "border-transparent bg-zinc-100/70 dark:bg-zinc-800/40",
                )}
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">{meta.label}</span>
                    <motion.span
                      key={ids.length}
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 500, damping: 20 }}
                      className="rounded-md bg-white px-1.5 text-[10px] font-medium tabular-nums text-zinc-500 shadow-[0_1px_1px_rgba(0,0,0,0.04)] dark:bg-zinc-800 dark:text-zinc-400"
                    >
                      {ids.length}
                    </motion.span>
                  </div>
                  <button
                    type="button"
                    aria-label={`${meta.label} column options`}
                    className="grid h-6 w-6 place-items-center rounded-md text-zinc-400 transition-colors hover:bg-white hover:text-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 dark:focus-visible:ring-white/30"
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Reorder.Group
                  axis="y"
                  values={ids}
                  onReorder={(next: string[]) => setColumns((p) => ({ ...p, [col]: next }))}
                  className="flex min-h-[44px] flex-col gap-2"
                >
                  {ids.flatMap((id, i) => {
                    const card = cards[id];
                    if (!card) return [];
                    const isDone = col === "done";
                    return [
                      isTarget && drop?.index === i ? <DropSlot key="slot" /> : null,
                      <Reorder.Item
                        key={id}
                        value={id}
                        drag
                        data-kanban-card={id}
                        tabIndex={0}
                        aria-label={`${card.title}, ${card.tag}, due ${card.due}, in ${meta.label}. Use arrow keys to move.`}
                        onKeyDown={(e: KeyboardEvent<HTMLLIElement>) => onCardKey(e, id)}
                        onDrag={(_, info) => handleDrag(id, info)}
                        onDragEnd={() => handleDragEnd(id)}
                        layoutId={`kanban-${id}`}
                        whileDrag={{
                          scale: 1.04,
                          rotate: 1.5,
                          boxShadow: "0 18px 40px -12px rgba(0,0,0,0.25)",
                          cursor: "grabbing",
                        }}
                        transition={{ type: "spring", stiffness: 500, damping: 35 }}
                        className={cn(
                          "group relative cursor-grab list-none rounded-xl border border-zinc-200/80 bg-white p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none",
                          "focus-visible:ring-2 focus-visible:ring-sky-400/60 dark:border-zinc-700/80 dark:bg-zinc-900 dark:focus-visible:ring-sky-400/50",
                        )}
                      >
                        <div className="flex items-start gap-1.5">
                          {isDone && <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0 text-emerald-500 dark:text-emerald-400" />}
                          <p
                            className={cn(
                              "line-clamp-2 flex-1 select-none text-[13px] font-medium leading-snug",
                              isDone ? "text-zinc-400 dark:text-zinc-500" : "text-zinc-800 dark:text-zinc-100",
                            )}
                          >
                            {card.title}
                          </p>
                          <GripVertical className="h-3.5 w-3.5 shrink-0 text-zinc-300 opacity-0 transition-opacity group-hover:opacity-100 dark:text-zinc-600" />
                        </div>
                        <div className="mt-2 flex items-center gap-1.5">
                          <span className={cn("rounded-md px-1.5 py-0.5 text-[10px] font-medium", TAG_STYLES[card.tag])}>
                            {card.tag}
                          </span>
                          <span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-[10px] text-zinc-400 dark:text-zinc-500">
                            <Calendar className="h-3 w-3" />
                            {card.due}
                          </span>
                          <div className="ml-auto flex -space-x-1.5">
                            {card.assignees.slice(0, 2).map((n) => (
                              <img
                                key={n}
                                src={`https://i.pravatar.cc/80?img=${n}`}
                                alt=""
                                draggable={false}
                                className="h-5 w-5 rounded-full object-cover ring-2 ring-white dark:ring-zinc-900"
                              />
                            ))}
                            {card.assignees.length > 2 && (
                              <span className="grid h-5 w-5 place-items-center rounded-full bg-zinc-100 text-[9px] font-semibold text-zinc-500 ring-2 ring-white dark:bg-zinc-800 dark:text-zinc-400 dark:ring-zinc-900">
                                +{card.assignees.length - 2}
                              </span>
                            )}
                          </div>
                        </div>
                      </Reorder.Item>,
                    ];
                  })}
                  {isTarget && drop && drop.index >= ids.length && <DropSlot key="slot-end" />}
                </Reorder.Group>

                <div className="mt-2">
                  <AddCard onAdd={(t) => addCard(col, t)} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function DropSlot() {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 40 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 38 }}
      className="list-none rounded-xl border border-dashed border-sky-300 bg-sky-100/40 dark:border-sky-500/40 dark:bg-sky-500/10"
    />
  );
}

export default KanbanMiniBoard;
