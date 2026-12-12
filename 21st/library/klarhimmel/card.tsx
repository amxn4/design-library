import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../lib/utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** flat: hairline. raised: adds a shadow. sunken: filled, no border. */
  variant?: 'flat' | 'raised' | 'sunken';
}

/** One uniform 1 px border on all sides. Never a coloured edge. */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({ variant = 'flat', className, ...rest }, ref) {
  return (
    <div
      ref={ref}
      className={cn('rounded-kh-lg border', variant === 'sunken' ? 'border-transparent bg-kh-surface-2' : 'border-kh-line bg-kh-surface', variant === 'raised' && 'shadow-kh-2', className)}
      {...rest}
    />
  );
});
