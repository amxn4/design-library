import { forwardRef, type LabelHTMLAttributes } from 'react';
import { cn } from '../lib/utils';

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** Adds a visible "required" mark. It does not set `required` on the control: do that on the control itself. */
  required?: boolean;
}

/** The text that names a control. Use it with `htmlFor`; inside Field the label is already wired. */
export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label({ className, required, children, ...rest }, ref) {
  return (
    <label ref={ref} className={cn('text-kh-small font-medium text-kh-ink peer-disabled:cursor-not-allowed peer-disabled:text-kh-muted', className)} {...rest}>
      {children}
      {required && <span className="ml-0.5 text-kh-danger">*<span className="sr-only"> (required)</span></span>}
    </label>
  );
});
