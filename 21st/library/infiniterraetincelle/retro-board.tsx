"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { ArrowRight, ArrowUp, Check, Plus, Save, Trash2 } from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type RetroCard = {
  id: string;
  text: string;
  votes: number;
  /** Optional author name. */
  author?: string;
};

export type RetroColumn = {
  id: string;
  title: string;
  items: RetroCard[];
};

export type RetroAction = {
  id: string;
  text: string;
  /** Optional owner name. */
  owner?: string;
  done: boolean;
};

export type RetroBoardProps = React.ComponentProps<"div"> & {
  /** Label describing the sprint or session. */
  sprintLabel: string;
  /** Columns of cards, usually three. */
  columns: RetroColumn[];
  /** Action items added on first render. @default [] */
  initialActions?: RetroAction[];
  /** Heading. @default "Sprint retrospective" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Called when the retrospective is saved. */
  onSave?: (payload: { columns: RetroColumn[]; actions: RetroAction[] }) => void;
};

const TONES = [
  { dot: "bg-chart-2", pill: "bg-chart-2/10 text-chart-2" },
  { dot: "bg-chart-4", pill: "bg-chart-4/10 text-chart-4" },
  { dot: "bg-chart-3", pill: "bg-chart-3/10 text-chart-3" },
  { dot: "bg-chart-1", pill: "bg-chart-1/10 text-chart-1" },
  { dot: "bg-chart-5", pill: "bg-chart-5/10 text-chart-5" },
];

const EMPTY_ACTIONS: RetroAction[] = [];

/**
 * A retrospective board with typed columns, per-card voting, inline card
 * creation, promotion of a card into an owned action item and a checklist for
 * those actions. Cards, columns and actions all arrive through props.
 *
 * @requires react, lucide-react
 */
