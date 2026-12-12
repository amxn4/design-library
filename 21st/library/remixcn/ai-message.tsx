// RemixCN AI Message: https://remixcn.com/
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
import type { ButtonProps } from '#remixcn/ui/button.tsx'
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from '#remixcn/ui/code-block.tsx'
import type { CodeBlockCopyButtonProps } from '#remixcn/ui/code-block.tsx'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '#remixcn/ui/input-group.tsx'
import { Message, MessageContent, MessageFooter } from '#remixcn/ui/message.tsx'
import { Tooltip, TooltipContent, tooltipTrigger } from '#remixcn/ui/tooltip.tsx'

/** Who wrote the message: the person, or the agent that replies. */
export type AiMessageRole = 'user' | 'assistant'

/** The person's rating of a reply. */
export type AiMessageRating = 'up' | 'down'

/** The words of the actions. Translate them, or name them for your app. */
export interface AiMessageLabels {
  copy: string
  copied: string
  copyFailed: string
  edit: string
  retry: string
  goodResponse: string
  badResponse: string
  /** The title of a fenced code block in the text that names no language. */
  code: string
  copyCode: string
}

export const aiMessageLabels: AiMessageLabels = {
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: "Couldn't copy",
  edit: 'Edit',
  retry: 'Retry',
  goodResponse: 'Good response',
  badResponse: 'Bad response',
  code: 'Code',
  copyCode: 'Copy code',
}

/** What the edit callback gets: the message and its text, to put back in your field. */
export interface AiMessageEdit {
  messageId: string
  text: string
}

