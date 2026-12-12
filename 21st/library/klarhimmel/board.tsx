import { useEffect, useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { AlertCircle, MoreHorizontal } from 'lucide-react';
import { cn } from '../lib/utils';
import { Avatar } from './avatar';
import { Menu, MenuContent, MenuItem, MenuLabel, MenuSeparator, MenuTrigger } from './menu';

/** What a card shows. Every app's board draws the same card, so only the fields differ. */
export interface BoardCardFields {
  /** Shown as given (a host may pass editable text); `name` is the plain words for menus and announcements, when title is not a string. */
  title: ReactNode;
  name?: string;
  /** The task's number, in a circle of the column's tone over the person's avatar. */
  number?: string | number;
  /** Who it is with: name beside the avatar (whose initials come from `avatar`, or person when it is a string). */
  person?: ReactNode;
  avatar?: string;
  /** A quiet line under the name ("2 days ago"). */
  meta?: ReactNode;
  /** One quiet sentence under the title, wrapping (a request's state, "Waiting for your OK since Monday"; Klar Portal, Felix 10-27 19:58).
   *  meta stays the line under the person's name, above the title. Not drawn on a compact row. */
  line?: ReactNode;
  /** The status, in an outlined pill with the column's dot. */
  status?: ReactNode;
  /** A grey chip at the right end: a planned date or a checklist count, with its icon. `overdue` says the word beside it, never colour alone. */
  chip?: { icon?: ReactNode; text: ReactNode; overdue?: ReactNode };
  /** A compact row instead of a card (a board's overview, Felix 28 Oct: "epics as compact rows with a progress ring"): the theme's
   *  mark, the number, the title in one line, the chip's text, the ring, the menu. cover and action are not drawn. */
  compact?: boolean;
  /** The ring on a compact row: parts done of total. */
  ring?: { done: number; total: number };
  /** The card's mark: its key as quiet text (KS-102) where the number circle sat; a circle overflows at three digits (Felix 28 Oct). */
  mark?: ReactNode;
  /** The card's theme (Felix 28 Oct "themes should be incorporated somehow"): a thin colour stripe with the theme's name over the card. */
  theme?: { name: ReactNode; color: string };
  /** The card's epic, when a part is drawn as a card of its own (a board's Tasks level): a short stripe in the epic's colour and
   *  its key or short title over the title, so the title stays the part's own (Felix 28 Oct). */
  epic?: { name: ReactNode; color?: string };
  /** A picture across the card's top, edge to edge (an attached image, a project's cover; Felix 28 Oct "we need the cards to support images"). */
  cover?: { src: string; alt?: string };
  /** A control at the card's foot, above the open target (an app's Review button, Felix 28 Oct: "understand and approve a card from the board view"). */
  action?: ReactNode;
}

export interface BoardColumn<T> {
  key: string;
  title: ReactNode;
  /** Plain words for the title when it is not a string (announcements). */
  name?: string;
  items: T[];
  /** The status colour (--kh-status-*) of the column's dot, its cards' number circle and status pill. */
  tone?: BoardTone;
  /** Controls at the right of the column's header (filter, sort menus). */
  actions?: ReactNode;
  /** The second line of an empty column ("Finished tasks land here."). */
  emptyLine?: ReactNode;
  /** The last row of the column's well, under the cards (an app's 'Add a card' that shows on hover below them). */
  footer?: ReactNode;
}

export type BoardTone = 'todo' | 'doing' | 'review' | 'done';
// Classes, not a style attribute: server-rendered pages run under a CSP without inline styles.
const TONE: Record<BoardTone | 'none', string> = {
  todo: '[--kh-board-tone:var(--kh-status-todo)]',
  doing: '[--kh-board-tone:var(--kh-status-doing)]',
  review: '[--kh-board-tone:var(--kh-status-review)]',
  done: '[--kh-board-tone:var(--kh-status-done)]',
  none: '[--kh-board-tone:var(--kh-muted)]',
};
const COLS = ['', '', '@3xl:grid-cols-2', '@3xl:grid-cols-3', '@3xl:grid-cols-4', '@3xl:grid-cols-5', '@3xl:grid-cols-6'];

export interface BoardWords {
  /** Kept for hosts' word tables; the phone's column picker went (the columns stack, Felix 28 Oct). */
  column: string;
  /** The card menu's open item. */
  open: string;
  /** The card menu's label over the other columns: the keyboard way to move a card. */
  moveTo: string;
  /** Said after a move: "<card> moved to <column>". */
  moved: string;
  /** An empty column's first line. */
  empty: string;
  /** The card menu's button name: "More for <card>". */
  more: string;
  /** The count after a column title, for screen readers: (3) => "3 tasks". */
  count?: (n: number) => string;
}

/** A node's plain words, for names when a host passes no string. */
const text = (n: ReactNode): string => (typeof n === 'string' || typeof n === 'number' ? String(n) : '');

const EN: BoardWords = { column: 'Column', open: 'Open', moveTo: 'Move to', moved: 'moved to', empty: 'Nothing here', more: 'More for', count: (n) => `${n} ${n === 1 ? 'card' : 'cards'}` };

export interface BoardProps<T> {
  /** Names the board for screen readers. */
  label: string;
  columns: BoardColumn<T>[];
  id(item: T): string;
  card(item: T, column: BoardColumn<T>): BoardCardFields;
  onOpen?(item: T): void;
  /**
   * A person moved a card (drag, or the card menu). Controlled: the board changes nothing itself, so the host's data stays the only truth
   * and a move the server refuses never shows as done. The board says and focuses the card once it appears in the new column.
   */
  onMove?(item: T, to: string): void;
  /** Whether a card may go to a column; menu items and drop targets that may not are greyed. Default: any other column. */
  allowed?(item: T, to: string): boolean;
  /**
   * A person put a card in a new place in its own column (drag between cards; Felix 28 Oct "organize the lists by dragging cards").
   * `before` is the card it now sits above, null for last. Controlled like onMove: the host writes the order and the board redraws it.
   * A column takes reorders where `reorderable` says (default: every column, when onReorder is given).
   */
  onReorder?(item: T, before: T | null, column: string): void;
  reorderable?(column: string): boolean;
  /** Extra items for a card's ⋯ menu, above the moves (an app's 'Move to top'). */
  menu?(item: T): { key: string; title: ReactNode; go: () => void }[];
  /** Whether a card can be dragged. Default: when the board has onMove. The menu stays the keyboard way. */
  draggable?(item: T): boolean;
  /** Fill the height it is given: columns run the full height and each well scrolls on its own. Off: columns are as tall as their cards. */
  fill?: boolean;
  /** Which column a phone opens on: the first in this order that has cards. Default: the columns' order. */
  words?: Partial<BoardWords>;
  className?: string;
}

/**
 * A board of columns (Trello's, Huddlekit's panels look): each column a panel with a tone dot, its count and its own actions over an inset
 * well of cards. Cards open on click, move by drag or by their ⋯ menu, and only where `allowed` says. On a phone the columns stack, each
 * at most one screen tall (100svh), a short column ending at its last card, with its cards scrolling inside (Felix 28 Oct: "we just stack the columns on top of each other here ...
 * 100svh per column"). Controlled throughout; `app-boards-kanban` is this board with its data in props.
 */
export function Board<T>({ label, columns, id, card, onOpen, onMove, onReorder, reorderable, menu, allowed, draggable, fill = false, words: given, className }: BoardProps<T>) {
  const words = { ...EN, ...given };
  const uid = useId();
  const can = (item: T, from: string, to: string) => to !== from && (allowed ? allowed(item, to) : true);
  const [dragging, setDragging] = useState<{ item: T; from: string } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  // Where a card dropped in its own column would land: above `before` (a card's key), or last (null).
  const [slot, setSlot] = useState<{ col: string; before: string | null } | null>(null);
  const sorts = (col: string) => !!onReorder && (reorderable ? reorderable(col) : true);
  const [said, setSaid] = useState('');
  // A move waits for the host: once the card is in the column it was sent to, say so and put focus back on its menu button.
  const pending = useRef<{ key: string; to: string } | null>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  useEffect(() => {
    const p = pending.current;
    if (!p) return;
    const col = columns.find((c) => c.key === p.to);
    const item = col?.items.find((x) => id(x) === p.key);
    if (!col || !item) return;
    pending.current = null;
    const f = card(item, col);
    setSaid(`${f.name ?? text(f.title)} ${words.moved} ${col.name ?? text(col.title)}`);
    requestAnimationFrame(() => buttons.current.get(p.key)?.focus());
  });
  const move = (item: T, to: string) => {
    pending.current = { key: id(item), to };
    onMove?.(item, to);
  };
  const drop = (e: DragEvent, to: string) => {
    e.preventDefault();
    setOver(null);
    const at = slot;
    setSlot(null);
    if (dragging && dragging.from === to && at?.col === to && sorts(to)) {
      const col = columns.find((c) => c.key === to);
      const before = at.before === null ? null : col?.items.find((x) => id(x) === at.before) ?? null;
      if (before === null || id(before) !== id(dragging.item)) onReorder?.(dragging.item, before, to);
    } else if (dragging && can(dragging.item, dragging.from, to)) move(dragging.item, to);
    setDragging(null);
  };
  // Over a column's cards: the slot is above the first card whose middle is below the pointer, else last.
  const aim = (e: DragEvent<HTMLUListElement>, col: string) => {
    if (!dragging || dragging.from !== col || !sorts(col)) return;
    const cards = [...e.currentTarget.querySelectorAll<HTMLElement>(':scope > li[data-card]')];
    const next = cards.find((li) => { const r = li.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
    const before = next?.dataset.card ?? null;
    if (slot?.col !== col || slot.before !== before) setSlot({ col, before });
  };
  const count = (n: number) => words.count?.(n) ?? String(n);
  return (
    <div role="group" aria-label={label} className={cn('flex flex-col gap-3', fill && 'min-h-0 flex-1', className)}>
      <p role="status" className="sr-only">{said}</p>
      <div
        className={cn('grid gap-(--kh-shell-gap)', COLS[Math.min(columns.length, 6)], fill ? 'min-h-0 flex-1 @3xl:items-stretch' : 'items-start')}
      >
        {columns.map((col) => {
          const target = dragging ? can(dragging.item, dragging.from, col.key) || (dragging.from === col.key && sorts(col.key)) : false;
          return (
            <section
              key={col.key}
              aria-labelledby={`${uid}-${col.key}`}
              onDragOver={(e) => { if (target) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setOver(col.key); } }}
              onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) { setOver(null); setSlot(null); } }}
              onDrop={(e) => drop(e, col.key)}
              className={cn(
                TONE[col.tone ?? 'none'],
                'flex min-w-0 flex-col rounded-(--kh-panel-radius) bg-(--kh-panel-bg) p-1.5 shadow-(--kh-panel-shadow) transition-[box-shadow,opacity] duration-(--kh-dur)',
                fill && 'min-h-0',
                '@max-3xl:max-h-[100svh]',
                dragging && !target && col.key !== dragging.from && 'opacity-60',
              )}
            >
              <h3 id={`${uid}-${col.key}`} className="flex min-h-10 items-center gap-2 pl-2.5 text-kh-small">
                {col.tone && <span aria-hidden className="size-2 shrink-0 rounded-full bg-(--kh-board-tone)" />}
                <span className="font-medium">{col.title}</span>
                <span className="text-kh-muted"><span aria-hidden>{col.items.length}</span><span className="sr-only">{count(col.items.length)}</span></span>
                {col.actions && <span className="ml-auto flex">{col.actions}</span>}
              </h3>
              <ul onDragOver={(e) => aim(e, col.key)} className={cn('flex flex-col gap-2 rounded-(--kh-well-radius) bg-(--kh-well) p-2 outline-2 -outline-offset-2 outline-transparent transition-[outline-color,background-color] duration-(--kh-dur)', over === col.key && dragging?.from !== col.key && 'bg-(--kh-row-active) outline-dashed outline-(--kh-board-tone)', fill ? 'min-h-0 flex-1 overflow-y-auto' : '@max-3xl:min-h-0 @max-3xl:flex-1 @max-3xl:overflow-y-auto')}>
                {col.items.map((item) => {
                  const key = id(item);
                  const drag = draggable ? draggable(item) : !!onMove;
                  const others = onMove ? columns.filter((c) => c.key !== col.key) : [];
                  return (
                    <li key={key} data-card={key} className="relative">
                      {slot?.col === col.key && slot.before === key && <span aria-hidden className="absolute -top-[5px] right-1 left-1 h-0.5 rounded-full bg-(--kh-board-tone)" />}
                      <BoardCard
                        {...card(item, col)}
                        words={words}
                        onOpen={onOpen && (() => onOpen(item))}
                        menuRef={(el) => { if (el) buttons.current.set(key, el); else buttons.current.delete(key); }}
                        moves={others.length > 0 ? others.map((c) => ({ key: c.key, title: c.title, ok: can(item, col.key, c.key), go: () => move(item, c.key) })) : undefined}
                        {...(menu ? { actions: menu(item) } : {})}
                        draggable={drag}
                        dragging={dragging !== null && id(dragging.item) === key}
                        onDragStart={(e) => { e.dataTransfer.setData('text/plain', key); e.dataTransfer.effectAllowed = 'move'; setDragging({ item, from: col.key }); }}
                        onDragEnd={() => { setDragging(null); setOver(null); setSlot(null); }}
                      />
                    </li>
                  );
                })}
                {slot?.col === col.key && slot.before === null && col.items.length > 0 && <li aria-hidden className="h-0.5 rounded-full bg-(--kh-board-tone)" />}
                {col.items.length === 0 && (
                  // A filling column starts its empty note at a fixed height, not centred, so "Nothing here" lines up across columns whatever its second line wraps to
                  <li className={cn('flex flex-col items-center gap-1 px-6 text-center', fill ? 'flex-1 justify-start pt-16 pb-8' : 'justify-center py-8')}>
                    <span className="font-semibold">{words.empty}</span>
                    {col.emptyLine && <span className="text-kh-small text-kh-muted">{col.emptyLine}</span>}
                  </li>
                )}
                {col.footer && <li>{col.footer}</li>}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

interface CardProps extends BoardCardFields {
  words: BoardWords;
  onOpen?: () => void;
  moves?: { key: string; title: ReactNode; ok: boolean; go: () => void }[];
  actions?: { key: string; title: ReactNode; go: () => void }[];
  menuRef?: (el: HTMLButtonElement | null) => void;
  draggable?: boolean;
  onDragStart?: (e: DragEvent) => void;
  onDragEnd?: () => void;
  /** This card is the one being dragged: it stays as a faint placeholder where it was. */
  dragging?: boolean;
}

/** The card: the title at body size (it is what people read; Klar Portal 19:14), number on the person's avatar, who and when, a round ⋯ (open, move), the title as the open target, then status and chip. */
function BoardCard({ title, name, number, mark, person, avatar, meta, line, status, chip, action, cover, theme, epic, compact, ring, words, onOpen, moves, actions, menuRef, draggable, onDragStart, onDragEnd, dragging }: CardProps) {
  const hasMenu = !!onOpen || !!moves?.length || !!actions?.length;
  // On a card with a picture the ⋯ floats over its top right corner (Felix 28 Oct), so the card spends no row on it.
  const menu = hasMenu ? (
            <Menu>
              <MenuTrigger asChild>
                <button type="button" ref={menuRef} aria-label={`${words.more} ${name ?? text(title)}`} className={cn('relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-(--kh-card-line) text-kh-ink-2 hover:bg-(--kh-row-active) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus) pointer-coarse:size-11', cover && 'bg-kh-surface/90 backdrop-blur-sm')}>
                  <MoreHorizontal aria-hidden className="size-4" />
                </button>
              </MenuTrigger>
              <MenuContent align="end">
                {onOpen && <MenuItem onSelect={onOpen}>{words.open}</MenuItem>}
                {actions?.map((a) => <MenuItem key={a.key} onSelect={a.go}>{a.title}</MenuItem>)}
                {(onOpen || actions?.length) && moves?.length ? <MenuSeparator /> : null}
                {moves?.length ? <MenuLabel>{words.moveTo}</MenuLabel> : null}
                {moves?.map((m) => <MenuItem key={m.key} disabled={!m.ok} onSelect={m.go}>{m.title}</MenuItem>)}
              </MenuContent>
            </Menu>
  ) : null;
  const who = avatar ?? text(person);
  // With nothing else for the top row, the ⋯ ends the title row instead of drawing a band of its own (Klar Portal KS-179, Felix 2 Nov 'something wrong here').
  const top = number !== undefined || !!mark || !!person || !!meta;
  const inTitle = !top && !cover && !!menu;
  if (compact) return (
    <article
      draggable={draggable || undefined}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={cn('relative flex items-center gap-2.5 rounded-(--kh-well-radius) border border-(--kh-card-line) bg-kh-surface py-2 pr-1.5 pl-3 text-kh-small shadow-(--kh-card-shadow) transition-shadow duration-(--kh-dur) hover:shadow-(--kh-card-shadow-hover)', draggable && 'cursor-grab active:cursor-grabbing', dragging && 'opacity-40')}
    >
      {theme && <span aria-hidden title={text(theme.name)} className="h-1 w-3 shrink-0 rounded-full" style={{ background: theme.color }} />}
      {number !== undefined && <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-(--kh-board-tone) text-kh-caption font-semibold text-kh-surface">{number}</span>}
      {epic && <span className="inline-flex shrink-0 items-center gap-1.5 text-kh-caption text-kh-muted"><span aria-hidden className="h-1 w-3 rounded-full" style={{ background: epic.color ?? 'var(--kh-board-tone)' }} />{epic.name}</span>}
      {onOpen ? (
        <button type="button" onClick={onOpen} className={cn("min-w-0 flex-1 text-left text-kh-body font-medium [overflow-wrap:anywhere] line-clamp-2 after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)", draggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer')}>{title}</button>
      ) : (
        <span className="min-w-0 flex-1 text-kh-body font-medium [overflow-wrap:anywhere] line-clamp-2">{title}</span>
      )}
      {chip && <span className="shrink-0 text-kh-muted">{chip.text}</span>}
      {ring && <Ring done={ring.done} total={ring.total} />}
      {menu}
    </article>
  );
  // In the title row the first line is centred on the 32 px menu button (pt-1 on a 24 px line).
  const heading = onOpen ? (
    <button type="button" onClick={onOpen} className={cn("block w-full text-left text-kh-body font-medium [overflow-wrap:anywhere] after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)", draggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer', inTitle && 'min-w-0 flex-1 pt-1')}>{title}</button>
  ) : (
    <p className={cn('text-kh-body font-medium [overflow-wrap:anywhere]', inTitle && 'min-w-0 flex-1 pt-1')}>{title}</p>
  );
  return (
    <article
      draggable={draggable || undefined}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={cn('relative rounded-(--kh-well-radius) border border-(--kh-card-line) bg-kh-surface p-3 text-kh-small shadow-(--kh-card-shadow) transition-shadow duration-(--kh-dur) hover:shadow-(--kh-card-shadow-hover)', draggable && 'cursor-grab active:cursor-grabbing', dragging && 'border-dashed opacity-40 shadow-none')}
    >
      {cover && <img src={cover.src} alt={cover.alt ?? ''} loading="lazy" draggable={false} className="-mx-3 -mt-3 mb-3 block aspect-[16/9] w-[calc(100%+1.5rem)] max-w-none rounded-t-(--kh-well-radius) bg-kh-surface-2 object-cover" />}
      {cover && menu && <div className="absolute top-2 right-2 z-10">{menu}</div>}
      {theme && <span className="mb-2 flex items-center gap-2 text-kh-small text-kh-muted"><span aria-hidden className="h-1 w-6 shrink-0 rounded-full" style={{ background: theme.color }} />{theme.name}</span>}
      {epic && <span className="mb-2 flex items-center gap-2 text-kh-caption text-kh-muted"><span aria-hidden className="h-1 w-6 shrink-0 rounded-full" style={{ background: epic.color ?? 'var(--kh-board-tone)' }} />{epic.name}</span>}
      {top && (
        <div className="mb-2.5 flex items-center gap-2.5">
          {mark && <span className="shrink-0 text-kh-caption font-medium text-kh-muted">{mark}</span>}
          {(number !== undefined || person) && (
            <span className="flex shrink-0 items-center">
              {number !== undefined && <span className="relative z-10 inline-flex size-8 items-center justify-center rounded-full bg-(--kh-board-tone) font-semibold text-kh-surface ring-2 ring-kh-surface">{number}</span>}
              {person && <Avatar name={who} size="sm" decorative className={cn(number !== undefined && '-ml-2')} />}
            </span>
          )}
          <span className="min-w-0 flex-1">
            {person && <span className="block truncate font-medium">{person}</span>}
            {meta && <span className="block text-kh-muted">{meta}</span>}
          </span>
          {!cover && menu}
        </div>
      )}
      {inTitle ? <div className="flex items-start gap-2.5">{heading}{menu}</div> : heading}
      {line && <p className="mt-1 text-kh-small text-kh-ink-2 [overflow-wrap:anywhere]">{line}</p>}
      {(status || chip || action) && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          {action && <span className="relative z-10">{action}</span>}
          {status && <span className="inline-flex h-7 items-center gap-1.5 rounded-kh-pill border border-(--kh-card-line) px-2.5"><span aria-hidden className="size-2 rounded-full bg-(--kh-board-tone)" />{status}</span>}
          {chip && (
            <span className={cn('ml-auto inline-flex h-7 items-center gap-1.5 rounded-kh bg-(--kh-bubble) px-2.5', chip.overdue && 'font-medium', 'text-kh-ink')}>
              {chip.icon}{chip.text}
              {chip.overdue && <><AlertCircle aria-hidden className="size-3.5 text-kh-danger" />{chip.overdue}</>}
            </span>
          )}
        </div>
      )}
    </article>
  );
}

/** A compact row's ring: parts done of total, the column's tone over the card line. */
function Ring({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((Math.min(done, total) / total) * 100) : 0;
  return (
    <span role="img" aria-label={`${done} / ${total}`} className="inline-flex size-7 shrink-0 items-center justify-center">
      <svg viewBox="0 0 24 24" className="size-5 -rotate-90" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="9" strokeWidth="2.5" className="stroke-(--kh-card-line)" />
        {pct > 0 && <circle cx="12" cy="12" r="9" strokeWidth="2.5" pathLength="100" strokeDasharray={`${pct} 100`} strokeLinecap="round" className="stroke-(--kh-board-tone)" />}
      </svg>
    </span>
  );
}
