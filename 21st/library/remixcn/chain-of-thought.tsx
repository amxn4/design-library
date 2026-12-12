// RemixCN Chain of Thought: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, Fragment, on } from 'remix/component'
import type { Handle, Props, RemixNode } from 'remix/component'

import { ChevronRightIcon, CircleAlertIcon, CircleCheckIcon, Icon, SearchIcon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { mirrorInRtl } from '#remixcn/lib/styles.ts'
import { Badge } from '#remixcn/ui/badge.tsx'
import type { BadgeProps } from '#remixcn/ui/badge.tsx'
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
import type {
  TraceCollapsibleContentProps,
  TraceCollapsibleTriggerProps,
  TraceLineProps,
  TraceStatus,
} from '#remixcn/ui/trace.tsx'

// Chain of Thought is a summary row of a Trace, such as "Researched in 3
// steps", that opens into the steps an agent took. Each step is a line, or a
// row that opens its detail, such as search results or a log. Put the
// summary in a Trace. The parts run in the browser inside your client
// entry; before that, and on a page that only renders on the server, they
// show the state they start in.

export interface ChainOfThoughtProps extends Props<'div'> {
  /**
   * The summary's status: running while the agent works, error once a step
   * failed, or left out once it's done. It opens while it runs, unless the
   * reader chose otherwise.
   */
  status?: TraceStatus
  /** Whether the summary is open, for one the caller controls. It wins over the status and the reader. */
  open?: boolean
  /** Whether the summary starts open. Left out, it follows the status until the reader opens or closes it. */
  defaultOpen?: boolean
  /** Called with the next state when the reader opens or closes the summary. */
  onOpenChange?: (open: boolean) => void
}

export interface ChainOfThoughtHeaderProps extends TraceCollapsibleTriggerProps {
  /** The icon before the title. Defaults to the summary's status icon. */
  icon?: RemixNode
  /** Secondary text after the title, such as a duration. */
  description?: RemixNode
}

export interface ChainOfThoughtContentProps extends TraceCollapsibleContentProps {}

export interface ChainOfThoughtStepProps extends Omit<TraceLineProps, 'children'> {
  /** The step, in the tense of its status, such as "Searching the web" or "Searched the web". */
  label: RemixNode
  /** Secondary text after the label, such as a count. */
  description?: RemixNode
  /** The icon before the label. Defaults to the step's status icon. */
  icon?: RemixNode
  /** Makes the step a link, such as to the page it read. A step with detail ignores it. */
  href?: string
  /** Whether a step with detail starts open. The reader opens and closes it from then on. */
  defaultOpen?: boolean
  /** The step's detail, such as search results or a log. A step with detail opens and closes. */
  children?: RemixNode
}

export interface ChainOfThoughtImageProps extends Props<'figure'> {
  /** Words under the image that say what it shows. */
  caption?: RemixNode
}

interface ChainOfThoughtContext {
  status?: TraceStatus
  /** False while there are no steps, so there's nothing to open yet. */
  collapsible: boolean
}

type PartElement = { type: unknown; props: { children?: RemixNode } }

function isElement(node: RemixNode): node is RemixNode & PartElement {
  return typeof node === 'object' && node !== null && !Array.isArray(node) && 'type' in node
}

// Elements that show something of their own without children, such as an image.
const shownWithoutChildren = new Set([
  'img',
  'svg',
  'video',
  'audio',
  'canvas',
  'iframe',
  'embed',
  'object',
  'input',
  'select',
  'textarea',
  'hr',
])

// Text counts as content, and so does an element that shows something of its
// own, such as a bare image, and a component, whose output is unknown until it
// renders. Empty strings, arrays, fragments and empty wrappers don't.
function hasContent(node: RemixNode): boolean {
  if (Array.isArray(node)) return node.some(hasContent)
  if (typeof node === 'string') return node.trim() !== ''
  if (typeof node === 'number') return true
  if (node == null || typeof node === 'boolean') return false
  if (isElement(node) && typeof node.type === 'string' && shownWithoutChildren.has(node.type)) return true
  if (isElement(node) && (typeof node.type === 'string' || node.type === Fragment)) {
    return hasContent(node.props.children)
  }
  return true
}

// The ChainOfThoughtContent among the summary's children, also inside arrays and fragments.
function findContent(node: RemixNode): PartElement | undefined {
  if (Array.isArray(node)) {
    for (let child of node) {
      let found = findContent(child)
      if (found) return found
    }
    return undefined
  }
  if (!isElement(node)) return undefined
  if (node.type === ChainOfThoughtContent) return node
  return node.type === Fragment ? findContent(node.props.children) : undefined
}

function CircleIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <circle cx="12" cy="12" r="9" />
    </Icon>
  )
}

