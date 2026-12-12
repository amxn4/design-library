// RemixCN Test Results: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on } from 'remix/component'
import type { Handle } from 'remix/component'

import { CheckIcon, Icon, XIcon } from '#remixcn/lib/icons.tsx'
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

// Test Results is a test run an agent started: a Trace row whose line
// counts what passed and failed, with a row for each suite and a line for
// each test, and the error of each failure in a Code Block. The parts run in
// the browser inside your client entry. Before that, and on a page that
// renders only on the server, they show the rows as they start: a failed
// run and its suites with a failure open, the others closed. The examples
// at the end are client entries.

export type TestCaseStatus = 'passed' | 'failed' | 'skipped'

/** One test and how it ended. */
export interface TestCaseResult {
  name: string
  status: TestCaseStatus
  /** The failure's message and stack, as plain text. It renders as text, never as HTML. */
  error?: string
}

/** The tests of one file. */
export interface TestSuiteResult {
  name: string
  tests: TestCaseResult[]
}

export interface TestCounts {
  total: number
  failed: number
  skipped: number
}

/** Counts the tests, and the failed and skipped ones among them. */
export function countTests(tests: readonly TestCaseResult[]): TestCounts {
  return {
    total: tests.length,
    failed: tests.filter((test) => test.status === 'failed').length,
    skipped: tests.filter((test) => test.status === 'skipped').length,
  }
}

/** Says the counts in words, such as "14 tests, 2 failed, 1 skipped". Zero failed or skipped stay out. */
export function formatTestCounts({ total, failed, skipped }: TestCounts): string {
  return [
    `${total} ${total === 1 ? 'test' : 'tests'}`,
    failed > 0 ? `${failed} failed` : '',
    skipped > 0 ? `${skipped} skipped` : '',
  ]
    .filter(Boolean)
    .join(', ')
}

export interface TestCaseProps {
  test: TestCaseResult
  /** Whether a failed test's error shows from the start. Defaults to true. */
  defaultOpen?: boolean
}

export interface TestSuiteProps {
  suite: TestSuiteResult
  /** Whether the suite's tests show from the start. Defaults to whether one failed. */
  defaultOpen?: boolean
}

/** A test run, as the caller knows it so far. */
export interface TestRun {
  /** The command that runs the tests, such as "pnpm test checkout". */
  command: string
  /** The suites once the run ended. */
  suites?: TestSuiteResult[]
  /** True while the tests run. */
  running?: boolean
  /** Why the tests couldn't run, such as a tool error. It shows as the row's detail. */
  error?: string
}

/** How a run ended, or that it still runs. */
export type TestRunState = 'running' | 'passed' | 'failed' | 'empty' | 'error'

/** What the run's line shows: its state, its Trace status, its title, and the counts once it ran. */
export interface TestRunSummary {
  state: TestRunState
  status?: TraceStatus
  title: string
  counts?: TestCounts
}

export interface TestResultsProps extends TestRun, Omit<TraceCollapsibleProps, 'open' | 'defaultOpen' | 'children'> {
  /** Whether the detail shows, for a row you control. */
  open?: boolean
  /** Whether the detail shows from the start of each run. Defaults to whether the run failed. */
  defaultOpen?: boolean
  /** Called when the reader opens or closes the row. */
  onOpenChange?: (open: boolean) => void
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const errorRule = css({ maxHeight: '16rem' })
const emptyRule = css({ margin: 0, color: 'var(--muted-foreground)' })

function FlaskConicalIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M10 3.5h4M10.5 3.5v6L5 18.5a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L13.5 9.5v-6M7.5 15h9" />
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

function CircleDashedIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M10.1 3.2a9 9 0 0 1 3.8 0M17.6 5a9 9 0 0 1 1.9 2.4M20.8 10.1a9 9 0 0 1 0 3.8M19 17.6a9 9 0 0 1-2.4 1.9M13.9 20.8a9 9 0 0 1-3.8 0M6.4 19a9 9 0 0 1-1.9-2.4M3.2 13.9a9 9 0 0 1 0-3.8M5 6.4a9 9 0 0 1 2.4-1.9" />
    </Icon>
  )
}

/** A failure's message and stack in a small Code Block that scrolls past 16rem. */
function TestError(handle: Handle<{ error: string }>) {
  return () => (
    <CodeBlock size="sm">
      <CodeBlockContent wrap mix={errorRule}>
        {handle.props.error}
      </CodeBlockContent>
    </CodeBlock>
  )
}

