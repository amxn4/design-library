// RemixCN Plan: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, Fragment, on } from 'remix/component'
import type { Handle, Props, RemixNode } from 'remix/component'

import { CircleCheckIcon, Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { visuallyHidden } from '#remixcn/lib/styles.ts'
import { Button } from '#remixcn/ui/button.tsx'
import { collapsibleChangeType } from '#remixcn/ui/collapsible.tsx'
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
import type { TraceCollapsibleContentProps, TraceCollapsibleTriggerProps } from '#remixcn/ui/trace.tsx'

// Plan is a row of a Trace that opens into the steps an agent plans to take,
// such as "Plan: migrate to Base UI, 2 of 4 done". Its line runs while the
// plan streams. Put it in a Trace. The parts run in the browser inside your
// client entry; before that, and on a page that only renders on the server,
// they show the state they start in.

export const planStepStatuses = ['done', 'running', 'pending'] as const

/** Where a step of the plan stands. */
export type PlanStepStatus = (typeof planStepStatuses)[number]

export interface PlanProps extends Props<'div'> {
  /** Whether the plan is still streaming. Its line and its running step move while it is. */
  streaming?: boolean
  /** Whether the plan is open, for a plan the caller controls. */
  open?: boolean
  /** Whether the plan starts open. The reader opens and closes it from then on. */
  defaultOpen?: boolean
  /** Called with the next state when the reader opens or closes the plan. */
  onOpenChange?: (open: boolean) => void
}

export interface PlanHeaderProps extends TraceCollapsibleTriggerProps {
  /** The icon before the title. Defaults to a route. */
  icon?: RemixNode
}

export interface PlanContentProps extends TraceCollapsibleContentProps {}

export interface PlanStepProps extends Props<'span'> {
  status: PlanStepStatus
}

interface PlanContext {
  streaming: boolean
  /** False while the plan has no steps, so there's nothing to open yet. */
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

// The children of one type, also inside arrays and fragments, and the rest.
function splitChildren(node: RemixNode, type: unknown): { matching: PartElement[]; rest: RemixNode[] } {
  let matching: PartElement[] = []
  let rest: RemixNode[] = []
  let visit = (child: RemixNode) => {
    if (Array.isArray(child)) child.forEach(visit)
    else if (isElement(child) && child.type === Fragment) visit(child.props.children)
    else if (isElement(child) && child.type === type) matching.push(child)
    else rest.push(child)
  }
  visit(node)
  return { matching, rest }
}

function RouteIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <circle cx="6" cy="19" r="2.5" />
      <circle cx="18" cy="5" r="2.5" />
      <path d="M8.5 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.5" />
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

function CircleIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <circle cx="12" cy="12" r="9" />
    </Icon>
  )
}

const rowRule = css({ display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0 })

/**
 * The plan's row. It's a plain line until it has steps, then a collapsible
 * row. The reader opens and closes it; a streamed update never does.
 */