/** A spinner while it runs, an alert once it failed, an empty circle before it starts, and a check once it's done. */
export function ChainOfThoughtStatusIcon(handle: Handle<{ status?: TraceStatus }>) {
  return () => {
    let { status } = handle.props
    if (status === 'running') return <Spinner decorative />
    if (status === 'error') return <CircleAlertIcon />
    if (status === 'pending') return <CircleIcon />
    return <CircleCheckIcon />
  }
}

const rowRule = css({ display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0 })

/**
 * The summary row. It's a plain line until it has steps, then a
 * collapsible row that opens while it runs and closes when it's done. Once
 * the reader opens or closes it, their choice wins until the next run starts.
 */
export function ChainOfThought(handle: Handle<ChainOfThoughtProps, ChainOfThoughtContext>) {
  let choice = handle.props.defaultOpen
  let running = handle.props.status === 'running'

  function change(next: boolean) {
    handle.props.onOpenChange?.(next)
    if (handle.props.open !== undefined) return
    choice = next
    void handle.update()
  }

  return () => {
    let { status, open, defaultOpen: _defaultOpen, onOpenChange: _onOpenChange, children, mix, ...props } = handle.props
    // A new run starts with the summary following it again.
    if (status === 'running' && !running) choice = undefined
    running = status === 'running'

    let content = findContent(children)
    let collapsible = content === undefined || hasContent(content.props.children)
    handle.context.set({ status, collapsible })

    if (!collapsible) {
      return (
        <div data-slot="chain-of-thought" {...props} mix={[rowRule, mix]}>
          {children}
        </div>
      )
    }

    return (
      <TraceCollapsible
        data-slot="chain-of-thought"
        {...props}
        open={open ?? choice ?? running}
        mix={[
          // The caller's handlers run first, so they can cancel the change.
          mix,
          on<HTMLDivElement, typeof collapsibleChangeType>(collapsibleChangeType, (event) => {
            // A step's change bubbles through the summary.
            if (event.target !== event.currentTarget) return
            // Listeners around the row see the change after this one and may
            // still cancel it, so it applies once the dispatch is over.
            queueMicrotask(() => {
              if (!event.defaultPrevented) change(event.open)
            })
          }),
        ]}
      >
        {children}
      </TraceCollapsible>
    )
  }
}

/**
 * The summary's line, such as "Researched in 3 steps", with the summary's
 * status. It's the button that opens the steps once there are any.
 */
export function ChainOfThoughtHeader(handle: Handle<ChainOfThoughtHeaderProps>) {
  return () => {
    let summary = handle.context.get(ChainOfThought) as ChainOfThoughtContext | undefined
    let status = summary?.status
    let { icon, description, children, ...props } = handle.props

    let line = (
      <TraceLine status={status}>
        <TraceIcon>{icon ?? <ChainOfThoughtStatusIcon status={status} />}</TraceIcon>
        <TraceTitle>{children}</TraceTitle>
        {description === undefined ? null : <TraceDescription>{description}</TraceDescription>}
      </TraceLine>
    )
    if (summary && !summary.collapsible) return line

    return (
      <TraceCollapsibleTrigger data-slot="chain-of-thought-header" {...props}>
        {line}
      </TraceCollapsibleTrigger>
    )
  }
}

/**
 * The steps, in a Trace. It stays in the document while the summary is
 * closed, so each step keeps its open state. It renders nothing while
 * there are no steps.
 */
export function ChainOfThoughtContent(handle: Handle<ChainOfThoughtContentProps>) {
  return () => {
    let summary = handle.context.get(ChainOfThought) as ChainOfThoughtContext | undefined
    if (summary && !summary.collapsible) return null
    let { keepMounted = true, children, ...props } = handle.props

    return (
      <TraceCollapsibleContent data-slot="chain-of-thought-content" keepMounted={keepMounted} {...props}>
        <Trace>{children}</Trace>
      </TraceCollapsibleContent>
    )
  }
}

const onwardRule = css(mirrorInRtl)

/**
 * One step: a line, a link when it has an href, or a row that opens its
 * detail when it has children. Its status adds color, motion and words.
 */