export interface AiMessageProps {
  /** The message's id, such as the AI SDK's message.id. Callbacks get it back. Key each message by it. */
  messageId: string
  /** The person's message renders as a Bubble at the end, the agent's reply as text at the start. */
  from: AiMessageRole
  /**
   * The message as plain text. Copy copies it, and without children it is
   * what shows: as escaped text, with fenced code in a Code Block.
   */
  text: string
  /** Content you render yourself, such as Markdown. It takes the place of the text. */
  children?: RemixNode
  /** Whether the reply is still arriving. Its body is aria-busy, and rating and retry wait until it ends. */
  streaming?: boolean
  /**
   * The reply's rating, for a rating you hold, which the rating buttons
   * show while you pass onRate. Leave it out and the message keeps the
   * person's rating itself; null means none.
   */
  rating?: AiMessageRating | null
  /** Shows Good response and Bad response on a reply. Called with the new rating, or null when one is pressed again. */
  onRate?: (rating: AiMessageRating | null, messageId: string) => void
  /** Shows Retry on a reply. Called with the message's id, such as for the AI SDK's regenerate. */
  onRetry?: (messageId: string) => void
  /** Holds Retry, focusable, such as while another reply of the thread streams. */
  retryDisabled?: boolean
  /** Shows Edit on the person's message. Called with its id and text, to put back in your field. */
  onEdit?: (edit: AiMessageEdit) => void
  /** Whether to show Copy. Defaults to true. */
  copy?: boolean
  /** More actions after the built-in ones, such as AiMessageAction buttons. */
  actions?: RemixNode
  labels?: Partial<AiMessageLabels>
  /** Mixins for the Message. */
  mix?: MixValue
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`

/** A piece of a message's text: a paragraph, or fenced code that may still be open while it streams. */
export type AiMessageBlock =
  { kind: 'text'; text: string } | { kind: 'code'; code: string; language?: string; closed: boolean }

const openingFence = /^ {0,3}(`{3,}|~{3,})[ \t]*([^`\s]*)[^`]*$/

function closesFence(line: string, fence: string) {
  let match = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(line)
  return match !== null && match[1]?.[0] === fence[0] && (match[1]?.length ?? 0) >= fence.length
}

/**
 * Splits plain text into paragraphs, at blank lines, and fenced code blocks,
 * as Markdown fences them with ``` or ~~~. A fence that hasn't closed yet,
 * such as while a reply streams, runs to the end of the text. Nothing else in
 * the text is read as Markdown.
 */
export function splitMessageText(text: string): AiMessageBlock[] {
  let blocks: AiMessageBlock[] = []
  let paragraph: string[] = []
  let fence: { marker: string; language?: string; lines: string[] } | undefined

  let flush = () => {
    let joined = paragraph.join('\n').trim()
    if (joined !== '') blocks.push({ kind: 'text', text: joined })
    paragraph = []
  }

  for (let line of text.replace(/\r\n?/g, '\n').split('\n')) {
    if (fence) {
      if (closesFence(line, fence.marker)) {
        blocks.push({ kind: 'code', code: fence.lines.join('\n'), language: fence.language, closed: true })
        fence = undefined
      } else {
        fence.lines.push(line)
      }
      continue
    }
    let opening = openingFence.exec(line)
    if (opening?.[1]) {
      flush()
      fence = { marker: opening[1], language: opening[2] || undefined, lines: [] }
    } else if (line.trim() === '') {
      flush()
    } else {
      paragraph.push(line)
    }
  }

  flush()
  if (fence) blocks.push({ kind: 'code', code: fence.lines.join('\n'), language: fence.language, closed: false })
  return blocks
}

const textStyles = css({ margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' })

/**
 * Code Block's copy button for text that grows. It copies value as it is
 * when pressed, and its "Copied" or "Couldn't copy" stays for that press,
 * also when a streaming chunk changes value meanwhile, until resetKey
 * changes. Code Block's own button clears its status whenever value
 * changes, which would erase it before anyone sees or hears it. It's
 * disabled until it runs in the browser.
 */
export function AiMessageCopyButton(handle: Handle<CodeBlockCopyButtonProps>) {
  return () => <CodeBlockCopyButton {...handle.props} resetKey={handle.props.resetKey ?? 0} />
}

export interface AiMessageTextProps {
  text: string
  labels?: Partial<AiMessageLabels>
}

/**
 * Renders plain text as paragraphs and fenced code in Code Blocks with a
 * copy button. Every character renders as text, so HTML in the text shows
 * as it was written. Each block keeps its place while the text grows, so a
 * streaming reply doesn't replace what is already on the screen.
 */
export function AiMessageText(handle: Handle<AiMessageTextProps>) {
  return () => {
    let words = { ...aiMessageLabels, ...handle.props.labels }

    return splitMessageText(handle.props.text).map((block, index) =>
      block.kind === 'text' ? (
        <p key={index} data-slot="ai-message-text" mix={textStyles}>
          {block.text}
        </p>
      ) : (
        <CodeBlock key={index} data-slot="ai-message-code" data-language={block.language}>
          <CodeBlockHeader>
            <CodeBlockTitle>{block.language ?? words.code}</CodeBlockTitle>
            <CodeBlockActions>
              <AiMessageCopyButton
                value={block.code}
                aria-label={words.copyCode}
                copiedLabel={words.copied}
                failedLabel={words.copyFailed}
              />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent>{block.code}</CodeBlockContent>
        </CodeBlock>
      ),
    )
  }
}

/** Two arrows in a circle, for running the turn again. */
export function RetryIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9" />
      <path d="M4.5 4.5V9H9" />
    </Icon>
  )
}

export function PencilIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4L16.5 4.5Z" />
      <path d="m14.5 6.5 3 3" />
    </Icon>
  )
}

export function ThumbsUpIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M7.5 10.5v9h-3v-9h3Z" />
      <path d="M7.5 10.5 11 4a2.2 2.2 0 0 1 3 2.5l-.8 3.5h5a2 2 0 0 1 2 2.4l-1.2 5.5a2 2 0 0 1-2 1.6H7.5" />
    </Icon>
  )
}

export function ThumbsDownIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M16.5 13.5v-9h3v9h-3Z" />
      <path d="M16.5 13.5 13 20a2.2 2.2 0 0 1-3-2.5l.8-3.5h-5a2 2 0 0 1-2-2.4L5 6.1a2 2 0 0 1 2-1.6h9.5" />
    </Icon>
  )
}

