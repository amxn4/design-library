import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { cn } from '../lib/utils';

/**
 * A data table in a keyboard-scrollable frame. The caption names it (visible, or `hideCaption` for screen readers
 * only). Wide tables scroll sideways inside the frame instead of the page.
 */
export function Table({ caption, hideCaption, children, className }: { caption: string; hideCaption?: boolean; children: ReactNode; className?: string }) {
  return (
    // A focusable, named region so a keyboard user can scroll a table that overflows. relative: a visually hidden header or caption
    // (sr-only, absolute) is held inside it, so it cannot widen the page (KUI-97; menus in rows portal out).
    <div role="region" aria-label={caption} tabIndex={0} className={cn('@container relative w-full overflow-x-auto rounded-kh-lg border border-kh-line bg-kh-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--kh-focus)', className)}>
      <table className="w-full border-collapse text-left text-kh-small">
        <caption className={cn(hideCaption ? 'sr-only' : 'border-b border-kh-line px-4 py-3 text-left text-kh-body font-medium text-kh-ink')}>{caption}</caption>
        {children}
      </table>
    </div>
  );
}

export const TableHead = ({ children }: { children: ReactNode }) => <thead className="bg-kh-surface-2">{children}</thead>;
export const TableBody = ({ children }: { children: ReactNode }) => <tbody className="divide-y divide-kh-line">{children}</tbody>;
export const TableFoot = ({ children }: { children: ReactNode }) => <tfoot className="border-t border-kh-line bg-kh-surface-2 font-medium">{children}</tfoot>;
export const TableRow = ({ children, selected }: { children: ReactNode; selected?: boolean }) => (
  <tr aria-selected={selected || undefined} className="transition-colors duration-(--kh-dur) hover:bg-kh-surface-2/60 aria-selected:bg-kh-accent-soft">{children}</tr>
);

export type SortState = 'ascending' | 'descending' | 'none';

export interface TableHeaderProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'onClick'> {
  /** Makes the header a sort button. Pass the current state; `aria-sort` is set on the cell. */
  sort?: SortState;
  onSort?: () => void;
  align?: 'left' | 'right';
}

/** A column header (`scope="col"`). With `sort` and `onSort` it holds a button that asks for the next sort order. */
export function TableHeader({ sort, onSort, align = 'left', className, children, ...rest }: TableHeaderProps) {
  const cell = cn('whitespace-nowrap px-4 py-3 text-kh-caption font-medium uppercase tracking-wide text-kh-muted', align === 'right' && 'text-right', className);
  if (!onSort) return <th scope="col" className={cell} {...rest}>{children}</th>;
  const Icon = sort === 'ascending' ? ArrowUp : sort === 'descending' ? ArrowDown : ChevronsUpDown;
  return (
    <th scope="col" aria-sort={sort ?? 'none'} className={cell} {...rest}>
      <button
        type="button"
        onClick={onSort}
        className={cn(
          '-mx-2 inline-flex min-h-9 items-center gap-1.5 rounded-kh px-2 uppercase tracking-wide hover:text-kh-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--kh-focus)',
          sort && sort !== 'none' && 'text-kh-ink',
          align === 'right' && 'flex-row-reverse',
        )}
      >
        {children}
        <Icon aria-hidden className="size-3.5" />
      </button>
    </th>
  );
}

/** A row header cell (`scope="row"`): the thing the rest of the row describes. */
export const TableRowHeader = ({ children, className }: { children: ReactNode; className?: string }) => (
  <th scope="row" className={cn('whitespace-nowrap px-4 py-3 text-left font-medium text-kh-ink', className)}>{children}</th>
);

export function TableCell({ align = 'left', className, children, ...rest }: TdHTMLAttributes<HTMLTableCellElement> & { align?: 'left' | 'right' }) {
  return <td className={cn('px-4 py-3 text-kh-ink-2', align === 'right' && 'text-right tabular-nums', className)} {...rest}>{children}</td>;
}