export function ChainOfThoughtStep(handle: Handle<ChainOfThoughtStepProps>) {
  return () => {
    let { label, description, icon, href, defaultOpen, children, status, ...props } = handle.props

    let line = (
      <TraceLine {...props} status={status}>
        <TraceIcon>{icon ?? <ChainOfThoughtStatusIcon status={status} />}</TraceIcon>
        <TraceTitle>{label}</TraceTitle>
        {description === undefined ? null : <TraceDescription>{description}</TraceDescription>}
        {href !== undefined && !hasContent(children) ? (
          <TraceIcon mix={onwardRule}>
            <ChevronRightIcon />
          </TraceIcon>
        ) : null}
      </TraceLine>
    )

    if (hasContent(children)) {
      return (
        <TraceCollapsible data-slot="chain-of-thought-step-row" defaultOpen={defaultOpen}>
          <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
          <TraceCollapsibleContent>{children}</TraceCollapsibleContent>
        </TraceCollapsible>
      )
    }
    if (href !== undefined) {
      return (
        <a data-slot="chain-of-thought-step-link" href={href}>
          {line}
        </a>
      )
    }
    return line
  }
}

const resultsRule = css({ display: 'flex', flexWrap: 'wrap', gap: 'calc(var(--spacing) * 1.5)', minWidth: 0 })

/** A row of search results, such as the sites a search found, in a step's detail. */
export function ChainOfThoughtSearchResults(handle: Handle<Props<'div'>>) {
  return () => {
    let { mix, ...props } = handle.props

    return <div data-slot="chain-of-thought-search-results" {...props} mix={[resultsRule, mix]} />
  }
}

const resultRule = css({ maxWidth: '100%', overflowWrap: 'anywhere', whiteSpace: 'normal' })

/** One search result, such as a site's hostname, as a secondary Badge. */
export function ChainOfThoughtSearchResult(handle: Handle<BadgeProps>) {
  return () => {
    let { variant = 'secondary', mix, ...props } = handle.props

    return <Badge data-slot="chain-of-thought-search-result" variant={variant} {...props} mix={[resultRule, mix]} />
  }
}

const imageRule = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 'calc(var(--spacing) * 2)',
  minWidth: 0,
  margin: 0,
})
const imageFrameRule = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 0,
  maxWidth: '100%',
  padding: 'calc(var(--spacing) * 3)',
  overflow: 'hidden',
  borderRadius: 'var(--radius-lg)',
  backgroundColor: 'var(--muted)',
  '& > :where(img, svg)': { display: 'block', maxWidth: '100%', height: 'auto' },
})
const captionRule = css({
  color: 'var(--muted-foreground)',
  fontSize: 'var(--text-xs)',
  lineHeight: 'var(--text-xs--line-height)',
})

/** An image a step produced or read, such as a chart, on a muted frame, with a caption under it. */
export function ChainOfThoughtImage(handle: Handle<ChainOfThoughtImageProps>) {
  return () => {
    let { caption, children, mix, ...props } = handle.props

    return (
      <figure data-slot="chain-of-thought-image" {...props} mix={[imageRule, mix]}>
        <div mix={imageFrameRule}>{children}</div>
        {caption === undefined ? null : <figcaption mix={captionRule}>{caption}</figcaption>}
      </figure>
    )
  }
}

// Examples. Each one is a client entry with plain seed props, so the
// server renders readable HTML and the browser runs the rows' toggles.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const widthStyles = css({ width: '100%', maxWidth: '24rem' })
const outputStyles = css({ maxHeight: '16rem' })
const monoStyles = css({ fontFamily: 'var(--font-mono)' })
const demoStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: space(4),
  width: '100%',
  maxWidth: '24rem',
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
  '& p': { margin: 0 },
})
const questionStyles = css({ color: 'var(--muted-foreground)' })

/** A step as plain data, the way it arrives from a stream. */
export interface ChainOfThoughtStepSeed {
  /** Unique within its summary, such as a tool call's id. */
  id: string
  label: string
  status?: TraceStatus
  description?: string
  href?: string
  defaultOpen?: boolean
  /** A log the step read, shown in a code block. */
  log?: string
  /** Why the step failed, shown in a destructive code block. */
  error?: string
  /** The hostnames a search found. */
  results?: string[]
  /** The files a code search found. */
  files?: string[]
  /** Bar heights, 0 to 100, of a chart the step drew. */
  chart?: number[]
}

