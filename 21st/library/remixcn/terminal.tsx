// RemixCN Terminal: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { Button } from '#remixcn/ui/button.tsx'
import { CodeBlock, CodeBlockContent } from '#remixcn/ui/code-block.tsx'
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
import type { TraceCollapsibleProps, TraceStatus } from '#remixcn/ui/trace.tsx'

// Terminal is a shell command an agent runs, such as a lint, a test run or a
// build: a Trace row whose line says what ran and how it ended, and whose
// detail is the command's output in a Code Block. Terminal and
// TerminalOutput run in the browser inside your client entry. Before that,
// and on a page that renders only on the server, they show their first
// state as text. The examples at the end are client entries.

/** A command and what it printed so far. */
export interface TerminalRun {
  /** The command line, such as "pnpm build". */
  command: string
  /** The output so far, as plain text. It renders as text, never as HTML. */
  output?: string
  /** True while the command runs. */
  running?: boolean
  /** The exit code once the command ended: 0 for success. */
  exitCode?: number
  /** Why the command couldn't run, such as a tool error. It shows in place of the output. */
  error?: string
}

/** How a command ended, or that it still runs. */
export type TerminalState = 'running' | 'succeeded' | 'exited' | 'failed'

/** What the line shows for a command: its state, its Trace status and its title. */
export interface TerminalSummary {
  state: TerminalState
  status?: TraceStatus
  title: string
}

/**
 * Reads how a command went: running while it runs, succeeded on exit code
 * 0, exited on any other code, and failed when it couldn't run or ended
 * without an exit code.
 */
export function summarizeTerminal(run: TerminalRun): TerminalSummary {
  let { command, running, exitCode, error } = run
  if (running) return { state: 'running', status: 'running', title: `Running ${command}` }
  if (error === undefined && exitCode === 0) return { state: 'succeeded', title: `Ran ${command}` }
  if (error === undefined && exitCode !== undefined) {
    return { state: 'exited', status: 'error', title: `${command} exited with code ${exitCode}` }
  }
  return { state: 'failed', status: 'error', title: `Failed to run ${command}` }
}

export interface TerminalOutputProps {
  /** The output so far. */
  output: string
  /** True while more output may arrive: the output follows its newest line and says it's busy. */
  running?: boolean
  /** The text that shows when there's no output. Defaults to "Waiting for output" while running and "No output" after. */
  emptyLabel?: string
}

export interface TerminalProps extends TerminalRun, Omit<TraceCollapsibleProps, 'open' | 'defaultOpen' | 'children'> {
  /** Whether the output shows, for a row you control. */
  open?: boolean
  /**
   * Whether the output shows from the start. Left out, the row opens once
   * the first output arrives while the command runs, and stays open after.
   */
  defaultOpen?: boolean
  /** Called when the reader opens or closes the row. */
  onOpenChange?: (open: boolean) => void
  /** The text that shows when there's no output, as in TerminalOutput. */
  emptyLabel?: string
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const outputRule = css({ maxHeight: '16rem' })
const emptyRule = css({ margin: 0, color: 'var(--muted-foreground)' })

// The output counts as read to its end within this many pixels, which
// covers rounding at zoom levels.
const liveEdgeSlack = 4

function atLiveEdge(node: HTMLElement) {
  return node.scrollHeight - node.clientHeight - node.scrollTop <= liveEdgeSlack
}

const olderKeys = new Set(['ArrowUp', 'PageUp', 'Home'])

function towardOlder(event: Event) {
  if (event instanceof WheelEvent) return event.deltaY < 0
  return event instanceof KeyboardEvent && olderKeys.has(event.key)
}

function TerminalIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M5 7.5 9.5 12 5 16.5M12 17h7" />
    </Icon>
  )
}

/**
 * The output of a command in a small Code Block that scrolls past 16rem.
 * While the reader is at its newest line, it follows each new line. Once
 * they scroll back, it stays where they are, and following picks up again
 * when they scroll to the end. A scroll toward the end counts once it
 * reaches the end there was when they turned the wheel, touched or pressed a
 * key, since it can land after more lines arrived; then the output moves on
 * to the newest line. A scroll toward older lines never does, and a wheel or
 * key toward them stops following at once, before its scroll lands. Output that
 * doesn't continue the last, such as a new run, starts at its end. The
 * block is in the tab order, so the keyboard scrolls it too.
 */