export function Plan(handle: Handle<PlanProps, PlanContext>) {
  // The reader's choice lives here, not in the collapsible, so it outlasts a
  // moment without steps, when the row is a plain line.
  let choice = handle.props.defaultOpen ?? false

  function change(next: boolean) {
    handle.props.onOpenChange?.(next)
    if (handle.props.open !== undefined) return
    choice = next
    void handle.update()
  }

  return () => {
    let {
      streaming = false,
      open,
      defaultOpen: _defaultOpen,
      onOpenChange: _onOpenChange,
      children,
      mix,
      ...props
    } = handle.props
    let { matching } = splitChildren(children, PlanContent)
    let content = matching[0]
    let collapsible = content === undefined || hasContent(content.props.children)
    handle.context.set({ streaming, collapsible })

    if (!collapsible) {
      return (
        <div data-slot="plan" {...props} data-streaming={streaming ? '' : undefined} mix={[rowRule, mix]}>
          {children}
        </div>
      )
    }

    return (
      <TraceCollapsible
        data-slot="plan"
        {...props}
        data-streaming={streaming ? '' : undefined}
        open={open ?? choice}
        mix={[
          // The caller's handlers run first, so they can cancel the change.
          mix,
          on<HTMLDivElement, typeof collapsibleChangeType>(collapsibleChangeType, (event) => {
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

const headerRule = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-start',
  columnGap: 'calc(var(--spacing) * 2)',
  rowGap: 'calc(var(--spacing) * 1)',
  minWidth: 0,
})
// The trigger takes the room the actions leave, up to its content's width.
// Below 10rem, the actions move under it instead of squeezing its title.
const headerTriggerRule = css({ flex: '1 1 10rem', maxWidth: 'max-content' })

/**
 * The plan's line: a route icon, then its PlanTitle and PlanDescription.
 * It's the button that opens the plan once it has steps, and runs while
 * the plan streams. A PlanAction among its children goes after the button,
 * since a button can't sit inside another. Your props reach the button.
 */
export function PlanHeader(handle: Handle<PlanHeaderProps>) {
  return () => {
    let plan = handle.context.get(Plan) as PlanContext | undefined
    let { icon, children, mix, ...props } = handle.props
    let { matching: actions, rest } = splitChildren(children, PlanAction)

    let line = (
      <TraceLine status={plan?.streaming ? 'running' : undefined}>
        <TraceIcon>{icon ?? <RouteIcon />}</TraceIcon>
        {rest}
      </TraceLine>
    )

    return (
      <div data-slot="plan-header" mix={headerRule}>
        {plan && !plan.collapsible ? (
          line
        ) : (
          <TraceCollapsibleTrigger data-slot="plan-trigger" {...props} mix={[headerTriggerRule, mix]}>
            {line}
          </TraceCollapsibleTrigger>
        )}
        {actions as RemixNode[]}
      </div>
    )
  }
}

/** The plan's name, such as "Plan: migrate to Base UI". Put it in PlanHeader. */
export function PlanTitle(handle: Handle<Props<'span'>>) {
  return () => <TraceTitle {...handle.props} />
}

/** Secondary text after the title, such as "2 of 4 done". Put it in PlanHeader. */
export function PlanDescription(handle: Handle<Props<'span'>>) {
  return () => <TraceDescription {...handle.props} />
}

/** Renders its children only: the whole header opens the plan, so there's no trigger of its own. */
export function PlanTrigger(handle: Handle<{ children?: RemixNode }>) {
  return () => handle.props.children
}

const actionRule = css({
  display: 'flex',
  flexShrink: 0,
  alignItems: 'center',
  gap: 'calc(var(--spacing) * 1)',
  marginInlineStart: 'auto',
})

/** Buttons for the plan, such as Edit, after the header's button. Put it in PlanHeader. */
export function PlanAction(handle: Handle<Props<'div'>>) {
  return () => {
    let { mix, ...props } = handle.props

    return <div data-slot="plan-action" {...props} mix={[actionRule, mix]} />
  }
}

const detailRule = css({
  display: 'flex',
  flexDirection: 'column',
  gap: 'calc(var(--spacing) * 2)',
  '& > p': { margin: 0 },
})

/**
 * The plan's detail: a description, if any, then its steps, in a Trace. It
 * renders nothing while the plan has no steps.
 */
export function PlanContent(handle: Handle<PlanContentProps>) {
  return () => {
    let plan = handle.context.get(Plan) as PlanContext | undefined
    if (plan && !plan.collapsible) return null
    let { children, mix, ...props } = handle.props

    return (
      <TraceCollapsibleContent data-slot="plan-content" {...props} mix={[detailRule, mix]}>
        <Trace>{children}</Trace>
      </TraceCollapsibleContent>
    )
  }
}

const hiddenRule = css(visuallyHidden)

/**
 * One step: a check once it's done, a dot while it runs and an empty circle
 * before it starts. A running step runs only while the plan streams; once
 * the stream stops, it says it didn't finish.
 */
export function PlanStep(handle: Handle<PlanStepProps>) {
  return () => {
    let plan = handle.context.get(Plan) as PlanContext | undefined
    let { status, children, ...props } = handle.props
    let running = status === 'running' && (plan?.streaming ?? true)
    let stopped = status === 'running' && !running

    return (
      <TraceLine
        {...props}
        data-plan-step={status}
        status={status === 'pending' ? 'pending' : running ? 'running' : undefined}
      >
        <TraceIcon>
          {status === 'done' ? <CircleCheckIcon /> : status === 'running' ? <CircleDotIcon /> : <CircleIcon />}
        </TraceIcon>
        <TraceTitle>
          {children}
          {stopped ? <span mix={hiddenRule}> (not finished)</span> : null}
        </TraceTitle>
      </TraceLine>
    )
  }
}

const footerRule = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 'calc(var(--spacing) * 2)',
  marginBlockStart: 'calc(var(--spacing) * 2)',
  color: 'var(--muted-foreground)',
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
  '& > p': { margin: 0 },
})

/** A row under the plan, such as a button that starts it. */
export function PlanFooter(handle: Handle<Props<'div'>>) {
  return () => {
    let { mix, ...props } = handle.props

    return <div data-slot="plan-footer" {...props} mix={[footerRule, mix]} />
  }
}

/** "2 of 4 done", from the steps' statuses. */
export function planProgress(steps: ReadonlyArray<{ status: PlanStepStatus }>): string {
  let done = steps.filter((step) => step.status === 'done').length
  return `${done} of ${steps.length} done`
}

// Examples. Each one is a client entry with plain seed props, so the
// server renders readable HTML and the browser runs the plan's toggle.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const widthStyles = css({ width: '100%', maxWidth: '24rem' })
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
export interface PlanStepSeed {
  title: string
  status: PlanStepStatus
}

export interface PlanPreviewProps {
  title: string
  steps: PlanStepSeed[]
  streaming?: boolean
  defaultOpen?: boolean
  /** Words above the steps. */
  description?: string
}

/** The plan from plain seed props. */
function PlanFromSeed(handle: Handle<PlanPreviewProps & { children?: RemixNode }>) {
  return () => {
    let { title, steps, streaming, defaultOpen, description, children } = handle.props

    return (
      <Plan streaming={streaming} defaultOpen={defaultOpen}>
        <PlanHeader>
          <PlanTitle>{title}</PlanTitle>
          {steps.length > 0 ? <PlanDescription>{planProgress(steps)}</PlanDescription> : null}
          {children}
        </PlanHeader>
        <PlanContent>
          {steps.length > 0 && description ? <p>{description}</p> : null}
          {steps.map((step) => (
            <PlanStep key={step.title} status={step.status}>
              {step.title}
            </PlanStep>
          ))}
        </PlanContent>
      </Plan>
    )
  }
}

/** One plan in a Trace, from plain seed props. */
export const PlanPreview = clientEntry(import.meta.url, function PlanPreview(handle: Handle<PlanPreviewProps>) {
  return () => (
    <Trace mix={widthStyles}>
      <PlanFromSeed {...handle.props} />
    </Trace>
  )
})

const planTitle = 'Plan: migrate to Base UI'
const stepTitles = [
  'Install @base-ui/react',
  'Replace the Radix imports',
  'Rename asChild to render',
  'Run the type checker',
]

/** The plan with the first `current` steps done, the next one running and the rest not started. */
function stepsAt(current: number): PlanStepSeed[] {
  return stepTitles.map((title, index) => ({
    title,
    status: index < current ? 'done' : index === current ? 'running' : 'pending',
  }))
}

/** Streaming and open: two steps done, one running, one not started. */
export function PlanInProgress() {
  return () => <PlanPreview title={planTitle} steps={stepsAt(2)} streaming defaultOpen />
}

/** Finished and open, with a description above the steps. */
export function PlanFinished() {
  return () => (
    <PlanPreview
      title={planTitle}
      steps={stepsAt(stepTitles.length)}
      description="Move the dialog components from Radix to Base UI, one import at a time."
      defaultOpen
    />
  )
}

/** Finished and closed. */
export function PlanCollapsed() {
  return () => <PlanPreview title={planTitle} steps={stepsAt(stepTitles.length)} />
}

/** Streaming, with no steps yet: a line, with nothing to open. */
export function PlanEmpty() {
  return () => <PlanPreview title="Planning" steps={[]} streaming />
}

/**
 * A plan waiting for approval: an action beside the header and a footer
 * under the steps. Approving it marks the plan approved.
 */
export const PlanWithActions = clientEntry(import.meta.url, function PlanWithActions(handle: Handle) {
  let approved = false

  function approve() {
    approved = true
    void handle.update()
  }

  return () => (
    <Trace mix={widthStyles}>
      <Plan defaultOpen>
        <PlanHeader>
          <PlanTitle>{planTitle}</PlanTitle>
          <PlanDescription>{approved ? 'Approved' : 'Waiting for approval'}</PlanDescription>
          <PlanAction>
            <PlanTrigger>
              <Button variant="outline" size="xs" disabled={approved} focusableWhenDisabled mix={on('click', approve)}>
                {approved ? 'Approved' : 'Approve'}
              </Button>
            </PlanTrigger>
          </PlanAction>
        </PlanHeader>
        <PlanContent>
          {stepsAt(0).map((step) => (
            <PlanStep key={step.title} status={step.status === 'running' ? 'pending' : step.status}>
              {step.title}
            </PlanStep>
          ))}
        </PlanContent>
        <PlanFooter>
          <p>{approved ? 'The agent starts with the first step.' : 'Nothing runs until you approve the plan.'}</p>
        </PlanFooter>
      </Plan>
    </Trace>
  )
})

const demoQuestion = 'Migrate the dialog components to Base UI.'
const demoAnswer = 'Migrated Dialog and Alert Dialog. The type checker passes.'

/**
 * A streamed plan, played from a script: each step runs in turn and the
 * count goes up, while the plan stays as open or closed as you left it.
 * Run plays it again.
 */
export const PlanDemo = clientEntry(import.meta.url, function PlanDemo(handle: Handle) {
  let sent = false
  let current = -1
  let answered = false
  let timer: ReturnType<typeof setInterval> | undefined
  handle.signal.addEventListener('abort', () => clearInterval(timer))

  function run() {
    clearInterval(timer)
    sent = true
    current = -1
    answered = false
    void handle.update()
    timer = setInterval(() => {
      if (current < stepTitles.length) current++
      else {
        clearInterval(timer)
        answered = true
      }
      void handle.update()
    }, 900)
  }

  return () => (
    <div mix={demoStyles}>
      {sent ? <p mix={questionStyles}>{demoQuestion}</p> : null}
      {sent ? (
        <Trace mix={widthStyles}>
          <PlanFromSeed
            title={current < 0 ? 'Planning' : planTitle}
            steps={current < 0 ? [] : stepsAt(current)}
            streaming={!answered}
            defaultOpen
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
