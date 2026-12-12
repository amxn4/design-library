import type { ReactNode } from 'react';
import { Dialog as D } from 'radix-ui';
import { X } from 'lucide-react';
import { ThemeRootScope, useThemeRoot } from '../lib/theme-root';
import { cn } from '../lib/utils';
import { IconButton } from './icon-button';

export interface SheetProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The element that opens it (a Button). Focus returns to it on close. */
  trigger?: ReactNode;
  /** Required: names the panel. */
  title: string;
  description?: string;
  /** Which edge it slides from. On a narrow screen a left or right sheet takes the full width. */
  side?: 'right' | 'left' | 'bottom';
  children?: ReactNode;
  /** Buttons, pinned under the body. */
  footer?: ReactNode;
  /** Replaces the title row (the title still names the panel for screen readers); it draws its own close (SheetClose). */
  header?: ReactNode;
  /** The body has no padding or gap: its content sets its own (a document page). */
  flush?: boolean;
  /** The close button's name for screen readers, in the page's language ('Stäng'). Default 'Close'. */
  closeLabel?: string;
  className?: string;
}

const sides = {
  right: 'inset-y-0 right-0 h-dvh w-[min(26rem,100vw)] border-l',
  left: 'inset-y-0 left-0 h-dvh w-[min(26rem,100vw)] border-r',
  bottom: 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-kh-xl border-t',
};

/** A side panel for a task that keeps the page in view: filters, details, a cart. Same behaviour as Dialog: modal, Escape closes, focus returns. */
export function Sheet({ open, defaultOpen, onOpenChange, trigger, ...panel }: SheetProps) {
  return (
    <ThemeRootScope>
      <D.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        {trigger && <D.Trigger asChild>{trigger}</D.Trigger>}
        <Panel {...panel} />
      </D.Root>
    </ThemeRootScope>
  );
}

function Panel({ title, description, side = 'right', children, footer, header, flush, closeLabel = 'Close', className }: Omit<SheetProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'trigger'>) {
  const root = useThemeRoot();
  return (
    <D.Portal container={root}>
      <D.Overlay className="fixed inset-0 z-50 bg-(--kh-scrim)" />
      <D.Content
        tabIndex={-1}
        data-side={side}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).focus();
        }}
        // Escape inside an open Select or Combobox closes its list first, not the sheet.
        onEscapeKeyDown={(e) => { if ((document.activeElement as HTMLElement | null)?.matches?.('[role=combobox][aria-expanded=true]')) e.preventDefault(); }}
        className={cn('fixed z-50 flex flex-col overflow-hidden border-kh-line bg-kh-surface text-kh-ink shadow-kh-3 outline-none', !header && 'gap-4 pt-5', sides[side], className)}
      >
        {header ? <>
          <D.Title className="sr-only">{title}</D.Title>
          {description ? <D.Description className="sr-only">{description}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
          {header}
        </> : <div className="flex items-start justify-between gap-4 px-5">
          <div className="flex flex-col gap-1">
            <D.Title className="text-kh-heading font-semibold">{title}</D.Title>
            {description ? <D.Description className="text-kh-small text-kh-muted">{description}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
          </div>
          <D.Close asChild>
            <IconButton label={closeLabel} size="sm" noTooltip className="-mr-2 -mt-1">
              <X aria-hidden className="size-4" />
            </IconButton>
          </D.Close>
        </div>}
        <div className={cn('flex min-h-0 flex-1 flex-col overflow-y-auto text-kh-body', !flush && 'gap-4 px-5 pb-5')}>{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-kh-line bg-kh-surface px-5 py-4">{footer}</div>}
      </D.Content>
    </D.Portal>
  );
}

/** Closes the sheet it sits in. Wrap a footer Button. */
export function SheetClose({ children }: { children: ReactNode }) {
  return <D.Close asChild>{children}</D.Close>;
}