export interface AiMessageActionProps extends Omit<ButtonProps, 'aria-label'> {
  /** The action's name. The button reads it, and the tooltip shows it. */
  label: string
}

const pressedStyles = css({ '&[aria-pressed="true"] svg': { fill: 'currentColor' } })

/**
 * An action under a message: a ghost icon Button named by its label, with
 * a tooltip that shows the label on hover and keyboard focus.
 */
export function AiMessageAction(handle: Handle<AiMessageActionProps>) {
  return () => {
    let { label, variant = 'ghost', size = 'icon-sm', mix, children, ...props } = handle.props

    return (
      <Tooltip>
        <Button
          {...props}
          variant={variant}
          size={size}
          aria-label={label}
          mix={[pressedStyles, mix, tooltipTrigger({ describe: false })]}
        >
          {children}
        </Button>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    )
  }
}

const bodyStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: space(3),
  minWidth: 0,
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
  '& > :where(p, ul, ol)': { margin: 0 },
})
const bubbleTextStyles = css({ whiteSpace: 'pre-wrap' })
const contentStyles = css({ gap: space(2) })
const replyFooterStyles = css({ paddingInline: 0, gap: space(0.5) })
const userFooterStyles = css({ gap: space(0.5) })

/**
 * One turn of a conversation. The person's message is a muted Bubble at the
 * end, the agent's reply is text at the start, and the actions sit under
 * each: Copy, Edit on the person's message, and Good response, Bad
 * response and Retry on a reply. An action shows when you pass its callback.
 *
 * It reads its props on every render, so a new streaming chunk keeps the
 * message, its rating and the focus on its actions. Render it inside your
 * client entry, where it can call you back.
 */
export function AiMessage(handle: Handle<AiMessageProps>) {
  // The rating given here, while its owner holds none.
  let ownRating: AiMessageRating | null = null
  let ratedId: string | undefined
  // Counts the retries, so Copy's feedback belongs to one reply.
  let replies = 0
  // Tasks run only in the browser, after the first commit.
  let running = false

  function currentRating() {
    let { rating, messageId } = handle.props
    if (rating !== undefined) return rating
    return ratedId === messageId ? ownRating : null
  }

  function rate(value: AiMessageRating) {
    let { messageId, streaming, onRate } = handle.props
    if (streaming) return
    let next = currentRating() === value ? null : value
    ownRating = next
    ratedId = messageId
    onRate?.(next, messageId)
    void handle.update()
  }

  function retry() {
    let { messageId, streaming, retryDisabled, onRetry } = handle.props
    if (streaming || retryDisabled) return
    // A new reply starts without a rating, or feedback from copying the last one.
    ownRating = null
    replies++
    onRetry?.(messageId)
    void handle.update()
  }

  return () => {
    let {
      messageId,
      from,
      text,
      children,
      streaming = false,
      onRate,
      onRetry,
      retryDisabled = false,
      onEdit,
      copy = true,
      actions,
      labels,
      mix,
    } = handle.props
    let words = { ...aiMessageLabels, ...labels }
    let user = from === 'user'
    // Until it runs in the browser, an action can't call you back: it's disabled natively.
    let waiting = streaming || !running

    if (!running) {
      handle.queueTask(() => {
        running = true
        void handle.update()
      })
    }
    let rated = currentRating()
    let showRating = !user && onRate !== undefined
    let showRetry = !user && onRetry !== undefined
    let showEdit = user && onEdit !== undefined
    let hasFooter = copy || showRating || showRetry || showEdit || actions !== undefined

    return (
      <Message
        align={user ? 'end' : 'start'}
        data-from={from}
        data-streaming={streaming ? '' : undefined}
        data-message-id={messageId}
        mix={mix}
      >
        <MessageContent mix={contentStyles}>
          {user ? (
            <Bubble align="end" variant="muted">
              <BubbleContent mix={bubbleTextStyles} aria-busy={streaming ? 'true' : undefined}>
                {children ?? text}
              </BubbleContent>
            </Bubble>
          ) : (
            <div data-slot="ai-message-body" aria-busy={streaming ? 'true' : undefined} mix={bodyStyles}>
              {children ?? <AiMessageText text={text} labels={labels} />}
            </div>
          )}
          {hasFooter ? (
            <MessageFooter mix={user ? userFooterStyles : replyFooterStyles}>
              {copy ? (
                <Tooltip>
                  <AiMessageCopyButton
                    value={text}
                    resetKey={replies}
                    size="icon-sm"
                    aria-label={words.copy}
                    copiedLabel={words.copied}
                    failedLabel={words.copyFailed}
                    mix={tooltipTrigger({ describe: false })}
                  />
                  <TooltipContent>{words.copy}</TooltipContent>
                </Tooltip>
              ) : null}
              {showEdit ? (
                <AiMessageAction
                  label={words.edit}
                  disabled={!running}
                  mix={on('click', () => onEdit?.({ messageId, text }))}
                >
                  <PencilIcon />
                </AiMessageAction>
              ) : null}
              {showRating ? (
                <AiMessageAction
                  label={words.goodResponse}
                  aria-pressed={rated === 'up' ? 'true' : 'false'}
                  disabled={waiting}
                  focusableWhenDisabled
                  mix={on('click', () => rate('up'))}
                >
                  <ThumbsUpIcon />
                </AiMessageAction>
              ) : null}
              {showRating ? (
                <AiMessageAction
                  label={words.badResponse}
                  aria-pressed={rated === 'down' ? 'true' : 'false'}
                  disabled={waiting}
                  focusableWhenDisabled
                  mix={on('click', () => rate('down'))}
                >
                  <ThumbsDownIcon />
                </AiMessageAction>
              ) : null}
              {showRetry ? (
                <AiMessageAction
                  label={words.retry}
                  disabled={waiting || retryDisabled}
                  focusableWhenDisabled
                  mix={on('click', retry)}
                >
                  <RetryIcon />
                </AiMessageAction>
              ) : null}
              {actions}
            </MessageFooter>
          ) : null}
        </MessageContent>
      </Message>
    )
  }
}

