// RemixCN Context: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'
import type { Handle, Props, RemixNode } from 'remix/component'

import { buttonVariants } from '#remixcn/ui/button.tsx'
import { HoverCard, HoverCardContent, hoverCardTrigger } from '#remixcn/ui/hover-card.tsx'
import type { HoverCardContentProps } from '#remixcn/ui/hover-card.tsx'
import { Progress } from '#remixcn/ui/progress.tsx'

// How much of the model's context window the conversation has used: a
// Button that shows the share used, and a Hover Card with the tokens used,
// the limit, a Progress bar and the tokens of each kind. The card opens
// while the pointer rests on the button or the button has keyboard focus,
// as every Hover Card does. You supply the numbers, for example from the
// usage the AI SDK reports on the agent's message, and the limit of the
// model you use. Context runs in the browser inside your client entry, as
// ContextExample does. Before that, the button shows the share used.

/** The tokens of each kind the conversation used. Each kind you leave out has no row. */
export interface ContextUsage {
  input?: number
  output?: number
  reasoning?: number
  cachedInput?: number
}

export type ContextUsageKind = keyof ContextUsage

export interface ContextLabels {
  /** The card's title. Defaults to "Context". */
  title?: string
  /** The button's text. Defaults to "8% context", or "Context" without a known limit. */
  trigger?: (percent: number | null) => string
  /** The bar's name. Defaults to "Context used". */
  progress?: string
  /** The name of each kind of tokens. Defaults to Input, Output, Reasoning and Cached input. */
  usage?: Partial<Record<ContextUsageKind, string>>
}

/**
 * Shows a count of tokens briefly, as the shadcn example does: 980, 8.4k,
 * 128k, 1.2M. The same on the server and in every browser.
 */
export function formatTokens(value: number): string {
  if (!Number.isFinite(value)) return '0'
  let sign = value < 0 ? '-' : ''
  let size = Math.abs(Math.round(value))
  let short = (amount: number, unit: string) => `${sign}${amount.toFixed(1).replace(/\.0$/, '')}${unit}`
  if (size < 1000) return `${sign}${size}`
  if (size < 999_950) return short(size / 1000, 'k')
  return short(size / 1_000_000, 'M')
}

/**
 * The share of the limit used, as a whole percent: 8 for 10,660 of 128,000.
 * It passes 100 once the conversation uses more than half a percent over the
 * limit; a smaller overage still rounds to 100. Without a positive limit,
 * there's no share: null.
 */
export function getContextPercent(usedTokens: number, maxTokens: number): number | null {
  if (!Number.isFinite(maxTokens) || maxTokens <= 0) return null
  let used = Number.isFinite(usedTokens) ? Math.max(0, usedTokens) : 0
  return Math.round((used / maxTokens) * 100)
}

// Compares the counts themselves, since the rounded share reads 100 for a small overage.
function isOverLimit(usedTokens: number, maxTokens: number): boolean {
  return getContextPercent(usedTokens, maxTokens) !== null && Number.isFinite(usedTokens) && usedTokens > maxTokens
}

const usageKinds: ContextUsageKind[] = ['input', 'output', 'reasoning', 'cachedInput']

const defaultUsageLabels: Record<ContextUsageKind, string> = {
  input: 'Input',
  output: 'Output',
  reasoning: 'Reasoning',
  cachedInput: 'Cached input',
}

interface ContextApi {
  usedTokens: number
  maxTokens: number
  percent: number | null
  overLimit: boolean
  usage: ContextUsage
  modelId: string | undefined
  format: (tokens: number) => string
  labels: Required<Omit<ContextLabels, 'usage'>> & { usage: Record<ContextUsageKind, string> }
}

/** Holds the numbers for the parts inside. It renders no element. */
function ContextScope(handle: Handle<{ api: ContextApi; children?: RemixNode }, ContextApi>) {
  return () => {
    handle.context.set(handle.props.api)
    return handle.props.children
  }
}

function useContext(handle: { context: { get(type: unknown): unknown } }, part: string) {
  let api = handle.context.get(ContextScope) as ContextApi | undefined
  if (!api) throw new Error(`${part} must be inside a Context`)
  return api
}

export interface ContextProps {
  /** The tokens the conversation used so far. */
  usedTokens: number
  /** The model's context window, in tokens. The AI SDK doesn't report it, so set it from the model you use. */
  maxTokens: number
  /** The tokens of each kind, for the rows in the card. */
  usage?: ContextUsage
  /** The model the numbers are for, such as gpt-5. ContextContentHeader shows it. */
  modelId?: string
  /** Formats a count of tokens. Defaults to formatTokens. */
  format?: (tokens: number) => string
  /** Your own words, such as a translation. */
  labels?: ContextLabels
  /** Whether the card starts open. */
  defaultOpen?: boolean
  /** The parts. Leave them out for the button and the card with the header and every row. */
  children?: RemixNode
}

