// This is file of your component
// You can use any dependencies from npm; we import them automatically in package.json

"use client";

/**
 * Kanban Board
 *
 * Dependencies: framer-motion, lucide-react
 * A drag and drop task board. Drag a card to another column or to a new spot in
 * its own column (mouse, pen or touch). With the keyboard, focus a card and use
 * Shift + Arrow keys to move it. Each column can add new cards. With no props it
 * shows an example board.
 */

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";



/* ------------------------------------------------------------------ */
/* Types and defaults                                                  */
/* ------------------------------------------------------------------ */

export interface KanbanCard {
  /** Unique id for the card. */
  id: string;
  /** Main text of the card. */
  title: string;
  /** Optional second line. */
  description?: string;
  /** Small label, for example "Design" or "Bug". */
  tag?: string;
  /** Initials of the person it is assigned to, for example "AK". */
  assignee?: string;
}

export interface KanbanColumn {
  /** Unique id for the column. */
  id: string;
  /** Column heading. */
  title: string;
  /** Cards in this column, top to bottom. */
  cards: KanbanCard[];
}

export interface ComponentProps {
  /** The columns and their cards. An example board is used when left out. */
  columns?: KanbanColumn[];
  /** Called with the new columns after a card is moved or added. */
  onChange?: (columns: KanbanColumn[]) => void;
  className?: string;
}

const DEFAULT_COLUMNS: KanbanColumn[] = [
  {
    id: "backlog",
    title: "Backlog",
    cards: [
      { id: "c1", title: "Write onboarding emails", description: "Three short messages for new sign-ups.", tag: "Content", assignee: "MR" },
      { id: "c2", title: "Audit icon set", tag: "Design", assignee: "LT" },
      { id: "c3", title: "Plan Q1 roadmap", description: "Collect requests from sales and support.", tag: "Planning" },
    ],
  },
  {
    id: "progress",
    title: "In progress",
    cards: [
      { id: "c4", title: "Build pricing page", description: "Monthly and yearly toggle.", tag: "Frontend", assignee: "SE" },
      { id: "c5", title: "Fix login redirect", tag: "Bug", assignee: "AK" },
    ],
  },
  {
    id: "review",
    title: "Review",
    cards: [{ id: "c6", title: "Update billing copy", description: "Waiting for legal to approve.", tag: "Content", assignee: "MR" }],
  },
  {
    id: "done",
    title: "Done",
    cards: [
      { id: "c7", title: "Set up analytics", tag: "Data", assignee: "LT" },
      { id: "c8", title: "Ship dark mode", tag: "Frontend", assignee: "SE" },
    ],
  },
];



/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

// Takes a card out of its column and puts it at a spot in another (or the same) column
function moveCard(columns: KanbanColumn[], cardId: string, toColumn: string, toIndex: number): KanbanColumn[] {
  let moving: KanbanCard | undefined;
  const without = columns.map((col) => {
    const found = col.cards.find((c) => c.id === cardId);
    if (found) moving = found;
    return { ...col, cards: col.cards.filter((c) => c.id !== cardId) };
  });
  if (!moving) return columns;

  return without.map((col) => {
    if (col.id !== toColumn) return col;
    const cards = col.cards.slice();
    cards.splice(Math.max(0, Math.min(toIndex, cards.length)), 0, moving as KanbanCard);
    return { ...col, cards };
  });
}

interface DropSpot {
  column: string;
  index: number;
}



