// RemixCN Stack Trace: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on } from 'remix/component'
import type { Handle, MixValue, RemixNode } from 'remix/component'

import { Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { Bubble, BubbleContent } from '#remixcn/ui/bubble.tsx'
import { Button } from '#remixcn/ui/button.tsx'
import { CodeBlock, CodeBlockContent } from '#remixcn/ui/code-block.tsx'
import { Message, MessageContent } from '#remixcn/ui/message.tsx'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '#remixcn/ui/trace.tsx'
import { Tool } from '#remixcn/components/tool.tsx'
import type { ToolPart } from '#remixcn/components/tool.tsx'

/** One line of a stack, with what could be read from it. */
export interface StackFrame {
  /** The line as it came, trimmed. */
  text: string
  /** The function, such as "seedUsers", when the line names one. */
  name?: string
  /** The file or URL, such as "prisma/seed.ts". */
  file?: string
  line?: number
  column?: number
  /** A frame of a dependency or the runtime: from node_modules, node: or internal/, or the engine's own code. */
  internal: boolean
}

export interface ParsedStack {
  /** The error's type and message: every line before the first frame. */
  error: string
  frames: StackFrame[]
}

// V8: "at name (file:1:2)", "at async name (file:1:2)" or "at file:1:2".
const v8Frame = /^at (?:async )?(?:(.+?) \((.+):(\d+):(\d+)\)|(.+):(\d+):(\d+))$/
// Firefox and Safari: "name@file:1:2", with an empty name for an anonymous function
// and a name with a space for Safari's "global code" or Firefox's "setTimeout handler*retry".
const atFrame = /^([^@]*)@(.+):(\d+):(\d+)$/
// A message that ends in a source location, such as "Error: Could not read @ https://x/a.ts:8:3",
// isn't a frame: no engine's name ends in a space or holds a colon and a space.
const messageName = /\s$|:\s/
// A function of the engine: "at JSON.parse (<anonymous>)" in V8, "parse@[native code]" in Safari.
const nativeFrame = /^(?:at (?:async )?(.+?) \((?:<anonymous>|native)\)|([^@]*)@\[native code\])$/
const internalFile = /(?:^|[/\\])node_modules[/\\]|^node:|^internal[/\\]/

function frame(text: string, name: string | undefined, file: string, line: string, column: string): StackFrame {
  return {
    text,
    ...(name ? { name } : {}),
    file,
    line: Number(line),
    column: Number(column),
    internal: internalFile.test(file),
  }
}

/** Reads one line of a stack. A line in no known form keeps its text, and counts as your own code. */
export function parseStackFrame(line: string): StackFrame | undefined {
  let text = line.trim()
  let v8 = v8Frame.exec(text)
  if (v8) {
    return v8[2] !== undefined
      ? frame(text, v8[1], v8[2], v8[3] ?? '', v8[4] ?? '')
      : frame(text, undefined, v8[5] ?? '', v8[6] ?? '', v8[7] ?? '')
  }
  let at = atFrame.exec(text)
  if (at && !messageName.test(at[1] ?? '')) return frame(text, at[1], at[2] ?? '', at[3] ?? '', at[4] ?? '')
  let native = nativeFrame.exec(text)
  if (native) {
    let name = native[1] ?? native[2]
    return { text, ...(name ? { name } : {}), internal: true }
  }
  return undefined
}

/**
 * Splits an error's stack, such as error.stack or a failed tool's
 * errorText, into the error and its frames. The error is every line before
 * the first frame, and empty for a stack that starts with its frames, as
 * Firefox's and Safari's error.stack does. A line after the first frame in
 * no known form, such as "... 3 more", stays as a frame of text.
 */
export function parseStack(stack: string): ParsedStack {
  let lines = stack.replace(/\r\n?/g, '\n').split('\n')
  let first = lines.findIndex((line) => parseStackFrame(line) !== undefined)
  let head = first === -1 ? lines : lines.slice(0, first)
  let frames = (first === -1 ? [] : lines.slice(first))
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .map((line) => parseStackFrame(line) ?? { text: line, internal: false })

  return {
    error: head
      .map((line) => line.trim())
      .filter((line) => line !== '')
      .join('\n'),
    frames,
  }
}

/** Where a frame points, such as "seedUsers in prisma/seed.ts:27". */
export function stackFrameLabel(frame: StackFrame) {
  if (frame.file === undefined) return frame.text
  let place = `${frame.file}:${frame.line}`
  return frame.name ? `${frame.name} in ${place}` : place
}

// A link from stack text could carry a script. Only links that load a page
// or open an app, such as an editor, stay links.
const scriptProtocols = new Set(['javascript:', 'data:', 'vbscript:'])

/**
 * Whether a frame link is safe to render: anything but a javascript:, data:
 * or vbscript: URL. It reads the protocol as the browser's URL parser does,
 * which drops the control characters and spaces around a URL and the tabs and
 * newlines inside it, so "\u0001java\tscript:" is a script too. A link the
 * parser refuses goes nowhere, so it renders as text.
 */
export function isSafeFrameHref(href: string) {
  try {
    return !scriptProtocols.has(new URL(href, 'https://example.invalid/').protocol)
  } catch {
    return false
  }
}

/** The words of the parts. Translate them. */
export interface StackTraceLabels {
  /** Before the error in the title, such as "Failed". */
  failed: string
  /** The row that holds the framework frames. */
  frameworkFrames: (count: number) => string
}

export const stackTraceLabels: StackTraceLabels = {
  failed: 'Failed',
  frameworkFrames: (count) => (count === 1 ? '1 framework frame' : `${count} framework frames`),
}

/** What a stack shows when it opens. */
export interface StackTraceDetailProps {
  /** The stack as text, such as error.stack or a failed tool's errorText. It renders as text. */
  stack: string
  /**
   * The error's type and message, such as String(error), in place of the
   * lines before the first frame. Firefox and Safari leave them out of
   * error.stack, so pass it with their stacks.
   */
  error?: string
  /**
   * Turns your own frames into links, such as to the file at its line in an
   * editor. Return undefined for a frame without a link. A javascript:,
   * data: or vbscript: link renders as text.
   */
  frameHref?: (frame: StackFrame) => string | undefined
  labels?: Partial<StackTraceLabels>
}

export interface StackTraceProps extends StackTraceDetailProps {
  /** Whether the frames start open. */
  defaultOpen?: boolean
  /** Opens or closes the frames from your state. Listen for collapsibleChangeType to follow the reader. */
  open?: boolean
  /** The icon before the error. Defaults to a crossed circle. */
  icon?: RemixNode
  /** Mixins for the row, a TraceCollapsible. */
  mix?: MixValue
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const contentStyles = css({ display: 'flex', flexDirection: 'column', gap: space(2) })
const errorStyles = css({
  margin: 0,
  color: 'var(--destructive)',
  fontFamily: 'var(--font-mono)',
  fontSize: 'var(--text-xs)',
  lineHeight: 'var(--text-xs--line-height)',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
})
const framesStyles = css({ maxHeight: '16rem' })

function CircleXIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m15 9-6 6M9 9l6 6" />
    </Icon>
  )
}

function FileCodeIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5L14 3.5Z" />
      <path d="M14 3.5v5h5M10 12.5l-2 2 2 2M14 12.5l2 2-2 2" />
    </Icon>
  )
}

function LayersIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12.5 9 5 9-5M3 16.5l9 5 9-5" />
    </Icon>
  )
}

function FrameLine(handle: Handle<{ frame: StackFrame }>) {
  return () => (
    <TraceLine>
      <TraceIcon>
        <FileCodeIcon />
      </TraceIcon>
      <TraceTitle>{stackFrameLabel(handle.props.frame)}</TraceTitle>
    </TraceLine>
  )
}

/** The error of a stack, given or read from its lines, without empty lines around it. */
function errorOf(parsed: Pick<ParsedStack, 'error'>, error: string | undefined) {
  return error === undefined ? parsed.error : error.trim()
}

/**
 * What a stack shows when it opens: the error, then your own frames, as
 * lines or links, then the framework frames folded in a row of their own.
 * StackTrace opens to it, and a Tool row can show it in place of a failed
 * call's error, so the row keeps its button when the call fails.
 */
export function StackTraceDetail(handle: Handle<StackTraceDetailProps>) {
  return () => {
    let { stack, error, frameHref, labels } = handle.props
    let words = { ...stackTraceLabels, ...labels }
    let parsed = parseStack(stack)
    let { frames } = parsed
    let message = errorOf(parsed, error)
    let own = frames.filter((frame) => !frame.internal)
    let framework = frames.filter((frame) => frame.internal)

    return (
      <>
        {message === '' ? null : <p mix={errorStyles}>{message}</p>}
        {frames.length === 0 ? null : (
          <Trace>
            {own.map((frame, index) => {
              let href = frameHref?.(frame)
              return href !== undefined && isSafeFrameHref(href) ? (
                <a key={index} href={href}>
                  <FrameLine frame={frame} />
                </a>
              ) : (
                <FrameLine key={index} frame={frame} />
              )
            })}
            {framework.length === 0 ? null : (
              <TraceCollapsible>
                <TraceCollapsibleTrigger>
                  <TraceLine>
                    <TraceIcon>
                      <LayersIcon />
                    </TraceIcon>
                    <TraceTitle>{words.frameworkFrames(framework.length)}</TraceTitle>
                  </TraceLine>
                </TraceCollapsibleTrigger>
                <TraceCollapsibleContent>
                  <CodeBlock size="sm">
                    <CodeBlockContent mix={framesStyles}>
                      {framework.map((frame) => frame.text).join('\n')}
                    </CodeBlockContent>
                  </CodeBlock>
                </TraceCollapsibleContent>
              </TraceCollapsible>
            )}
          </Trace>
        )}
      </>
    )
  }
}

