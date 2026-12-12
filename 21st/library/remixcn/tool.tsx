// RemixCN Tool: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on } from 'remix/component'
import type { Handle, MixValue, RemixNode } from 'remix/component'

import { Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { Bubble, BubbleContent } from '#remixcn/ui/bubble.tsx'
import { Button } from '#remixcn/ui/button.tsx'
import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from '#remixcn/ui/code-block.tsx'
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
import type { TraceStatus } from '#remixcn/ui/trace.tsx'

/** The states of a tool call, with the AI SDK's names for its tool parts. */
export const toolStates = [
  'input-streaming',
  'input-available',
  'approval-requested',
  'approval-responded',
  'output-available',
  'output-error',
  'output-denied',
] as const

export type ToolState = (typeof toolStates)[number]

/** A tool call as plain data, such as one an AI SDK tool part maps to. Every text renders as text. */
export interface ToolPart {
  /** The call's id, such as the AI SDK's toolCallId. Key rows by it. */
  id: string
  state: ToolState
  /** What the call does, in a few words, such as the command "git status --short". The title puts a verb before it. */
  action: string
  /** The call's input as text, such as the command or its JSON arguments. */
  input?: string
  /** The call's result as text, for output-available. */
  output?: string
  /** What went wrong, for output-error. */
  errorText?: string
  /** The person's answer, for approval-responded. */
  approved?: boolean
}

/** The verb before the action in each title. Translate them, or name another kind of tool, such as "Read". */
export interface ToolVerbs {
  running: string
  done: string
  failed: string
  denied: string
  waiting: string
  approval: string
}

export const toolVerbs: ToolVerbs = {
  running: 'Running',
  done: 'Ran',
  failed: 'Failed to run',
  denied: 'Denied',
  waiting: 'Waiting to run',
  approval: 'Waiting for approval to run',
}

/** The labels above the input and the result, shown when a row holds both. */
export interface ToolLabels {
  input: string
  output: string
  error: string
}

export const toolLabels: ToolLabels = { input: 'Input', output: 'Output', error: 'Error' }

/** How a row shows a call: the line's status, the verb of its title, and the result its detail holds. */
export interface ToolView {
  status?: TraceStatus
  verb: keyof ToolVerbs
  result?: 'output' | 'error'
}

export interface ToolViewOptions {
  /** Whether the chat still streams the message. A call without output fails once it stops, unless it's waiting. */
  streaming?: boolean
  /** The call runs in the browser and its output hasn't come back yet, so it waits instead of failing. */
  waiting?: boolean
}

/**
 * Maps a call's state to how its row shows it. A pending approval and a
 * call that runs in the browser wait; a denied call is done, without a
 * status; a call without output fails once the chat stops streaming.
 */
export function toolView(part: Pick<ToolPart, 'state' | 'approved'>, options: ToolViewOptions = {}): ToolView {
  switch (part.state) {
    case 'output-available':
      return { verb: 'done', result: 'output' }
    case 'output-error':
      return { status: 'error', verb: 'failed', result: 'error' }
    case 'output-denied':
      return { verb: 'denied' }
    case 'approval-requested':
      return { status: 'pending', verb: 'approval' }
    case 'approval-responded':
      return part.approved ? { status: 'running', verb: 'running' } : { verb: 'denied' }
    case 'input-streaming':
    case 'input-available':
      if (options.streaming) return { status: 'running', verb: 'running' }
      if (options.waiting) return { status: 'pending', verb: 'waiting' }
      return { status: 'error', verb: 'failed' }
  }
}

export interface ToolProps extends ToolViewOptions {
  part: ToolPart
  /** The icon before the title. Defaults to a terminal prompt. */
  icon?: RemixNode
  verbs?: Partial<ToolVerbs>
  labels?: Partial<ToolLabels>
  /**
   * Shows in place of the error's Code Block once the call fails, such as a
   * StackTraceDetail of its errorText. The row keeps its button, so a
   * reader who opened it while it ran keeps their place.
   */
  error?: RemixNode
  /** Whether the row's detail starts open. It applies to a row with something to show. */
  defaultOpen?: boolean
  /** Opens or closes the row's detail from your state. Listen for collapsibleChangeType to follow the reader. */
  open?: boolean
  /** Mixins for the row: a TraceCollapsible, or a TraceLine when there's nothing to show. */
  mix?: MixValue
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const detailStyles = css({ display: 'flex', flexDirection: 'column', gap: space(2) })
const outputStyles = css({ maxHeight: '16rem' })

/** A terminal prompt, the default icon of a tool call. */
export function ToolIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M5 7.5 9.5 12 5 16.5M12 17h7" />
    </Icon>
  )
}