export interface ChainOfThoughtPreviewProps {
  title: string
  status?: TraceStatus
  steps: ChainOfThoughtStepSeed[]
  defaultOpen?: boolean
}

function Output(handle: Handle<{ children: string; failed?: boolean }>) {
  return () => (
    <CodeBlock size="sm" variant={handle.props.failed ? 'destructive' : 'default'}>
      <CodeBlockContent wrap mix={outputStyles}>
        {handle.props.children}
      </CodeBlockContent>
    </CodeBlock>
  )
}

function Chart(handle: Handle<{ bars: number[] }>) {
  return () => {
    let { bars } = handle.props
    let width = bars.length * 12

    return (
      <svg viewBox={`0 0 ${width} 100`} width={width * 2} role="img" aria-label="Deploy time per phase">
        {bars.map((height, index) => (
          <rect
            key={index}
            x={index * 12 + 2}
            y={100 - height}
            width="8"
            height={height}
            rx="1.5"
            fill="currentColor"
            opacity={index === bars.length - 1 ? '1' : '0.45'}
          />
        ))}
      </svg>
    )
  }
}

/** A step's detail from its seed, or nothing when it has none. */
function StepDetail(handle: Handle<{ step: ChainOfThoughtStepSeed }>) {
  return () => {
    let { step } = handle.props
    if (step.error !== undefined) return <Output failed>{step.error}</Output>
    if (step.log !== undefined) return <Output>{step.log}</Output>
    if (step.results !== undefined) {
      return (
        <ChainOfThoughtSearchResults>
          {step.results.map((result) => (
            <ChainOfThoughtSearchResult key={result}>{result}</ChainOfThoughtSearchResult>
          ))}
        </ChainOfThoughtSearchResults>
      )
    }
    if (step.files !== undefined) {
      return (
        <ChainOfThoughtSearchResults>
          {step.files.map((file) => (
            <ChainOfThoughtSearchResult key={file} mix={monoStyles}>
              {file}
            </ChainOfThoughtSearchResult>
          ))}
        </ChainOfThoughtSearchResults>
      )
    }
    if (step.chart !== undefined) {
      return (
        <ChainOfThoughtImage caption="Image optimization takes most of each deploy.">
          <Chart bars={step.chart} />
        </ChainOfThoughtImage>
      )
    }
    return null
  }
}

function hasDetail(step: ChainOfThoughtStepSeed) {
  return [step.error, step.log, step.results, step.files, step.chart].some((detail) => detail !== undefined)
}

/** The summary and its steps, from plain seed props. */
function Summary(handle: Handle<ChainOfThoughtPreviewProps>) {
  return () => {
    let { title, status, steps, defaultOpen } = handle.props

    return (
      <ChainOfThought status={status} defaultOpen={defaultOpen}>
        <ChainOfThoughtHeader>{title}</ChainOfThoughtHeader>
        <ChainOfThoughtContent>
          {steps.map((step) => (
            <ChainOfThoughtStep
              key={step.id}
              label={step.label}
              status={step.status}
              description={step.description}
              href={step.href}
              defaultOpen={step.defaultOpen}
              icon={step.results ? <SearchIcon /> : undefined}
            >
              {hasDetail(step) ? <StepDetail step={step} /> : null}
            </ChainOfThoughtStep>
          ))}
        </ChainOfThoughtContent>
      </ChainOfThought>
    )
  }
}

/** One summary in a Trace, from plain seed props. */
export const ChainOfThoughtPreview = clientEntry(
  import.meta.url,
  function ChainOfThoughtPreview(handle: Handle<ChainOfThoughtPreviewProps>) {
    return () => (
      <Trace mix={widthStyles}>
        <Summary {...handle.props} />
      </Trace>
    )
  },
)

const buildLog = 'install    41s\ncompile    38s\nimages   3m 52s'

const finishedSteps: ChainOfThoughtStepSeed[] = [
  { id: 'log', label: 'Read the build log for dpl_8Kx2', log: buildLog, defaultOpen: true },
  {
    id: 'web',
    label: 'Searched the web for image cache key',
    results: ['docs.example.com', 'status.example.com'],
  },
  {
    id: 'docs',
    label: 'Read the image optimization docs',
    href: 'https://nextjs.org/docs/app/api-reference/components/image',
  },
  { id: 'code', label: 'Searched the code for cacheKey', files: ['app.config.ts', 'scripts/optimize-images.ts'] },
  { id: 'chart', label: 'Charted the last five deploys', chart: [40, 46, 52, 58, 92] },
]

