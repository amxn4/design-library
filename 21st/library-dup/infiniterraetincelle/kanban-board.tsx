"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { GripVertical, Plus, X } from "lucide-react";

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

export type KanbanAccent = "sky" | "violet" | "amber" | "emerald" | "rose";

export type KanbanPriority = "low" | "medium" | "high";

export type KanbanColumn = {
  id: string;
  title: string;
  accent?: KanbanAccent;
  /** Soft limit shown next to the count. */
  limit?: number;
};

export type KanbanCard = {
  id: string;
  title: string;
  description?: string;
  columnId: string;
  priority?: KanbanPriority;
  tag?: string;
  /** Short initials shown in stacked avatars. */
  assignees?: string[];
  /** Completion of the card, from 0 to 100. */
  progress?: number;
};

export type KanbanBoardProps = React.ComponentProps<"div"> & {
  /** Columns rendered left to right. */
  columns: KanbanColumn[];
  /** Initial cards. Updating the array identity resets the board. */
  cards: KanbanCard[];
  /** Optional board heading. */
  title?: string;
  /** Optional sentence under the heading. */
  description?: string;
  /** Called with the full card list after any move, add or remove. */
  onCardsChange?: (cards: KanbanCard[]) => void;
  /** Called with the destination of a drag or keyboard move. */
  onMove?: (cardId: string, columnId: string, index: number) => void;
  /** Show the inline "add card" composer. @default true */
  allowAdd?: boolean;
};

const ACCENTS: Record<KanbanAccent, { dot: string; text: string }> = {
  sky: { dot: "bg-sky-500", text: "text-sky-600 dark:text-sky-400" },
  violet: { dot: "bg-violet-500", text: "text-violet-600 dark:text-violet-400" },
  amber: { dot: "bg-amber-500", text: "text-amber-600 dark:text-amber-400" },
  emerald: {
    dot: "bg-emerald-500",
    text: "text-emerald-600 dark:text-emerald-400",
  },
  rose: { dot: "bg-rose-500", text: "text-rose-600 dark:text-rose-400" },
};

const PRIORITIES: Record<KanbanPriority, string> = {
  low: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  medium: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  high: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
};

const AVATARS = [
  "bg-sky-500/[0.15] text-sky-700 dark:text-sky-300",
  "bg-violet-500/[0.15] text-violet-700 dark:text-violet-300",
  "bg-amber-500/[0.15] text-amber-700 dark:text-amber-300",
  "bg-emerald-500/[0.15] text-emerald-700 dark:text-emerald-300",
];

type DragState = {
  cardId: string;
  fromColumnId: string;
  overColumnId: string;
  overIndex: number;
  indicatorTop: number;
  pointerId: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
  x: number;
  y: number;
};

type PendingDrag = {
  cardId: string;
  fromColumnId: string;
  pointerId: number;
  startX: number;
  startY: number;
  rect: DOMRect;
};

function CardTags({ card }: { card: KanbanCard }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {card.tag ? (
        <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          {card.tag}
        </span>
      ) : null}
      {card.priority ? (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium capitalize",
            PRIORITIES[card.priority],
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              card.priority === "high"
                ? "bg-rose-500"
                : card.priority === "medium"
                  ? "bg-amber-500"
                  : "bg-emerald-500",
            )}
            aria-hidden="true"
          />
          {card.priority}
        </span>
      ) : null}
    </div>
  );
}

function Avatars({ initials }: { initials: string[] }) {
  return (
    <div className="flex -space-x-1.5">
      {initials.slice(0, 3).map((initialsValue, index) => (
        <span
          key={`${initialsValue}-${index}`}
          title={initialsValue}
          className={cn(
            "flex size-6 items-center justify-center rounded-full border-2 border-card text-[9px] font-semibold",
            AVATARS[index % AVATARS.length],
          )}
        >
          {initialsValue}
        </span>
      ))}
      {initials.length > 3 ? (
        <span className="flex size-6 items-center justify-center rounded-full border-2 border-card bg-muted text-[9px] font-semibold text-muted-foreground">
          +{initials.length - 3}
        </span>
      ) : null}
    </div>
  );
}

/**
 * A drag-and-drop kanban board with pointer dragging, a floating drag preview,
 * a live drop indicator, animated card reflow, inline card creation and removal,
 * stacked assignees and priority or progress metadata. Cards are focusable and
 * move with the arrow keys; Escape cancels a drag.
 *
 * @requires react, motion/react, lucide-react
 */