/**
 * Groups the button and the card around your numbers, on a HoverCard.
 * Without children it renders both, with the header and a row for each
 * kind of tokens you give.
 */
export function Context(handle: Handle<ContextProps>) {
  return () => {
    let {
      usedTokens,
      maxTokens,
      usage = {},
      modelId,
      format = formatTokens,
      labels = {},
      defaultOpen,
      children,
    } = handle.props
    let api: ContextApi = {
      usedTokens,
      maxTokens,
      percent: getContextPercent(usedTokens, maxTokens),
      overLimit: isOverLimit(usedTokens, maxTokens),
      usage,
      modelId,
      format,
      labels: {
        title: labels.title ?? 'Context',
        trigger: labels.trigger ?? ((percent) => (percent === null ? 'Context' : `${percent}% context`)),
        progress: labels.progress ?? 'Context used',
        usage: { ...defaultUsageLabels, ...labels.usage },
      },
    }

    return (
      <HoverCard defaultOpen={defaultOpen}>
        <ContextScope api={api}>
          {children ?? [
            <ContextTrigger key="trigger" />,
            <ContextContent key="content">
              <ContextContentHeader />
              <ContextContentBody />
            </ContextContent>,
          ]}
        </ContextScope>
      </HoverCard>
    )
  }
}

export interface ContextTriggerProps extends Props<'button'> {
  /** Milliseconds the pointer rests on the button before the card opens (defaults to `10`, as in shadcn). */
  delay?: number
  /** Milliseconds before the card closes once the pointer has left (defaults to `100`, as in shadcn). */
  closeDelay?: number
}

const triggerStyles = css({ fontVariantNumeric: 'tabular-nums' })

/**
 * The button that opens the card: a small outline Button with the share
 * used, such as "8% context". Without children it shows that text. It
 * marks a conversation over its limit with data-over-limit.
 */
