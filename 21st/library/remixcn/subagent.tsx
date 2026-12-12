// RemixCN Subagent: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { CircleAlertIcon, CircleCheckIcon, Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { Badge } from '#remixcn/ui/badge.tsx'
import { Button } from '#remixcn/ui/button.tsx'
import { CodeBlock, CodeBlockContent } from '#remixcn/ui/code-block.tsx'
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
import type { TraceLineProps, TraceProps, TraceStatus } from '#remixcn/ui/trace.tsx'

// A subagent run: work the agent hands to another agent, with the tool
// calls it made, the runs it handed on in turn, and what it found.
// Subagent and SubagentList take plain data keyed by your IDs, so a run,
// a tool call or a nested run keeps its place and its open state when the
// data updates or reorders, and screen readers hear its status change also
// when its line becomes a row. They run in the browser inside your client
// entry, as SubagentDemo does. Before that, each row shows the state it
// starts in.

export const subagentStatuses = ['running', 'done', 'error', 'cancelled'] as const

/** Where the work stands: still running, done, failed, or stopped before it finished. */
export type SubagentStatus = (typeof subagentStatuses)[number]

export interface SubagentToolCall {
  type: 'tool'
  /** Your ID for the call, such as the AI SDK's toolCallId. */
  id: string
  /** What the call does or did, such as "Running ls" or "Ran ls". */
  title: string
  status: SubagentStatus
  /** What it printed or returned. A call with output opens to show it, in red when it failed. */
  output?: string
}

export interface SubagentRun {
  type: 'subagent'
  /** Your ID for the run, such as the AI SDK's toolCallId. */
  id: string
  /** The run, such as "Running the research agent", then "Ran the research agent". */
  title: string
  status: SubagentStatus
  /** The task the subagent was given. */
  task?: string
  /** The model it runs on. */
  model?: string
  /** The tools it may use. */
  tools?: string[]
  /** How long it ran, such as "48s". */
  duration?: string
  /** Its tool calls and the runs it handed on, in order. */
  steps?: SubagentStep[]
  /** What it found, once it's done. */
  result?: string
}

export type SubagentStep = SubagentToolCall | SubagentRun

/** The Trace status a line shows. Done and cancelled work shows none: its title and words say it. */
function traceStatus(status: SubagentStatus): TraceStatus | undefined {
  return status === 'running' || status === 'error' ? status : undefined
}

function CircleSlashIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m5.7 18.3 12.6-12.6" />
    </Icon>
  )
}

function StatusIcon(handle: Handle<{ status: SubagentStatus }>) {
  return () => {
    let { status } = handle.props

    return (
      <TraceIcon>
        {status === 'running' ? (
          <Spinner decorative />
        ) : status === 'error' ? (
          <CircleAlertIcon />
        ) : status === 'cancelled' ? (
          <CircleSlashIcon />
        ) : (
          <CircleCheckIcon />
        )}
      </TraceIcon>
    )
  }
}

/** Calls back for the row's own change only: a nested row's change event bubbles through it too. */
function onOwnChange(handler: (open: boolean) => void) {
  return on<HTMLDivElement, typeof collapsibleChangeType>(collapsibleChangeType, (event) => {
    if (event.target === event.currentTarget) handler(event.open)
  })
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const outputStyles = css({ maxHeight: '16rem' })
const contentStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: space(3),
  '& > p': { margin: 0, whiteSpace: 'pre-wrap' },
})
const badgesStyles = css({ display: 'flex', flexWrap: 'wrap', gap: space(1.5) })
const toolBadgeStyles = css({ fontFamily: 'var(--font-mono)' })

