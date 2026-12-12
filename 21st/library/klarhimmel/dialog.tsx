import type { ReactNode } from 'react';
import { Dialog as D } from 'radix-ui';
import { X } from 'lucide-react';
import { ThemeRootScope, useThemeRoot } from '../lib/theme-root';
import { cn } from '../lib/utils';
import { IconButton } from './icon-button';

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The element that opens it (a Button). Focus returns to it on close. Omit for a controlled dialog. */
  trigger?: ReactNode;
  /** Required: names the dialog. */
  title: string;
  /** A line under the title: text, or a small row of parts (a key with its copy button). */
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons, pinned under the body. */
  footer?: ReactNode;
  /**
   * An alert dialog (role=alertdialog) for a decision that cannot be missed, like a delete: clicking outside does not
   * close it, Escape still does.
   */
  alert?: boolean;
  /** The close button's name for screen readers, in the page's language ('Stäng'). Default 'Close'. */
  closeLabel?: string;
  className?: string;
}

function Panel({ title, description, children, footer, alert, closeLabel = 'Close', className }: Omit<DialogProps, 'open' | 'defaultOpen' | 'onOpenChange' | 'trigger'>) {
  const root = useThemeRoot();
  return (
    <D.Portal container={root}>
      <D.Overlay className="fixed inset-0 z-50 bg-(--kh-scrim)" />
      <D.Content
        role={alert ? 'alertdialog' : 'dialog'}
        tabIndex={-1}
        // Focus lands on the dialog itself, so a screen reader reads the title first and a keyboard user starts at the top.
        // An alert dialog puts it on the least destructive control instead (the element marked data-kh-autofocus, its Cancel).
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          const el = e.currentTarget as HTMLElement;
          ((alert ? el.querySelector<HTMLElement>('[data-kh-autofocus]') : null) ?? el).focus();
        }}
        onInteractOutside={alert ? (e) => e.preventDefault() : undefined}
        // Escape inside an open Select or Combobox closes its list first, not the dialog.
        onEscapeKeyDown={(e) => { if ((document.activeElement as HTMLElement | null)?.matches?.('[role=combobox][aria-expanded=true]')) e.preventDefault(); }}
        className={cn(
          'fixed left-1/2 top-1/2 z-50 flex max-h-[85dvh] w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-hidden',
          'rounded-kh-xl border border-kh-line bg-kh-surface pt-5 text-kh-ink shadow-kh-3 outline-none',
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4 px-5">
          {/* min-w-0 and anywhere-wrapping: a long unbroken title (a hash) wraps instead of pushing the close button out of sight. */}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <D.Title className="text-kh-heading font-semibold [overflow-wrap:anywhere]">{title}</D.Title>
            {description ? <D.Description asChild={typeof description !== 'string'} className="text-kh-small text-kh-muted">{typeof description === 'string' ? description : <div>{description}</div>}</D.Description> : <D.Description className="sr-only">{title}</D.Description>}
          </div>
          <D.Close asChild>
            <IconButton label={closeLabel} size="sm" noTooltip className="-mr-2 -mt-1">
              <X aria-hidden className="size-4" />
            </IconButton>
          </D.Close>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5 text-kh-body">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-kh-line bg-kh-surface px-5 py-4">{footer}</div>}
      </D.Content>
    </D.Portal>
  );
}

/** A modal dialog: it traps focus, closes on Escape, and gives focus back to what opened it. */
export function Dialog({ open, defaultOpen, onOpenChange, trigger, ...panel }: DialogProps) {
  return (
    <ThemeRootScope>
      <D.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        {trigger && <D.Trigger asChild>{trigger}</D.Trigger>}
        <Panel {...panel} />
      </D.Root>
    </ThemeRootScope>
  );
}

/** Closes the dialog it sits in. Wrap a footer Button: `<DialogClose><Button>Cancel</Button></DialogClose>`. */
export function DialogClose({ children }: { children: ReactNode }) {
  return <D.Close asChild>{children}</D.Close>;
}
