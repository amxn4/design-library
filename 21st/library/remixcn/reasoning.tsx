// RemixCN Reasoning: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, Fragment, on } from 'remix/component'
import type { Handle, Props, RemixNode } from 'remix/component'

import { CircleCheckIcon } from '#remixcn/lib/icons.tsx'
import { Button } from '#remixcn/ui/button.tsx'
import { collapsibleChangeType } from '#remixcn/ui/collapsible.tsx'
import { Spinner } from '#remixcn/ui/spinner.tsx'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '#remixcn/ui/trace.tsx'
import type { TraceCollapsibleContentProps, TraceCollapsibleTriggerProps } from '#remixcn/ui/trace.tsx'

// Reasoning is one row of a Trace: the model's thinking, which opens while
// it streams and closes once it's done. Put one Reasoning in a Trace for
// each reasoning part of a message. The parts run in the browser inside your
// client entry; before that, and on a page that only renders on the server,
// the row shows the state it starts in.

export interface ReasoningProps extends Props<'div'> {
  /** Whether the model is still thinking. The row opens while it is, unless the reader chose otherwise. */
  streaming?: boolean
  /** Whether the row is open, for a row the caller controls. It wins over the stream and the reader. */
  open?: boolean
  /** Whether the row starts open. Left out, it follows the stream until the reader opens or closes it. */
  defaultOpen?: boolean
  /** Called with the next state when the reader opens or closes the row. */
  onOpenChange?: (open: boolean) => void
  /** How long the model thought, in seconds, shown after the title once it's done. */
  duration?: number
}

export interface ReasoningTriggerProps extends TraceCollapsibleTriggerProps {}

export interface ReasoningContentProps extends TraceCollapsibleContentProps {}

interface ReasoningContext {
  streaming: boolean
  duration?: number
  /** False until there's text, so there's nothing to open before the model has written anything. */
  collapsible: boolean
}

type PartElement = { type: unknown; props: { children?: RemixNode } }

function isElement(node: RemixNode): node is RemixNode & PartElement {
  return typeof node === 'object' && node !== null && !Array.isArray(node) && 'type' in node
}

// Elements that show something of their own without children, such as an image.
const shownWithoutChildren = new Set([
  'img',
  'svg',
  'video',
  'audio',
  'canvas',
  'iframe',
  'embed',
  'object',
  'input',
  'select',
  'textarea',
  'hr',
])

// Text counts as content, and so does an element that shows something of its
// own, such as a bare image, and a component, whose text is unknown until it
// renders. Empty strings, arrays, fragments and empty wrappers don't.
function hasContent(node: RemixNode): boolean {
  if (Array.isArray(node)) return node.some(hasContent)
  if (typeof node === 'string') return node.trim() !== ''
  if (typeof node === 'number') return true
  if (node == null || typeof node === 'boolean') return false
  if (isElement(node) && typeof node.type === 'string' && shownWithoutChildren.has(node.type)) return true
  if (isElement(node) && (typeof node.type === 'string' || node.type === Fragment)) {
    return hasContent(node.props.children)
  }
  return true
}

// The ReasoningContent among the row's children, also inside arrays and fragments.
function findContent(node: RemixNode): PartElement | undefined {
  if (Array.isArray(node)) {
    for (let child of node) {
      let found = findContent(child)
      if (found) return found
    }
    return undefined
  }
  if (!isElement(node)) return undefined
  if (node.type === ReasoningContent) return node
  return node.type === Fragment ? findContent(node.props.children) : undefined
}

/** Formats seconds as "5s" or "1m 4s". */
export function formatReasoningDuration(seconds: number): string {
  let whole = Math.max(0, Math.round(seconds))
  let minutes = Math.floor(whole / 60)
  return minutes > 0 ? `${minutes}m ${whole % 60}s` : `${whole}s`
}

const rowRule = css({ display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0 })
const textRule = css({ whiteSpace: 'pre-wrap' })

