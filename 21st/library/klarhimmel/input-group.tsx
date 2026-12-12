import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/utils';

/**
 * One field made of parts: a prefix or suffix (a currency, a domain, an icon), the input, and a button. The parts share one
 * border and one focus ring. Name the field with a Field label or aria-label on the input; the group only draws the frame.
 */
export function InputGroup({ invalid, disabled, className, children, ...rest }: { invalid?: boolean; disabled?: boolean; className?: string; children: ReactNode } & Omit<HTMLAttributes<HTMLDivElement>, 'children'>) {
  return (
    <div
      role="group"
      data-invalid={invalid ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      className={cn(
        'flex min-h-11 w-full items-stretch overflow-hidden rounded-kh border border-kh-line-strong bg-kh-surface text-kh-body text-kh-ink shadow-kh-1 transition-[border-color] duration-(--kh-dur)',
        'focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-(--kh-focus) hover:border-kh-muted',
        'data-[invalid=true]:border-kh-danger data-[disabled=true]:cursor-not-allowed data-[disabled=true]:bg-kh-surface-2 data-[disabled=true]:text-kh-muted',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

/** Text or an icon beside the input. Text is read by assistive tech in order, so write it as part of the question ("https://", "kr"). An icon passed alone is decorative. */
export function InputGroupAddon({ align = 'start', className, children }: { align?: 'start' | 'end'; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'flex shrink-0 items-center gap-1.5 bg-kh-surface-2 px-3 text-kh-small text-kh-muted [&_svg]:size-4',
        align === 'start' ? 'border-r border-kh-line' : 'border-l border-kh-line',
        className,
      )}
    >
      {children}
    </span>
  );
}

/** The input inside a group: no frame of its own. */
export const InputGroupInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function InputGroupInput({ className, ...rest }, ref) {
  return <input ref={ref} className={cn('min-w-0 flex-1 bg-transparent px-3 text-kh-body text-kh-ink outline-none placeholder:text-kh-muted disabled:cursor-not-allowed', className)} {...rest} />;
});

/** A button inside a group. Give an icon-only one an aria-label. */
export const InputGroupButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(function InputGroupButton({ className, type = 'button', ...rest }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex min-w-11 shrink-0 items-center justify-center gap-1.5 border-l border-kh-line bg-kh-surface px-3 text-kh-small font-medium text-kh-ink-2 transition-colors duration-(--kh-dur) [&_svg]:size-4',
        'hover:bg-kh-surface-2 hover:text-kh-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--kh-focus) disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...rest}
    />
  );
});
