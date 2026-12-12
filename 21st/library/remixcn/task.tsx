// RemixCN Task: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on } from 'remix/component'
import type { Handle } from 'remix/component'

import { CircleAlertIcon, CircleCheckIcon, Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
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
import type { TraceProps, TraceStatus } from '#remixcn/ui/trace.tsx'

// A task is a piece of work the agent is doing, with the steps it took so
// far. Task and TaskList take plain data keyed by your IDs, so a task or step
// keeps its place, and a task its open state, when the data updates or
// reorders. They run in the browser inside your client entry, as TaskDemo
// does. Before that, each task shows the state it starts in.

export const taskStatuses = ['running', 'done', 'error', 'cancelled'] as const

/** Where the work stands: still running, done, failed, or stopped before it finished. */
export type TaskStatus = (typeof taskStatuses)[number]

export interface TaskStep {
  /** Your ID for the step, unique within its task. */
  id: string
  /** What the step does or did, such as "Reading app/page.tsx" or "Read app/page.tsx". */
  title: string
  status: TaskStatus
  /** Makes the step a link, such as to the file it read. */
  href?: string
}

export interface TaskData {
  /** Your ID for the task, unique within its list. */
  id: string
  /** What the agent is doing while it runs, such as "Updating the page metadata", then what it did. */
  title: string
  steps: TaskStep[]
  /** The task's own status. Leave it out to take it from the steps, as getTaskStatus does. */
  status?: TaskStatus
}

/**
 * A task's status: its own, or else the steps': failed when a step failed,
 * running while a step runs or before the first one, cancelled when a step
 * was cancelled, and done otherwise.
 */
export function getTaskStatus(task: Pick<TaskData, 'steps' | 'status'>): TaskStatus {
  if (task.status) return task.status

  let statuses = new Set(task.steps.map((step) => step.status))
  if (statuses.has('error')) return 'error'
  if (statuses.has('running') || statuses.size === 0) return 'running'
  if (statuses.has('cancelled')) return 'cancelled'
  return 'done'
}

/** The Trace status a line shows. Done and cancelled work shows none: its title and words say it. */
function traceStatus(status: TaskStatus): TraceStatus | undefined {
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

function StatusIcon(handle: Handle<{ status: TaskStatus }>) {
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

export interface TaskStepLineProps {
  step: TaskStep
  /** The words after a cancelled step's title. Defaults to "Cancelled". */
  cancelledLabel?: string
}

/** One step: a line with its title, or a link when it has an href. */
export function TaskStepLine(handle: Handle<TaskStepLineProps>) {
  return () => {
    let { step, cancelledLabel = 'Cancelled' } = handle.props
    let line = (
      <TraceLine status={traceStatus(step.status)} data-step-status={step.status}>
        <TraceTitle>{step.title}</TraceTitle>
        {step.status === 'cancelled' ? <TraceDescription>{` ${cancelledLabel}`}</TraceDescription> : null}
      </TraceLine>
    )

    return step.href ? <a href={step.href}>{line}</a> : line
  }
}

export interface TaskProps {
  task: TaskData
  /** Whether the task is open, for a task you control. */
  open?: boolean
  /** Whether the task starts open. Leave it out to keep it open while it runs, until the reader opens or closes it. */
  defaultOpen?: boolean
  /** Called when the reader opens or closes the task. */
  onOpenChange?: (open: boolean, id: string) => void
  /** The words after a cancelled task's or step's title. Defaults to "Cancelled". */
  cancelledLabel?: string
}

/**
 * A row for one task, inside a Trace: a status icon and the title, which
 * opens the steps. The steps stay in the document while it's closed.
 */
export function Task(handle: Handle<TaskProps>) {
  // The reader's own choice, which wins over the status once they made it.
  let chosen: boolean | undefined

  return () => {
    let { task, open, defaultOpen, onOpenChange, cancelledLabel = 'Cancelled' } = handle.props
    let status = getTaskStatus(task)

    return (
      <TraceCollapsible
        data-task-status={status}
        open={open ?? chosen ?? defaultOpen ?? status === 'running'}
        mix={onOwnChange((next) => {
          onOpenChange?.(next, task.id)
          if (handle.props.open !== undefined) return
          chosen = next
          void handle.update()
        })}
      >
        <TraceCollapsibleTrigger>
          <TraceLine status={traceStatus(status)}>
            <StatusIcon status={status} />
            <TraceTitle>{task.title}</TraceTitle>
            {status === 'cancelled' ? <TraceDescription>{` ${cancelledLabel}`}</TraceDescription> : null}
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          <Trace>
            {task.steps.map((step) => (
              <TaskStepLine key={step.id} step={step} cancelledLabel={cancelledLabel} />
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    )
  }
}

export interface TaskListProps extends Omit<TraceProps, 'children'> {
  tasks: TaskData[]
  /** Called when the reader opens or closes a task, with the task's ID. */
  onOpenChange?: (open: boolean, id: string) => void
  /** The words after a cancelled task's or step's title. Defaults to "Cancelled". */
  cancelledLabel?: string
}

/**
 * The tasks of a reply, in one Trace, keyed by their IDs. Set announce to
 * have screen readers hear each change of status.
 */
export function TaskList(handle: Handle<TaskListProps>) {
  return () => {
    let { tasks, onOpenChange, cancelledLabel, ...props } = handle.props

    return (
      <Trace {...props}>
        {tasks.map((task) => (
          <Task key={task.id} task={task} onOpenChange={onOpenChange} cancelledLabel={cancelledLabel} />
        ))}
      </Trace>
    )
  }
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const widthStyles = css({ width: '100%', maxWidth: '24rem' })
const demoStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: space(4),
  width: '100%',
  maxWidth: '24rem',
})

const exampleTasks: TaskData[] = [
  {
    id: 'find',
    title: 'Found the project files',
    steps: [
      { id: 'search', title: 'Searched for generateMetadata', status: 'done' },
      { id: 'layout', title: 'Read app/layout.tsx', status: 'done', href: '#app-layout' },
      { id: 'page', title: 'Read app/page.tsx', status: 'done', href: '#app-page' },
    ],
  },
  {
    id: 'update',
    title: 'Failed to update the page metadata',
    steps: [
      { id: 'layout', title: 'Edited app/layout.tsx', status: 'done' },
      { id: 'page', title: 'Failed to edit app/page.tsx', status: 'error' },
    ],
  },
  {
    id: 'images',
    title: 'Optimizing the Open Graph image',
    steps: [{ id: 'resize', title: 'Resizing public/og.png', status: 'cancelled' }],
  },
  {
    id: 'tests',
    title: 'Running the metadata tests',
    steps: [
      { id: 'unit', title: 'Ran the unit tests', status: 'done' },
      { id: 'e2e', title: 'Running the end-to-end tests', status: 'running' },
    ],
  },
]

/**
 * Tasks in each status: done, failed, cancelled and running. The running
 * one starts open. Pass your own tasks as plain data.
 */
export const TaskExample = clientEntry(
  import.meta.url,
  function TaskExample(handle: Handle<{ tasks?: TaskData[]; cancelledLabel?: string }>) {
    return () => (
      <TaskList
        tasks={handle.props.tasks ?? exampleTasks}
        cancelledLabel={handle.props.cancelledLabel}
        mix={widthStyles}
      />
    )
  },
)

interface ScriptedTask {
  id: string
  title: [running: string, done: string]
  steps: Array<[running: string, done: string]>
}

const script: ScriptedTask[] = [
  {
    id: 'find',
    title: ['Finding the project files', 'Found the project files'],
    steps: [
      ['Searching for generateMetadata', 'Searched for generateMetadata'],
      ['Reading app/layout.tsx', 'Read app/layout.tsx'],
      ['Reading app/page.tsx', 'Read app/page.tsx'],
    ],
  },
  {
    id: 'update',
    title: ['Updating the page metadata', 'Updated the page metadata'],
    steps: [
      ['Editing app/layout.tsx', 'Edited app/layout.tsx'],
      ['Editing app/page.tsx', 'Edited app/page.tsx'],
    ],
  },
]

/** Each task takes one tick per step, and one more to finish. */
const scriptTicks = script.reduce((sum, task) => sum + task.steps.length + 1, 0)

/**
 * The tasks after a number of ticks of the script, as a stream would have
 * written them. Stopped, the step that was running is cancelled.
 */
export function scriptedTasks(ticks: number, stopped = false): TaskData[] {
  let left = ticks
  let tasks: TaskData[] = []

  for (let task of script) {
    if (left <= 0) break
    let done = Math.min(left - 1, task.steps.length)
    left -= task.steps.length + 1
    let running: TaskStatus = stopped ? 'cancelled' : 'running'

    tasks.push({
      id: task.id,
      title: task.title[done < task.steps.length ? 0 : 1],
      steps: task.steps.slice(0, done + 1).map(([during, after], index) => ({
        id: `${task.id}-${index}`,
        title: index < done ? after : during,
        status: index < done ? 'done' : running,
      })),
    })
  }

  return tasks
}

/**
 * Plays timed ticks, the way a streamed response arrives. Starting again,
 * stopping or leaving the page drops the ticks still waiting.
 */
function createTicker(signal: AbortSignal, onTick: () => void) {
  let timer: ReturnType<typeof setInterval> | undefined
  let stop = () => clearInterval(timer)
  signal.addEventListener('abort', stop)

  return {
    start(interval: number) {
      stop()
      timer = setInterval(onTick, interval)
    },
    stop,
  }
}

/**
 * Tasks that update as the agent works, played from a script. A running
 * task opens and closes once it's done, until you open or close it
 * yourself. Stop cancels the step that runs. The list announces each change
 * of status. It starts with the finished run, so the page shows it before
 * the script runs.
 */
export const TaskDemo = clientEntry(
  import.meta.url,
  function TaskDemo(handle: Handle<{ interval?: number; cancelledLabel?: string }>) {
    let ticks = scriptTicks
    let stopped = false
    let running = false
    // A new run starts with new rows, so they follow the status again.
    let run = 0
    let ticker = createTicker(handle.signal, () => {
      ticks++
      if (ticks >= scriptTicks) {
        running = false
        ticker.stop()
      }
      void handle.update()
    })

    function start() {
      run++
      ticks = 1
      stopped = false
      running = true
      ticker.start(handle.props.interval ?? 900)
      void handle.update()
    }

    function stop() {
      ticker.stop()
      stopped = true
      running = false
      void handle.update()
    }

    return () => (
      <div mix={demoStyles}>
        {[
          <TaskList
            key={run}
            tasks={scriptedTasks(ticks, stopped)}
            cancelledLabel={handle.props.cancelledLabel}
            announce
          />,
        ]}
        <Button variant="outline" size="sm" mix={on('click', () => (running ? stop() : start()))}>
          {running ? 'Stop' : 'Run again'}
        </Button>
      </div>
    )
  },
)
