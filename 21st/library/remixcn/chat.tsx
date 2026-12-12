// RemixCN Chat: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle, MixValue, RemixNode } from 'remix/component'

import { ArrowDownIcon, Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { visuallyHidden } from '#remixcn/lib/styles.ts'
import { Attachment, AttachmentContent, AttachmentMedia, AttachmentTitle } from '#remixcn/ui/attachment.tsx'
import { Button } from '#remixcn/ui/button.tsx'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '#remixcn/ui/empty.tsx'
import { InputGroupButton } from '#remixcn/ui/input-group.tsx'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '#remixcn/ui/message-scroller.tsx'
import type { MessageScrollerDefaultScrollPosition } from '#remixcn/ui/message-scroller.tsx'
import { Spinner } from '#remixcn/ui/spinner.tsx'
import { AiMessage, RetryIcon } from '#remixcn/components/ai-message.tsx'
import type { AiMessageEdit, AiMessageLabels, AiMessageRating } from '#remixcn/components/ai-message.tsx'
import { FileTextIcon, PromptInput } from '#remixcn/components/prompt-input.tsx'
import type { PromptInputLabels, PromptInputMessage } from '#remixcn/components/prompt-input.tsx'
import { Suggestion, Suggestions } from '#remixcn/components/suggestion.tsx'

// The thread of a conversation with an agent: each turn is an AI Message
// in a Message Scroller, with suggestions and a Prompt Input below. The
// person's message anchors the turn, so a new question settles near the top
// and the reply streams in under it. The view follows the reply while the
// reader stays at the end, keeps its place when they scroll back, and a
// button jumps to the latest message.
//
// Chat holds no conversation of its own: you pass the messages and the
// status, as the AI SDK's useChat gives them, and it calls you back to send,
// stop, retry and rate. It runs in the browser inside your client entry, as
// ChatDemo does. Without JavaScript, every message is in the page.

/** A file attached to the person's message. Chat shows its name. */
export interface ChatFile {
  name: string
}

/** One message of the conversation. */
export interface ChatMessage {
  /** Stays the same while the message streams, so it keeps its row, its focus and its rating. */
  id: string
  role: 'user' | 'assistant'
  /** The plain text. It renders escaped, with fenced code in a Code Block. */
  text: string
  /** The files the person attached. */
  files?: ChatFile[]
  /** The reply's rating, for a rating you hold. Leave it out and the message keeps it. */
  rating?: AiMessageRating | null
  /** The person stopped the reply before it ended. */
  stopped?: boolean
}

/**
 * Where the conversation is: ready for a message, submitted and waiting for
 * the reply, or streaming it. These are the AI SDK's statuses; error counts
 * as ready.
 */
export type ChatStatus = 'ready' | 'submitted' | 'streaming' | 'error'

/** The words Chat shows. Translate them, or name them for your app. */
export interface ChatLabels {
  /** Names the transcript. */
  messages: string
  /** Shows while the reply is on its way. */
  pending: string
  /** Shows under a reply the person stopped. */
  stopped: string
  stop: string
  /** Said when someone presses Enter while the agent still answers. */
  busy: string
  latest: string
  emptyTitle: string
  emptyDescription: string
  suggestions: string
  /** Names the files on the person's message. */
  files: string
}

export const chatLabels: ChatLabels = {
  messages: 'Messages',
  pending: 'Thinking…',
  stopped: 'Stopped',
  stop: 'Stop',
  busy: 'The agent is still answering. Stop it, or send once it ends.',
  latest: 'Scroll to the latest message',
  emptyTitle: 'What should we build?',
  emptyDescription: 'Ask the agent to change your code. It answers in this thread.',
  suggestions: 'Suggestions',
  files: 'Attached files',
}

export interface ChatProps {
  messages: ChatMessage[]
  /** Defaults to ready. */
  status?: ChatStatus
  /**
   * Called with the message when the person sends one, or picks a
   * suggestion. The field empties afterwards, unless it returns false. While
   * the agent answers, Send is off, nothing is sent and the text stays.
   */
  onSend?: (message: PromptInputMessage) => void | boolean
  /** Shows Stop while the agent answers. */
  onStop?: () => void
  /** Shows Retry on each reply. It waits while the agent answers. A reply without text offers only Retry. */
  onRetry?: (messageId: string) => void
  /** Shows Good response and Bad response on each reply that has text. */
  onRate?: (rating: AiMessageRating | null, messageId: string) => void
  /** Called after Edit put a message's text back in the field. */
  onEdit?: (edit: AiMessageEdit) => void
  /** Prompts the person sends in one press, above the field. */
  suggestions?: string[]
  /** Where the field posts without onSend, or before the script runs, as Prompt Input's action. */
  action?: string
  /** The file types people can attach, as Prompt Input's accept. */
  accept?: string
  /** Whether people can attach more than one file. Defaults to true. */
  multiple?: boolean
  placeholder?: string
  /** Where the transcript opens, as Message Scroller's defaultScrollPosition. Defaults to the end. */
  defaultScrollPosition?: MessageScrollerDefaultScrollPosition
  labels?: Partial<ChatLabels>
  messageLabels?: Partial<AiMessageLabels>
  promptLabels?: PromptInputLabels
  /** Your controls in the field, such as the Model Selector menus. */
  children?: RemixNode
  /** Mixins for the root. It fills its parent, so give the parent a height. */
  mix?: MixValue
}

/** A square, for stopping the reply. */
export function StopIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" />
    </Icon>
  )
}

