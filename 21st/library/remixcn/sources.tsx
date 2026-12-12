// RemixCN Sources: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on } from 'remix/component'
import type { Handle, Props, RemixNode } from 'remix/component'

import { Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { mirrorInRtl, visuallyHidden } from '#remixcn/lib/styles.ts'
import { Button } from '#remixcn/ui/button.tsx'
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from '#remixcn/ui/trace.tsx'
import type { TraceCollapsibleContentProps, TraceCollapsibleProps } from '#remixcn/ui/trace.tsx'

// The links an agent used for a reply: a row that says how many there are,
// such as "Used 3 sources", and opens into a link for each one. It's a
// Trace row, so it runs in the browser inside your client entry, as
// SourcesExample does. Before that, it shows the state it starts in.

/** A source the agent used, such as the AI SDK's `source-url` part. */
export interface SourceItem {
  url: string
  /** The page's title. Without one, the source shows the URL's host name. */
  title?: string
}

/**
 * The URL as a link destination, or `undefined` when it isn't an absolute
 * http or https URL. A source comes from the model or a page it read, so a
 * `javascript:` or `data:` URL never becomes a link.
 */
export function sourceHref(url: string): string | undefined {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return undefined
  }
  return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : undefined
}

/** The URL's host name without `www.`, or `undefined` when it isn't a URL. */
export function sourceHost(url: string): string | undefined {
  try {
    return new URL(url).hostname.replace(/^www\./, '') || undefined
  } catch {
    return undefined
  }
}

/** The name a source shows: its title, its host name, or the URL as it came. */
export function sourceTitle(source: SourceItem): string {
  return source.title?.trim() || sourceHost(source.url) || source.url
}

/** The sources without repeats: the agent can cite the same URL more than once. The first one stays. */
export function uniqueSources<Source extends SourceItem>(sources: readonly Source[]): Source[] {
  return sources.filter((source, index) => sources.findIndex((other) => other.url === source.url) === index)
}

/** "Used 1 source" or "Used 3 sources". */
export function usedSourcesTitle(count: number): string {
  return `Used ${count} ${count === 1 ? 'source' : 'sources'}`
}

function GlobeIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z" />
    </Icon>
  )
}

function ArrowUpRightIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M7 17 17 7M8.5 7H17v8.5" />
    </Icon>
  )
}

const onwardStyles = css(mirrorInRtl)
const hiddenStyles = css(visuallyHidden)

export interface SourcesProps extends TraceCollapsibleProps {}

/** The row that opens the list: a Trace with one collapsible row, and the row's props. */
export function Sources(handle: Handle<SourcesProps>) {
  return () => (
    <Trace>
      <TraceCollapsible {...handle.props} />
    </Trace>
  )
}

export interface SourcesTriggerProps extends Props<'button'> {
  /** How many sources the row opens, for its title. */
  count: number
}

/** The row's button: a globe and "Used 3 sources", or your own title as children. */
export function SourcesTrigger(handle: Handle<SourcesTriggerProps>) {
  return () => {
    let { count, children, ...props } = handle.props

    return (
      <TraceCollapsibleTrigger {...props}>
        <TraceLine>
          <TraceIcon>
            <GlobeIcon />
          </TraceIcon>
          <TraceTitle>{children ?? usedSourcesTitle(count)}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
    )
  }
}

/** The list the row opens. Put a Source in it for each link. */
export function SourcesContent(handle: Handle<TraceCollapsibleContentProps>) {
  return () => {
    let { children, ...props } = handle.props

    return (
      <TraceCollapsibleContent {...props}>
        <Trace>{children}</Trace>
      </TraceCollapsibleContent>
    )
  }
}

export interface SourceProps {
  /** The source's URL. Only an http or https URL becomes a link. */
  href: string
  /** The link's text. Defaults to the URL's host name. */
  title?: string
  children?: RemixNode
}

/**
 * One source: a native link that opens a new tab, and says so to screen
 * readers. A URL that isn't http or https shows as plain text instead.
 */