export function ContextTrigger(handle: Handle<ContextTriggerProps>) {
  return () => {
    let api = useContext(handle, 'ContextTrigger')
    let { delay = 10, closeDelay = 100, type = 'button', children, mix, ...props } = handle.props

    return (
      <button
        data-slot="context-trigger"
        data-over-limit={api.overLimit ? '' : undefined}
        {...props}
        type={type}
        mix={[
          buttonVariants({ variant: 'outline', size: 'sm' }),
          triggerStyles,
          mix,
          hoverCardTrigger({ delay, closeDelay }),
        ]}
      >
        {children ?? api.labels.trigger(api.percent)}
      </button>
    )
  }
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`

// Only while open: the browser hides a closed popover with display: none, which any display here would beat.
const contentStyles = css({ '&:popover-open': { display: 'flex', flexDirection: 'column', gap: space(3) } })

/** The card: a HoverCardContent, 16rem wide, that stacks its parts. */
export function ContextContent(handle: Handle<HoverCardContentProps>) {
  return () => {
    let { mix, ...props } = handle.props

    return <HoverCardContent data-slot="context-content" {...props} mix={[contentStyles, mix]} />
  }
}

const headerStyles = css({ display: 'flex', flexDirection: 'column', gap: space(3) })
const headerRowStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  columnGap: space(3),
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
})
const titleStyles = css({ fontWeight: 500 })
const mutedStyles = css({ color: 'var(--muted-foreground)', fontVariantNumeric: 'tabular-nums' })

/**
 * The title, the tokens used of the limit, and a Progress bar named
 * "Context used". The model, when you give one, follows the title.
 */
export function ContextContentHeader(handle: Handle<Props<'div'>>) {
  return () => {
    let api = useContext(handle, 'ContextContentHeader')
    let { children, mix, ...props } = handle.props
    let limit = api.percent === null ? '?' : api.format(api.maxTokens)

    return (
      <div data-slot="context-content-header" {...props} mix={[headerStyles, mix]}>
        <div mix={headerRowStyles}>
          <span mix={titleStyles}>
            {api.labels.title}
            {api.modelId ? <span mix={mutedStyles}> · {api.modelId}</span> : null}
          </span>
          <span data-slot="context-used" mix={mutedStyles}>
            {api.format(Math.max(0, api.usedTokens))} / {limit}
          </span>
        </div>
        {api.percent === null ? null : <Progress value={Math.min(api.percent, 100)} aria-label={api.labels.progress} />}
        {children}
      </div>
    )
  }
}

const bodyStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: space(1),
  margin: 0,
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
})
const rowStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  gap: space(3),
  '& > dt': { color: 'var(--muted-foreground)' },
  '& > dd': { margin: 0, fontVariantNumeric: 'tabular-nums' },
})

/**
 * The tokens of each kind, as a description list. Without children it has a
 * row for each kind in your usage, in the order input, output, reasoning and
 * cached input. Put ContextUsageRow parts inside to choose them yourself.
 */
export function ContextContentBody(handle: Handle<Props<'dl'>>) {
  return () => {
    let api = useContext(handle, 'ContextContentBody')
    let { children, mix, ...props } = handle.props
    let rows = usageKinds
      .filter((kind) => api.usage[kind] !== undefined)
      .map((kind) => <ContextUsageRow key={kind} kind={kind} />)

    return (
      <dl data-slot="context-content-body" {...props} mix={[bodyStyles, mix]}>
        {children ?? rows}
      </dl>
    )
  }
}

export interface ContextUsageRowProps extends Props<'div'> {
  /** The kind of tokens the row shows. */
  kind: ContextUsageKind
}

/** One kind of tokens: its name and its count. It renders nothing when your usage leaves the kind out. */
export function ContextUsageRow(handle: Handle<ContextUsageRowProps>) {
  return () => {
    let api = useContext(handle, 'ContextUsageRow')
    let { kind, mix, ...props } = handle.props
    let value = api.usage[kind]
    if (value === undefined) return null

    return (
      <div data-slot="context-usage-row" data-kind={kind} {...props} mix={[rowStyles, mix]}>
        <dt>{api.labels.usage[kind]}</dt>
        <dd>{api.format(value)}</dd>
      </div>
    )
  }
}

const footerStyles = css({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: space(3),
  paddingBlockStart: space(3),
  borderBlockStart: '1px solid var(--border)',
  color: 'var(--muted-foreground)',
  fontSize: 'var(--text-xs)',
  lineHeight: 'var(--text-xs--line-height)',
})

/** A line below a border at the end of the card, for your own words, such as the cost so far. */
export function ContextContentFooter(handle: Handle<Props<'div'>>) {
  return () => {
    let { mix, ...props } = handle.props

    return <div data-slot="context-content-footer" {...props} mix={[footerStyles, mix]} />
  }
}

const demoStyles = css({ display: 'flex', justifyContent: 'center', paddingBlock: space(6) })
const statesStyles = css({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: space(2) })

export interface ContextExampleProps {
  usage?: ContextUsage & { limit: number }
}

const exampleUsage = { input: 8420, output: 1260, reasoning: 980, limit: 128_000 }

/** The shadcn example: 10,660 of 128,000 tokens, with input, output and reasoning rows. */
export const ContextExample = clientEntry(
  import.meta.url,
  function ContextExample(handle: Handle<ContextExampleProps>) {
    return () => {
      let { limit, ...usage } = handle.props.usage ?? exampleUsage
      let used = (usage.input ?? 0) + (usage.output ?? 0) + (usage.reasoning ?? 0)

      return (
        <div mix={demoStyles}>
          <Context usedTokens={used} maxTokens={limit} usage={usage} />
        </div>
      )
    }
  },
)

/**
 * Early, near the limit, past it, and without a known limit, each with the
 * parts written out: the model in the header and a footer with the cost.
 */
export const ContextLimits = clientEntry(import.meta.url, function ContextLimits() {
  let conversations = [
    { id: 'early', used: 3200, max: 200_000, usage: { input: 2900, output: 300 } },
    { id: 'near', used: 182_400, max: 200_000, usage: { input: 170_000, output: 9_800, cachedInput: 2_600 } },
    { id: 'over', used: 212_000, max: 200_000, usage: { input: 204_500, output: 7_500 } },
    { id: 'unknown', used: 5400, max: 0, usage: { input: 5000, output: 400 } },
  ]

  return () => (
    <div mix={statesStyles}>
      {conversations.map(({ id, used, max, usage }) => (
        <Context key={id} usedTokens={used} maxTokens={max} usage={usage} modelId="claude-sonnet-4-5">
          <ContextTrigger />
          <ContextContent>
            <ContextContentHeader />
            <ContextContentBody />
            <ContextContentFooter>
              <span>Cost so far</span>
              <span>${((used / 1_000_000) * 3).toFixed(2)}</span>
            </ContextContentFooter>
          </ContextContent>
        </Context>
      ))}
    </div>
  )
})
