'use client'

import * as React from 'react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'
import { useSatinLabels } from '@/registry/satin/ui/labels'

/**
 * Popover, 1:1 with the uiKit `Popover` component (613:18781): a 320px popover surface,
 * radius-xl, border/subtle (as on menus), the shadcn `lg` shadow, 10px padding all round. A 13px medium
 * title (18px line) over a 13px muted description, 2px apart; a 16px close glyph in text/subtle
 * 10px from the top-right corner; an optional body slot 16px below the header. It opens 8px below its trigger, aligned to the trigger's start.
 *
 * Built on the Radix Popover. `children` is the trigger (rendered with `asChild`, so pass a
 * Button); `body` fills the body slot. Pass `container` to portal it into the docs stage. The header
 * and the body carry `data-slot` (`popover-header`, `popover-body`), so a panel that needs other
 * insets can set them from its `className`.
 *
 * Other props, `ref` included, go to the popover's panel (the Radix Content).
 */
export interface PopoverProps
  extends Omit<
    React.ComponentProps<typeof PopoverPrimitive.Content>,
    'title' | 'children' | 'asChild' | 'side' | 'align' | 'sideOffset' | 'onOpenAutoFocus' | 'onInteractOutside'
  > {
  title: React.ReactNode
  description?: React.ReactNode
  /** The trigger. Rendered with `asChild`. */
  children?: React.ReactNode
  /** Figma's body slot: actions or a small form. Keep it to one task. */
  body?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
  /** Show the close glyph in the corner. */
  closeButton?: boolean
  /** Portal target. Defaults to `document.body`. */
  container?: HTMLElement | null
  /** Called when focus moves into the popover on open; `preventDefault()` keeps it where it was. */
  onOpenAutoFocus?: (event: Event) => void
  /** A press or focus outside the popover; `preventDefault()` keeps it open. */
  onInteractOutside?: (event: Event) => void
  className?: string
}

const panelClass = cn(
  'sa:relative sa:flex sa:w-[320px] sa:max-w-[calc(100vw-16px)] sa:flex-col sa:overflow-clip sa:pb-2.5',
  'sa:rounded-xl sa:border sa:border-border-subtle sa:bg-bg-popover',
  'sa:[box-shadow:0_4px_6px_-4px_var(--sa-effect-shadow-float-contact),0_10px_15px_-3px_var(--sa-effect-shadow-float-contact),0_2px_20px_0_var(--sa-effect-shadow-float)]',
)
const closeClass = cn(
  'sa:absolute sa:end-2.5 sa:top-2.5 sa:grid sa:size-4 sa:place-items-center sa:rounded-sm sa:text-text-muted',
  'sa:transition-colors sa:duration-(--sa-duration-fast) sa:ease-(--sa-ease-out)',
  'sa:satin-hover:text-text-default sa:focus-visible:outline-none sa:satin-focus:[box-shadow:0_0_0_2px_var(--sa-action-focus-ring)]',
)
const closeIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
    <path
      d="M4.50551 11.4951L8.0006 8M8.0006 8L11.4957 4.50491M8.0006 8L4.50551 4.50491M8.0006 8L11.4957 11.4951"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/** Title, description and body: what both the floating Popover and PopoverPanel show. */
function PanelBody({ titleId, title, description, body, closeButton }: { titleId: string } & Pick<PopoverProps, 'title' | 'description' | 'body' | 'closeButton'>) {
  return (
    <>
      <div data-slot="popover-header" className="sa:flex sa:flex-col sa:gap-0.5 sa:px-2.5 sa:pt-2.5 sa:text-sm">
        <p id={titleId} className={cn('sa:leading-[18px] sa:font-medium sa:text-text-default', closeButton && 'sa:pe-6')}>{title}</p>
        {description ? <p className="sa:text-text-muted">{description}</p> : null}
      </div>
      {body ? (
        <div data-slot="popover-body" className="sa:flex sa:flex-col sa:gap-4 sa:px-2.5 sa:pt-4">
          {body}
        </div>
      ) : null}
    </>
  )
}

export function Popover({
  title,
  description,
  children,
  body,
  open,
  defaultOpen,
  onOpenChange,
  side = 'bottom',
  align = 'start',
  sideOffset = 8,
  closeButton = true,
  container,
  onOpenAutoFocus,
  onInteractOutside,
  className,
  ...props
}: PopoverProps) {
  const labels = useSatinLabels()
  const titleId = React.useId()
  return (
    <PopoverPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {children && <PopoverPrimitive.Trigger asChild>{children}</PopoverPrimitive.Trigger>}
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          collisionPadding={8}
          {...props}
          data-slot="popover"
          aria-labelledby={titleId}
          side={side}
          align={align}
          sideOffset={sideOffset}
          onOpenAutoFocus={onOpenAutoFocus}
          onInteractOutside={onInteractOutside}
          className={cn(
            panelClass,
            'sa:pointer-events-auto sa:z-50 sa:origin-(--radix-popover-content-transform-origin) sa:focus-visible:outline-none',
            'sa:data-[state=open]:animate-[satin-enter_var(--sa-duration-base)_var(--sa-ease-out)]',
            className,
          )}
        >
          {/* Radix Popover has no Title part; the content is labelled by the heading. */}
          <PanelBody titleId={titleId} title={title} description={description} body={body} closeButton={closeButton} />
          {closeButton && (
            <PopoverPrimitive.Close aria-label={labels.close} className={closeClass}>
              {closeIcon}
            </PopoverPrimitive.Close>
          )}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export interface PopoverPanelProps
  extends Omit<React.ComponentProps<'div'>, 'title' | 'children'>,
    Pick<PopoverProps, 'title' | 'description' | 'body' | 'closeButton'> {
  /** Called when the close button is pressed. */
  onClose?: () => void
}

/**
 * The popover's panel on its own, in place: no trigger, no positioning. For docs, previews
 * and layers you anchor yourself. The close button calls `onClose`.
 *
 * Other props, `ref` included, go to the panel's root `div`.
 */
export function PopoverPanel({
  title,
  description,
  body,
  closeButton = true,
  onClose,
  className,
  ...props
}: PopoverPanelProps) {
  const labels = useSatinLabels()
  const titleId = React.useId()
  return (
    <div {...props} role="dialog" aria-labelledby={titleId} data-slot="popover" className={cn(panelClass, className)}>
      <PanelBody titleId={titleId} title={title} description={description} body={body} closeButton={closeButton} />
      {closeButton && (
        <button type="button" aria-label={labels.close} onClick={onClose} className={closeClass}>
          {closeIcon}
        </button>
      )}
    </div>
  )
}

/** Wrap a body button in this to make it close the popover: `<PopoverClose asChild><Button…/></PopoverClose>`. */
export const PopoverClose = PopoverPrimitive.Close