/** A speech bubble with dashes, for an empty conversation. */
export function ChatEmptyIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2.5 21.5Z" stroke-dasharray="3 3" />
    </Icon>
  )
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const text = (size: 'xs' | 'sm') => ({
  fontSize: `var(--text-${size})`,
  lineHeight: `var(--text-${size}--line-height)`,
})

const rootStyles = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gridTemplateRows: 'minmax(0, 1fr) auto',
  gap: space(4),
  width: '100%',
  height: '100%',
  minWidth: 0,
  minHeight: 0,
})
const threadStyles = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gridTemplateRows: 'minmax(0, 1fr)',
  minHeight: 0,
})
// Room for the focus rings of the actions, which the viewport would clip.
const contentStyles = css({ gap: space(6), paddingBlock: space(2), paddingInline: space(2) })
const pendingStyles = css({
  ...text('sm'),
  display: 'flex',
  alignItems: 'center',
  gap: space(2),
  margin: 0,
  color: 'var(--muted-foreground)',
})
const stoppedStyles = css({ ...text('xs'), margin: 0, marginBlockStart: space(1), color: 'var(--muted-foreground)' })
const filesStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  gap: space(2),
  margin: 0,
  marginBlockEnd: space(2),
  padding: 0,
  listStyle: 'none',
  '& > li': { display: 'flex', minWidth: 0, maxWidth: '100%' },
})
const emptyStyles = css({ height: '100%' })
const composerStyles = css({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: space(2), minWidth: 0 })
const roundStyles = css({ borderRadius: '9999px' })
const hiddenStyles = css(visuallyHidden)

/** The person's attached files, as chips above their message. */
function ChatFiles(handle: Handle<{ files: ChatFile[]; label: string }>) {
  return () => (
    <ul aria-label={handle.props.label} data-slot="chat-files" mix={filesStyles}>
      {handle.props.files.map((file, index) => (
        <li key={index}>
          <Attachment size="xs">
            <AttachmentMedia>
              <FileTextIcon />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{file.name}</AttachmentTitle>
            </AttachmentContent>
          </Attachment>
        </li>
      ))}
    </ul>
  )
}

/**
 * A conversation with an agent: the transcript in a Message Scroller, each
 * message an AI Message, and Suggestions and a Prompt Input below. It runs
 * in the browser inside your client entry, which owns the messages, the
 * status and the callbacks.
 */
