import { createContext, useCallback, useContext, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn, moveFocus } from '../lib/utils';

interface Ctx {
  isOpen: (v: string) => boolean;
  toggle: (v: string) => void;
  /** Single mode without `collapsible`: the one open item cannot be closed. */
  locked: (v: string) => boolean;
}
const AccordionCtx = createContext<Ctx | null>(null);

type AccordionProps = (
  | { type?: 'single'; value?: string; defaultValue?: string; onValueChange?: (value: string) => void; collapsible?: boolean }
  | { type: 'multiple'; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void; collapsible?: never }
) & { children: ReactNode; className?: string };

const asList = (v: string | string[] | undefined) => (v === undefined || v === '' ? [] : Array.isArray(v) ? v : [v]);

/**
 * A stack of headings that each open and close a panel (WAI-ARIA accordion). `type="multiple"` lets several stay open;
 * single, the default, keeps one open and lets it close unless `collapsible={false}`.
 */
export function Accordion(props: AccordionProps) {
  const { children, className, type = 'single' } = props;
  const multiple = type === 'multiple';
  const [own, setOwn] = useState<string[]>(asList(props.defaultValue));
  const open = props.value !== undefined ? asList(props.value) : own;
  const collapsible = props.collapsible ?? true;
  const root = useRef<HTMLDivElement>(null);

  const toggle = useCallback(
    (v: string) => {
      const was = open.includes(v);
      const next = multiple ? (was ? open.filter((x) => x !== v) : [...open, v]) : was ? [] : [v];
      setOwn(next);
      if (multiple) (props.onValueChange as ((v: string[]) => void) | undefined)?.(next);
      else (props.onValueChange as ((v: string) => void) | undefined)?.(next[0] ?? '');
    },
    [open, multiple, props.onValueChange], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    if (!t.matches('[data-kh-accordion-trigger]') || !root.current) return;
    if (moveFocus(root.current, t, e.key, 'vertical', '[data-kh-accordion-trigger]')) e.preventDefault();
  };

  return (
    <AccordionCtx.Provider value={{ isOpen: (v) => open.includes(v), toggle, locked: (v) => !multiple && !collapsible && open.includes(v) }}>
      <div ref={root} onKeyDown={onKeyDown} className={cn('divide-y divide-kh-line rounded-kh-lg border border-kh-line bg-kh-surface', className)}>
        {children}
      </div>
    </AccordionCtx.Provider>
  );
}

/** One heading and its panel. `level` is the heading level, to fit the page outline. */
export function AccordionItem({ value, title, level = 3, disabled, children }: { value: string; title: ReactNode; level?: 2 | 3 | 4 | 5; disabled?: boolean; children: ReactNode }) {
  const ctx = useContext(AccordionCtx);
  if (!ctx) throw new Error('AccordionItem must sit inside an Accordion');
  const id = useId();
  const open = ctx.isOpen(value);
  const Heading = `h${level}` as const;
  return (
    <div data-state={open ? 'open' : 'closed'}>
      <Heading className="m-0">
        <button
          type="button"
          id={`${id}-t`}
          data-kh-accordion-trigger=""
          aria-expanded={open}
          aria-controls={`${id}-p`}
          aria-disabled={ctx.locked(value) || undefined}
          disabled={disabled}
          onClick={() => !ctx.locked(value) && ctx.toggle(value)}
          className={cn(
            'flex min-h-12 w-full items-center justify-between gap-4 px-4 py-3 text-left text-kh-body font-medium text-kh-ink transition-colors duration-(--kh-dur)',
            'hover:bg-kh-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--kh-focus) disabled:cursor-not-allowed disabled:text-kh-muted disabled:hover:bg-transparent',
          )}
        >
          <span>{title}</span>
          <ChevronDown aria-hidden className={cn('size-4 shrink-0 text-kh-muted transition-transform duration-(--kh-dur)', open && 'rotate-180')} />
        </button>
      </Heading>
      <div id={`${id}-p`} role="region" aria-labelledby={`${id}-t`} hidden={!open} className="px-4 pb-4 text-kh-body text-kh-muted">
        {children}
      </div>
    </div>
  );
}
