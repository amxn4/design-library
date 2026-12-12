import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-accent-default text-fg-on-accent hover:bg-accent-hover active:bg-accent-pressed shadow-1',
        secondary: 'border border-line-default bg-surface-default text-fg-primary hover:bg-surface-hover active:bg-surface-pressed shadow-1',
        ghost: 'text-fg-primary hover:bg-surface-hover active:bg-surface-pressed',
        subtle: 'bg-accent-subtle text-accent-text hover:bg-surface-selected',
        danger: 'bg-danger-default text-fg-on-accent hover:bg-danger-hover',
        link: 'text-fg-link underline-offset-4 hover:underline px-0 h-auto',
      },
      size: {
        sm: 'h-control-sm px-2.5 text-label-sm',
        md: 'h-control-md px-3.5 text-label-md',
        lg: 'h-control-lg px-4 text-label-md',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
});
Button.displayName = 'Button';

export const IconButton = React.forwardRef<HTMLButtonElement, ButtonProps & { label: string }>(
  ({ className, size = 'md', variant = 'ghost', label, ...props }, ref) => (
    <Button
      ref={ref}
      aria-label={label}
      variant={variant}
      size={size}
      className={cn('px-0', size === 'sm' ? 'w-control-sm' : size === 'lg' ? 'w-control-lg' : 'w-control-md', className)}
      {...props}
    />
  ),
);
IconButton.displayName = 'IconButton';
