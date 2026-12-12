import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Checkbox = React.forwardRef<React.ElementRef<typeof CheckboxPrimitive.Root>, React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>>(
  ({ className, ...props }, ref) => (
    <CheckboxPrimitive.Root ref={ref}
      className={cn('peer grid size-4 shrink-0 place-items-center rounded-xs border border-line-strong bg-surface-default data-[state=checked]:border-accent-default data-[state=checked]:bg-accent-default data-[state=indeterminate]:border-accent-default data-[state=indeterminate]:bg-accent-default text-fg-on-accent disabled:opacity-50', className)}
      {...props}>
      <CheckboxPrimitive.Indicator>{props.checked === 'indeterminate' ? <Minus className="size-3" /> : <Check className="size-3" strokeWidth={3} />}</CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  ),
);
Checkbox.displayName = 'Checkbox';

export const Switch = React.forwardRef<React.ElementRef<typeof SwitchPrimitive.Root>, React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>>(
  ({ className, ...props }, ref) => (
    <SwitchPrimitive.Root ref={ref}
      className={cn('inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-chart-neutral p-0.5 transition-colors data-[state=checked]:bg-accent-default disabled:opacity-50', className)}
      {...props}>
      <SwitchPrimitive.Thumb className="block size-4 rounded-full bg-white shadow-2 transition-transform data-[state=checked]:translate-x-4" />
    </SwitchPrimitive.Root>
  ),
);
Switch.displayName = 'Switch';

export function Progress({ value, tone = 'accent', className }: { value: number; tone?: 'accent' | 'success' | 'warning' | 'danger'; className?: string }) {
  const bar = { accent: 'bg-accent-default', success: 'bg-success-default', warning: 'bg-warning-default', danger: 'bg-danger-default' }[tone];
  return (
    <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className={cn('h-1.5 w-full overflow-hidden rounded-full bg-surface-sunken', className)}>
      <div className={cn('h-full rounded-full transition-all', bar)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export const Skeleton = ({ className }: { className?: string }) => <div className={cn('animate-pulse rounded-sm bg-surface-sunken', className)} />;
export const Separator = ({ className, vertical }: { className?: string; vertical?: boolean }) => (
  <div role="separator" className={cn('bg-line-subtle', vertical ? 'w-px self-stretch' : 'h-px w-full', className)} />
);
export const Kbd = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <kbd className={cn('inline-flex h-5 min-w-5 items-center justify-center rounded-xs border border-line-default bg-surface-sunken px-1 font-mono text-caption text-fg-secondary', className)}>{children}</kbd>
);
export function Spinner({ className }: { className?: string }) {
  return <span className={cn('inline-block size-4 animate-spin rounded-full border-2 border-accent-default border-r-transparent', className)} role="status" aria-label="Loading" />;
}