/**
 * A failed call as a row of a Trace. Its title says the error, such as
 * "Failed: TypeError: …", or "Failed" alone for a stack without one, and
 * opens the StackTraceDetail. It renders on the server; its rows open once
 * it runs in the browser inside your client entry.
 */
export function StackTrace(handle: Handle<StackTraceProps>) {
  return () => {
    let { stack, error, defaultOpen, open, frameHref, icon, labels, mix } = handle.props
    let words = { ...stackTraceLabels, ...labels }
    let message = errorOf(parseStack(stack), error)
    let headline = message.split('\n')[0] ?? ''

    return (
      <TraceCollapsible
        {...(open === undefined ? {} : { open })}
        {...(defaultOpen === undefined ? {} : { defaultOpen })}
        mix={mix}
      >
        <TraceCollapsibleTrigger>
          <TraceLine status="error" statusLabel="">
            <TraceIcon>{icon ?? <CircleXIcon />}</TraceIcon>
            <TraceTitle>{headline === '' ? words.failed : `${words.failed}: ${headline}`}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent mix={contentStyles}>
          <StackTraceDetail stack={stack} error={message} frameHref={frameHref} labels={labels} />
        </TraceCollapsibleContent>
      </TraceCollapsible>
    )
  }
}

// The examples. Their rows open and close, so each is a client entry with
// no props. Before the browser runs one, it shows the rows as they start.

const widthStyles = css({ width: '100%', maxWidth: '24rem' })

const invoiceStack = `TypeError: Cannot read properties of undefined (reading 'total')
    at formatInvoice (app/lib/billing.ts:42:31)
    at InvoiceRow (app/ui/public/invoice-row.tsx:18:12)
    at renderComponent (node_modules/@remix-run/component/dist/runtime.js:812:18)
    at diffChildren (node_modules/@remix-run/component/dist/runtime.js:1049:16)
    at flush (node_modules/@remix-run/component/dist/runtime.js:1276:12)`