export function KanbanBoard({
  columns,
  cards,
  title,
  description,
  onCardsChange,
  onMove,
  allowAdd = true,
  className,
  ...props
}: KanbanBoardProps) {
  const reduce = useHydratedReducedMotion();
  const reactId = React.useId().replace(/[^a-zA-Z0-9-]/g, "");
  const hintId = `kanban-hint-${reactId}`;
  const rootRef = React.useRef<HTMLDivElement>(null);
  const columnRefs = React.useRef<Record<string, HTMLDivElement | null>>({});
  const listRefs = React.useRef<Record<string, HTMLDivElement | null>>({});
  const cardRefs = React.useRef<Record<string, HTMLDivElement | null>>({});
  const addButtonRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const pendingDrag = React.useRef<PendingDrag | null>(null);
  const dragRef = React.useRef<DragState | null>(null);
  const sequence = React.useRef(0);

  const [items, setItems] = React.useState<KanbanCard[]>(cards);
  const [drag, setDrag] = React.useState<DragState | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const [addingIn, setAddingIn] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState("");

  React.useEffect(() => {
    setItems(cards);
  }, [cards]);

  const grouped = React.useMemo(() => {
    const map: Record<string, KanbanCard[]> = {};
    for (const column of columns) map[column.id] = [];
    for (const card of items) {
      if (!map[card.columnId]) map[card.columnId] = [];
      map[card.columnId]!.push(card);
    }
    return map;
  }, [columns, items]);

  const findColumnTitle = (columnId: string) =>
    columns.find((column) => column.id === columnId)?.title ?? columnId;

  const moveCard = (cardId: string, toColumnId: string, index: number) => {
    const card = items.find((entry) => entry.id === cardId);
    if (!card) return;
    const remaining = items.filter((entry) => entry.id !== cardId);
    const targetIds = remaining
      .filter((entry) => entry.columnId === toColumnId)
      .map((entry) => entry.id);
    const clamped = Math.max(0, Math.min(index, targetIds.length));
    const anchorId = targetIds[clamped];
    const moved: KanbanCard = { ...card, columnId: toColumnId };
    let next: KanbanCard[];

    if (anchorId) {
      const at = remaining.findIndex((entry) => entry.id === anchorId);
      next = [...remaining.slice(0, at), moved, ...remaining.slice(at)];
    } else {
      const lastId = targetIds[targetIds.length - 1];
      if (lastId) {
        const at = remaining.findIndex((entry) => entry.id === lastId);
        next = [
          ...remaining.slice(0, at + 1),
          moved,
          ...remaining.slice(at + 1),
        ];
      } else {
        next = [...remaining, moved];
      }
    }

    setItems(next);
    onCardsChange?.(next);
    onMove?.(cardId, toColumnId, clamped);
    setAnnouncement(
      `Moved ${card.title} to ${findColumnTitle(toColumnId)}, position ${clamped + 1} of ${targetIds.length + 1}.`,
    );
  };

  const measureTarget = (clientX: number, clientY: number, cardId: string) => {
    let bestColumnId = columns[0]?.id ?? "";
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const column of columns) {
      const node = columnRefs.current[column.id];
      if (!node) continue;
      const rect = node.getBoundingClientRect();
      const distance =
        clientX < rect.left
          ? rect.left - clientX
          : clientX > rect.right
            ? clientX - rect.right
            : 0;
      if (distance < bestDistance) {
        bestDistance = distance;
        bestColumnId = column.id;
      }
    }

    const listNode = listRefs.current[bestColumnId];
    const listRect = listNode?.getBoundingClientRect();
    const visible = (grouped[bestColumnId] ?? []).filter(
      (entry) => entry.id !== cardId,
    );
    const cardsInColumn = visible
      .map((entry) => {
        const node = cardRefs.current[entry.id];
        const rect = node?.getBoundingClientRect();
        return rect ? { id: entry.id, rect } : null;
      })
      .filter((entry): entry is { id: string; rect: DOMRect } => entry !== null);

    let overIndex = cardsInColumn.findIndex(
      (entry) => clientY < entry.rect.top + entry.rect.height / 2,
    );
    if (overIndex === -1) overIndex = cardsInColumn.length;

    let indicatorTop = 0;
    if (listRect) {
      if (cardsInColumn.length === 0) {
        indicatorTop = 0;
      } else if (overIndex >= cardsInColumn.length) {
        const last = cardsInColumn[cardsInColumn.length - 1]!;
        indicatorTop = last.rect.bottom - listRect.top;
      } else {
        const next = cardsInColumn[overIndex]!;
        indicatorTop = next.rect.top - listRect.top - 5;
      }
      indicatorTop = Math.max(0, indicatorTop);
    }

    return { overColumnId: bestColumnId, overIndex, indicatorTop };
  };

  const beginMove = (card: KanbanCard, pending: PendingDrag, x: number, y: number) => {
    const target = measureTarget(x, y, card.id);
    const next: DragState = {
      cardId: card.id,
      fromColumnId: pending.fromColumnId,
      overColumnId: target.overColumnId,
      overIndex: target.overIndex,
      indicatorTop: target.indicatorTop,
      pointerId: pending.pointerId,
      offsetX: pending.startX - pending.rect.left,
      offsetY: pending.startY - pending.rect.top,
      width: pending.rect.width,
      height: pending.rect.height,
      x,
      y,
    };
    dragRef.current = next;
    setDrag(next);
  };

  const cancelDrag = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    pendingDrag.current = null;
    setDrag(null);
    setAnnouncement("Move cancelled.");
  };

  React.useEffect(() => {
    if (!drag) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        cancelDrag();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drag]);

  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
    card: KanbanCard,
  ) => {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("button")) return;
    if (
      event.pointerType === "touch" &&
      !target?.closest("[data-drag-handle]")
    ) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    pendingDrag.current = {
      cardId: card.id,
      fromColumnId: card.columnId,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      rect,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is a progressive enhancement; dragging still works.
    }
  };

  const handlePointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
    card: KanbanCard,
  ) => {
    const pending = pendingDrag.current;
    if (!pending || pending.pointerId !== event.pointerId) return;
    if (!dragRef.current) {
      const distance = Math.hypot(
        event.clientX - pending.startX,
        event.clientY - pending.startY,
      );
      if (distance < 6) return;
      beginMove(card, pending, event.clientX, event.clientY);
      event.preventDefault();
      return;
    }
    const target = measureTarget(event.clientX, event.clientY, card.id);
    const previous = dragRef.current;
    const next: DragState = {
      ...previous,
      ...target,
      x: event.clientX,
      y: event.clientY,
    };
    dragRef.current = next;
    setDrag(next);
    event.preventDefault();
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = dragRef.current;
    if (current) {
      const rootRect = rootRef.current?.getBoundingClientRect();
      const inside =
        rootRect !== undefined &&
        event.clientX >= rootRect.left - 24 &&
        event.clientX <= rootRect.right + 24 &&
        event.clientY >= rootRect.top - 24 &&
        event.clientY <= rootRect.bottom + 24;
      if (inside) {
        moveCard(current.cardId, current.overColumnId, current.overIndex);
      } else {
        setAnnouncement("Move cancelled.");
      }
    }
    dragRef.current = null;
    pendingDrag.current = null;
    setDrag(null);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // The pointer may already have been released by the browser.
    }
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    card: KanbanCard,
  ) => {
    const columnIndex = columns.findIndex(
      (column) => column.id === card.columnId,
    );
    const columnCards = grouped[card.columnId] ?? [];
    const position = columnCards.findIndex((entry) => entry.id === card.id);
    if (position === -1) return;
    let handled = true;

    if (event.key === "ArrowLeft" && columnIndex > 0) {
      const targetColumn = columns[columnIndex - 1];
      if (targetColumn) {
        moveCard(
          card.id,
          targetColumn.id,
          Math.min(position, (grouped[targetColumn.id] ?? []).length),
        );
      }
    } else if (
      event.key === "ArrowRight" &&
      columnIndex < columns.length - 1
    ) {
      const targetColumn = columns[columnIndex + 1];
      if (targetColumn) {
        moveCard(
          card.id,
          targetColumn.id,
          Math.min(position, (grouped[targetColumn.id] ?? []).length),
        );
      }
    } else if (event.key === "ArrowUp" && position > 0) {
      moveCard(card.id, card.columnId, position - 1);
    } else if (
      event.key === "ArrowDown" &&
      position < columnCards.length - 1
    ) {
      moveCard(card.id, card.columnId, position + 1);
    } else if (event.key === "Home") {
      moveCard(card.id, card.columnId, 0);
    } else if (event.key === "End") {
      moveCard(card.id, card.columnId, columnCards.length - 1);
    } else {
      handled = false;
    }

    if (handled) {
      event.preventDefault();
      window.requestAnimationFrame(() => {
        cardRefs.current[card.id]?.focus({ preventScroll: true });
      });
    }
  };

  const removeCard = (card: KanbanCard) => {
    const columnCards = grouped[card.columnId] ?? [];
    const position = columnCards.findIndex((entry) => entry.id === card.id);
    const fallback =
      columnCards[position + 1] ?? columnCards[position - 1] ?? null;
    const next = items.filter((entry) => entry.id !== card.id);
    setItems(next);
    onCardsChange?.(next);
    setAnnouncement(`Removed ${card.title}.`);
    window.requestAnimationFrame(() => {
      if (fallback) {
        cardRefs.current[fallback.id]?.focus({ preventScroll: true });
      } else {
        addButtonRefs.current[card.columnId]?.focus({ preventScroll: true });
      }
    });
  };

  const submitDraft = (columnId: string) => {
    const value = draft.trim();
    if (!value) {
      setAddingIn(null);
      setDraft("");
      return;
    }
    sequence.current += 1;
    const card: KanbanCard = {
      id: `${reactId}-card-${sequence.current}`,
      title: value,
      columnId,
      priority: "medium",
      tag: "New",
    };
    const next = [...items, card];
    setItems(next);
    onCardsChange?.(next);
    setDraft("");
    setAddingIn(null);
    setAnnouncement(`Added ${card.title} to ${findColumnTitle(columnId)}.`);
    window.requestAnimationFrame(() => {
      cardRefs.current[card.id]?.focus({ preventScroll: true });
    });
  };

  return (
    <div
      ref={rootRef}
      data-slot="kanban-board"
      data-dragging={drag ? "true" : "false"}
      className={cn(
        "flex w-full max-w-7xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-5",
        drag && "select-none",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          {title ? (
            <h3 className="text-base font-semibold tracking-[-0.01em]">{title}</h3>
          ) : null}
          {description ? (
            <p className="text-sm leading-5 text-muted-foreground">
              {description}
            </p>
          ) : null}
          <p id={hintId} className="text-xs text-muted-foreground">
            Drag a card, or focus it and use the arrow keys to move it.
          </p>
        </div>
        <span className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground">
          {items.length} cards
        </span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1">
        {columns.map((column) => {
          const accent = ACCENTS[column.accent ?? "sky"];
          const columnCards = grouped[column.id] ?? [];
          const isTarget = drag?.overColumnId === column.id;
          const atLimit =
            column.limit !== undefined && columnCards.length >= column.limit;

          return (
            <div
              key={column.id}
              ref={(node) => {
                columnRefs.current[column.id] = node;
              }}
              className={cn(
                "flex w-72 shrink-0 flex-col gap-2 rounded-xl border bg-muted/30 p-2.5 transition-colors",
                isTarget
                  ? "border-primary/40 bg-primary/5 ring-2 ring-primary/[0.15]"
                  : "border-border/70",
              )}
            >
              <div className="flex items-center justify-between gap-2 px-1 py-0.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span
                    className={cn("size-2 shrink-0 rounded-full", accent.dot)}
                    aria-hidden="true"
                  />
                  <h4 className="truncate text-sm font-semibold">
                    {column.title}
                  </h4>
                  <span
                    className={cn(
                      "rounded-full bg-background px-1.5 py-0.5 text-[10px] font-semibold tabular-nums",
                      accent.text,
                    )}
                  >
                    {columnCards.length}
                  </span>
                </div>
                {column.limit !== undefined ? (
                  <span
                    className={cn(
                      "text-[10px] tabular-nums",
                      atLimit
                        ? "font-medium text-rose-600 dark:text-rose-400"
                        : "text-muted-foreground",
                    )}
                  >
                    {columnCards.length}/{column.limit}
                  </span>
                ) : null}
              </div>

              <div
                ref={(node) => {
                  listRefs.current[column.id] = node;
                }}
                className="relative flex min-h-24 flex-col gap-2"
              >
                {columnCards.map((card, position) => {
                    const dragging = drag?.cardId === card.id;
                    return (
                      <motion.div
                        key={card.id}
                        ref={(node) => {
                          cardRefs.current[card.id] = node;
                        }}
                        layout
                        initial={reduce ? false : { opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={
                          reduce
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 380, damping: 34 }
                        }
                        role="group"
                        tabIndex={0}
                        aria-roledescription="draggable card"
                        aria-describedby={hintId}
                        aria-label={`${card.title}. ${findColumnTitle(card.columnId)}, position ${position + 1} of ${columnCards.length}.`}
                        onPointerDown={(event) => handlePointerDown(event, card)}
                        onPointerMove={(event) => handlePointerMove(event, card)}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={cancelDrag}
                        onKeyDown={(event) => handleKeyDown(event, card)}
                        className={cn(
                          "group relative flex cursor-grab flex-col gap-2 rounded-lg border bg-background p-3 text-left shadow-sm transition-shadow",
                          "hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card",
                          dragging && "cursor-grabbing opacity-30",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <CardTags card={card} />
                          <div className="flex items-center gap-0.5">
                            <span
                              data-drag-handle
                              className="flex cursor-grab touch-none items-center justify-center rounded p-0.5 text-muted-foreground/50"
                              aria-hidden="true"
                            >
                              <GripVertical className="size-3.5" />
                            </span>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                removeCard(card);
                              }}
                              onPointerDown={(event) => event.stopPropagation()}
                              aria-label={`Remove ${card.title}`}
                              className="rounded p-0.5 text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring group-hover:opacity-100"
                            >
                              <X className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        <h5 className="text-sm font-medium leading-5">
                          {card.title}
                        </h5>
                        {card.description ? (
                          <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                            {card.description}
                          </p>
                        ) : null}

                        {card.progress !== undefined ? (
                          <div className="flex items-center gap-2">
                            <span
                              role="progressbar"
                              aria-label={`${card.title} progress`}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={Math.round(card.progress)}
                              className="block h-1 flex-1 overflow-hidden rounded-full bg-muted"
                            >
                              <motion.span
                                className="block h-full rounded-full bg-primary"
                                initial={false}
                                animate={{ width: `${card.progress}%` }}
                                transition={
                                  reduce
                                    ? { duration: 0 }
                                    : {
                                        type: "spring",
                                        stiffness: 200,
                                        damping: 28,
                                      }
                                }
                              />
                            </span>
                            <span className="shrink-0 text-[10px] font-medium tabular-nums text-muted-foreground">
                              {Math.round(card.progress)}%
                            </span>
                          </div>
                        ) : null}

                        {card.assignees && card.assignees.length > 0 ? (
                          <Avatars initials={card.assignees} />
                        ) : null}
                      </motion.div>
                    );
                  })}

                {isTarget && drag ? (
                  <motion.span
                    className="pointer-events-none absolute inset-x-0 z-20 h-0.5 rounded-full bg-primary"
                    initial={false}
                    animate={{ top: drag.indicatorTop }}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 500, damping: 40 }
                    }
                    aria-hidden="true"
                  />
                ) : null}

                {columnCards.length === 0 && !isTarget ? (
                  <div className="flex min-h-24 items-center justify-center rounded-lg border border-dashed border-border/80 px-2 text-center text-xs text-muted-foreground">
                    Drop cards here
                  </div>
                ) : null}
              </div>

              {allowAdd ? (
                addingIn === column.id ? (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      submitDraft(column.id);
                    }}
                    className="flex flex-col gap-1.5"
                  >
                    <input
                      autoFocus
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          event.preventDefault();
                          setAddingIn(null);
                          setDraft("");
                        }
                      }}
                      placeholder="Card title"
                      aria-label={`New card in ${column.title}`}
                      className="w-full rounded-md border bg-background px-2 py-1.5 text-xs text-foreground shadow-sm outline-none placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30"
                    />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="submit"
                        className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingIn(null);
                          setDraft("");
                        }}
                        className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    ref={(node) => {
                      addButtonRefs.current[column.id] = node;
                    }}
                    type="button"
                    onClick={() => {
                      setAddingIn(column.id);
                      setDraft("");
                    }}
                    className="flex items-center gap-1.5 rounded-md px-1.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Add card
                  </button>
                )
              ) : null}
            </div>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {drag
        ? (() => {
            const card = items.find((entry) => entry.id === drag.cardId);
            if (!card) return null;
            return (
              <div
                className="pointer-events-none fixed z-50"
                style={{
                  left: drag.x - drag.offsetX,
                  top: drag.y - drag.offsetY,
                  width: drag.width,
                }}
              >
                <motion.div
                  initial={
                    reduce ? false : { rotate: -2, scale: 1.02, opacity: 0.9 }
                  }
                  animate={{ rotate: reduce ? 0 : -1.5, scale: 1.02, opacity: 1 }}
                  transition={{ duration: reduce ? 0 : 0.18, ease: EASE }}
                  className="flex flex-col gap-2 rounded-lg border bg-background p-3 text-left shadow-2xl ring-1 ring-primary/20"
                >
                  <CardTags card={card} />
                  <h5 className="text-sm font-medium leading-5">{card.title}</h5>
                  {card.description ? (
                    <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                      {card.description}
                    </p>
                  ) : null}
                  {card.assignees && card.assignees.length > 0 ? (
                    <Avatars initials={card.assignees} />
                  ) : null}
                </motion.div>
              </div>
            );
          })()
        : null}
    </div>
  );
}

export default KanbanBoard;