export interface ToolCodeProps {
  /** The text to show. It renders as text and never runs. */
  children: string
  /** A label above the text, such as "Input". */
  label?: string
  /** Draws the block in the destructive colors, for an error. */
  failed?: boolean
}

/** A call's input, result or error in a small Code Block that wraps long lines and scrolls past 16rem. */
export function ToolCode(handle: Handle<ToolCodeProps>) {
  return () => {
    let { children, label, failed } = handle.props

    return (
      <CodeBlock size="sm" variant={failed ? 'destructive' : 'default'}>
        {label ? (
          <CodeBlockHeader>
            <CodeBlockTitle>{label}</CodeBlockTitle>
          </CodeBlockHeader>
        ) : null}
        <CodeBlockContent wrap mix={outputStyles}>
          {children}
        </CodeBlockContent>
      </CodeBlock>
    )
  }
}

/** The text a row's detail holds: the input, then the result or the error. */
function detailOf(part: ToolPart, view: ToolView) {
  let input = part.input ? part.input : undefined
  let result =
    view.result === 'output'
      ? part.output || undefined
      : view.result === 'error'
        ? part.errorText || undefined
        : undefined
  return { input, result }
}

/**
 * One tool call as a row of a Trace: a line while there's nothing to show,
 * and a row that opens its input and result once there is. Give the input
 * from the start, and the row keeps its shape while it runs, so an
 * announcing Trace reads the change from running to done. It renders on the
 * server; its row opens once it runs in the browser inside your client entry.
 */
export function Tool(handle: Handle<ToolProps>) {
  return () => {
    let { part, streaming, waiting, icon, verbs, labels, error, defaultOpen, open, mix } = handle.props
    let view = toolView(part, { streaming, waiting })
    let words = { ...toolVerbs, ...verbs }
    let names = { ...toolLabels, ...labels }
    let { input, result } = detailOf(part, view)
    let shown = view.result === 'error' && error !== undefined && error !== null ? error : undefined

    let plain = input === undefined && result === undefined && shown === undefined
    let line = (
      <TraceLine data-tool-state={part.state} status={view.status} mix={plain ? mix : undefined}>
        <TraceIcon>{icon ?? <ToolIcon />}</TraceIcon>
        <TraceTitle>
          {words[view.verb]} {part.action}
        </TraceTitle>
      </TraceLine>
    )
    if (plain) return line

    let both = input !== undefined && (result !== undefined || shown !== undefined)
    let failed = view.result === 'error'

    return (
      <TraceCollapsible
        {...(open === undefined ? {} : { open })}
        {...(defaultOpen === undefined ? {} : { defaultOpen })}
        mix={mix}
      >
        <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
        <TraceCollapsibleContent mix={detailStyles}>
          {input === undefined ? null : <ToolCode label={both ? names.input : undefined}>{input}</ToolCode>}
          {shown !== undefined ? (
            shown
          ) : result === undefined ? null : (
            <ToolCode label={both ? (failed ? names.error : names.output) : undefined} failed={failed}>
              {result}
            </ToolCode>
          )}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    )
  }
}

// The examples. Their rows open and close, so each is a client entry with
// no props. Before the browser runs one, it shows the rows as they start.

const widthStyles = css({ width: '100%', maxWidth: '24rem' })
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

