"use client";
// A task card for a board column: its labels (each a word on a `chart-*` tint), the title as the card's one link (the
// whole card is its hit area and shows the focus ring), then a meta line with the due date, comment and attachment
// counts and the assignee's face. An overdue task says so in words ("Overdue · 18 Nov") in the destructive colour, a task
// due today says "Due today". Whether a date has passed is read from `now` (demos, shots) or, without it, from the
// visitor's clock after hydration in the board's `timeZone`; on the server the plain date shows. Pass `moveTo` (the
// other columns) for a "Move to" menu, the keyboard way to move a card without dragging.
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import {
  CalendarClock,
  CalendarDays,
  Ellipsis,
  MessageSquare,
  Paperclip,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type KanbanCardTaskPhoto = {
  src: string;
  /** "contain": the whole photo, no crop. */
  fit?: "cover" | "contain";
};

export type KanbanCardTaskLabel = {
  name: string;
  /** Which `--chart-*` colour tints the label (1–5). */
  tint: 1 | 2 | 3 | 4 | 5;
};

export type KanbanCardTaskPerson = {
  name: string;
  /** A square photo. Null: initials. */
  photo?: KanbanCardTaskPhoto | null;
};

export type KanbanCardTaskProps = {
  /** Id of the card; the menu hangs off it. */
  id: string;
  title: string;
  /** Where the card opens (the task's page or a `#id` your board turns into a dialog). */
  href: string;
  /** Labels above the title. Empty: none. */
  labels: KanbanCardTaskLabel[];
  /** Who does it. Null: no face. */
  assignee?: KanbanCardTaskPerson | null;
  /** Due date as YYYY-MM-DD. Null: no date. */
  due?: string | null;
  /** Number of comments. Null: no count. */
  comments?: number | null;
  /** Number of attachments. Null or 0: no count. */
  attachments?: number | null;
  /** ISO date-time that counts as now, so overdue is fixed (demos, tests). Leave out to use the visitor's clock. */
  now?: string;
  locale: string;
  /** Time zone of the board: a date is overdue once its day has ended there. */
  timeZone: string;
  /** Names of the columns the card can move to. Null or empty: no menu. */
  moveTo?: string[] | null;
  /** Called with the column's name when one is picked in the menu. */
  onMove?: (column: string) => void;
  words: {
    due: string;
    dueToday: string;
    overdue: string;
    labels: string;
    assignedTo: string;
    comments: (count: number) => string;
    attachments: (count: number) => string;
    actions: string;
    moveTo: string;
  };
  className?: string;
};

const photo = (name: string): KanbanCardTaskPhoto => ({
  src: `https://www.themes.dev/r/ui/media/components/kanban-card/kanban-card-task/${name}.webp`,
});

export const kanbanCardTaskDefaults: KanbanCardTaskProps = {
  id: "task-t6",
  title: "Update shipping rates for heavy parcels",
  href: "#t6",
  labels: [
    { name: "Shop", tint: 2 },
    { name: "Warehouse", tint: 4 },
  ],
  assignee: { name: "Daniel Okafor", photo: photo("daniel") },
  due: "2026-11-26",
  comments: 5,
  attachments: 2,
  locale: "en-GB",
  timeZone: "Europe/Amsterdam",
  moveTo: ["Backlog", "In review", "Done"],
  words: {
    due: "Due",
    dueToday: "Due today",
    overdue: "Overdue",
    labels: "Labels",
    assignedTo: "Assigned to",
    comments: (n) => (n === 1 ? "1 comment" : `${n} comments`),
    attachments: (n) => (n === 1 ? "1 attachment" : `${n} attachments`),
    actions: "Card actions",
    moveTo: "Move to",
  },
};

const TINT = {
  1: ["bg-chart-1/15", "bg-chart-1"],
  2: ["bg-chart-2/15", "bg-chart-2"],
  3: ["bg-chart-3/15", "bg-chart-3"],
  4: ["bg-chart-4/15", "bg-chart-4"],
  5: ["bg-chart-5/15", "bg-chart-5"],
} as const;

/** A board card for a task: labels, title, due date (overdue in words), counts and assignee. */
export function KanbanCardTask(props: Partial<KanbanCardTaskProps>) {
  const c = { ...kanbanCardTaskDefaults, ...props };
  const W = c.words;
  const now = useNow(c.now);
  const today = now == null ? null : dayIn(now, c.timeZone);
  const state =
    !c.due || today == null
      ? "plain"
      : c.due < today
        ? "overdue"
        : c.due === today
          ? "today"
          : "plain";
  const dueText = c.due
    ? new Intl.DateTimeFormat(c.locale, {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }).format(new Date(`${c.due}T12:00:00Z`))
    : "";
  const moves = c.moveTo ?? [];
  const top = c.labels.length > 0 || moves.length > 0;

  return (
    <article
      aria-labelledby={`${c.id}-title`}
      className={cn(
        "relative flex w-full flex-col gap-2.5 rounded-xl border border-border bg-card p-3 text-sm text-card-foreground transition-colors hover:border-foreground/25 has-[[data-card-link]:focus-visible]:ring-3 has-[[data-card-link]:focus-visible]:ring-ring/50 motion-reduce:transition-none",
        c.className,
      )}
    >
      {top ? (
        <div className="flex min-h-6 items-start gap-2">
          {c.labels.length ? (
            <ul
              aria-label={W.labels}
              className="flex min-w-0 flex-1 flex-wrap gap-1 pt-0.5"
            >
              {c.labels.map((l) => (
                <li
                  key={l.name}
                  className={cn(
                    "inline-flex h-5 items-center gap-1.5 rounded-sm px-1.5 text-xs font-medium text-foreground",
                    TINT[l.tint][0],
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn("size-1.5 rounded-full", TINT[l.tint][1])}
                  />
                  {l.name}
                </li>
              ))}
            </ul>
          ) : (
            <span className="flex-1" />
          )}
          {moves.length ? (
            <MoveMenu
              id={c.id}
              label={`${W.actions}: ${c.title}`}
              heading={W.moveTo}
              items={moves}
              onMove={c.onMove}
            />
          ) : null}
        </div>
      ) : null}

      <p id={`${c.id}-title`} className="leading-5 font-medium text-pretty">
        <a
          data-card-link=""
          href={c.href}
          className="rounded-sm outline-none underline-offset-4 after:absolute after:inset-0 after:rounded-xl hover:underline"
        >
          {c.title}
        </a>
      </p>

      {c.due || c.comments != null || c.attachments || c.assignee ? (
        <div className="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {c.due ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 tabular-nums",
                state === "overdue" && "font-medium text-destructive",
                state === "today" && "font-medium text-foreground",
              )}
            >
              {state === "overdue" ? (
                <CalendarClock aria-hidden="true" className="size-3.5" />
              ) : (
                <CalendarDays aria-hidden="true" className="size-3.5" />
              )}
              <time dateTime={c.due}>
                {state === "overdue"
                  ? `${W.overdue} · ${dueText}`
                  : state === "today"
                    ? W.dueToday
                    : `${W.due} ${dueText}`}
              </time>
            </span>
          ) : null}
          {c.comments != null ? (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <MessageSquare aria-hidden="true" className="size-3.5" />
              <span aria-hidden="true">{c.comments}</span>
              <span className="sr-only">{W.comments(c.comments)}</span>
            </span>
          ) : null}
          {c.attachments ? (
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Paperclip aria-hidden="true" className="size-3.5" />
              <span aria-hidden="true">{c.attachments}</span>
              <span className="sr-only">{W.attachments(c.attachments)}</span>
            </span>
          ) : null}
          {c.assignee ? (
            <span className="ml-auto inline-flex items-center">
              <Face person={c.assignee} />
              <span className="sr-only">
                {W.assignedTo} {c.assignee.name}
              </span>
            </span>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

function MoveMenu({
  id,
  label,
  heading,
  items,
  onMove,
}: {
  id: string;
  label: string;
  heading: string;
  items: string[];
  onMove?: (column: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  return (
    <div
      ref={box}
      className="relative z-10 -my-1.5 -mr-1.5 shrink-0"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          close();
        }
      }}
    >
      <Button
        ref={button}
        type="button"
        variant="ghost"
        size="icon-lg"
        aria-label={label}
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        onClick={() => setOpen((o) => !o)}
        className="text-muted-foreground hover:bg-muted/40 aria-expanded:bg-muted/40 dark:hover:bg-muted/40"
      >
        <Ellipsis aria-hidden="true" />
      </Button>
      <div
        id={`${id}-menu`}
        hidden={!open}
        className="absolute top-full right-0 z-20 mt-1 w-48 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md"
      >
        <p className="px-2 py-1.5 text-xs text-muted-foreground">{heading}</p>
        <ul>
          {items.map((x) => (
            <li key={x}>
              <button
                type="button"
                onClick={() => {
                  close();
                  onMove?.(x);
                }}
                className="flex h-9 w-full items-center rounded-md px-2 text-left text-sm outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {x}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Face({ person }: { person: KanbanCardTaskPerson }) {
  return person.photo ? (
    <img
      src={person.photo.src}
      alt=""
      width={24}
      height={24}
      loading="lazy"
      style={photoFit(person.photo)}
      className="size-6 shrink-0 rounded-full bg-muted ring-1 ring-border"
    />
  ) : (
    <span
      aria-hidden="true"
      className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-foreground"
    >
      {person.name
        .split(/\s+/)
        .map((w) => w[0])
        .slice(0, 2)
        .join("")}
    </span>
  );
}

function photoFit(p: KanbanCardTaskPhoto): CSSProperties {
  return { objectFit: p.fit === "contain" ? "contain" : "cover" };
}

/** The calendar day (YYYY-MM-DD) of a moment in a time zone. */
const dayIn = (ms: number, timeZone: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(ms));

// The visitor's clock, by the minute, read after hydration (null on the server and during hydration).
const subscribe = (onChange: () => void) => {
  const t = setInterval(onChange, 60_000);
  return () => clearInterval(t);
};
const minuteNow = () => Math.floor(Date.now() / 60_000) * 60_000;
const noClock = () => null;
function useNow(now?: string) {
  const live = useSyncExternalStore(subscribe, minuteNow, noClock);
  return now ? Date.parse(now) : live;
}
