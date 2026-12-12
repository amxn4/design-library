import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';

export interface CollapsibleProps {
  /** The always-visible line that opens and closes the rest. */
  title: ReactNode;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/** One show-more region: a button that reveals extra content below it. For a list of them, use Accordion. */
export function Collapsible({ title, children, open, defaultOpen, onOpenChange, disabled, className }: CollapsibleProps) {
  const id = useId();
  const [own, setOwn] = useState(!!defaultOpen);
  const shown = open ?? own;
  return (
    <div data-state={shown ? 'open' : 'closed'} className={cn('flex flex-col gap-2', className)}>
      <button
        type="button"
        aria-expanded={shown}
        aria-controls={`${id}-c`}
        disabled={disabled}
        onClick={() => { setOwn(!shown); onOpenChange?.(!shown); }}
        className={cn(
          'group inline-flex min-h-11 items-center gap-2 self-start rounded-kh text-kh-body font-medium text-kh-ink',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus) disabled:cursor-not-allowed disabled:text-kh-muted',
        )}
      >
        <ChevronDown aria-hidden className={cn('size-4 text-kh-muted transition-transform duration-(--kh-dur)', shown && 'rotate-180')} />
        {title}
      </button>
      <div id={`${id}-c`} hidden={!shown} className="text-kh-body text-kh-muted">{children}</div>
    </div>
  );
}
