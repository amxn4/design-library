import { forwardRef, useContext, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { EditingContext } from '../editing';
import { cn } from '../lib/utils';
import { Tooltip } from './tooltip';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  /** Required: the accessible name, also shown as the tooltip. */
  label: string;
  /** A shortcut shown next to the label in the tooltip. */
  shortcut?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'ghost' | 'soft' | 'secondary' | 'primary';
  /** A toggle button: sets aria-pressed and the pressed look. */
  active?: boolean;
  children: ReactNode;
  noTooltip?: boolean;
  tooltipSide?: 'top' | 'right' | 'bottom' | 'left';
  tooltipDelay?: number;
}

const sizes = {
  sm: 'size-9 after:absolute after:-inset-x-1 after:-inset-y-1 after:content-[""]', // 36 px visual, 44 px hit area
  md: 'size-11',
  lg: 'size-12',
};
const variants = {
  ghost: 'text-kh-ink-2 hover:bg-kh-surface-2 hover:text-kh-ink active:bg-kh-surface-3',
  soft: 'bg-kh-surface-2 text-kh-ink hover:bg-kh-surface-3',
  secondary: 'bg-kh-surface text-kh-ink border border-kh-line-strong shadow-kh-1 hover:bg-kh-surface-2 active:bg-kh-surface-3',
  primary: 'bg-kh-ink text-kh-on-ink hover:bg-[color-mix(in_oklab,var(--kh-ink)_86%,var(--kh-canvas))]',
};

/** A button with an icon and no visible text. The label is its name and its tooltip, so it can never be unnamed. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, shortcut, size = 'md', variant = 'ghost', active, className, children, type = 'button', noTooltip, tooltipSide, tooltipDelay, ...rest },
  ref,
) {
  const editing = !!useContext(EditingContext);
  if (!label.trim() && !editing) return null; // an emptied label: a nameless button is worse than none
  const btn = (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        'relative inline-flex shrink-0 select-none items-center justify-center rounded-kh transition-[background-color,color] duration-(--kh-dur)',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus) disabled:pointer-events-none disabled:opacity-50',
        sizes[size],
        variants[variant],
        active && 'bg-kh-surface-3 text-kh-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
  return noTooltip ? (
    btn
  ) : (
    <Tooltip content={label} shortcut={shortcut} side={tooltipSide} delay={tooltipDelay}>
      {btn}
    </Tooltip>
  );
});
