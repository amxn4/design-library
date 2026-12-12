import * as React from 'react';
import { cn } from '@/lib/utils';

const field =
  'w-full rounded-md border border-line-default bg-surface-default text-body-md text-fg-primary placeholder:text-fg-tertiary transition-shadow hover:border-line-strong focus-visible:border-line-focus focus-visible:shadow-focus disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-fg-disabled aria-[invalid=true]:border-danger-default aria-[invalid=true]:focus-visible:shadow-focus-danger';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  inputSize?: 'sm' | 'md' | 'lg';
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, leading, trailing, inputSize = 'md', ...props }, ref) => {
  const h = inputSize === 'sm' ? 'h-control-sm' : inputSize === 'lg' ? 'h-control-lg' : 'h-control-md';
  if (!leading && !trailing) return <input ref={ref} className={cn(field, h, 'px-3', className)} {...props} />;
  return (
    <div className={cn('relative flex items-center', className)}>
      {leading && <span className="pointer-events-none absolute left-3 text-fg-tertiary [&_svg]:size-4">{leading}</span>}
      <input ref={ref} className={cn(field, h, leading ? 'pl-9' : 'pl-3', trailing ? 'pr-9' : 'pr-3')} {...props} />
      {trailing && <span className="absolute right-2 text-fg-tertiary [&_svg]:size-4">{trailing}</span>}
    </div>
  );
});
Input.displayName = 'Input';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cn(field, 'min-h-24 px-3 py-2', className)} {...p} />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(({ className, children, ...p }, ref) => (
  <select ref={ref} className={cn(field, 'h-control-md appearance-none bg-[length:16px] bg-[right_10px_center] bg-no-repeat pl-3 pr-9', className)}
    style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m7 15 5 5 5-5'/%3E%3Cpath d='m7 9 5-5 5 5'/%3E%3C/svg%3E\")" }} {...p}>
    {children}
  </select>
));
Select.displayName = 'Select';

export function Field({ label, helper, error, children, htmlFor }: { label: string; helper?: string; error?: string; children: React.ReactNode; htmlFor?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-label-sm text-fg-primary">{label}</label>
      {children}
      {(error || helper) && <p className={cn('text-caption', error ? 'text-danger-text' : 'text-fg-tertiary')}>{error || helper}</p>}
    </div>
  );
}