export function TerminalOutput(handle: Handle<TerminalOutputProps>) {
  let node: HTMLPreElement | undefined
  let following = true
  let shown = ''
  let aim = Infinity
  let top = 0

  let follow = ref<HTMLPreElement>((element, signal) => {
    node = element
    element.scrollTop = element.scrollHeight
    let beforeScroll = (event: Event) => {
      aim = element.scrollHeight - element.clientHeight
      if (element.scrollTop > 0 && towardOlder(event)) following = false
    }
    for (let type of ['wheel', 'keydown', 'pointerdown', 'touchstart']) {
      element.addEventListener(type, beforeScroll, { signal, passive: true })
    }
    top = element.scrollTop
    element.addEventListener(
      'scroll',
      () => {
        let back = element.scrollTop < top
        top = element.scrollTop
        following = atLiveEdge(element)
        if (back || following) aim = Infinity
        else if (element.scrollTop >= aim - liveEdgeSlack) {
          aim = Infinity
          following = true
          element.scrollTop = element.scrollHeight
          top = element.scrollTop
        }
      },
      { signal },
    )
    signal.addEventListener('abort', () => {
      if (node === element) node = undefined
    })
  })

  return () => {
    let { output, running, emptyLabel } = handle.props

    if (output !== shown) {
      if (!output.startsWith(shown)) following = true
      else if (following && node && node.scrollTop < top - 1) following = false
      shown = output
      handle.queueTask(() => {
        if (!following || !node) return
        node.scrollTop = node.scrollHeight
        top = node.scrollTop
        aim = Infinity
      })
    }

    if (output === '') {
      return (
        <p data-slot="terminal-empty" mix={emptyRule}>
          {emptyLabel ?? (running ? 'Waiting for output' : 'No output')}
        </p>
      )
    }

    return (
      <CodeBlock size="sm">
        <CodeBlockContent wrap aria-busy={running ? 'true' : undefined} mix={[outputRule, follow]}>
          {output}
        </CodeBlockContent>
      </CodeBlock>
    )
  }
}

/**
 * Calls back for the row's own change only: a nested row's change event
 * bubbles through it too. A listener on the row or on any ancestor may
 * cancel the change, so it calls back once the event has finished its way,
 * and only when nobody cancelled it.
 */
function onOwnChange(handler: (open: boolean) => void) {
  return on<HTMLDivElement, typeof collapsibleChangeType>(collapsibleChangeType, (event) => {
    if (event.target !== event.currentTarget) return
    // The event is dispatched from script, so this runs after its last listener.
    queueMicrotask(() => {
      if (!event.defaultPrevented) handler(event.open)
    })
  })
}

/**
 * One command as a Trace row: a line with a terminal icon and a title that
 * says what ran and how it ended, and the output underneath. Put it in a
 * Trace, with announce to have screen readers hear each change of state.
 */
export function Terminal(handle: Handle<TerminalProps>) {
  let chosen = handle.props.defaultOpen
  let wasRunning = false

  return () => {
    let {
      command,
      output = '',
      running = false,
      exitCode,
      error,
      open,
      defaultOpen,
      onOpenChange,
      emptyLabel,
      mix,
      ...props
    } = handle.props
    let { state, status, title } = summarizeTerminal({ command, running, exitCode, error })

    // A new run follows its output again, and the row opens with its first line.
    if (running && !wasRunning) chosen = defaultOpen
    wasRunning = running
    if (chosen === undefined && running && output !== '') chosen = true

    return (
      <TraceCollapsible
        data-terminal={state}
        {...props}
        open={open ?? chosen ?? false}
        mix={[
          mix,
          onOwnChange((next) => {
            chosen = next
            onOpenChange?.(next)
            void handle.update()
          }),
        ]}
      >
        <TraceCollapsibleTrigger>
          <TraceLine status={status} statusLabel={state === 'failed' ? '' : undefined}>
            <TraceIcon>
              <TerminalIcon />
            </TraceIcon>
            <TraceTitle>{title}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <TerminalOutput output={error ?? output} running={running} emptyLabel={emptyLabel} />
        </TraceCollapsibleContent>
      </TraceCollapsible>
    )
  }
}

// The examples. Their commands and output are invented.

const exampleRule = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: space(4),
  width: '100%',
  maxWidth: '24rem',
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
  '& > p': { margin: 0 },
})

interface ScriptedCommand {
  command: string
  lines: string[]
  exitCode: number
}

const demoCommands: ScriptedCommand[] = [
  {
    command: 'pnpm lint',
    lines: ['> acme-invoices@0.1.0 lint', '> oxlint .', '', 'Found 0 warnings and 0 errors.'],
    exitCode: 0,
  },
  {
    command: 'pnpm test',
    lines: [
      '> acme-invoices@0.1.0 test',
      '> remix test',
      '',
      ' ✓ app/invoices/totals.test.ts (8 tests) 12ms',
      ' ✓ app/invoices/tax.test.ts (6 tests) 9ms',
      ' ✓ app/invoices/numbering.test.ts (4 tests) 3ms',
      ' ✓ app/customers/search.test.ts (7 tests) 18ms',
      ' ✓ app/customers/import.test.ts (5 tests) 41ms',
      ' ✓ app/payments/reminders.test.ts (6 tests) 22ms',
      ' ✓ app/payments/matching.test.ts (9 tests) 35ms',
      ' ✓ app/reports/aging.test.ts (4 tests) 14ms',
      ' ✓ app/reports/export.test.ts (3 tests) 61ms',
      ' ✓ app/settings/currency.test.ts (5 tests) 4ms',
      '',
      ' Test Files  10 passed (10)',
      '      Tests  57 passed (57)',
    ],
    exitCode: 0,
  },
  {
    command: 'pnpm build',
    lines: [
      '> acme-invoices@0.1.0 build',
      '> node build.ts',
      '',
      ' ✓ Compiled 48 modules in 1.8s',
      ' ✓ Wrote 12 routes',
      '',
      'Route                 Size',
      '/                     4.1 kB',
      '/invoices             9.6 kB',
      '/invoices/:id         7.2 kB',
    ],
    exitCode: 0,
  },
]

