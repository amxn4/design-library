import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';

export const Tabs = TabsPrimitive.Root;
export const TabsList = React.forwardRef<React.ElementRef<typeof TabsPrimitive.List>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> & { look?: 'underline' | 'pill' }>(
  ({ className, look = 'underline', ...p }, ref) => (
    <TabsPrimitive.List ref={ref} data-look={look}
      className={cn('group flex items-center gap-1', look === 'underline' ? 'border-b border-line-subtle' : 'w-fit rounded-md bg-surface-sunken p-0.5', className)} {...p} />
  ),
);
TabsList.displayName = 'TabsList';
export const TabsTrigger = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Trigger>, React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> & { count?: number }>(
  ({ className, count, children, ...p }, ref) => (
    <TabsPrimitive.Trigger ref={ref}
      className={cn('inline-flex h-control-md items-center gap-2 px-3 text-label-md text-fg-secondary transition-colors hover:text-fg-primary disabled:opacity-50',
        'group-data-[look=underline]:-mb-px group-data-[look=underline]:border-b-2 group-data-[look=underline]:border-transparent group-data-[look=underline]:data-[state=active]:border-accent-default data-[state=active]:text-fg-primary',
        'group-data-[look=pill]:h-control-sm group-data-[look=pill]:rounded-sm group-data-[look=pill]:data-[state=active]:bg-surface-default group-data-[look=pill]:data-[state=active]:shadow-1', className)} {...p}>
      {children}
      {count != null && <span className="rounded-full bg-surface-sunken px-1.5 font-mono text-caption text-fg-secondary">{count}</span>}
    </TabsPrimitive.Trigger>
  ),
);
TabsTrigger.displayName = 'TabsTrigger';
export const TabsContent = TabsPrimitive.Content;

export function SegmentedControl<T extends string>({ options, value, onChange }: { options: T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" className="inline-flex rounded-md bg-surface-sunken p-0.5">
      {options.map((o) => (
        <button key={o} role="radio" aria-checked={o === value} onClick={() => onChange(o)}
          className={cn('h-control-sm rounded-sm px-3 text-label-sm text-fg-secondary', o === value && 'bg-surface-default text-fg-primary shadow-1')}>{o}</button>
      ))}
    </div>
  );
}
