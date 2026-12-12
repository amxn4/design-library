import type { ReactNode } from 'react';
import { Popover as P } from 'radix-ui';
import { ThemeRootScope, useThemeRoot } from '../lib/theme-root';
import { cn } from '../lib/utils';

/** Root of a popover. Compose with PopoverTrigger (asChild around a Button) and PopoverContent. */
export function Popover({ children, ...rest }: React.ComponentProps<typeof P.Root>) {
  return (
    <ThemeRootScope>
      <P.Root {...rest}>{children}</P.Root>
    </ThemeRootScope>
  );
}
export const PopoverTrigger = P.Trigger;
/** Closes the popover it sits in. */
export const PopoverClose = P.Close;

/** A small floating panel next to its trigger. Escape or a click outside closes it and returns focus to the trigger. */
export function PopoverContent({ children, label, align = 'end', className, onOpenAutoFocus }: { children: ReactNode; /** Required: the accessible name of the panel. */ label: string; align?: 'start' | 'center' | 'end'; className?: string; /** Called when focus is about to move into the panel; preventDefault and focus something yourself to choose where it lands. */ onOpenAutoFocus?: (event: Event) => void }) {
  const root = useThemeRoot();
  return (
    <P.Portal container={root}>
      <P.Content
        aria-label={label}
        onOpenAutoFocus={onOpenAutoFocus}
        align={align}
        sideOffset={8}
        collisionPadding={12}
        className={cn('z-50 w-[min(24rem,calc(100vw-1.5rem))] rounded-kh-lg border border-kh-line bg-kh-surface p-4 text-kh-ink shadow-kh-3 outline-none', className)}
      >
        {children}
      </P.Content>
    </P.Portal>
  );
}