const demoAnswer = 'Lint and tests pass, and the build wrote all 12 routes.'

/**
 * Plays timed steps, the way a streamed response arrives, and renders after
 * each. Starting again or leaving the page stops the steps still waiting.
 */
function createReplay(handle: Pick<Handle, 'signal' | 'update'>) {
  let run: AbortController | undefined
  handle.signal.addEventListener('abort', () => run?.abort())

  return (steps: Array<[delay: number, apply: () => void]>) => {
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
  }
}

export interface TerminalDemoProps {
  /** Milliseconds between two lines of output while it replays. Defaults to 200. */
  delay?: number
}

/**
 * Three commands an agent ran, with the output they printed. Replay streams
 * them again, line by line: each row opens once its output starts, and the
 * list announces each change of state to screen readers.
 */
export const TerminalDemo = clientEntry(import.meta.url, function TerminalDemo(handle: Handle<TerminalDemoProps>) {
  let replay = createReplay(handle)
  // How many commands started, and how many lines the last one printed.
  let started = demoCommands.length
  let printed = Infinity
  let finished = demoCommands.length

  function start() {
    let delay = handle.props.delay ?? 200
    started = printed = finished = 0
    void handle.update()
    replay([
      ...demoCommands.flatMap(({ lines }, index): Array<[number, () => void]> => [
        [
          delay,
          () => {
            started = index + 1
            printed = 0
          },
        ],
        ...lines.map((): [number, () => void] => [delay, () => void printed++]),
        [delay, () => void (finished = index + 1)],
      ]),
      [delay, () => void (printed = Infinity)],
    ])
  }

  return () => {
    let done = finished === demoCommands.length && printed === Infinity

    return (
      <div mix={exampleRule}>
        <Trace announce>
          {demoCommands.slice(0, started).map(({ command, lines, exitCode }, index) => {
            let last = index === started - 1
            let shown = last && !done ? lines.slice(0, printed) : lines
            return (
              <Terminal
                key={command}
                command={command}
                output={shown.join('\n')}
                running={index >= finished}
                exitCode={index < finished ? exitCode : undefined}
                defaultOpen={done && last ? true : undefined}
              />
            )
          })}
        </Trace>
        {done ? <p>{demoAnswer}</p> : null}
        <Button variant="outline" size="sm" disabled={!done} focusableWhenDisabled mix={on('click', start)}>
          Replay
        </Button>
      </div>
    )
  }
})

const lintOutput = `> acme-invoices@0.1.0 lint
> oxlint .

  × eslint(no-unused-vars): Variable 'total' is declared but never used.
    ╭─[app/invoices/totals.ts:14:7]
 14 │   let total = 0
    ·       ─────
    ╰────

  × eslint(no-undef): 'currency' is not defined.
    ╭─[app/settings/currency.ts:42:5]
 42 │     currency.format(amount)
    ·     ────────
    ╰────

Found 0 warnings and 2 errors.
 ELIFECYCLE  Command failed with exit code 1.`

/** A command that exits with code 1: its row starts open on its output. */
export const TerminalError = clientEntry(import.meta.url, function TerminalError() {
  return () => (
    <div mix={exampleRule}>
      <Trace>
        <Terminal command="pnpm install" exitCode={0} output="Lockfile is up to date, resolution step is skipped" />
        <Terminal command="pnpm lint" exitCode={1} output={lintOutput} defaultOpen />
      </Trace>
    </div>
  )
})

/** Every state: running with its first output, exited cleanly without output, not found, and exited with a code. */
export const TerminalStates = clientEntry(import.meta.url, function TerminalStates() {
  return () => (
    <div mix={exampleRule}>
      <Trace>
        <Terminal command="pnpm dev" running output={'> acme-invoices@0.1.0 dev\n> node --watch server.ts'} />
        <Terminal command="git add app/invoices" exitCode={0} defaultOpen />
        <Terminal command="pnpm --version" error="command not found: pnpm" defaultOpen />
        <Terminal
          command="pnpm typecheck"
          exitCode={2}
          output="app/invoices/tax.ts(8,3): error TS2322: Type 'string' is not assignable to type 'number'."
        />
      </Trace>
    </div>
  )
})
