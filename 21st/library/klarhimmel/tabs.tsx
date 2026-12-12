import { createContext, useContext, useId, useState, type ButtonHTMLAttributes, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../lib/utils';

// Own implementation (not Radix): Radix Tabs writes inline style attributes into server-rendered HTML, which a strict CSP blocks.
// Same API and behaviour: roving tabindex, arrow keys / Home / End move and activate, panels labelled by their tab.

interface Ctx { value: string; setValue: (v: string) => void; base: string; variant: TabsVariant }
/** pill: a segmented control on a tinted track. underline: tabs on one hairline, the active one underlined in ink (a page's sections). */
export type TabsVariant = 'pill' | 'underline';
const TabsCtx = createContext<Ctx | null>(null);
const useTabs = () => {
  const c = useContext(TabsCtx);
  if (!c) throw new Error('Tabs parts must be inside <Tabs>');
  return c;
};
const slug = (v: string) => v.replace(/[^a-zA-Z0-9_-]/g, '_');

export function Tabs({ defaultValue, value, onValueChange, variant = 'pill', className, children, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> & {
  defaultValue?: string; value?: string; onValueChange?: (v: string) => void; variant?: TabsVariant;
}) {
  const [inner, setInner] = useState(defaultValue ?? '');
  const base = useId();
  const current = value ?? inner;
  const setValue = (v: string) => {
    if (v === current) return;
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };
  return (
    <TabsCtx.Provider value={{ value: current, setValue, base, variant }}>
      <div className={className} {...rest}>{children}</div>
    </TabsCtx.Provider>
  );
}

export function TabsList({ children, className, label, end, ...rest }: HTMLAttributes<HTMLDivElement> & { label?: string; /** Underline only: an action at the right end of the line (a button, a menu). Not a tab. */ end?: ReactNode }) {
  const { variant } = useTabs();
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'));
    const at = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const to = { ArrowRight: (at + 1) % tabs.length, ArrowLeft: (at - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    tabs[to]!.focus();
    tabs[to]!.click();
  };
  return (
    variant === 'underline' ? (
      <div className={cn('flex min-w-0 items-end gap-3 border-b border-kh-line', className)}>
        <div role="tablist" aria-label={label} aria-orientation="horizontal" onKeyDown={onKeyDown} className="-mb-px flex min-w-0 items-end gap-5 overflow-x-auto" {...rest}>{children}</div>
        {end && <div className="ml-auto flex shrink-0 items-center gap-2 pb-1.5">{end}</div>}
      </div>
    ) : (
      <div role="tablist" aria-label={label} aria-orientation="horizontal" onKeyDown={onKeyDown} className={cn('inline-flex items-center gap-1 rounded-kh-lg bg-kh-surface-2 p-1', className)} {...rest}>
        {children}
      </div>
    )
  );
}

export function TabsTrigger({ value, children, className, onClick, ...rest }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> & { value: string }) {
  const { value: current, setValue, base, variant } = useTabs();
  const active = current === value;
  return (
    <button
      type="button"
      role="tab"
      id={`${base}-tab-${slug(value)}`}
      aria-selected={active}
      aria-controls={`${base}-panel-${slug(value)}`}
      tabIndex={active ? 0 : -1}
      data-state={active ? 'active' : 'inactive'}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) setValue(value);
      }}
      className={cn(
        'inline-flex items-center justify-center text-kh-small font-medium text-kh-muted transition-colors duration-(--kh-dur) hover:text-kh-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--kh-focus)',
        variant === 'underline'
          ? 'min-h-11 shrink-0 whitespace-nowrap border-b-2 border-transparent px-0.5 data-[state=active]:border-kh-ink data-[state=active]:text-kh-ink'
          : 'min-h-9 rounded-kh px-3 data-[state=active]:bg-kh-surface data-[state=active]:text-kh-ink data-[state=active]:shadow-kh-1',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, children, className, forceMount, ...rest }: Omit<HTMLAttributes<HTMLDivElement>, 'children'> & { value: string; children: ReactNode; forceMount?: true }) {
  const { value: current, base } = useTabs();
  const active = current === value;
  if (!active && !forceMount) return null;
  return (
    <div
      role="tabpanel"
      id={`${base}-panel-${slug(value)}`}
      aria-labelledby={`${base}-tab-${slug(value)}`}
      tabIndex={0}
      hidden={!active}
      data-state={active ? 'active' : 'inactive'}
      className={cn(forceMount && 'data-[state=inactive]:hidden', 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)', className)}
      {...rest}
    >
      {children}
    </div>
  );
}