/** Your frames link to the file at their line; the framework frames fold away. */
export const StackTraceFrames = clientEntry(import.meta.url, function StackTraceFrames() {
  return () => (
    <Trace mix={widthStyles}>
      <StackTrace
        stack={invoiceStack}
        defaultOpen
        frameHref={(frame) => (frame.file ? `#${frame.file}:${frame.line}` : undefined)}
      />
    </Trace>
  )
})

const chatStyles = css({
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
const answerStyles = css({ gap: space(4) })
const replayStyles = css({ marginBlockStart: 'auto', alignSelf: 'flex-start' })

const demoQuestion = 'Reset the database and seed it.'
const seedStack = `TypeError: Cannot read properties of undefined (reading 'email')
    at seedUsers (db/seed.ts:27:34)
    at main (db/seed.ts:51:9)
    at Module._compile (node:internal/modules/cjs/loader:1554:14)
    at Object.transformer (node_modules/tsx/dist/register.cjs:3:1104)
    at Module.load (node:internal/modules/cjs/loader:1289:32)
    at process.processTicksAndRejections (node:internal/process/task_queues:105:5)`
const demoCalls: ToolPart[] = [
  {
    id: 'reset',
    state: 'output-available',
    action: 'bun run db:reset',
    input: 'bun run db:reset',
    output: 'Database reset.\n\nApplied migrations:\n  20260912_init\n  20260920_add_profiles',
  },
  { id: 'seed', state: 'output-error', action: 'bun run db:seed', input: 'bun run db:seed', errorText: seedStack },
]
const demoAnswer =
  'The migrations ran, but the seed failed in seedUsers. One fixture has no profile, so its email is undefined.'

/**
 * Two commands played from a script: a reset that works and a seed that
 * throws. The failed call keeps its row, which opens to its stack, so a
 * reader who opened it while it ran keeps their place.
 */
export const StackTraceDemo = clientEntry(import.meta.url, function StackTraceDemo(handle: Handle) {
  let timers: ReturnType<typeof setTimeout>[] = []
  let started = 0
  let finished = 0
  let answered = false

  function stop() {
    timers.forEach(clearTimeout)
    timers = []
  }
  handle.signal.addEventListener('abort', stop)

  function replay() {
    stop()
    started = finished = 0
    answered = false
    void handle.update()
    let at = 0
    let steps: Array<[number, () => void]> = [
      ...demoCalls.flatMap((_, index): Array<[number, () => void]> => [
        [300, () => void (started = index + 1)],
        [900, () => void (finished = index + 1)],
      ]),
      [300, () => void (answered = true)],
    ]
    timers = steps.map(([delay, apply]) => {
      at += delay
      return setTimeout(() => {
        apply()
        void handle.update()
      }, at)
    })
  }

  function row(call: ToolPart, index: number, busy: boolean) {
    if (index >= finished) {
      return (
        <Tool
          key={call.id}
          part={{ id: call.id, state: 'input-available', action: call.action, input: call.input }}
          streaming={busy}
        />
      )
    }
    let stack = call.errorText
    return <Tool key={call.id} part={call} error={stack ? <StackTraceDetail stack={stack} /> : undefined} />
  }

  return () => {
    let busy = started > 0 && !answered

    return (
      <div mix={chatStyles}>
        {started > 0 ? (
          <Message align="end">
            <MessageContent>
              <Bubble align="end" variant="muted">
                <BubbleContent>{demoQuestion}</BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
        ) : null}
        {started > 0 ? (
          <Message>
            <MessageContent mix={answerStyles}>
              <Trace>{demoCalls.slice(0, started).map((call, index) => row(call, index, busy))}</Trace>
              {answered ? <p>{demoAnswer}</p> : null}
            </MessageContent>
          </Message>
        ) : null}
        <Button
          variant="outline"
          size="sm"
          disabled={busy}
          focusableWhenDisabled
          mix={[replayStyles, on('click', replay)]}
        >
          {started > 0 ? 'Replay' : 'Send message'}
        </Button>
      </div>
    )
  }
})
