// RemixCN Queue: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { CircleCheckIcon, Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { Button } from '#remixcn/ui/button.tsx'
import { collapsibleChangeType } from '#remixcn/ui/collapsible.tsx'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '#remixcn/ui/trace.tsx'
import type { TraceProps } from '#remixcn/ui/trace.tsx'

// The agent's todo list, in two sections: what is left and what is done.
// Queue takes plain data keyed by your IDs, so a todo keeps its place, and
// a todo with a description its open state, when the list updates or
// reorders, and when it moves to the other section. Keyboard focus moves
// with it. It runs in the browser inside your client entry, as QueueDemo
// does. Before that, the sections show the state they start in.

export const queueTodoStatuses = ['pending', 'in_progress', 'completed'] as const

/** The statuses of the AI SDK's todo tools: waiting, being worked on, or done. */
export type QueueTodoStatus = (typeof queueTodoStatuses)[number]

export interface QueueTodo {
  /** Your ID for the todo, unique within the list. */
  id: string
  title: string
  /** More about the todo. A todo with one opens to show it. */
  description?: string
  status: QueueTodoStatus
}

export type QueueSection = 'pending' | 'completed'

export interface QueueProps extends Omit<TraceProps, 'children'> {
  todos: QueueTodo[]
  /**
   * Whether the agent still works on the list. The todo in progress
   * shimmers, and screen readers hear it's in progress, only while it does.
   */
  running?: boolean
  /** The sections that start open. Defaults to both. */
  defaultOpen?: QueueSection[]
  /** Called when the reader opens or closes a section. */
  onOpenChange?: (open: boolean, section: QueueSection) => void
  /** The title of the section of todos left. Defaults to "2 to do". */
  pendingTitle?: (count: number) => string
  /** The title of the section of todos done. Defaults to "1 completed". */
  completedTitle?: (count: number) => string
}

function CircleIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <circle cx="12" cy="12" r="9" />
    </Icon>
  )
}

function CircleDotIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" />
    </Icon>
  )
}

function ListTodoIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <rect x="3" y="5" width="6" height="6" rx="1" />
      <path d="M13 6h8M13 12h8M13 18h8M3 17l2 2 4-4" />
    </Icon>
  )
}

function ListChecksIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="m3 7 2 2 4-4M3 17l2 2 4-4M13 6h8M13 12h8M13 18h8" />
    </Icon>
  )
}

/** Calls back for the row's own change only: a todo's change event bubbles through its section too. */
function onOwnChange(handler: (open: boolean) => void) {
  return on<HTMLDivElement, typeof collapsibleChangeType>(collapsibleChangeType, (event) => {
    if (event.target === event.currentTarget) handler(event.open)
  })
}

export interface QueueItemProps {
  todo: QueueTodo
  /** Whether the agent still works on the list, as on Queue. */
  running?: boolean
  /** Whether the description is open, for a todo you control. */
  open?: boolean
  /** Called when the reader opens or closes the description, with the todo's ID. */
  onOpenChange?: (open: boolean, id: string) => void
}

/** One todo: a line with its status icon and title, or a row that opens its description. */
export function QueueItem(handle: Handle<QueueItemProps>) {
  return () => {
    let { todo, running = false, open } = handle.props
    let line = (
      <TraceLine
        status={running && todo.status === 'in_progress' ? 'running' : undefined}
        data-todo-status={todo.status}
      >
        <TraceIcon>
          {todo.status === 'completed' ? (
            <CircleCheckIcon />
          ) : todo.status === 'in_progress' ? (
            <CircleDotIcon />
          ) : (
            <CircleIcon />
          )}
        </TraceIcon>
        <TraceTitle>{todo.title}</TraceTitle>
      </TraceLine>
    )

    if (!todo.description) return line

    return (
      <TraceCollapsible
        data-todo-id={todo.id}
        open={open}
        mix={onOwnChange((next) => handle.props.onOpenChange?.(next, handle.props.todo.id))}
      >
        <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
        <TraceCollapsibleContent>{todo.description}</TraceCollapsibleContent>
      </TraceCollapsible>
    )
  }
}

const triggerSlot = '[data-slot="trace-collapsible-trigger"]'

/**
 * The todo list: a section of todos left and one of todos done, each a row
 * with its count that opens its todos. A section without todos isn't shown.
 * A todo that moves to the other section is a new row there: Queue keeps
 * its description open if the reader opened it, and moves keyboard focus to
 * it, or to its section's row while that section is closed.
 */
