import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const tone = {
  neutral: 'bg-surface-sunken text-fg-secondary border-line-default',
  accent: 'bg-accent-subtle text-accent-text border-accent-border',
  success: 'bg-success-subtle text-success-text border-success-border',
  warning: 'bg-warning-subtle text-warning-text border-warning-border',
  danger: 'bg-danger-subtle text-danger-text border-danger-border',
  info: 'bg-info-subtle text-info-text border-info-border',
} as const;

export const badgeVariants = cva('inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap', {
  variants: {
    tone,
    look: { subtle: '', outline: 'bg-transparent', solid: 'border-transparent text-fg-on-accent' },
    size: { sm: 'h-5 px-2 text-label-sm', md: 'h-6 px-2.5 text-label-sm' },
  },
  compoundVariants: [
    { look: 'solid', tone: 'neutral', className: 'bg-surface-inverse text-fg-inverse' },
    { look: 'solid', tone: 'accent', className: 'bg-accent-default' },
    { look: 'solid', tone: 'success', className: 'bg-success-default' },
    { look: 'solid', tone: 'warning', className: 'bg-warning-default' },
    { look: 'solid', tone: 'danger', className: 'bg-danger-default' },
    { look: 'solid', tone: 'info', className: 'bg-info-default' },
  ],
  defaultVariants: { tone: 'neutral', look: 'subtle', size: 'sm' },
});

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export function Badge({ className, tone, look, size, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tone, look, size }), className)} {...props}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}