/**
 * The row. It's a plain line until its content has text, then a
 * collapsible row. It opens while it streams and closes when the stream
 * ends. Once the reader opens or closes it, their choice wins until the
 * next stream starts, so new text never undoes it.
 */
export function Reasoning(handle: Handle<ReasoningProps, ReasoningContext>) {
  // The reader's choice, or the caller's default, over the stream's.
  let choice = handle.props.defaultOpen
  let streaming = handle.props.streaming ?? false

  function change(next: boolean) {
    handle.props.onOpenChange?.(next)
    if (handle.props.open !== undefined) return
    choice = next
    void handle.update()
  }

  return () => {
    let {
      streaming: nowStreaming = false,
      open,
      defaultOpen: _defaultOpen,
      onOpenChange: _onOpenChange,
      duration,
      children,
      mix,
      ...props
    } = handle.props
    // A new stream starts with the row following it again.
    if (nowStreaming && !streaming) choice = undefined
    streaming = nowStreaming

    let content = findContent(children)
    let collapsible = content === undefined || hasContent(content.props.children)
    handle.context.set({ streaming, duration, collapsible })

    if (!collapsible) {
      return (
        <div data-slot="reasoning" {...props} data-streaming={streaming ? '' : undefined} mix={[rowRule, mix]}>
          {children}
        </div>
      )
    }

    return (
      <TraceCollapsible
        data-slot="reasoning"
        {...props}
        data-streaming={streaming ? '' : undefined}
        open={open ?? choice ?? streaming}
        mix={[
          // The caller's handlers run first, so they can cancel the change.
          mix,
          on<HTMLDivElement, typeof collapsibleChangeType>(collapsibleChangeType, (event) => {
            // A nested row's change bubbles through this one.
            if (event.target !== event.currentTarget) return
            // Listeners around the row see the change after this one and may
            // still cancel it, so it applies once the dispatch is over.
            queueMicrotask(() => {
              if (!event.defaultPrevented) change(event.open)
            })
          }),
        ]}
      >
        {children}
      </TraceCollapsible>
    )
  }
}

/**
 * The row's line: "Thinking" with a spinner while it streams, then
 * "Thought" with the duration. Children replace the title. It's the
 * button that opens the row once there is text.
 */
export function ReasoningTrigger(handle: Handle<ReasoningTriggerProps>) {
  return () => {
    let reasoning = handle.context.get(Reasoning) as ReasoningContext | undefined
    let streaming = reasoning?.streaming ?? false
    let duration = reasoning?.duration
    let { children, ...props } = handle.props
    let title = children ?? (streaming ? 'Thinking' : 'Thought')

    let line = (
      <TraceLine status={streaming ? 'running' : undefined}>
        <TraceIcon>{streaming ? <Spinner decorative /> : <CircleCheckIcon />}</TraceIcon>
        <TraceTitle>{title}</TraceTitle>
        {!streaming && duration !== undefined ? (
          <TraceDescription>{formatReasoningDuration(duration)}</TraceDescription>
        ) : null}
      </TraceLine>
    )
    if (reasoning && !reasoning.collapsible) return line

    return (
      <TraceCollapsibleTrigger data-slot="reasoning-trigger" {...props}>
        {line}
      </TraceCollapsibleTrigger>
    )
  }
}

/** The text, as it streams in. Line breaks stay. It renders nothing until there's text. */
export function ReasoningContent(handle: Handle<ReasoningContentProps>) {
  return () => {
    let reasoning = handle.context.get(Reasoning) as ReasoningContext | undefined
    if (reasoning && !reasoning.collapsible) return null
    let { mix, ...props } = handle.props

    return <TraceCollapsibleContent data-slot="reasoning-content" {...props} mix={[textRule, mix]} />
  }
}