// The examples handle events, so each is a client entry with no props. The
// demo keeps every message, action and reply in its own state and passes
// them down, as an app does with the AI SDK's useChat.

const threadStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: space(8),
  width: '100%',
  maxWidth: '28rem',
  minWidth: 0,
})
const formStyles = css({ margin: 0 })
const promptStyles = css({ padding: space(3) })
const sendStyles = css({ marginInlineStart: 'auto', borderRadius: '9999px' })
const visuallyHiddenStyles = css(visuallyHidden)

const settingsQuestion = 'How do I add a settings dialog? It should open from the gear icon in the header.'
const settingsReply = `Install Dialog, then open it from the gear button in site-header.tsx.

\`\`\`bash
npx shadcn@latest add @remixcn/dialog
\`\`\`

Wrap the button in a <DialogTrigger> and put the settings form in <DialogContent>. Focus moves into the dialog when it opens, and Esc closes it.`
const otherReply = `This demo only knows one answer, so here it is again for your question.

${settingsReply}`

export function ArrowUpIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
    </Icon>
  )
}

/**
 * A turn played from a script: the reply streams in, word by word, as plain
 * text with its code in a Code Block. Copy, the ratings and Retry act on the
 * reply, Edit puts the question back in the field, and sending it asks again.
 */