/** The text a screen reader reads for an element, as Trace announces it. */
function spokenText(element: Element) {
  let copy = element.cloneNode(true) as Element
  for (let hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove()
  return (copy.textContent ?? '').replace(/\s+/g, ' ').trim()
}

/**
 * Trace announces a line's change of status while the line stays. A call's
 * line moves into a row once its output arrives, and a run's once it has
 * more to show, so the line there is new, and Trace says nothing. This
 * announces it instead, when its status changed with it.
 */
function createLineAnnouncer<props>(handle: Handle<props>) {
  let line: HTMLElement | undefined
  let last: { status: SubagentStatus; row: boolean } | undefined

  let lineRef = ref<HTMLSpanElement>((node, signal) => {
    line = node
    signal.addEventListener('abort', () => {
      if (line === node) line = undefined
    })
  })

  function rendered(status: SubagentStatus, row: boolean) {
    let replaced = last !== undefined && last.row !== row && last.status !== status
    last = { status, row }
    let announce = replaced ? handle.context.get(Trace)?.announce : undefined
    if (announce) handle.queueTask(() => line && announce(spokenText(line)))
  }

  return { lineRef, rendered }
}

interface StatusLineProps {
  title: string
  status: SubagentStatus
  description?: string
  cancelledLabel: string
  mix?: TraceLineProps['mix']
}

function StatusLine(handle: Handle<StatusLineProps>) {
  return () => {
    let { title, status, description, cancelledLabel, mix } = handle.props

    return (
      <TraceLine status={traceStatus(status)} data-subagent-status={status} mix={mix}>
        <StatusIcon status={status} />
        <TraceTitle>{title}</TraceTitle>
        {status === 'cancelled' ? <TraceDescription>{` ${cancelledLabel}`}</TraceDescription> : null}
        {description ? <TraceDescription>{` ${description}`}</TraceDescription> : null}
      </TraceLine>
    )
  }
}

export interface SubagentToolCallLineProps {
  call: SubagentToolCall
  /** The words after a cancelled call's title. Defaults to "Cancelled". */
  cancelledLabel?: string
}

/** One tool call: a line, or a row that opens its output in a Code Block. */
export function SubagentToolCallLine(handle: Handle<SubagentToolCallLineProps>) {
  let announcer = createLineAnnouncer(handle)

  return () => {
    let { call, cancelledLabel = 'Cancelled' } = handle.props
    let line = (
      <StatusLine title={call.title} status={call.status} cancelledLabel={cancelledLabel} mix={announcer.lineRef} />
    )
    announcer.rendered(call.status, call.output !== undefined)

    if (call.output === undefined) return line

    return (
      <TraceCollapsible>
        <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm" variant={call.status === 'error' ? 'destructive' : 'default'}>
            <CodeBlockContent wrap mix={outputStyles}>
              {call.output}
            </CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    )
  }
}

export interface SubagentProps {
  run: SubagentRun
  /** Whether the run is open, for a run you control. Nested runs keep their own state. */
  open?: boolean
  /** Whether the run starts open. Defaults to true, so its calls show as they come. */
  defaultOpen?: boolean
  /** Called when the reader opens or closes this run or a run nested in it, with that run's ID. */
  onOpenChange?: (open: boolean, id: string) => void
  /** The words after a cancelled run's or call's title. Defaults to "Cancelled". */
  cancelledLabel?: string
}

/**
 * A row for one run, inside a Trace: a status icon, the title and how long
 * it ran. It opens to the task with the model and tools, the tool calls and
 * nested runs, and the result. A run with none of those is a line.
 */
export function Subagent(handle: Handle<SubagentProps>) {
  // The reader's own choice, which wins over defaultOpen once they made it.
  let chosen: boolean | undefined
  let announcer = createLineAnnouncer(handle)

  return () => {
    let { run, open, defaultOpen = true, onOpenChange, cancelledLabel = 'Cancelled' } = handle.props
    let steps = run.steps ?? []
    let line = (
      <StatusLine
        title={run.title}
        status={run.status}
        description={run.duration}
        cancelledLabel={cancelledLabel}
        mix={announcer.lineRef}
      />
    )
    let details = run.model !== undefined || (run.tools?.length ?? 0) > 0
    let row = details || Boolean(run.task) || steps.length > 0 || Boolean(run.result)
    announcer.rendered(run.status, row)

    if (!row) return line

    return (
      <TraceCollapsible
        data-subagent={run.id}
        open={open ?? chosen ?? defaultOpen}
        mix={onOwnChange((next) => {
          onOpenChange?.(next, run.id)
          if (handle.props.open !== undefined) return
          chosen = next
          void handle.update()
        })}
      >
        <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted mix={contentStyles}>
          {details ? (
            <div mix={badgesStyles}>
              {run.model ? <Badge variant="secondary">{run.model}</Badge> : null}
              {(run.tools ?? []).map((tool) => (
                <Badge key={tool} variant="outline" mix={toolBadgeStyles}>
                  {tool}
                </Badge>
              ))}
            </div>
          ) : null}
          {run.task ? <p>{run.task}</p> : null}
          {steps.length > 0 ? (
            <Trace>
              {steps.map((step) =>
                step.type === 'subagent' ? (
                  <Subagent key={step.id} run={step} onOpenChange={onOpenChange} cancelledLabel={cancelledLabel} />
                ) : (
                  <SubagentToolCallLine key={step.id} call={step} cancelledLabel={cancelledLabel} />
                ),
              )}
            </Trace>
          ) : null}
          {run.result ? <p>{run.result}</p> : null}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    )
  }
}

export interface SubagentListProps extends Omit<TraceProps, 'children'> {
  runs: SubagentRun[]
  /** Called when the reader opens or closes a run, nested ones too, with the run's ID. */
  onOpenChange?: (open: boolean, id: string) => void
  /** The words after a cancelled run's or call's title. Defaults to "Cancelled". */
  cancelledLabel?: string
}

/**
 * The subagent runs of a reply, in one Trace, keyed by their IDs. Set
 * announce to have screen readers hear each change of status.
 */
export function SubagentList(handle: Handle<SubagentListProps>) {
  return () => {
    let { runs, onOpenChange, cancelledLabel, ...props } = handle.props

    return (
      <Trace {...props}>
        {runs.map((run) => (
          <Subagent key={run.id} run={run} onOpenChange={onOpenChange} cancelledLabel={cancelledLabel} />
        ))}
      </Trace>
    )
  }
}

const widthStyles = css({ width: '100%', maxWidth: '24rem' })
const demoStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: space(4),
  width: '100%',
  maxWidth: '24rem',
})