// Examples. Each one is a client entry with plain seed props, so the
// server renders readable HTML and the browser runs the row's toggle.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const widthStyles = css({ width: '100%', maxWidth: '24rem' })
const demoStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: space(4),
  width: '100%',
  maxWidth: '24rem',
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
  '& p': { margin: 0 },
})
const questionStyles = css({ color: 'var(--muted-foreground)' })

export interface ReasoningPreviewProps {
  /** The reasoning text so far. */
  text: string
  streaming?: boolean
  duration?: number
  defaultOpen?: boolean
}

/** One reasoning row in a Trace, from plain seed props. */
export const ReasoningPreview = clientEntry(
  import.meta.url,
  function ReasoningPreview(handle: Handle<ReasoningPreviewProps>) {
    return () => {
      let { text, streaming, duration, defaultOpen } = handle.props

      return (
        <Trace mix={widthStyles}>
          <Reasoning streaming={streaming} duration={duration} defaultOpen={defaultOpen}>
            <ReasoningTrigger />
            <ReasoningContent>{text}</ReasoningContent>
          </Reasoning>
        </Trace>
      )
    }
  },
)

const finishedText =
  'The build log has three phases. Install takes 38s and compile takes 52s, both normal for this repo.\n\nImage optimization takes 3m 50s. It reruns on every deploy because its cache key includes the commit hash, so the cache never hits.'

/** Finished and open: the reader can close it. */
export function ReasoningFinished() {
  return () => <ReasoningPreview text={finishedText} duration={12} defaultOpen />
}

/** Finished and closed, as a row is once its stream ends. */
export function ReasoningCollapsed() {
  return () => <ReasoningPreview text={finishedText} duration={12} />
}

/** Still thinking: open while the text streams in. */
export function ReasoningInProgress() {
  return () => <ReasoningPreview text="The build log has three phases. Install takes 38s and" streaming />
}

/** Thinking with no text yet: a line, with nothing to open. */
export function ReasoningEmpty() {
  return () => <ReasoningPreview text="" streaming />
}

const demoQuestion = 'Why is the checkout deploy so slow?'
const demoText = finishedText.replace(/\n\n/, '\n\nI should check what the cache key is built from.\n\n')
const demoAnswer =
  'Image optimization is the bottleneck. Key its cache on the lockfile and the image directory instead of the commit hash.'

/**
 * A streamed answer, played from a script: the reasoning opens while it
 * streams and closes when it's done, unless you opened or closed it. Run
 * plays it again.
 */
export const ReasoningDemo = clientEntry(import.meta.url, function ReasoningDemo(handle: Handle) {
  let words = demoText.split(/(?<=\s)/)
  let phase: 'idle' | 'thinking' | 'answered' = 'idle'
  let shown = 0
  let timer: ReturnType<typeof setInterval> | undefined
  handle.signal.addEventListener('abort', () => clearInterval(timer))

  function run() {
    clearInterval(timer)
    phase = 'thinking'
    shown = 0
    void handle.update()
    timer = setInterval(() => {
      if (shown < words.length) shown++
      else {
        clearInterval(timer)
        phase = 'answered'
      }
      void handle.update()
    }, 60)
  }

  return () => (
    <div mix={demoStyles}>
      {phase === 'idle' ? null : <p mix={questionStyles}>{demoQuestion}</p>}
      {phase === 'idle' ? null : (
        <Trace mix={widthStyles}>
          <Reasoning streaming={phase === 'thinking'} duration={phase === 'answered' ? 5 : undefined}>
            <ReasoningTrigger />
            <ReasoningContent>{words.slice(0, shown).join('')}</ReasoningContent>
          </Reasoning>
        </Trace>
      )}
      {phase === 'answered' ? <p>{demoAnswer}</p> : null}
      <Button variant="outline" size="sm" disabled={phase === 'thinking'} focusableWhenDisabled mix={on('click', run)}>
        {phase === 'idle' ? 'Run' : 'Run again'}
      </Button>
    </div>
  )
})