export function Queue(handle: Handle<QueueProps>) {
  // The todos whose description the reader opened, by ID.
  let opened = new Set<string>()
  let root: HTMLElement | undefined

  /** The ID of the todo whose row has keyboard focus, before the update renders. */
  function focusedTodo() {
    let active = root?.ownerDocument.activeElement
    if (!root || !active || !root.contains(active) || !active.matches(triggerSlot)) return undefined
    return active.closest('[data-todo-id]')?.getAttribute('data-todo-id') ?? undefined
  }

  /** Focuses the todo's row again once the update left focus nowhere, as when the todo moved. */
  function refocus(id: string) {
    let document = root?.ownerDocument
    let active = document?.activeElement
    if (!root || !document || (active && active !== document.body && active.isConnected)) return
    let row = Array.from(root.querySelectorAll('[data-todo-id]')).find(
      (todo) => todo.getAttribute('data-todo-id') === id,
    )
    let trigger = row?.querySelector<HTMLElement>(triggerSlot)
    trigger?.focus()
    if (!row || document.activeElement === trigger) return
    row.closest('[data-queue-section]')?.querySelector<HTMLElement>(`:scope > ${triggerSlot}`)?.focus()
  }

  function setTodoOpen(open: boolean, id: string) {
    if (open) opened.add(id)
    else opened.delete(id)
    void handle.update()
  }

  let rootRef = ref<HTMLDivElement>((node, signal) => {
    root = node
    signal.addEventListener('abort', () => {
      if (root === node) root = undefined
    })
  })

  return () => {
    let {
      todos,
      running = false,
      defaultOpen = ['pending', 'completed'],
      onOpenChange,
      pendingTitle = (count) => `${count} to do`,
      completedTitle = (count) => `${count} completed`,
      mix,
      ...props
    } = handle.props
    let ids = new Set(todos.map((todo) => todo.id))
    for (let id of opened) if (!ids.has(id)) opened.delete(id)
    let focused = focusedTodo()
    if (focused !== undefined) handle.queueTask(() => refocus(focused))
    let sections = [
      {
        key: 'pending' as const,
        title: pendingTitle,
        icon: <ListTodoIcon />,
        todos: todos.filter((todo) => todo.status !== 'completed'),
      },
      {
        key: 'completed' as const,
        title: completedTitle,
        icon: <ListChecksIcon />,
        todos: todos.filter((todo) => todo.status === 'completed'),
      },
    ]

    return (
      <Trace {...props} mix={[rootRef, mix]}>
        {sections.map((section) =>
          section.todos.length === 0 ? null : (
            <TraceCollapsible
              key={section.key}
              data-queue-section={section.key}
              defaultOpen={defaultOpen.includes(section.key)}
              mix={onOwnChange((open) => onOpenChange?.(open, section.key))}
            >
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>{section.icon}</TraceIcon>
                  <TraceTitle>{section.title(section.todos.length)}</TraceTitle>
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent keepMounted>
                <Trace>
                  {section.todos.map((todo) => (
                    <QueueItem
                      key={todo.id}
                      todo={todo}
                      running={running}
                      open={opened.has(todo.id)}
                      onOpenChange={setTodoOpen}
                    />
                  ))}
                </Trace>
              </TraceCollapsibleContent>
            </TraceCollapsible>
          ),
        )}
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

const exampleTodos: QueueTodo[] = [
  {
    id: 'guide',
    title: 'Write the migration guide',
    description: 'Cover the renamed props and the new data attributes.',
    status: 'completed',
  },
  { id: 'changeset', title: 'Add a changeset', status: 'completed' },
  {
    id: 'focus-ring',
    title: 'Fix the focus ring on the select trigger',
    description: 'It is clipped by overflow: hidden on the field.',
    status: 'in_progress',
  },
  { id: 'snapshots', title: 'Update the registry snapshots', status: 'pending' },
  {
    id: 'combobox-tests',
    title: 'Add tests for the combobox',
    description: 'Typing, clearing and keyboard selection.',
    status: 'pending',
  },
]

/**
 * Todos with descriptions: each one with a description opens to show it.
 * The completed section starts closed. Pass your own todos as plain data.
 */
export const QueueExample = clientEntry(
  import.meta.url,
  function QueueExample(handle: Handle<{ todos?: QueueTodo[]; running?: boolean }>) {
    return () => (
      <Queue
        todos={handle.props.todos ?? exampleTodos}
        running={handle.props.running ?? true}
        defaultOpen={['pending']}
        mix={widthStyles}
      />
    )
  },
)

const script = [
  { id: 'tokens', title: 'Add a dark variant to the theme tokens' },
  { id: 'cookie', title: 'Read the theme from a cookie' },
  { id: 'toggle', title: 'Add a toggle to the settings page' },
  { id: 'contrast', title: 'Check contrast on the charts' },
]

/** The list once the agent finished `current` todos and works on the next one. */
export function scriptedTodos(current: number): QueueTodo[] {
  return script.map((todo, index) => ({
    ...todo,
    status: index < current ? 'completed' : index === current ? 'in_progress' : 'pending',
  }))
}

/**
 * A todo list the agent works through, played from a script: each todo
 * moves to the completed section once it's done. Stop leaves the todo in
 * progress where it is. It starts with the finished list, so the page shows
 * it before the script runs.
 */
export const QueueDemo = clientEntry(import.meta.url, function QueueDemo(handle: Handle<{ interval?: number }>) {
  let current = script.length
  let running = false
  let timer: ReturnType<typeof setInterval> | undefined
  let stopTimer = () => clearInterval(timer)
  handle.signal.addEventListener('abort', stopTimer)

  function start() {
    stopTimer()
    current = 0
    running = true
    timer = setInterval(() => {
      current++
      if (current >= script.length) stop()
      else void handle.update()
    }, handle.props.interval ?? 1400)
    void handle.update()
  }

  function stop() {
    stopTimer()
    running = false
    void handle.update()
  }

  return () => (
    <div mix={demoStyles}>
      <Queue todos={scriptedTodos(current)} running={running} announce />
      <Button variant="outline" size="sm" mix={on('click', () => (running ? stop() : start()))}>
        {running ? 'Stop' : 'Run again'}
      </Button>
    </div>
  )
})
