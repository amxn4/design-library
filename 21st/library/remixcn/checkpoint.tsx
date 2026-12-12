// RemixCN Checkpoint: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle, MixValue, RemixNode } from 'remix/component'

import { Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { visuallyHidden } from '#remixcn/lib/styles.ts'
import { Bubble, BubbleContent } from '#remixcn/ui/bubble.tsx'
import { Button } from '#remixcn/ui/button.tsx'
import { Marker, MarkerContent, MarkerIcon } from '#remixcn/ui/marker.tsx'
import { Message, MessageContent } from '#remixcn/ui/message.tsx'

/** The words of a checkpoint. Translate them, or name the action for your app. */
export interface CheckpointLabels {
  /** The button's visible text. */
  restore: string
  /** The button's name, which tells it apart from the other checkpoints. */
  restoreTo: (label: string) => string
  /** What a screen reader hears once this checkpoint restored the conversation. */
  restored: (label: string) => string
}

export const checkpointLabels: CheckpointLabels = {
  restore: 'Restore',
  restoreTo: (label) => `Restore to ${label}`,
  restored: (label) => `Restored to ${label}`,
}

export interface CheckpointProps {
  /** The turn the checkpoint follows, such as the AI SDK's message.id. onRestore gets it back. */
  messageId: string
  /** What the conversation had reached here, such as "Button renamed". */
  label: string
  /** Shows Restore. Called with the message's id: keep that turn and drop every message after it. */
  onRestore?: (messageId: string) => void
  /**
   * Whether there is anything to restore. Defaults to true. Set it to false
   * for the latest turn, which nothing follows: Restore then hides. Restore
   * shows only while you pass onRestore too.
   */
  canRestore?: boolean
  /** The icon before the label. Defaults to a bookmark. */
  icon?: RemixNode
  labels?: Partial<CheckpointLabels>
  /** Mixins for the Marker. */
  mix?: MixValue
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const contentStyles = css({
  display: 'inline-flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'center',
  gap: space(2),
})
const hiddenStyles = css(visuallyHidden)
const markerStyles = css({ '&:focus-visible': { outlineOffset: '4px' } })

/** A ribbon with a notch, for a point to come back to. */
export function BookmarkIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4-6.5 4v-16a1 1 0 0 1 1-1Z" />
    </Icon>
  )
}

/**
 * A point in the conversation to return to: a separator Marker after a turn,
 * with its label and a Restore button. Restore calls onRestore with the
 * turn's id; you keep that turn and drop the ones after it. The button is
 * named after the label, so a list of checkpoints reads apart.
 *
 * When Restore had focus and goes away, because nothing follows the turn
 * any more, focus moves to the checkpoint and a status says it restored. The
 * button stays disabled until it runs in the browser inside your client
 * entry, so server HTML never shows a button that does nothing.
 */
export function Checkpoint(handle: Handle<CheckpointProps>) {
  // Tasks run only in the browser, after the first commit.
  let running = false
  // The message this checkpoint restored last, until something follows it again.
  let restoredId: string | undefined
  let marker: HTMLElement | undefined
  let button: HTMLElement | undefined

  function restore() {
    let { messageId, onRestore } = handle.props
    let focused = button !== undefined && button === document.activeElement
    restoredId = messageId
    onRestore?.(messageId)
    void handle.update().then(() => {
      if (focused && marker?.isConnected && !button?.isConnected) marker.focus()
    })
  }

  return () => {
    let { messageId, label, onRestore, canRestore = true, icon, labels, mix } = handle.props
    let words = { ...checkpointLabels, ...labels }
    // Only a callback can restore, so Restore never shows without one.
    let restorable = canRestore && onRestore !== undefined
    if (restorable || restoredId !== messageId) restoredId = undefined

    if (!running) {
      handle.queueTask(() => {
        running = true
        void handle.update()
      })
    }

    return (
      <Marker
        variant="separator"
        data-slot="checkpoint"
        data-message-id={messageId}
        tabIndex={-1}
        mix={[
          markerStyles,
          mix,
          ref<HTMLDivElement>((node, signal) => {
            marker = node
            signal.addEventListener('abort', () => {
              if (marker === node) marker = undefined
            })
          }),
        ]}
      >
        <MarkerContent mix={contentStyles}>
          <MarkerIcon>{icon ?? <BookmarkIcon />}</MarkerIcon>
          {label}
          {restorable ? (
            <Button
              size="xs"
              variant="outline"
              aria-label={words.restoreTo(label)}
              disabled={!running}
              mix={[
                on('click', restore),
                ref<HTMLButtonElement>((node, signal) => {
                  button = node
                  signal.addEventListener('abort', () => {
                    if (button === node) button = undefined
                  })
                }),
              ]}
            >
              {words.restore}
            </Button>
          ) : null}
          <span role="status" mix={hiddenStyles}>
            {restoredId === messageId ? words.restored(label) : ''}
          </span>
        </MarkerContent>
      </Marker>
    )
  }
}