const exampleRuns: SubagentRun[] = [
  {
    type: 'subagent',
    id: 'research',
    title: 'Ran the research agent',
    status: 'done',
    duration: '48s',
    model: 'example/research-model',
    tools: ['runCommand'],
    task: 'Find out why image optimization reruns on every deploy.',
    steps: [
      { type: 'tool', id: 'grep', title: 'Ran grep -rn cacheKey scripts', status: 'done' },
      {
        type: 'tool',
        id: 'sed',
        title: 'Ran sed -n 13,15p scripts/optimize-images.ts',
        status: 'done',
        output: 'const cacheKey = process.env.COMMIT_SHA',
      },
      {
        type: 'subagent',
        id: 'history',
        title: 'Ran the history agent',
        status: 'done',
        duration: '12s',
        steps: [{ type: 'tool', id: 'log', title: 'Ran git log -3 -- scripts', status: 'done' }],
        result: 'The cache key changed to the commit SHA three weeks ago.',
      },
    ],
    result: 'The cache is keyed on the commit SHA.',
  },
  {
    type: 'subagent',
    id: 'benchmark',
    title: 'Failed to run the benchmark agent',
    status: 'error',
    duration: '3s',
    steps: [
      {
        type: 'tool',
        id: 'bench',
        title: 'Failed to run pnpm bench',
        status: 'error',
        output: 'ERR_PNPM_NO_SCRIPT  Missing script: bench',
      },
    ],
  },
  {
    type: 'subagent',
    id: 'docs',
    title: 'Running the docs agent',
    status: 'cancelled',
    steps: [{ type: 'tool', id: 'search', title: 'Searching the image docs', status: 'cancelled' }],
  },
]

/**
 * Runs in each state: one done, with its details, its calls and a nested
 * run, one failed and one cancelled. Pass your own runs as plain data.
 */
export const SubagentExample = clientEntry(
  import.meta.url,
  function SubagentExample(handle: Handle<{ runs?: SubagentRun[]; cancelledLabel?: string }>) {
    return () => (
      <SubagentList
        runs={handle.props.runs ?? exampleRuns}
        cancelledLabel={handle.props.cancelledLabel}
        mix={widthStyles}
      />
    )
  },
)

const commands = [
  {
    command: 'grep -rn cacheKey scripts',
    output: 'scripts/optimize-images.ts:14:  const cacheKey = process.env.COMMIT_SHA',
  },
  {
    command: 'sed -n 13,15p scripts/optimize-images.ts',
    output:
      'const cacheDir = ".next/cache/images"\nconst cacheKey = process.env.COMMIT_SHA\nconst cached = await restoreCache(cacheDir, cacheKey)',
  },
  { command: 'ls public/images | wc -l', output: '1240' },
]
const report = 'The cache is keyed on the commit SHA, so every deploy misses it and optimizes all 1,240 images again.'

/**
 * The research run after `done` commands, and the report once all are done.
 * Stopped, the command that was running and the run are cancelled.
 */
export function scriptedRun(done: number, stopped = false): SubagentRun {
  let finished = done >= commands.length
  let open: SubagentStatus = stopped ? 'cancelled' : 'running'
  let steps: SubagentStep[] = commands
    .slice(0, Math.min(done + 1, commands.length))
    .map((step, index) =>
      index < done
        ? { type: 'tool', id: `step-${index}`, title: `Ran ${step.command}`, status: 'done', output: step.output }
        : { type: 'tool', id: `step-${index}`, title: `Running ${step.command}`, status: open },
    )

  return {
    type: 'subagent',
    id: 'research',
    title: finished ? 'Ran the research agent' : 'Running the research agent',
    status: finished ? 'done' : open,
    task: 'Find out why image optimization reruns on every deploy.',
    steps,
    result: finished ? report : undefined,
  }
}

/**
 * A subagent run played from a script: its tool calls arrive one by one,
 * then its report. Stop cancels the call that runs and the run. The list
 * announces each change of status. It starts with the finished run, so the
 * page shows it before the script runs.
 */
export const SubagentDemo = clientEntry(
  import.meta.url,
  function SubagentDemo(handle: Handle<{ interval?: number; cancelledLabel?: string }>) {
    let done = commands.length
    let stopped = false
    let running = false
    let timer: ReturnType<typeof setInterval> | undefined
    let stopTimer = () => clearInterval(timer)
    handle.signal.addEventListener('abort', stopTimer)

    function start() {
      stopTimer()
      done = 0
      stopped = false
      running = true
      timer = setInterval(() => {
        done++
        if (done >= commands.length) {
          stopTimer()
          running = false
        }
        void handle.update()
      }, handle.props.interval ?? 1000)
      void handle.update()
    }

    function stop() {
      stopTimer()
      stopped = true
      running = false
      void handle.update()
    }

    return () => (
      <div mix={demoStyles}>
        <SubagentList runs={[scriptedRun(done, stopped)]} cancelledLabel={handle.props.cancelledLabel} announce />
        <Button variant="outline" size="sm" mix={on('click', () => (running ? stop() : start()))}>
          {running ? 'Stop' : 'Run again'}
        </Button>
      </div>
    )
  },
)
