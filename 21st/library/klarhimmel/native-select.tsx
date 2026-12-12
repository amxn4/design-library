import { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';

export interface NativeSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

/** The browser's own select, in the system's field style. Best on phones and for short lists; use inside a Field. */
export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(function NativeSelect({ className, invalid, children, ...rest }, ref) {
  return (
    <span className={cn('relative inline-flex min-w-0 max-w-full', className)}>
      <select
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          'min-h-11 w-full min-w-0 appearance-none rounded-kh border border-kh-line-strong bg-kh-surface py-2 pl-3 pr-10 text-kh-body text-kh-ink shadow-kh-1',
          'hover:border-kh-muted focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--kh-focus)',
          'disabled:cursor-not-allowed disabled:bg-kh-surface-2 disabled:text-kh-muted aria-[invalid=true]:border-kh-danger',
        )}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-kh-muted" />
    </span>
  );
});