export const AiMessageDemo = clientEntry(import.meta.url, function AiMessageDemo(handle: Handle) {
  let turn = 1
  let question = settingsQuestion
  let answer = settingsReply
  let reply = settingsReply
  let streaming = false
  let rating: AiMessageRating | null = null
  let canSend = false
  let timer: ReturnType<typeof setInterval> | undefined
  let field: HTMLTextAreaElement | undefined
  let promptId = `${handle.id}-prompt`

  function stop() {
    clearInterval(timer)
    timer = undefined
  }
  handle.signal.addEventListener('abort', stop)

  function stream() {
    stop()
    // Each chunk ends after a word or a line break, as a model sends them.
    let chunks = answer.match(/\S+\s*|\s+/g) ?? []
    let sent = 0
    reply = ''
    rating = null
    streaming = true
    void handle.update()
    timer = setInterval(() => {
      reply += chunks.slice(sent, sent + 3).join('')
      sent += 3
      if (sent >= chunks.length) {
        stop()
        streaming = false
      }
      void handle.update()
    }, 60)
  }

  function send(event: Event) {
    event.preventDefault()
    let text = field?.value.trim() ?? ''
    if (text === '' || streaming) return
    if (field) field.value = ''
    canSend = false
    turn++
    question = text
    answer = text === settingsQuestion ? settingsReply : otherReply
    stream()
  }

  return () => (
    <div mix={threadStyles}>
      <AiMessage
        key={`question-${turn}`}
        messageId={`question-${turn}`}
        from="user"
        text={question}
        onEdit={({ text }) => {
          if (!field) return
          field.value = text
          canSend = true
          void handle.update()
          field.focus()
          field.setSelectionRange(text.length, text.length)
        }}
      />
      <AiMessage
        key={`reply-${turn}`}
        messageId={`reply-${turn}`}
        from="assistant"
        text={reply}
        streaming={streaming}
        rating={rating}
        onRate={(next) => {
          rating = next
          void handle.update()
        }}
        onRetry={stream}
      />
      <form aria-label="Ask the agent" mix={[formStyles, on<HTMLFormElement, 'submit'>('submit', send)]}>
        <InputGroup>
          <label for={promptId} mix={visuallyHiddenStyles}>
            Message
          </label>
          <InputGroupTextarea
            id={promptId}
            name="prompt"
            rows={2}
            placeholder="Ask the agent to change your code…"
            mix={[
              promptStyles,
              ref<HTMLTextAreaElement>((node, signal) => {
                field = node
                signal.addEventListener('abort', () => {
                  if (field === node) field = undefined
                })
              }),
              on('input', (event) => {
                let next = event.currentTarget.value.trim() !== ''
                if (next === canSend) return
                canSend = next
                void handle.update()
              }),
              on('keydown', (event) => {
                if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }),
            ]}
          />
          <InputGroupAddon align="block-end">
            <InputGroupButton
              type="submit"
              size="icon-sm"
              variant="default"
              aria-label="Send"
              disabled={!canSend || streaming}
              focusableWhenDisabled
              mix={sendStyles}
            >
              <ArrowUpIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  )
})

const customStyles = css({
  '& code': {
    paddingInline: space(1),
    borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--muted)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.875em',
    overflowWrap: 'anywhere',
  },
  '& ul': { paddingInlineStart: space(5) },
})

const releaseQuestion = 'What changed in the 2.4 release?'
const releaseReply = `Release 2.4 adds three things:
- Invoices can be paid in parts.
- The export runs in the background.
- Reminders go out at 09:00 in the customer's time zone.

Run bun run migrate before you deploy it.`

/**
 * A reply you render yourself, such as from Markdown: the children take the
 * place of the text, and Copy still copies the plain text.
 */
export const AiMessageCustomContent = clientEntry(import.meta.url, function AiMessageCustomContent(handle: Handle) {
  let rating: AiMessageRating | null = 'up'

  return () => (
    <div mix={threadStyles}>
      <AiMessage messageId="release-question" from="user" text={releaseQuestion} />
      <AiMessage
        messageId="release-reply"
        from="assistant"
        text={releaseReply}
        rating={rating}
        onRate={(next) => {
          rating = next
          void handle.update()
        }}
        mix={customStyles}
      >
        <p>
          Release <strong>2.4</strong> adds three things:
        </p>
        <ul>
          <li>Invoices can be paid in parts.</li>
          <li>The export runs in the background.</li>
          <li>Reminders go out at 09:00 in the customer's time zone.</li>
        </ul>
        <p>
          Run <code>bun run migrate</code> before you deploy it.
        </p>
      </AiMessage>
    </div>
  )
})
