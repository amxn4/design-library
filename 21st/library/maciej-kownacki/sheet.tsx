'use client'

import * as React from 'react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'
import { Button } from '@/registry/satin/ui/button'
import { CloseIcon } from '@/registry/satin/ui/dialog'
import { useSatinLabels } from '@/registry/satin/ui/labels'

/**
 * Sheet, 1:1 with the uiKit `Sheet` set (4025:3504): a panel that slides in from an edge and sits
 * flush with it, square and borderless on that side. bottom for phones (full width, radius-2xl
 * on the top corners, a 24px handle band with a 36 × 4 border/strong grip); right or left for
 * wider screens (400px, full height, radius-2xl on the inner corners, the Dialog's 36px close
 * button 7px from the top-right corner). Both are bg/card with a
 * border/subtle edge on the open side and the shadcn `lg` shadow, 16px in and 16px between a
 * header (14px medium title over a 13px muted description, 2px apart), the content and a
 * right-aligned footer of buttons 8px apart (on the bottom sheet they share the width). The header
 * and the content's box carry `data-slot` (`sheet-header`, `sheet-body`), so a sheet whose content
 * runs edge to edge can drop the side padding from its `className` and keep the header's.
 *
 * Built on the Radix Dialog: focus moves in on open and back to the trigger on close; Escape,
 * the backdrop or the handle closes it. It slides in over 250 ms on ease-out and out over 200.
 *
 * Other props, `ref` included, go to the sheet's panel.
 */
export interface SheetProps
  extends Omit<React.ComponentProps<typeof DialogPrimitive.Content>, 'title' | 'children' | 'asChild' | 'onOpenAutoFocus'> {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Optional element that opens the sheet (rendered with `asChild`, so pass a Button). */
  trigger?: React.ReactNode
  side?: 'bottom' | 'right' | 'left'
  title: React.ReactNode
  description?: React.ReactNode
  /** The buttons at the bottom. Wrap one in `SheetClose` to make it close the sheet. */
  footer?: React.ReactNode
  children?: React.ReactNode
  /** Modal blocks the page and shows the overlay; turn it off for inline previews. */
  modal?: boolean
  /** Portal target. Defaults to `document.body`. */
  container?: HTMLElement | null
  onOpenAutoFocus?: (event: Event) => void
  className?: string
}

export function Sheet({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  side = 'right',
  title,
  description,
  footer,
  children,
  modal = true,
  container,
  onOpenAutoFocus,
  className,
  ...props
}: SheetProps) {
  const labels = useSatinLabels()
  const position = container ? 'sa:absolute' : 'sa:fixed'
  return (
    <DialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={modal}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal container={container}>
        <DialogPrimitive.Overlay
          className={cn(
            position,
            'sa:inset-0 sa:z-50 sa:bg-black-a40',
            'sa:data-[state=open]:animate-[satin-fade-in_var(--sa-duration-slow)_var(--sa-ease-out)]',
            'sa:data-[state=closed]:animate-[satin-fade-out_var(--sa-duration-base)_var(--sa-ease-out)]',
          )}
        />
        <DialogPrimitive.Content
          // No description: tell Radix on purpose, so it doesn't warn (an aria-describedby passed in still wins).
          {...(description ? {} : { 'aria-describedby': undefined })}
          {...props}
          data-slot="sheet"
          data-side={side}
          onOpenAutoFocus={onOpenAutoFocus}
          className={cn(
            position,
            'sa:z-50 sa:flex sa:flex-col sa:gap-4 sa:bg-bg-card sa:p-4 sa:outline-none',
            'sa:[box-shadow:0_4px_6px_-4px_var(--sa-effect-shadow-sm),0_10px_15px_-3px_var(--sa-effect-shadow-sm)]',
            // Flush with its edge: no radius and no border on the side that touches it.
            side === 'bottom' && 'sa:inset-x-0 sa:bottom-0 sa:max-h-[85%] sa:rounded-t-2xl sa:border-t sa:border-border-subtle sa:pt-6',
            side === 'right' && 'sa:inset-y-0 sa:right-0 sa:w-[400px] sa:max-w-[calc(100%-32px)] sa:rounded-l-2xl sa:border-l sa:border-border-subtle',
            side === 'left' && 'sa:inset-y-0 sa:left-0 sa:w-[400px] sa:max-w-[calc(100%-32px)] sa:rounded-r-2xl sa:border-r sa:border-border-subtle',
            side === 'bottom' &&
              'sa:data-[state=open]:animate-[satin-sheet-up_var(--sa-duration-slow)_var(--sa-ease-out)] sa:data-[state=closed]:animate-[satin-sheet-down_var(--sa-duration-base)_var(--sa-ease-out)]',
            side === 'right' &&
              'sa:data-[state=open]:animate-[satin-sheet-left_var(--sa-duration-slow)_var(--sa-ease-out)] sa:data-[state=closed]:animate-[satin-sheet-right_var(--sa-duration-base)_var(--sa-ease-out)]',
            side === 'left' &&
              'sa:data-[state=open]:animate-[satin-sheet-from-left_var(--sa-duration-slow)_var(--sa-ease-out)] sa:data-[state=closed]:animate-[satin-sheet-to-left_var(--sa-duration-base)_var(--sa-ease-out)]',
            className,
          )}
        >
          {side === 'bottom' && (
            <DialogPrimitive.Close
              aria-label={labels.close}
              className="sa:absolute sa:inset-x-4 sa:top-0 sa:flex sa:h-6 sa:cursor-pointer sa:items-center sa:justify-center sa:rounded-lg sa:outline-none sa:focus-visible:ring-2 sa:focus-visible:ring-action-focus-ring"
            >
              <span aria-hidden className="sa:h-1 sa:w-9 sa:rounded-full sa:bg-border-strong" />
            </DialogPrimitive.Close>
          )}

          <div data-slot="sheet-header" className={cn('sa:flex sa:flex-col sa:gap-0.5', side !== 'bottom' && 'sa:pe-8')}>
            <DialogPrimitive.Title className="sa:text-base sa:leading-[21px] sa:font-medium sa:text-text-default">{title}</DialogPrimitive.Title>
            {description ? (
              <DialogPrimitive.Description className="sa:text-sm sa:text-text-muted">{description}</DialogPrimitive.Description>
            ) : null}
          </div>

          {children != null && (
            <div data-slot="sheet-body" className="sa:flex sa:min-h-0 sa:flex-1 sa:flex-col sa:overflow-y-auto">
              {children}
            </div>
          )}

          {footer && (
            <div className={cn('sa:flex sa:shrink-0 sa:items-center sa:justify-end sa:gap-2', side === 'bottom' && 'sa:*:flex-1')}>{footer}</div>
          )}

          {side !== 'bottom' && (
            <DialogPrimitive.Close asChild>
              <Button variant="tertiary" size="xl" iconOnly aria-label={labels.close} className="sa:absolute sa:end-[7px] sa:top-[7px] sa:rounded-lg">
                <CloseIcon />
              </Button>
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/** Wrap a footer button in this to make it close the sheet: `<SheetClose asChild><Button…/></SheetClose>`. */
export const SheetClose = DialogPrimitive.Close
