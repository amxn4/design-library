'use client'

import * as React from 'react'
import { Check, Clock, Copy, DoubleCheck, Link, ThumbsDown, ThumbsUp } from 'iconoir-react'
import { cn } from '@/lib/utils'
import { Button } from '@/registry/satin/ui/button'
import { useSatinLabels } from '@/registry/satin/ui/labels'
import { Tooltip } from '@/registry/satin/ui/tooltip'

/**
 * MessageActions, 1:1 with uiKit `_chat/answerActions` (901:20164): the row under an assistant
 * reply. Delivery status (16px icon in a 24px box) and time in text/muted medium 13, then like,
 * dislike and copy as 24px tertiary icon buttons 2px apart, then Share (tertiary xs with a
 * label). Groups sit 8px apart with 1 × 12 border/default dividers between them.
 *
 * Feedback: a clicked thumb stays pressed (border/input fill, icon text/subtle) until the other
 * one is clicked or it is clicked again; `feedback` sets it, `onFeedback` reports it.
 *
 * The three icon buttons carry a Tooltip with their name ("Good response", "Bad response",
 * "Copy"). Copy confirms itself: for 1.5 s its icon turns to a check and its tooltip stays open
 * saying "Copied", which screen readers hear too. Share has a visible label, so no tooltip.
 * The status and time show only when there is a `timestamp`.
 */
export type MessageFeedback = 'like' | 'dislike' | null

export interface MessageActionsProps extends React.ComponentProps<'div'> {
  /** "20 minutes ago". Leave it out to drop the status and time. */
  timestamp?: string
  status?: 'sending' | 'delivered'
  /** The pressed thumb. Pass it with onFeedback to control it, or once to start from it. */
  feedback?: MessageFeedback
  showShare?: boolean
  onFeedback?: (value: MessageFeedback) => void
  onCopy?: () => void
  onShare?: () => void
}

const divider = <span aria-hidden className="sa:h-3 sa:w-(--sa-border-width-default) sa:shrink-0 sa:rounded-full sa:bg-border-default" />

export function MessageActions({
  timestamp,
  status = 'delivered',
  feedback: feedbackProp = null,
  showShare = true,
  onFeedback,
  onCopy,
  onShare,
  className,
  ...props
}: MessageActionsProps) {
  const labels = useSatinLabels()
  const [feedback, setFeedback] = React.useState<MessageFeedback>(feedbackProp)
  React.useEffect(() => setFeedback(feedbackProp), [feedbackProp])

  const toggle = (value: 'like' | 'dislike') => {
    const next = feedback === value ? null : value
    setFeedback(next)
    onFeedback?.(next)
  }

  const thumb = 'sa:aria-pressed:bg-bg-pressed sa:aria-pressed:[&_svg]:text-text-subtle'

  // "Copied" for 1.5 s after a copy: the icon turns to a check and the tooltip stays open.
  const [copied, setCopied] = React.useState(false)
  const copyTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(copyTimer.current), [])
  const copy = () => {
    onCopy?.()
    setCopied(true)
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div data-slot="message-actions" className={cn('sa:flex sa:items-center sa:gap-2', className)} {...props}>
      {timestamp && (
        <>
          <span className="sa:flex sa:items-center sa:gap-0.5">
            <span className="sa:flex sa:size-6 sa:items-center sa:justify-center sa:text-text-muted">
              {status === 'sending' ? (
                <Clock aria-hidden className="sa:size-icon-size sa:[stroke-width:1.875]" />
              ) : (
                <DoubleCheck aria-hidden className="sa:size-icon-size sa:[stroke-width:1.875]" />
              )}
              <span className="sa:sr-only">{status === 'sending' ? labels.sending : labels.delivered}</span>
            </span>
            <span className="sa:text-sm sa:font-medium sa:whitespace-nowrap sa:text-text-muted">{timestamp}</span>
          </span>
          {divider}
        </>
      )}
      <span className="sa:flex sa:items-center sa:gap-0.5">
        <Tooltip label={labels.goodResponse}>
          <Button
            variant="tertiary"
            size="xs"
            iconOnly
            aria-label={labels.goodResponse}
            aria-pressed={feedback === 'like'}
            onClick={() => toggle('like')}
            className={thumb}
          >
            <ThumbsUp />
          </Button>
        </Tooltip>
        <Tooltip label={labels.badResponse}>
          <Button
            variant="tertiary"
            size="xs"
            iconOnly
            aria-label={labels.badResponse}
            aria-pressed={feedback === 'dislike'}
            onClick={() => toggle('dislike')}
            className={thumb}
          >
            <ThumbsDown />
          </Button>
        </Tooltip>
        <Tooltip label={copied ? labels.copied : labels.copy} open={copied || undefined}>
          <Button variant="tertiary" size="xs" iconOnly aria-label={labels.copy} onClick={copy}>
            {copied ? <Check /> : <Copy />}
          </Button>
        </Tooltip>
        <span aria-live="polite" className="sa:sr-only">
          {copied ? labels.copied : ''}
        </span>
      </span>
      {showShare && (
        <>
          {divider}
          <Button variant="tertiary" size="xs" onClick={onShare}>
            <Link />
            {labels.share}
          </Button>
        </>
      )}
    </div>
  )
}
