import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { X, Info, CircleCheck, TriangleAlert, CircleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({ title, description, children, side, className }: { title: string; description?: string; children?: React.ReactNode; side?: 'center' | 'right'; className?: string }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-scrim" />
      <DialogPrimitive.Content
        className={cn('fixed z-50 flex flex-col gap-4 border border-line-subtle bg-surface-raised p-6 shadow-5',
          side === 'right' ? 'inset-y-0 right-0 w-[440px] max-w-full' : 'left-1/2 top-1/2 w-[520px] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 rounded-xl', className)}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <DialogPrimitive.Title className="text-h5">{title}</DialogPrimitive.Title>
            {description && <DialogPrimitive.Description className="text-body-sm text-fg-secondary">{description}</DialogPrimitive.Description>}
          </div>
          <DialogPrimitive.Close className="rounded-sm p-1 text-fg-tertiary hover:bg-surface-hover" aria-label="Close"><X className="size-4" /></DialogPrimitive.Close>
        </div>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function Tooltip({ label, children, shortcut }: { label: string; children: React.ReactNode; shortcut?: string }) {
  return (
    <TooltipPrimitive.Provider delayDuration={300}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content sideOffset={6} className="z-50 flex items-center gap-2 rounded-md bg-surface-inverse px-2.5 py-1.5 text-caption text-fg-inverse shadow-3">
            {label}{shortcut && <span className="font-mono opacity-70">{shortcut}</span>}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}

const alertTone = {
  info: ['bg-info-subtle border-info-border text-info-text', Info],
  success: ['bg-success-subtle border-success-border text-success-text', CircleCheck],
  warning: ['bg-warning-subtle border-warning-border text-warning-text', TriangleAlert],
  danger: ['bg-danger-subtle border-danger-border text-danger-text', CircleAlert],
} as const;

export function Alert({ tone = 'info', title, children, action }: { tone?: keyof typeof alertTone; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  const [cls, Icon] = alertTone[tone];
  return (
    <div role="alert" className={cn('flex items-start gap-3 rounded-lg border p-3', cls)}>
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-1 flex-col gap-0.5">
        <p className="text-label-md">{title}</p>
        {children && <div className="text-body-sm text-fg-secondary">{children}</div>}
      </div>
      {action}
    </div>
  );
}

export function Toast({ tone = 'success', title, body }: { tone?: keyof typeof alertTone; title: string; body?: string }) {
  const [, Icon] = alertTone[tone];
  const color = { info: 'text-info-default', success: 'text-success-default', warning: 'text-warning-default', danger: 'text-danger-default' }[tone];
  return (
    <div className="flex w-[360px] items-start gap-3 rounded-lg border border-line-subtle bg-surface-raised p-3 shadow-4">
      <Icon className={cn('mt-0.5 size-4', color)} />
      <div className="flex-1"><p className="text-label-md">{title}</p>{body && <p className="text-body-sm text-fg-secondary">{body}</p>}</div>
      <button aria-label="Dismiss" className="text-fg-tertiary"><X className="size-4" /></button>
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: React.ReactNode; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <div className="grid size-12 place-items-center rounded-lg bg-surface-sunken text-fg-secondary [&_svg]:size-5">{icon}</div>
      <p className="text-h5">{title}</p>
      <p className="max-w-sm text-body-md text-fg-secondary">{body}</p>
      {action}
    </div>
  );
}
