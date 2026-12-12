import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Dialog as D } from 'radix-ui';
import { Search } from 'lucide-react';
import { ThemeRootScope, useThemeRoot } from '../lib/theme-root';
import { cn } from '../lib/utils';
import { Kbd } from './kbd';

export interface CommandItem {
  /** What onSelect receives. Unique. */
  value: string;
  label: string;
  /** Extra words that find it ("preferences" for Settings). */
  keywords?: string[];
  /** Keys shown at the end, one Kbd each: ['⌘', ','] . They only remind; the app binds them. */
  shortcut?: string[];
  icon?: ReactNode;
  disabled?: boolean;
}
export interface CommandGroup {
  heading?: string;
  items: CommandItem[];
}
export interface CommandProps {
  groups: CommandGroup[];
  onSelect?: (value: string) => void;
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyText?: string;
  /** Required: names the search box and the list. */
  'aria-label': string;
  /** What is announced as you type: default "3 results". Pass it translated. */
  resultsLabel?: (count: number) => string;
  query?: string;
  onQueryChange?: (query: string) => void;
  autoFocus?: boolean;
  className?: string;
}

/**
 * A search box over a list of actions: the WAI-ARIA combobox with a listbox popup that is always open. Typing narrows the list
 * (every word must match the label or a keyword), Up and Down move the highlight (focus stays in the box), Enter chooses, Escape
 * clears the text. The number of results is announced as you type. Put it in a CommandDialog for the usual Cmd+K palette.
 */
export function Command({ groups, onSelect, placeholder = 'Type a command or search…', emptyText = 'No results', resultsLabel = (n) => `${n} ${n === 1 ? 'result' : 'results'}`, query, onQueryChange, autoFocus, className, ...aria }: CommandProps) {
  const id = useId();
  const [own, setOwn] = useState('');
  const text = query ?? own;
  const setText = (q: string) => {
    setOwn(q);
    onQueryChange?.(q);
  };
  const terms = text.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = useMemo(
    () => groups.map((g) => ({ ...g, items: g.items.filter((i) => terms.every((t) => `${i.label} ${(i.keywords ?? []).join(' ')}`.toLowerCase().includes(t))) })).filter((g) => g.items.length > 0),
    [groups, text], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const flat = shown.flatMap((g) => g.items);
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => setActive(Math.max(0, flat.findIndex((i) => !i.disabled))), [text]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[id="${id}-o${active}"]`)?.scrollIntoView?.({ block: 'nearest' });
  }, [active, id]);
  const step = (dir: 1 | -1) => {
    if (flat.every((i) => i.disabled)) return;
    let n = active;
    do n = (n + dir + flat.length) % flat.length;
    while (flat[n]!.disabled);
    setActive(n);
  };
  const choose = (i: number) => {
    const item = flat[i];
    if (item && !item.disabled) onSelect?.(item.value);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(active);
    } else if (e.key === 'Escape' && text) {
      e.preventDefault();
      e.stopPropagation();
      setText('');
    }
  };
  let n = -1;
  return (
    <div className={cn('flex min-h-0 flex-col', className)}>
      <div className="flex items-center gap-3 border-b border-kh-line px-4">
        <Search aria-hidden className="size-4 shrink-0 text-kh-muted" />
        <input
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={flat.length ? `${id}-o${active}` : undefined}
          aria-label={aria['aria-label']}
          autoComplete="off"
          spellCheck={false}
          autoFocus={autoFocus}
          placeholder={placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          className="min-h-12 min-w-0 flex-1 bg-transparent text-kh-body text-kh-ink outline-none placeholder:text-kh-muted"
        />
      </div>
      <p role="status" className="sr-only">
        {flat.length ? resultsLabel(flat.length) : emptyText}
      </p>
      <div ref={list} id={`${id}-list`} role="listbox" aria-label={aria['aria-label']} className="max-h-80 overflow-y-auto p-2">
        {flat.length === 0 && <p className="px-3 py-8 text-center text-kh-small text-kh-muted">{emptyText}</p>}
        {shown.map((g, gi) => (
          <div key={gi} role="group" aria-labelledby={g.heading ? `${id}-g${gi}` : undefined} className="[&:not(:first-child)]:mt-2">
            {g.heading && (
              <div id={`${id}-g${gi}`} role="presentation" className="px-3 py-1.5 text-kh-caption font-medium text-kh-muted">
                {g.heading}
              </div>
            )}
            {g.items.map((i) => {
              n += 1;
              const idx = n;
              return (
                <div
                  key={i.value}
                  id={`${id}-o${idx}`}
                  role="option"
                  aria-selected={idx === active}
                  aria-disabled={i.disabled || undefined}
                  onPointerMove={() => !i.disabled && setActive(idx)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(idx)}
                  className={cn(
                    'flex min-h-11 cursor-pointer items-center gap-3 rounded-kh px-3 text-kh-small text-kh-ink',
                    idx === active && 'bg-kh-surface-2',
                    i.disabled && 'cursor-not-allowed text-kh-muted',
                  )}
                >
                  {i.icon && <span aria-hidden className="shrink-0 text-kh-muted [&_svg]:size-4">{i.icon}</span>}
                  <span className="min-w-0 flex-1 truncate">{i.label}</span>
                  {i.shortcut && (
                    <span aria-hidden className="flex shrink-0 gap-1">
                      {i.shortcut.map((k, ki) => (
                        <Kbd key={ki}>{k}</Kbd>
                      ))}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface CommandDialogProps extends Omit<CommandProps, 'autoFocus' | 'query' | 'onQueryChange'> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Required: names the dialog for assistive tech. Not shown. */
  title: string;
  /** A letter that opens and closes it with Cmd or Ctrl held: 'k'. */
  hotkey?: string;
}

/** The palette: a Command in a dialog near the top of the page. Choosing an item closes it. Escape clears the text first, then closes. */
export function CommandDialog(props: CommandDialogProps) {
  // The portal's root is read inside the scope, so the panel and overlay keep the theme (Context Vault, 30 Nov).
  return (
    <ThemeRootScope>
      <Palette {...props} />
    </ThemeRootScope>
  );
}

function Palette({ open, onOpenChange, title, hotkey, onSelect, ...rest }: CommandDialogProps) {
  const root = useThemeRoot();
  const [query, setQuery] = useState('');
  const asked = useRef(query);
  asked.current = query;
  // Without a trigger of its own, the dialog gives focus back to whatever had it when it opened (a button, or the page for a hotkey).
  const from = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  if (open && !wasOpen.current && typeof document !== 'undefined') from.current = document.activeElement as HTMLElement | null;
  wasOpen.current = open;
  useEffect(() => {
    if (!hotkey) return;
    const on = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === hotkey.toLowerCase()) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [hotkey, open, onOpenChange]);
  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal container={root}>
        <D.Overlay className="fixed inset-0 z-50 bg-(--kh-scrim)" />
        <D.Content
          onEscapeKeyDown={(e) => asked.current && e.preventDefault()}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            from.current?.focus?.();
          }}
          className="fixed left-1/2 top-[12dvh] z-50 flex max-h-[76dvh] w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 flex-col overflow-hidden rounded-kh-xl border border-kh-line bg-kh-surface text-kh-ink shadow-kh-3 outline-none"
        >
          <D.Title className="sr-only">{title}</D.Title>
          <D.Description className="sr-only">{title}</D.Description>
          <Command
            {...rest}
            query={query}
            onQueryChange={setQuery}
            onSelect={(v) => {
              onSelect?.(v);
              onOpenChange(false);
            }}
          />
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