export function RetroBoard({
  sprintLabel,
  columns,
  initialActions = EMPTY_ACTIONS,
  title = "Sprint retrospective",
  description,
  onSave,
  className,
  ...props
}: RetroBoardProps) {
  const [board, setBoard] = React.useState<RetroColumn[]>(() =>
    columns.map((column) => ({ ...column, items: column.items.map((item) => ({ ...item })) })),
  );
  const [actions, setActions] = React.useState<RetroAction[]>(() =>
    initialActions.map((action) => ({ ...action })),
  );
  const [voted, setVoted] = React.useState<Set<string>>(new Set());
  const [drafts, setDrafts] = React.useState<Record<string, string>>({});
  const [saved, setSaved] = React.useState(false);
  const nextId = React.useRef(0);
  const makeId = (prefix: string) => `${prefix}-${++nextId.current}`;

  React.useEffect(() => {
    setBoard(
      columns.map((column) => ({
        ...column,
        items: column.items.map((item) => ({ ...item })),
      })),
    );
    setVoted(new Set());
    setDrafts({});
    setSaved(false);
  }, [columns]);

  React.useEffect(() => {
    setActions(initialActions.map((action) => ({ ...action })));
    setSaved(false);
  }, [initialActions]);

  const totalCards = board.reduce((sum, column) => sum + column.items.length, 0);
  const doneActions = actions.filter((action) => action.done).length;

  const addCard = (columnId: string) => {
    const text = (drafts[columnId] ?? "").trim();
    if (!text) return;
    setBoard((current) =>
      current.map((column) =>
        column.id === columnId
          ? { ...column, items: [...column.items, { id: makeId("card"), text, votes: 0 }] }
          : column,
      ),
    );
    setDrafts((current) => ({ ...current, [columnId]: "" }));
    setSaved(false);
  };

  const vote = (columnId: string, cardId: string) => {
    const already = voted.has(cardId);
    setSaved(false);
    setVoted((current) => {
      const next = new Set(current);
      if (already) next.delete(cardId);
      else next.add(cardId);
      return next;
    });
    setBoard((current) =>
      current.map((column) =>
        column.id === columnId
          ? {
              ...column,
              items: column.items.map((item) =>
                item.id === cardId
                  ? { ...item, votes: Math.max(0, item.votes + (already ? -1 : 1)) }
                  : item,
              ),
            }
          : column,
      ),
    );
  };

  const promote = (columnId: string, cardId: string) => {
    const column = board.find((entry) => entry.id === columnId);
    const card = column?.items.find((item) => item.id === cardId);
    if (!card) return;
    setActions((current) => [
      ...current,
      { id: makeId("action"), text: card.text, owner: card.author, done: false },
    ]);
    setBoard((current) =>
      current.map((entry) =>
        entry.id === columnId
          ? { ...entry, items: entry.items.filter((item) => item.id !== cardId) }
          : entry,
      ),
    );
    setSaved(false);
  };

  const removeCard = (columnId: string, cardId: string) => {
    setBoard((current) =>
      current.map((column) =>
        column.id === columnId
          ? { ...column, items: column.items.filter((item) => item.id !== cardId) }
          : column,
      ),
    );
    setSaved(false);
  };

  const toggleAction = (id: string) => {
    setActions((current) =>
      current.map((action) => (action.id === id ? { ...action, done: !action.done } : action)),
    );
    setSaved(false);
  };

  const removeAction = (id: string) => {
    setActions((current) => current.filter((action) => action.id !== id));
    setSaved(false);
  };

  const save = () => {
    setSaved(true);
    onSave?.({ columns: board, actions });
  };

  return (
    <div
      data-slot="retro-board"
      data-cards={totalCards}
      data-actions={actions.length}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          <p className="text-sm text-muted-foreground">{sprintLabel}</p>
          {description ? (
            <p className="mt-1 max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={save}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Save className="size-3.5" aria-hidden="true" />
          {saved ? "Saved" : "Save retro"}
        </button>
      </header>

      <div className="grid gap-3 md:grid-cols-3">
        {board.map((column, index) => {
          const tone = TONES[index % TONES.length]!;
          return (
            <section key={column.id} aria-label={column.title} className="flex min-h-56 flex-col gap-2 rounded-xl border bg-muted/20 p-2.5">
              <h3 className="flex items-center gap-1.5 px-0.5 text-sm font-semibold">
                <span className={cn("size-2 rounded-full", tone.dot)} aria-hidden="true" />
                {column.title}
                <span className={cn("ml-auto rounded-full px-2 py-0.5 text-xs font-medium", tone.pill)}>
                  {column.items.length}
                </span>
              </h3>
              <ul className="flex flex-1 flex-col gap-1.5">
                {column.items.map((item) => {
                  const hasVoted = voted.has(item.id);
                  return (
                    <li key={item.id} className="rounded-lg border bg-background p-2.5">
                      <p className="break-words text-sm leading-5">{item.text}</p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => vote(column.id, item.id)}
                          aria-pressed={hasVoted}
                          aria-label={`${hasVoted ? "Remove your vote from" : "Vote for"} ${item.text}, ${item.votes} votes`}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            hasVoted
                              ? "border-primary bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:bg-muted",
                          )}
                        >
                          <ArrowUp className="size-3" aria-hidden="true" />
                          {item.votes}
                        </button>
                        {item.author ? (
                          <span className="truncate text-xs text-muted-foreground">{item.author}</span>
                        ) : null}
                        <span className="ml-auto flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => promote(column.id, item.id)}
                            aria-label={`Turn ${item.text} into an action item`}
                            className="rounded p-1.5 text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <ArrowRight className="size-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeCard(column.id, item.id)}
                            aria-label={`Delete the card ${item.text}`}
                            className="rounded p-1.5 text-muted-foreground transition-colors hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </button>
                        </span>
                      </div>
                    </li>
                  );
                })}
                {column.items.length === 0 ? (
                  <li className="rounded-lg border border-dashed px-2 py-4 text-center text-xs text-muted-foreground">
                    No cards yet.
                  </li>
                ) : null}
              </ul>
              <div className="flex items-center gap-1.5">
                <label htmlFor={`retro-${column.id}`} className="sr-only">
                  Add a card to {column.title}
                </label>
                <input
                  id={`retro-${column.id}`}
                  value={drafts[column.id] ?? ""}
                  onChange={(event) => setDrafts((current) => ({ ...current, [column.id]: event.target.value }))}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addCard(column.id);
                    }
                  }}
                  placeholder="Add a card"
                  className="min-w-0 flex-1 rounded-md border bg-background px-2 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <button
                  type="button"
                  onClick={() => addCard(column.id)}
                  aria-label={`Add card to ${column.title}`}
                  className="rounded-md border bg-background p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Plus className="size-4" aria-hidden="true" />
                </button>
              </div>
            </section>
          );
        })}
      </div>

      <section aria-label="Action items" className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Action items</h3>
          <span className="text-xs text-muted-foreground">
            {actions.length === 0 ? "Promote a card to add one" : `${doneActions}/${actions.length} done`}
          </span>
        </div>
        <ul className="flex flex-col gap-1.5">
          {actions.map((action) => (
            <li key={action.id} className="flex items-start gap-2 rounded-lg border bg-background px-2.5 py-2">
              <button
                type="button"
                onClick={() => toggleAction(action.id)}
                aria-pressed={action.done}
                aria-label={`Mark ${action.text} as ${action.done ? "not done" : "done"}`}
                className={cn(
                  "mt-0.5 grid size-6 shrink-0 place-items-center rounded border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  action.done ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40",
                )}
              >
                {action.done ? <Check className="size-3.5" aria-hidden="true" /> : null}
              </button>
              <div className="min-w-0 flex-1">
                <p className={cn("break-words text-sm", action.done && "text-muted-foreground line-through")}>
                  {action.text}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{action.owner || "Unassigned"}</p>
              </div>
              <button
                type="button"
                onClick={() => removeAction(action.id)}
                aria-label={`Remove the action ${action.text}`}
                className="mt-0.5 rounded p-1.5 text-muted-foreground transition-colors hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
          {actions.length === 0 ? (
            <li className="rounded-lg border border-dashed px-2 py-3 text-center text-xs text-muted-foreground">
              No action items yet.
            </li>
          ) : null}
        </ul>
      </section>
    </div>
  );
}

export default RetroBoard;
