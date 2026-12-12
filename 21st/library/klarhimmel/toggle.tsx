import { Toggle as T } from 'radix-ui';
import { cn } from '../lib/utils';

export const toggleClass =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-kh px-3 text-kh-small font-medium text-kh-ink-2 transition-colors duration-(--kh-dur) ' +
  'hover:bg-kh-surface-2 hover:text-kh-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus) ' +
  'disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-kh-surface-3 data-[state=on]:text-kh-ink [&_svg]:size-4';

/**
 * A two-state button that stays pressed (bold, mute, favourite). It carries aria-pressed. Give an icon-only toggle an
 * aria-label. For a setting that applies as a switch, use Switch.
 */
export function Toggle({ className, ...rest }: React.ComponentProps<typeof T.Root>) {
  return <T.Root className={cn(toggleClass, 'border border-kh-line-strong bg-kh-surface shadow-kh-1 data-[state=on]:border-kh-ink', className)} {...rest} />;
}
