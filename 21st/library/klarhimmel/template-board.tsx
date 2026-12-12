// The board template (KB-218): a whole kanban surface from one BoardData. The page draws; your app owns the data. Pass `data`, and
// `onMove` to save a move to your source (the board shows nothing as moved until your data says so). Without `onMove` the page keeps
// moves itself, so the mock works as is. Loading and error states take one prop each.
import { useState } from 'react';
import { AlertCircle, Clock } from 'lucide-react';
import { Board } from '../../ui/board';
import { Button } from '../../ui/button';
import { Skeleton } from '../../ui/skeleton';
import { dueText, isOverdue, moveCard, type BoardCardData, type BoardData } from './board-data';

export interface BoardPageProps {
  data: BoardData;
  /** Save a move: card id and the column id it went to. Leave out to keep moves in the page. */
  onMove?(cardId: string, to: string): void;
  /** Open a card (a drawer, a page of your own). */
  onOpen?(card: BoardCardData): void;
  /** While your data loads: the columns' outline with placeholders. */
  loading?: boolean;
  /** A load that failed: one sentence and a retry. */
  error?: { message: string; retry(): void };
  /** Today, for overdue dates (tests pass a fixed day). */
  today?: Date;
}

export default function BoardPage({ data, onMove, onOpen, loading, error, today = new Date() }: BoardPageProps) {
  const [own, setOwn] = useState(data);
  const shown = onMove ? data : own;
  const move = (card: BoardCardData, to: string) => (onMove ? onMove(card.id, to) : setOwn((d) => moveCard(d, card.id, to)));
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[90rem] flex-col gap-6 px-4 py-6 @container sm:px-6 sm:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-kh-title font-semibold text-kh-ink">{shown.title}</h1>
        {shown.description && <p className="max-w-prose text-kh-body text-kh-muted">{shown.description}</p>}
      </header>
      {error ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-kh border border-kh-line bg-kh-surface-2 p-4 text-kh-body text-kh-ink">
          <AlertCircle aria-hidden className="size-5 text-kh-danger" />
          <span className="min-w-0 flex-1">{error.message}</span>
          <Button type="button" variant="secondary" size="sm" onClick={error.retry}>Try again</Button>
        </div>
      ) : loading ? (
        <div aria-busy="true" aria-label="Loading the board" className="grid gap-4 @3xl:grid-cols-4">
          {shown.columns.map((c) => <div key={c.id} className="flex flex-col gap-3"><Skeleton className="h-5 w-24" /><Skeleton className="h-24" /><Skeleton className="h-24" /></div>)}
        </div>
      ) : (
        <Board<BoardCardData>
          label={shown.title}
          columns={shown.columns.map((c) => ({ key: c.id, title: c.title, tone: c.tone, emptyLine: c.emptyLine, items: shown.cards.filter((k) => k.column === c.id) }))}
          id={(k) => k.id}
          card={(k, col) => ({
            title: k.title,
            name: k.title,
            number: k.number,
            person: k.assignee,
            line: k.line,
            status: k.status ?? (typeof col.title === 'string' ? col.title : undefined),
            chip: k.due ? { icon: <Clock aria-hidden className="size-3.5" />, text: dueText(k.due), overdue: isOverdue(k.due, today) && col.tone !== 'done' ? 'Overdue' : undefined } : undefined,
          })}
          onMove={move}
          onOpen={onOpen}
        />
      )}
    </main>
  );
}
