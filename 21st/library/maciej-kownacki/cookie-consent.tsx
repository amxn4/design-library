'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/registry/satin/ui/button'
import { useSatinLabels } from '@/registry/satin/ui/labels'

/**
 * CookieConsent: what the site stores and the three answers, in one floating card at the
 * bottom of the page. bg/popover, border/subtle, radius-3xl, the shadcn lg shadow; 20 × 16 in.
 *
 * The message (Body/lg, text/muted) is kept to a narrow column so it reads in three short
 * lines; the actions sit to its right: Customize as a tertiary button in text/muted, then
 * Reject all as a rounded secondary button and Accept all as the rounded primary one. Below 640px the actions wrap under the message.
 *
 * `floating` pins it 16px above the bottom of the viewport, centred; leave it off to place the
 * card yourself. It is a labelled region, not a modal: the page stays usable behind it.
 */
export interface CookieConsentProps extends Omit<React.ComponentProps<'section'>, 'children'> {
  /** What the site stores and why. Defaults to the `cookieNotice` label. */
  children?: React.ReactNode
  onAccept?: () => void
  onReject?: () => void
  /** Shows Customize; open your settings from here. */
  onCustomize?: () => void
  /** Defaults to the `acceptAll` label. */
  acceptLabel?: string
  /** Defaults to the `rejectAll` label. */
  rejectLabel?: string
  /** Defaults to the `customize` label. */
  customizeLabel?: string
  /** Fixed to the bottom of the viewport, centred, 16px up. */
  floating?: boolean
}

export function CookieConsent({
  children,
  onAccept,
  onReject,
  onCustomize,
  acceptLabel,
  rejectLabel,
  customizeLabel,
  floating = false,
  className,
  'aria-label': ariaLabel,
  ...props
}: CookieConsentProps) {
  const labels = useSatinLabels()
  return (
    <section
      data-slot="cookie-consent"
      aria-label={ariaLabel ?? labels.cookieConsent}
      className={cn(
        'sa:flex sa:w-fit sa:max-w-full sa:flex-wrap sa:items-center sa:gap-x-5 sa:gap-y-3 sa:rounded-3xl sa:border sa:border-border-subtle sa:bg-bg-popover sa:px-5 sa:py-4 sa:[box-shadow:0_1px_3px_0_var(--sa-effect-shadow-ambient),0_16px_40px_-12px_var(--sa-effect-shadow-lg)]',
        floating && 'sa:fixed sa:inset-x-4 sa:bottom-4 sa:z-50 sa:mx-auto sa:max-w-[calc(100vw-32px)]',
        className,
      )}
      {...props}
    >
      <p className="sa:m-0 sa:w-[280px] sa:max-w-full sa:min-w-0 sa:shrink sa:text-base sa:text-text-muted">{children ?? labels.cookieNotice}</p>
      <div className="sa:ms-auto sa:flex sa:shrink-0 sa:items-center sa:gap-2">
        {onCustomize && (
          <Button variant="tertiary" size="lg" shape="rounded" className="sa:text-text-muted" onClick={onCustomize}>
            {customizeLabel ?? labels.customize}
          </Button>
        )}
        <Button variant="secondary" size="lg" shape="rounded" onClick={onReject}>
          {rejectLabel ?? labels.rejectAll}
        </Button>
        <Button variant="primary" size="lg" shape="rounded" onClick={onAccept}>
          {acceptLabel ?? labels.acceptAll}
        </Button>
      </div>
    </section>
  )
}
