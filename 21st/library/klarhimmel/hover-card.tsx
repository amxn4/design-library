import { useId, useState, type ReactElement, type ReactNode } from 'react';
import { HoverCard as H } from 'radix-ui';
import { ThemeRootScope, useThemeRoot } from '../lib/theme-root';
import { cn } from '../lib/utils';

export interface HoverCardProps {
  /** The link or button that opens it. One element: it receives the card's description and keeps its own name. */
  trigger: ReactElement;
  /** The preview. Plain content only: no buttons or links, because pointer and keyboard users cannot reach into it, and a touch screen never shows it. */
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Milliseconds before it opens and before it closes. Default 500 and 200. */
  openDelay?: number;
  closeDelay?: number;
  align?: 'start' | 'center' | 'end';
  className?: string;
}

/**
 * A preview of where a link goes, shown on hover and on keyboard focus (so it is not for the mouse only), closed with Escape. The
 * preview is attached to the trigger as its description while it is open. Never put the only copy of something in it: everything it
 * shows must also be on the page the link leads to, because touch screens never open it.
 */
export function HoverCard({ trigger, children, open, defaultOpen, onOpenChange, openDelay = 500, closeDelay = 200, align = 'center', className }: HoverCardProps) {
  const root = useThemeRoot();
  const id = useId();
  const [inner, setInner] = useState(defaultOpen ?? false);
  const shown = open ?? inner;
  return (
    <ThemeRootScope>
      <H.Root
        open={shown}
        onOpenChange={(o) => {
          setInner(o);
          onOpenChange?.(o);
        }}
        openDelay={openDelay}
        closeDelay={closeDelay}
      >
        <H.Trigger asChild aria-describedby={shown ? id : undefined}>
          {trigger}
        </H.Trigger>
        <H.Portal container={root}>
          <H.Content id={id} align={align} sideOffset={8} collisionPadding={12} className={cn('z-50 w-[min(20rem,calc(100vw-1.5rem))] rounded-kh-lg border border-kh-line bg-kh-surface p-4 text-kh-small text-kh-ink shadow-kh-3 outline-none', className)}>
            {children}
          </H.Content>
        </H.Portal>
      </H.Root>
    </ThemeRootScope>
  );
}
