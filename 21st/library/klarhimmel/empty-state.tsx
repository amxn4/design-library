import type { ReactNode } from 'react';
import { useContext } from 'react';
import { EditingContext } from '../editing';
import { nameEmptied } from './button';
import { cn } from '../lib/utils';

export interface EmptyStateProps {
  /** A lucide icon element. */
  icon?: ReactNode;
  title: ReactNode;
  /** One sentence: what this place is for and what to do. Same as children. */
  description?: ReactNode;
  children?: ReactNode;
  /** The one next step, usually a Button. */
  action?: ReactNode;
  /** Heading level of the title, to fit the page outline. */
  level?: 2 | 3 | 4;
  className?: string;
}

/** A calm empty state: an icon, one sentence of what this is, one next action. */
export function EmptyState({ icon, title, description, children, action, level = 3, className }: EmptyStateProps) {
  const Heading = `h${level}` as const;
  const editing = !!useContext(EditingContext);
  const untitled = !editing && nameEmptied(title); // an emptied title: no empty heading
  const text = children ?? description;
  return (
    <div className={cn('mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-10 text-center', className)}>
      {icon && <span aria-hidden className="flex size-14 items-center justify-center rounded-kh-lg border border-kh-line bg-kh-surface text-kh-muted shadow-kh-2 [&_svg]:size-6">{icon}</span>}
      <div className="flex flex-col gap-1.5">
        {!untitled && <Heading className="text-kh-heading font-medium text-kh-ink">{title}</Heading>}
        {text && <p className="text-kh-small text-kh-muted">{text}</p>}
      </div>
      {action}
    </div>
  );
}