export function Chat(handle: Handle<ChatProps>) {
  let root: HTMLElement | undefined
  let notice = ''
  // Whether Stop had focus, which goes to the field when Stop leaves with the reply.
  let stopFocused = false
  // Tasks run only in the browser, after the first commit. Until then Stop can't call you back.
  let running = false

  let busy = () => handle.props.status === 'submitted' || handle.props.status === 'streaming'
  let field = () => root?.querySelector<HTMLTextAreaElement>('[data-slot="prompt-input"] textarea') ?? undefined

  function focusField() {
    let element = field()
    if (!element || element.disabled) return
    element.focus()
  }

  function edit(change: AiMessageEdit) {
    let element = field()
    if (element) {
      element.value = change.text
      // Prompt Input reads the text from its input event, and Send follows it.
      element.dispatchEvent(new Event('input', { bubbles: true }))
      element.focus()
      element.setSelectionRange(change.text.length, change.text.length)
    }
    handle.props.onEdit?.(change)
  }

  function submit(message: PromptInputMessage) {
    if (busy()) {
      notice = labels().busy
      void handle.update()
      return false
    }
    notice = ''
    return handle.props.onSend?.(message)
  }

  function pick(suggestion: string) {
    let { onSend } = handle.props
    if (busy() || !onSend) return
    // The suggestion goes alone; the text and files in the field stay for later. Controls such as the model go too.
    let form = root?.querySelector<HTMLFormElement>('form[data-slot="prompt-input"]')
    let formData = form ? new FormData(form) : new FormData()
    formData.set('text', suggestion)
    formData.delete('files')
    notice = ''
    onSend({ text: suggestion, files: [], formData })
    focusField()
  }

  function stop() {
    handle.props.onStop?.()
    stopFocused = false
    focusField()
  }

  let labels = () => ({ ...chatLabels, ...handle.props.labels })

  let trackStop = [
    on<HTMLButtonElement, 'focus'>('focus', () => {
      stopFocused = true
    }),
    on<HTMLButtonElement, 'blur'>('blur', (event) => {
      let node = event.currentTarget
      // Chromium blurs a button it removes while it's still in the page, so wait to tell the two apart.
      queueMicrotask(() => {
        if (node.isConnected) stopFocused = false
      })
    }),
    ref<HTMLButtonElement>((node, signal) => {
      signal.addEventListener('abort', () =>
        queueMicrotask(() => {
          if (!stopFocused) return
          stopFocused = false
          let active = node.ownerDocument.activeElement
          if (!active || active === node.ownerDocument.body) focusField()
        }),
      )
    }),
  ]

  return () => {
    let {
      messages,
      status = 'ready',
      onSend,
      onStop,
      onRetry,
      onRate,
      suggestions = [],
      action,
      accept,
      multiple,
      placeholder,
      defaultScrollPosition,
      messageLabels,
      promptLabels,
      children,
      mix,
    } = handle.props
    let words = labels()
    let answering = status === 'submitted' || status === 'streaming'
    if (!answering) notice = ''
    let last = messages.at(-1)

    if (!running) {
      handle.queueTask(() => {
        running = true
        void handle.update()
      })
    }

    return (
      <div
        data-slot="chat"
        data-status={status}
        mix={[
          rootStyles,
          ref<HTMLDivElement>((node) => {
            root = node
          }),
          mix,
        ]}
      >
        <div data-slot="chat-thread" mix={threadStyles}>
          {messages.length === 0 && status !== 'submitted' ? (
            <Empty mix={emptyStyles}>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ChatEmptyIcon />
                </EmptyMedia>
                <EmptyTitle>{words.emptyTitle}</EmptyTitle>
                <EmptyDescription>{words.emptyDescription}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <MessageScrollerProvider autoScroll defaultScrollPosition={defaultScrollPosition}>
              <MessageScroller>
                <MessageScrollerViewport aria-label={words.messages}>
                  <MessageScrollerContent aria-busy={status === 'streaming' ? 'true' : undefined} mix={contentStyles}>
                    {messages.map((message) => {
                      let user = message.role === 'user'
                      let streaming = status === 'streaming' && !user && message === last
                      // A reply without text, such as one stopped before its first chunk, has nothing to copy or rate.
                      let empty = !user && message.text.trim() === ''
                      return (
                        <MessageScrollerItem key={message.id} messageId={message.id} scrollAnchor={user}>
                          {user && message.files && message.files.length > 0 ? (
                            <ChatFiles files={message.files} label={words.files} />
                          ) : null}
                          <AiMessage
                            messageId={message.id}
                            from={message.role}
                            text={message.text}
                            streaming={streaming}
                            rating={empty ? undefined : message.rating}
                            labels={messageLabels}
                            copy={!empty}
                            onRate={user || empty ? undefined : onRate}
                            onRetry={user ? undefined : onRetry}
                            retryDisabled={answering}
                            onEdit={user ? edit : undefined}
                          />
                          {!user && message.stopped ? (
                            <p data-slot="chat-stopped" mix={stoppedStyles}>
                              {words.stopped}
                            </p>
                          ) : null}
                        </MessageScrollerItem>
                      )
                    })}
                    {status === 'submitted' && last?.role !== 'assistant' ? (
                      <MessageScrollerItem key="chat-pending">
                        <p role="status" data-slot="chat-pending" mix={pendingStyles}>
                          <Spinner decorative />
                          {words.pending}
                        </p>
                      </MessageScrollerItem>
                    ) : null}
                  </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton aria-label={words.latest}>
                  <ArrowDownIcon />
                </MessageScrollerButton>
              </MessageScroller>
            </MessageScrollerProvider>
          )}
        </div>
        <div data-slot="chat-composer" mix={composerStyles}>
          {suggestions.length > 0 ? (
            <Suggestions aria-label={words.suggestions}>
              {suggestions.map((suggestion) => (
                <Suggestion
                  key={suggestion}
                  suggestion={suggestion}
                  disabled={answering}
                  focusableWhenDisabled
                  onSelect={pick}
                />
              ))}
            </Suggestions>
          ) : null}
          <PromptInput
            action={action}
            accept={accept}
            multiple={multiple}
            placeholder={placeholder}
            labels={promptLabels}
            sendDisabled={answering && onSend !== undefined}
            onSubmit={onSend ? submit : undefined}
          >
            {children}
            {answering && onStop ? (
              <InputGroupButton
                key="stop"
                size="icon-sm"
                variant="outline"
                aria-label={words.stop}
                data-slot="chat-stop"
                disabled={!running}
                mix={[roundStyles, trackStop, on('click', stop)]}
              >
                <StopIcon />
              </InputGroupButton>
            ) : null}
          </PromptInput>
          <p role="status" data-slot="chat-notice" mix={hiddenStyles}>
            {notice}
          </p>
        </div>
      </div>
    )
  }
}