/** Every state of a call, side by side, with invented commands. */
export const ToolStates = clientEntry(import.meta.url, function ToolStates() {
  return () => (
    <Trace mix={widthStyles}>
      <Tool
        part={{
          id: 'status',
          state: 'output-available',
          action: 'git status --short',
          output: ' M app/routes/invoices.tsx\n M app/ui/public/invoice-row.tsx',
        }}
      />
      <Tool
        part={{
          id: 'dev',
          state: 'output-error',
          action: 'bun run dev',
          errorText: 'Command timed out after 120 seconds.',
        }}
      />
      <Tool part={{ id: 'clean', state: 'output-denied', action: 'rm -rf dist' }} />
      <Tool part={{ id: 'test', state: 'input-available', action: 'bun run test' }} streaming />
      <Tool part={{ id: 'deploy', state: 'approval-requested', action: 'bun run deploy:preview' }} />
      <Tool part={{ id: 'format', state: 'input-available', action: 'bun run format' }} waiting />
    </Trace>
  )
})

/** A call with its input and result in one row, open from the start. */
export const ToolInputOutput = clientEntry(import.meta.url, function ToolInputOutput() {
  return () => (
    <Trace mix={widthStyles}>
      <Tool
        defaultOpen
        part={{
          id: 'lookup',
          state: 'output-available',
          action: 'lookupInvoice',
          input: '{\n  "number": "2026-114"\n}',
          output: '{\n  "number": "2026-114",\n  "status": "open",\n  "total": "1,240.00 CHF"\n}',
        }}
        verbs={{ done: 'Called' }}
      />
    </Trace>
  )
})

/**
 * Plays timed steps the way a streamed answer arrives, and renders after
 * each. Starting again or leaving the page stops the steps still waiting.
 */
function createPlayer(handle: Handle) {
  let run: AbortController | undefined
  handle.signal.addEventListener('abort', () => run?.abort())

  return {
    play(steps: Array<[delay: number, apply: () => void]>) {
      run?.abort()
      let controller = new AbortController()
      run = controller
      let at = 0
      let timers = steps.map(([delay, apply]) => {
        at += delay
        return setTimeout(() => {
          apply()
          void handle.update()
        }, at)
      })
      controller.signal.addEventListener('abort', () => timers.forEach(clearTimeout))
    },
  }
}

const demoQuestion = 'Which package managers are installed?'
const demoCalls: ToolPart[] = [
  { id: 'node', state: 'output-available', action: 'node --version', input: 'node --version', output: 'v24.18.0' },
  { id: 'npm', state: 'output-available', action: 'npm --version', input: 'npm --version', output: '11.6.2' },
  {
    id: 'pnpm',
    state: 'output-error',
    action: 'pnpm --version',
    input: 'pnpm --version',
    errorText: 'command not found: pnpm',
  },
]
const demoAnswer = 'Node 24 and npm 11 are installed. pnpm is not.'

/**
 * Three calls played from a script, in a list that announces each change of
 * status. Each row shows its input while it runs and its result once it's
 * done.
 */
export const ToolDemo = clientEntry(import.meta.url, function ToolDemo(handle: Handle) {
  let player = createPlayer(handle)
  let started = 0
  let finished = 0
  let answered = false

  function replay() {
    started = finished = 0
    answered = false
    void handle.update()
    player.play([
      ...demoCalls.flatMap((_, index): Array<[number, () => void]> => [
        [300, () => void (started = index + 1)],
        [700, () => void (finished = index + 1)],
      ]),
      [300, () => void (answered = true)],
    ])
  }

  function partAt(index: number): ToolPart {
    let call = demoCalls[index] as ToolPart
    return index < finished ? call : { id: call.id, state: 'input-available', action: call.action, input: call.input }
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
              <Trace announce>
                {demoCalls.slice(0, started).map((call, index) => (
                  <Tool key={call.id} part={partAt(index)} streaming={busy} />
                ))}
              </Trace>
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