/**
 * One test: a line with its name. A failed test is a row whose detail is
 * its error, and a skipped one says so in its title.
 */
export function TestCase(handle: Handle<TestCaseProps>) {
  return () => {
    let { test, defaultOpen = true } = handle.props

    if (test.status === 'failed') {
      let line = (
        <TraceLine status="error">
          <TraceIcon>
            <XIcon />
          </TraceIcon>
          <TraceTitle>{test.name}</TraceTitle>
        </TraceLine>
      )
      if (!test.error) return line

      return (
        <TraceCollapsible data-test-status="failed" defaultOpen={defaultOpen}>
          <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <TestError error={test.error} />
          </TraceCollapsibleContent>
        </TraceCollapsible>
      )
    }

    return (
      <TraceLine data-test-status={test.status}>
        <TraceIcon>{test.status === 'skipped' ? <CircleDashedIcon /> : <CheckIcon />}</TraceIcon>
        <TraceTitle>{test.status === 'skipped' ? `Skipped ${test.name}` : test.name}</TraceTitle>
      </TraceLine>
    )
  }
}

/**
 * The tests of one file as a row, such as "cart.test.ts, 3 tests". It keeps
 * its tests' rows while it's closed, so they open as the reader left them.
 */
export function TestSuite(handle: Handle<TestSuiteProps>) {
  return () => {
    let { suite, defaultOpen } = handle.props
    let counts = countTests(suite.tests)

    return (
      <TraceCollapsible data-test-suite={suite.name} defaultOpen={defaultOpen ?? counts.failed > 0}>
        <TraceCollapsibleTrigger>
          <TraceLine status={counts.failed > 0 ? 'error' : undefined} statusLabel={counts.failed > 0 ? '' : undefined}>
            <TraceIcon>
              <FileCodeIcon />
            </TraceIcon>
            <TraceTitle>
              {suite.name}, {formatTestCounts(counts)}
            </TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>
          <Trace>
            {suite.tests.map((test) => (
              <TestCase key={test.name} test={test} />
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    )
  }
}

/**
 * Reads how a test run went: running while it runs, failed when it
 * couldn't run or ended without results, empty when it found no tests, and
 * otherwise passed or failed by its tests.
 */
export function summarizeTestResults(run: TestRun): TestRunSummary {
  let { command, suites, running, error } = run
  if (running) return { state: 'running', status: 'running', title: `Running ${command}` }
  if (error !== undefined || suites === undefined) {
    return { state: 'error', status: 'error', title: `Failed to run ${command}` }
  }

  let counts = countTests(suites.flatMap((suite) => suite.tests))
  if (counts.total === 0) return { state: 'empty', title: `Found no tests for ${command}`, counts }
  let title = `Ran ${formatTestCounts(counts)}`
  return counts.failed > 0 ? { state: 'failed', status: 'error', title, counts } : { state: 'passed', title, counts }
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
 * A test run as one Trace row, from the start of the run to its results,
 * so its line stays in place and an announcing Trace reads each change.
 * Its line counts the tests once they ran, and it opens to a row for each
 * suite. While the tests run, and when they couldn't run or none were
 * found, its detail says so in plain text. A failed run opens by itself,
 * unless the reader opened or closed it during that run.
 */
export function TestResults(handle: Handle<TestResultsProps>) {
  let chosen: boolean | undefined
  let wasRunning = false

  return () => {
    let { command, suites, running = false, error, open, defaultOpen, onOpenChange, mix, ...props } = handle.props
    let { state, status, title } = summarizeTestResults({ command, suites, running, error })

    // A new run follows its results again.
    if (running && !wasRunning) chosen = undefined
    wasRunning = running

    let detail =
      state === 'running' ? (
        <p mix={emptyRule}>Waiting for results</p>
      ) : state === 'error' ? (
        error ? (
          <TestError error={error} />
        ) : (
          <p mix={emptyRule}>No results</p>
        )
      ) : state === 'empty' ? (
        <p mix={emptyRule}>No tests matched</p>
      ) : (
        <Trace>
          {(suites ?? []).map((suite) => (
            <TestSuite key={suite.name} suite={suite} />
          ))}
        </Trace>
      )

    return (
      <TraceCollapsible
        data-test-results={state}
        {...props}
        open={open ?? chosen ?? defaultOpen ?? (state === 'failed' || state === 'error')}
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
          <TraceLine status={status} statusLabel={status === 'error' ? '' : undefined}>
            <TraceIcon>
              <FlaskConicalIcon />
            </TraceIcon>
            <TraceTitle>{title}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent keepMounted>{detail}</TraceCollapsibleContent>
      </TraceCollapsible>
    )
  }
}

// The examples. Their tests and failures are invented.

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

const checkoutSuites: TestSuiteResult[] = [
  {
    name: 'cart.test.ts',
    tests: [
      { name: 'adds an item', status: 'passed' },
      { name: 'removes an item', status: 'passed' },
      { name: 'applies a discount code', status: 'passed' },
    ],
  },
  {
    name: 'payment.test.ts',
    tests: [
      { name: 'charges the saved card', status: 'passed' },
      {
        name: 'retries a declined card',
        status: 'failed',
        error: 'Expected 2 charge attempts, received 1\n\n  at retries a declined card (app/payment.test.ts:58:22)',
      },
    ],
  },
]

const checkoutAnswer =
  'One test failed. The payment client does not retry a declined card, so the second charge attempt never happens.'

export interface TestResultsDemoProps {
  /** Milliseconds the tests run while it replays. Defaults to 1500. */
  delay?: number
}

/**
 * A run of the checkout tests with one failure. Replay runs it again: the
 * line runs, then counts the results and opens on the failure, and the list
 * announces the change to screen readers.
 */
export const TestResultsDemo = clientEntry(
  import.meta.url,
  function TestResultsDemo(handle: Handle<TestResultsDemoProps>) {
    let running = false
    let timer: ReturnType<typeof setTimeout> | undefined
    handle.signal.addEventListener('abort', () => clearTimeout(timer))

    function replay() {
      clearTimeout(timer)
      running = true
      void handle.update()
      timer = setTimeout(() => {
        running = false
        void handle.update()
      }, handle.props.delay ?? 1500)
    }

    return () => (
      <div mix={exampleRule}>
        <Trace announce>
          <TestResults command="pnpm test checkout" running={running} suites={running ? undefined : checkoutSuites} />
        </Trace>
        {running ? null : <p>{checkoutAnswer}</p>}
        <Button variant="outline" size="sm" disabled={running} focusableWhenDisabled mix={on('click', replay)}>
          Replay
        </Button>
      </div>
    )
  },
)

const accountSuites: TestSuiteResult[] = [
  {
    name: 'auth.test.ts',
    tests: [
      { name: 'logs in with valid credentials', status: 'passed' },
      { name: 'rejects an invalid password', status: 'passed' },
      { name: 'refreshes an expired token', status: 'passed' },
    ],
  },
  {
    name: 'user-api.test.ts',
    tests: [
      { name: 'creates a user', status: 'passed' },
      {
        name: 'updates a user profile',
        status: 'failed',
        error: 'Expected status 200, received 500\n\n  at updates a user profile (app/user-api.test.ts:45:12)',
      },
      { name: 'deletes a user', status: 'skipped' },
    ],
  },
  {
    name: 'db.test.ts',
    tests: [
      { name: 'connects to the database', status: 'passed' },
      {
        name: 'times out a slow query',
        status: 'failed',
        error: 'Exceeded timeout of 5000 ms for a test.\n\n  at times out a slow query (app/db.test.ts:22:3)',
      },
    ],
  },
]

/** Suites grouped by file: the run and the suites with a failure start open. */
export const TestResultsSuites = clientEntry(import.meta.url, function TestResultsSuites() {
  return () => (
    <div mix={exampleRule}>
      <Trace>
        <TestResults command="pnpm test" suites={accountSuites} />
      </Trace>
    </div>
  )
})

/** Every other state: a run that passed, one that runs, one that found no tests, and one that couldn't run. */
export const TestResultsStates = clientEntry(import.meta.url, function TestResultsStates() {
  return () => (
    <div mix={exampleRule}>
      <Trace>
        <TestResults command="pnpm test cart" suites={checkoutSuites.slice(0, 1)} />
        <TestResults command="pnpm test reports" running />
        <TestResults command="pnpm test emails" suites={[]} />
        <TestResults command="pnpm test:e2e" error="Executable doesn't exist: chromium" />
      </Trace>
    </div>
  )
})