// The demo handles events, so it's a client entry. Its props are seed data
// that serialize to JSON; the replies, timers and files stay inside it.

interface ScriptedTurn {
  question: string
  answer: string
}

const script: ScriptedTurn[] = [
  {
    question: 'Add a dark mode toggle to the settings page.',
    answer: `The theme is already set up in app/root.tsx: it writes data-theme on <html> and saves the choice, so the toggle only has to change it.

I added a Theme field to app/settings/page.tsx with three choices, Light, Dark and System:

\`\`\`tsx
<RadioGroup name="theme" defaultValue={theme}>
  <RadioGroupItem value="light" /> Light
  <RadioGroupItem value="dark" /> Dark
  <RadioGroupItem value="system" /> System
</RadioGroup>
\`\`\`

Choosing one updates the page at once and keeps the choice for the next visit. System follows the device and changes with it.`,
  },
  {
    question: 'Make it follow the system setting by default.',
    answer: `It started as light for new visitors. I changed the default in app/root.tsx, so a visitor without a saved choice now gets the device's theme:

\`\`\`ts
let theme = savedTheme(request) ?? 'system'
\`\`\`

Anyone who picked Light or Dark keeps it. Picking System again goes back to the device's setting.`,
  },
  {
    question: 'Run the build before I ship it.',
    answer: `I ran the build:

\`\`\`sh
bun run build
✓ Compiled in 4.2s
✓ No type errors
✓ 12 pages generated
\`\`\`

The build passes, so the toggle is ready to ship.`,
  },
]

const demoStyles = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gridTemplateRows: 'auto minmax(0, 1fr)',
  height: '34rem',
  // A narrow screen stacks the header and the field's controls, so the transcript needs the extra height.
  '@media (max-width: 30rem)': { height: '44rem' },
  width: '100%',
  minWidth: 0,
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius-xl)',
  backgroundColor: 'var(--background)',
  color: 'var(--foreground)',
  overflow: 'hidden',
})
const headerStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: space(3),
  padding: space(4),
  paddingBlockEnd: 0,
  '& h3': { ...text('sm'), margin: 0, fontWeight: 500 },
  '& p': { ...text('sm'), margin: 0, color: 'var(--muted-foreground)' },
})
const headingStyles = css({ display: 'grid', gap: space(1), minWidth: 0 })
const bodyStyles = css({ minHeight: 0, padding: space(4) })

export interface ChatDemoProps {
  /** The messages the thread starts with, such as a saved conversation. Leave it out to start empty. */
  messages?: ChatMessage[]
  /** The thread's title. */
  title?: string
}

/**
 * A scripted conversation: send a suggestion or your own message, and the
 * reply waits a moment, then streams in word by word. Stop ends it early,
 * Retry streams it again, Edit puts a question back in the field, and Reset
 * starts over. Nothing leaves the page.
 */