/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function Component({ columns: initial = DEFAULT_COLUMNS, onChange, className }: ComponentProps) {
  const reduced = !!useReducedMotion();
  const [columns, setColumns] = React.useState<KanbanColumn[]>(initial);
  const [dragging, setDragging] = React.useState<string | null>(null);
  const [spot, setSpot] = React.useState<DropSpot | null>(null);
  const [adding, setAdding] = React.useState<string | null>(null);
  const [draftTitle, setDraftTitle] = React.useState("");
  const [announce, setAnnounce] = React.useState("");

  const columnEls = React.useRef<Record<string, HTMLElement | null>>({});
  const focusAfter = React.useRef<string | null>(null);
  const counter = React.useRef(0);

  const commit = (next: KanbanColumn[]) => {
    setColumns(next);
    onChange?.(next);
  };

  // After a keyboard move the card is a new element, so give it focus again
  React.useEffect(() => {
    if (!focusAfter.current) return;
    const el = document.querySelector<HTMLElement>('[data-card-id="' + focusAfter.current + '"]');
    el?.focus();
    focusAfter.current = null;
  });

  // Works out which column and position the pointer is over
  const findSpot = (x: number, y: number, cardId: string): DropSpot | null => {
    for (const col of columns) {
      const el = columnEls.current[col.id];
      if (!el) continue;
      const box = el.getBoundingClientRect();
      if (x < box.left || x > box.right) continue;

      const others = Array.from(el.querySelectorAll<HTMLElement>("[data-card-id]")).filter((c) => c.dataset.cardId !== cardId);
      let index = 0;
      others.forEach((c) => {
        const r = c.getBoundingClientRect();
        if (y > r.top + r.height / 2) index += 1;
      });
      return { column: col.id, index };
    }
    return null;
  };

  const handleKey = (e: React.KeyboardEvent, columnIndex: number, cardIndex: number, card: KanbanCard) => {
    if (!e.shiftKey || !e.key.startsWith("Arrow")) return;
    e.preventDefault();

    let toCol = columnIndex;
    let toIdx = cardIndex;
    if (e.key === "ArrowLeft") toCol = columnIndex - 1;
    if (e.key === "ArrowRight") toCol = columnIndex + 1;
    if (e.key === "ArrowUp") toIdx = cardIndex - 1;
    if (e.key === "ArrowDown") toIdx = cardIndex + 1;

    if (toCol < 0 || toCol >= columns.length) return;
    const target = columns[toCol];
    const max = toCol === columnIndex ? target.cards.length - 1 : target.cards.length;
    if (toIdx < 0 || toIdx > max) return;
    // Moving sideways keeps the same height as far as the new column allows
    if (toCol !== columnIndex) toIdx = Math.min(cardIndex, target.cards.length);

    focusAfter.current = card.id;
    commit(moveCard(columns, card.id, target.id, toIdx));
    setAnnounce(card.title + " moved to " + target.title + ", position " + (toIdx + 1));
  };

  const addCard = (columnId: string) => {
    const title = draftTitle.trim();
    setAdding(null);
    setDraftTitle("");
    if (!title) return;
    counter.current += 1;
    const card: KanbanCard = { id: "new-" + Date.now() + "-" + counter.current, title };
    commit(columns.map((col) => (col.id === columnId ? { ...col, cards: [...col.cards, card] } : col)));
    setAnnounce("Added " + title);
  };

  return (
    <section aria-label="Kanban board" className={cn("w-full max-w-6xl", className)}>
      <p className="sr-only" role="status">{announce}</p>
      <p id="kanban-hint" className="sr-only">Press Shift and an arrow key to move this card.</p>

      <div className="flex items-start gap-4 overflow-x-auto pb-4">
        {columns.map((col, colIndex) => {
          const isTarget = dragging !== null && spot?.column === col.id;

          return (
            <div
              key={col.id}
              ref={(el) => {
                columnEls.current[col.id] = el;
              }}
              className={cn(
                "flex w-64 shrink-0 flex-col rounded-2xl border bg-muted/40 p-3 transition-colors",
                isTarget ? "border-primary/60 bg-primary/5" : "border-border"
              )}
            >
              <div className="mb-3 flex items-center gap-2 px-1">
                <h3 className="text-sm font-semibold">{col.title}</h3>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">{col.cards.length}</span>
              </div>

              <ul role="list" aria-label={col.title + " cards"} className="flex min-h-16 flex-col gap-2.5">
                {col.cards.map((card, cardIndex) => (
                  <React.Fragment key={card.id}>
                    {isTarget && dragging !== card.id && spot.index === col.cards.slice(0, cardIndex).filter((c) => c.id !== dragging).length && <DropLine />}
                    <motion.li
                      layout={reduced ? false : "position"}
                      data-card-id={card.id}
                      tabIndex={0}
                      aria-describedby="kanban-hint"
                      drag
                      dragSnapToOrigin
                      dragElastic={0.08}
                      dragMomentum={false}
                      whileDrag={reduced ? undefined : { scale: 1.03 }}
                      onDragStart={() => setDragging(card.id)}
                      onDrag={(_, info) => setSpot(findSpot(info.point.x - window.scrollX, info.point.y - window.scrollY, card.id))}
                      onDragEnd={(_, info) => {
                        const target = findSpot(info.point.x - window.scrollX, info.point.y - window.scrollY, card.id);
                        setDragging(null);
                        setSpot(null);
                        if (!target) return;
                        const toTitle = columns.find((c) => c.id === target.column)?.title;
                        commit(moveCard(columns, card.id, target.column, target.index));
                        setAnnounce(card.title + " moved to " + toTitle);
                      }}
                      onKeyDown={(e: React.KeyboardEvent) => handleKey(e, colIndex, cardIndex, card)}
                      style={{ zIndex: dragging === card.id ? 30 : 0, touchAction: "none" }}
                      className={cn(
                        "relative cursor-grab select-none rounded-xl border border-border bg-card p-3.5 text-card-foreground shadow-sm active:cursor-grabbing",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        dragging === card.id && "border-primary/50 shadow-xl"
                      )}
                    >
                      {card.tag && <span className="mb-2 inline-block rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{card.tag}</span>}
                      <p className="text-sm font-medium leading-5">{card.title}</p>
                      {card.description && <p className="mt-1 text-xs leading-5 text-muted-foreground">{card.description}</p>}
                      {card.assignee && (
                        <div className="mt-3 flex justify-end">
                          <span title={card.assignee} className="grid size-6 place-items-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">
                            {card.assignee}
                          </span>
                        </div>
                      )}
                    </motion.li>
                  </React.Fragment>
                ))}
                {isTarget && spot.index === col.cards.filter((c) => c.id !== dragging).length && <DropLine />}
              </ul>

              {/* Add a card */}
              {adding === col.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addCard(col.id);
                  }}
                  className="mt-2.5"
                >
                  <input
                    autoFocus
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    onBlur={() => addCard(col.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setDraftTitle("");
                        setAdding(null);
                      }
                    }}
                    aria-label={"New card title for " + col.title}
                    placeholder="Card title, then Enter"
                    className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setAdding(col.id)}
                  className="mt-2.5 inline-flex h-9 w-full items-center gap-1.5 rounded-lg px-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add card
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// The line that shows where a dragged card will land
function DropLine() {
  return <li aria-hidden="true" className="h-1 rounded-full bg-primary/70" />;
}

export default Component;