/** Finished and open, with every kind of step: a log, search results, a link, files and a chart. */
export function ChainOfThoughtFinished() {
  return () => <ChainOfThoughtPreview title="Researched in 5 steps" steps={finishedSteps} defaultOpen />
}

/** Finished and closed, as a summary is once its run ends. Its steps keep their state. */
export function ChainOfThoughtCollapsed() {
  return () => <ChainOfThoughtPreview title="Researched in 5 steps" steps={finishedSteps} />
}

/** Still running: open while the steps come in, one done, one running and one not started. */
export function ChainOfThoughtInProgress() {
  return () => (
    <ChainOfThoughtPreview
      title="Researching"
      status="running"
      steps={[
        { id: 'log', label: 'Read the build log for dpl_8Kx2', log: buildLog },
        { id: 'web', label: 'Searching the web for image cache key', status: 'running' },
        { id: 'code', label: 'Search the code for cacheKey', status: 'pending' },
      ]}
    />
  )
}

/** Finished with a failed step: the summary turns red and says so. */
export function ChainOfThoughtFailed() {
  return () => (
    <ChainOfThoughtPreview
      title="Researched in 2 steps, 1 failed"
      status="error"
      defaultOpen
      steps={[
        { id: 'log', label: 'Read the build log for dpl_8Kx2', log: buildLog },
        {
          id: 'web',
          label: 'Failed to search the web for image cache key',
          status: 'error',
          error: 'Search timed out after 30s',
        },
      ]}
    />
  )
}

/** Started, with no steps yet: a line, with nothing to open. */
export function ChainOfThoughtEmpty() {
  return () => <ChainOfThoughtPreview title="Researching" status="running" steps={[]} />
}

const demoQuestion = 'Why is the checkout deploy so slow?'
const demoAnswer =
  'Image optimization takes almost four minutes because its cache key includes the commit hash. Key it on the image directory instead.'

interface DemoStep {
  running: string
  done: string
  seed: Omit<ChainOfThoughtStepSeed, 'label'>
}

const demoSteps: DemoStep[] = [
  {
    running: 'Reading the build log for dpl_8Kx2',
    done: 'Read the build log for dpl_8Kx2',
    seed: { id: 'log', log: buildLog, defaultOpen: true },
  },
  {
    running: 'Searching the web for image cache key',
    done: 'Searched the web for image cache key',
    seed: { id: 'web', results: ['docs.example.com', 'status.example.com'] },
  },
  {
    running: 'Searching the code for cacheKey',
    done: 'Searched the code for cacheKey',
    seed: { id: 'code', files: ['app.config.ts', 'scripts/optimize-images.ts'] },
  },
]

/**
 * A streamed answer, played from a script: the summary opens while the
 * steps run and closes when the answer starts, unless you opened or closed
 * it. Run plays it again.
 */
export const ChainOfThoughtDemo = clientEntry(import.meta.url, function ChainOfThoughtDemo(handle: Handle) {
  let sent = false
  let started = 0
  let finished = 0
  let answered = false
  let timers: Array<ReturnType<typeof setTimeout>> = []
  handle.signal.addEventListener('abort', () => timers.forEach(clearTimeout))

  function run() {
    timers.forEach(clearTimeout)
    sent = true
    started = finished = 0
    answered = false
    void handle.update()
    let at = 0
    let steps: Array<[number, () => void]> = [
      ...demoSteps.flatMap((_, index): Array<[number, () => void]> => [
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

  let seeds = () =>
    demoSteps.slice(0, started).map(({ running, done, seed }, index): ChainOfThoughtStepSeed => {
      if (index < finished) return { ...seed, label: done }
      return { id: seed.id, label: running, status: 'running' }
    })

  return () => (
    <div mix={demoStyles}>
      {sent ? <p mix={questionStyles}>{demoQuestion}</p> : null}
      {sent ? (
        <Trace mix={widthStyles}>
          <Summary
            title={answered ? `Researched in ${demoSteps.length} steps` : 'Researching'}
            status={answered ? undefined : 'running'}
            steps={seeds()}
          />
        </Trace>
      ) : null}
      {answered ? <p>{demoAnswer}</p> : null}
      <Button variant="outline" size="sm" disabled={sent && !answered} focusableWhenDisabled mix={on('click', run)}>
        {sent ? 'Run again' : 'Run'}
      </Button>
    </div>
  )
})