// The example handles events, so it is a client entry with no props. It
// keeps its messages in its own state, as an app does with the AI SDK's
// useChat and setMessages.

interface DemoMessage {
  id: string
  from: 'user' | 'assistant'
  text: string
  checkpoint?: string
}

const script: DemoMessage[] = [
  { id: 'm1', from: 'user', text: 'Rename the button component to action.' },
  {
    id: 'm2',
    from: 'assistant',
    text: 'Renamed Button to Action in app/ui/button.tsx.',
    checkpoint: 'Button renamed',
  },
  { id: 'm3', from: 'user', text: 'Update the docs to match.' },
  { id: 'm4', from: 'assistant', text: 'Updated the Button page to say Action.', checkpoint: 'Docs updated' },
]

const demoStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: space(4),
  width: '100%',
  maxWidth: '24rem',
  minHeight: '18rem',
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
  '& p': { margin: 0 },
})
const continueStyles = css({ marginBlockStart: 'auto', alignSelf: 'flex-start' })

/**
 * A conversation played from a script, with a checkpoint after each reply.
 * Restore keeps that turn and drops every message after it; Continue sends
 * the next message of the script again, and its reply streams in. Continue
 * stays in place while it waits, so keyboard focus never falls to the page.
 */
export const CheckpointDemo = clientEntry(import.meta.url, function CheckpointDemo(handle: Handle) {
  let shown = script.length
  // How much of the last reply has arrived, while it streams.
  let streamed: number | undefined
  let timer: ReturnType<typeof setInterval> | undefined

  function stop() {
    clearInterval(timer)
    timer = undefined
    streamed = undefined
  }
  handle.signal.addEventListener('abort', stop)

  function restore(messageId: string) {
    let index = script.findIndex((message) => message.id === messageId)
    if (index === -1) return
    stop()
    shown = index + 1
    void handle.update()
  }

  function next() {
    if (streamed !== undefined || shown >= script.length) return
    // The next user message, and its reply.
    shown = Math.min(shown + 2, script.length)
    let reply = script[shown - 1]?.text ?? ''
    streamed = 0
    void handle.update()
    timer = setInterval(() => {
      streamed = (streamed ?? 0) + 4
      if (streamed >= reply.length) stop()
      void handle.update()
    }, 40)
  }

  return () => {
    let messages = script.slice(0, shown)
    let busy = streamed !== undefined

    return (
      <div mix={demoStyles}>
        {messages.map((message, index) => {
          let last = index === messages.length - 1
          let text = last && busy ? message.text.slice(0, streamed) : message.text
          return [
            message.from === 'user' ? (
              <Message key={message.id} align="end">
                <MessageContent>
                  <Bubble align="end" variant="muted">
                    <BubbleContent>{text}</BubbleContent>
                  </Bubble>
                </MessageContent>
              </Message>
            ) : (
              <Message key={message.id}>
                <MessageContent aria-busy={last && busy ? 'true' : undefined}>
                  <p>{text}</p>
                </MessageContent>
              </Message>
            ),
            message.checkpoint && !(last && busy) ? (
              <Checkpoint
                key={`${message.id}-checkpoint`}
                messageId={message.id}
                label={message.checkpoint}
                canRestore={!last}
                onRestore={restore}
              />
            ) : null,
          ]
        })}
        <Button
          variant="outline"
          size="sm"
          disabled={busy || shown >= script.length}
          focusableWhenDisabled
          mix={[continueStyles, on('click', next)]}
        >
          Continue
        </Button>
      </div>
    )
  }
})