export function Source(handle: Handle<SourceProps>) {
  return () => {
    let { href, title, children } = handle.props
    let destination = sourceHref(href)
    let name = children ?? sourceTitle({ url: href, title })

    if (!destination) {
      return (
        <TraceLine>
          <TraceTitle>{name}</TraceTitle>
        </TraceLine>
      )
    }

    return (
      <a href={destination} target="_blank" rel="noreferrer">
        <TraceLine>
          <TraceTitle>
            {name}
            <span mix={hiddenStyles}> (opens in a new tab)</span>
          </TraceTitle>
          <TraceIcon mix={onwardStyles}>
            <ArrowUpRightIcon />
          </TraceIcon>
        </TraceLine>
      </a>
    )
  }
}

export interface SourceListProps extends Omit<SourcesProps, 'children' | 'title'> {
  /** The sources, as the agent cited them. Repeats of a URL show once, and an empty list renders nothing. */
  sources: readonly SourceItem[]
  /** The row's title for a count, such as a translation. Defaults to "Used 3 sources". */
  title?: (count: number) => string
}

/** Sources from plain data: the row, its count and a link for each unique URL. */
export function SourceList(handle: Handle<SourceListProps>) {
  return () => {
    let { sources, title = usedSourcesTitle, ...props } = handle.props
    let unique = uniqueSources(sources)
    if (unique.length === 0) return null

    return (
      <Sources {...props}>
        <SourcesTrigger count={unique.length}>{title(unique.length)}</SourcesTrigger>
        <SourcesContent>
          {unique.map((source) => (
            <Source key={source.url} href={source.url} title={source.title} />
          ))}
        </SourcesContent>
      </Sources>
    )
  }
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const widthStyles = css({ width: '100%', maxWidth: '24rem' })
const replyStyles = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: space(4),
  width: '100%',
  maxWidth: '24rem',
  minHeight: '14rem',
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
  '& p': { margin: 0 },
})
const questionStyles = css({ alignSelf: 'flex-end', color: 'var(--muted-foreground)' })
const replayStyles = css({ marginBlockStart: 'auto' })

const exampleSources: SourceItem[] = [
  { url: 'https://docs.example.com/install', title: 'Install the starter | docs.example.com' },
  { url: 'https://registry.example.org/package/create-starter', title: 'create-starter | registry.example.org' },
  { url: 'https://docs.example.com/install', title: 'Install the starter | docs.example.com' },
  { url: 'https://www.example.net/cli/create' },
]

/**
 * The sources of one reply, open. The same page cited twice shows once, and
 * a source without a title shows its host name. Pass your own as plain data.
 */
export const SourcesExample = clientEntry(
  import.meta.url,
  function SourcesExample(handle: Handle<{ sources?: SourceItem[]; defaultOpen?: boolean }>) {
    return () => (
      <SourceList
        sources={handle.props.sources ?? exampleSources}
        defaultOpen={handle.props.defaultOpen ?? true}
        mix={widthStyles}
      />
    )
  },
)

const answer = 'Run pnpm create starter and follow the prompts. It sets up the project and installs what it needs.'

/**
 * A reply that arrives in parts, played from a script: its text first, then
 * one source at a time, with a repeat that shows once. It starts with the
 * finished reply, so the page shows it before the script runs.
 */
export const SourcesDemo = clientEntry(import.meta.url, function SourcesDemo(handle: Handle<{ interval?: number }>) {
  // How many parts of the reply have arrived: the text, then each source.
  let arrived = exampleSources.length + 1
  let timer: ReturnType<typeof setInterval> | undefined
  let stop = () => clearInterval(timer)
  handle.signal.addEventListener('abort', stop)

  function replay() {
    stop()
    arrived = 0
    timer = setInterval(() => {
      arrived++
      if (arrived > exampleSources.length) stop()
      void handle.update()
    }, handle.props.interval ?? 500)
    void handle.update()
  }

  // The button stays while the reply plays, so keyboard focus never falls to the page.
  return () => (
    <div mix={replyStyles}>
      <p mix={questionStyles}>How do I start a project with pnpm?</p>
      {arrived > 0 ? <p>{answer}</p> : null}
      <SourceList sources={exampleSources.slice(0, Math.max(0, arrived - 1))} />
      <Button variant="outline" size="sm" mix={[replayStyles, on('click', replay)]}>
        Replay
      </Button>
    </div>
  )
})