export const ChatDemo = clientEntry(import.meta.url, function ChatDemo(handle: Handle<ChatDemoProps>) {
  let messages: ChatMessage[] = [...(handle.props.messages ?? [])]
  let status: ChatStatus = 'ready'
  let turn = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let titleId = `${handle.id}-title`

  function halt() {
    clearTimeout(timer)
    timer = undefined
  }
  handle.signal.addEventListener('abort', halt)

  function answerFor(question: ChatMessage | undefined) {
    let scripted = script.find((entry) => entry.question === question?.text.trim())
    if (scripted) return scripted.answer
    let files = question?.files?.map((file) => file.name) ?? []
    let attached = files.length > 0 ? `\n\nYou attached ${files.join(', ')}, but this demo doesn't read files.` : ''
    return `This demo only knows the suggested questions, so it can't answer that one. Pick a suggestion, or press Reset to start over.${attached}`
  }

  function update(id: string, change: Partial<ChatMessage>) {
    messages = messages.map((message) => (message.id === id ? { ...message, ...change } : message))
  }

  function stream(id: string, answer: string) {
    halt()
    // Each chunk ends after a word or a line break, as a model sends them.
    let chunks = answer.match(/\S+\s*|\s+/g) ?? []
    let sent = 0
    status = 'streaming'
    let tick = () => {
      sent += 3
      update(id, { text: chunks.slice(0, sent).join('') })
      if (sent >= chunks.length) {
        timer = undefined
        status = 'ready'
      } else {
        timer = setTimeout(tick, 50)
      }
      void handle.update()
    }
    tick()
  }

  function send({ text, files }: PromptInputMessage) {
    if (status === 'submitted' || status === 'streaming') return false
    turn++
    let question: ChatMessage = {
      id: `turn-${turn}-question`,
      role: 'user',
      text,
      files: files.map((file) => ({ name: file.name })),
    }
    let replyId = `turn-${turn}-reply`
    messages = [...messages, question]
    status = 'submitted'
    void handle.update()
    timer = setTimeout(() => {
      messages = [...messages, { id: replyId, role: 'assistant', text: '' }]
      stream(replyId, answerFor(question))
    }, 600)
  }

  function stop() {
    if (status === 'submitted') {
      // Stopped before its first chunk, the turn still gets its reply row, so Retry can answer it.
      messages = [...messages, { id: `turn-${turn}-reply`, role: 'assistant', text: '', stopped: true }]
    } else if (status === 'streaming') {
      let reply = messages.at(-1)
      if (reply?.role === 'assistant') update(reply.id, { stopped: true })
    }
    halt()
    status = 'ready'
    void handle.update()
  }

  function retry(id: string) {
    if (status === 'submitted' || status === 'streaming') return
    let index = messages.findIndex((message) => message.id === id)
    if (index < 0) return
    let question = messages
      .slice(0, index)
      .reverse()
      .find((message) => message.role === 'user')
    // The reply keeps its row, so focus stays on Retry while it streams again. Later turns go.
    messages = [...messages.slice(0, index), { ...messages[index]!, text: '', rating: null, stopped: false }]
    stream(id, answerFor(question))
  }

  function reset() {
    halt()
    messages = [...(handle.props.messages ?? [])]
    status = 'ready'
    void handle.update()
  }

  return () => {
    let asked = new Set(messages.filter((message) => message.role === 'user').map((message) => message.text.trim()))
    let suggestions = script.map((entry) => entry.question).filter((question) => !asked.has(question))

    return (
      <section aria-labelledby={titleId} data-slot="chat-demo" mix={demoStyles}>
        <header mix={headerStyles}>
          <div mix={headingStyles}>
            <h3 id={titleId}>{handle.props.title ?? 'New thread'}</h3>
            <p>Ask the agent to change your code.</p>
          </div>
          <Button variant="outline" size="sm" mix={on('click', reset)}>
            <RetryIcon data-icon="inline-start" />
            Reset
          </Button>
        </header>
        <div mix={bodyStyles}>
          <Chat
            messages={messages}
            status={status}
            suggestions={suggestions}
            onSend={send}
            onStop={stop}
            onRetry={retry}
            onRate={(rating, id) => {
              update(id, { rating })
              void handle.update()
            }}
          />
        </div>
      </section>
    )
  }
})
