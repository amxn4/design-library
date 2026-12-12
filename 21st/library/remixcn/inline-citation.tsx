// RemixCN Inline Citation: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on } from 'remix/component'
import type { Handle, MixValue, Props, RemixNode } from 'remix/component'

import { mergeStyles, transition, visuallyHidden } from '#remixcn/lib/styles.ts'
import { buttonVariants } from '#remixcn/ui/button.tsx'
import { HoverCard, hoverCardContent, hoverCardOpenChangeType, hoverCardTrigger } from '#remixcn/ui/hover-card.tsx'
import type { HoverCardContentOptions } from '#remixcn/ui/hover-card.tsx'

// A source in the sentence it supports: a small chip with the source's host
// name, and a card with its title, description and link. The card is a
// Hover Card: it opens while the pointer rests on the chip or the chip has
// keyboard focus, and Tab moves into its link next. A tap opens it too, and
// a second tap follows the chip's link, so touch reaches the card. Every
// part renders phrasing content, so a citation may sit inside a <p>.
//
// The parts run in the browser inside your client entry, as
// InlineCitationExample does. Before that, and without JavaScript, the chip
// is a plain link to the first source.

/** A cited source, such as the AI SDK's `source-url` part, with what the card says about it. */
export interface CitationSource {
  url: string
  /** The page's title. Without one, the card shows the URL's host name. */
  title?: string
  /** A sentence about the page. */
  description?: string
  /** The words the reply relies on, quoted from the page. */
  quote?: string
}

/**
 * The URL as a link destination, or `undefined` when it isn't an absolute
 * http or https URL, so a `javascript:` or `data:` URL from a model never
 * becomes a link.
 */
export function citationHref(url: string): string | undefined {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return undefined
  }
  return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : undefined
}

/** The URL's host name without `www.`, or the URL as it came when it isn't one. */
export function citationHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '') || url
  } catch {
    return url
  }
}

/** The chip's text: the first source's host name, and how many more there are, such as "example.com +2". */
export function citationLabel(urls: readonly string[]): string {
  let [first, ...rest] = urls
  if (first === undefined) return ''
  let host = citationHost(first)
  return rest.length > 0 ? `${host} +${rest.length}` : host
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const hiddenStyles = css(visuallyHidden)

/** The cited text and its chip, kept together in the sentence. */
export function InlineCitation(handle: Handle<Props<'span'>>) {
  return () => <span data-slot="inline-citation" {...handle.props} />
}

/** The words the source supports. */
export function InlineCitationText(handle: Handle<Props<'span'>>) {
  return () => <span data-slot="inline-citation-text" {...handle.props} />
}

export interface InlineCitationCardProps {
  /** Whether the card starts open, once the browser runs it. */
  defaultOpen?: boolean
  /** Called when the card opens or closes. */
  onOpenChange?: (open: boolean) => void
  children?: RemixNode
}

interface CitationCardContext {
  open: boolean
  setOpen(open: boolean): void
}

/** A chip and its card. It holds whether the card is open, and renders no element. */
export function InlineCitationCard(handle: Handle<InlineCitationCardProps, CitationCardContext>) {
  let open = handle.props.defaultOpen ?? false
  let context: CitationCardContext = {
    open,
    setOpen(next) {
      if (next === open || handle.signal.aborted) return
      open = next
      handle.props.onOpenChange?.(next)
      void handle.update()
    },
  }

  return () => {
    context.open = open
    handle.context.set(context)
    return <HoverCard open={open}>{handle.props.children}</HoverCard>
  }
}

function useCard(handle: { context: { get(type: unknown): unknown } }, part: string) {
  let card = handle.context.get(InlineCitationCard) as CitationCardContext | undefined
  if (!card) throw new Error(`${part} must be inside an InlineCitationCard`)
  return card
}

export interface InlineCitationCardTriggerProps {
  /** The URLs of the sources the card lists. The chip links to the first one. */
  sources: readonly string[]
  /** Milliseconds the pointer rests on the chip before the card opens (defaults to `10`, as in shadcn). */
  delay?: number
  /** Milliseconds before it closes once the pointer has left the chip and the card (defaults to `100`). */
  closeDelay?: number
  class?: string
  id?: string
  mix?: MixValue<HTMLElement>
}

const triggerStyles = css({ verticalAlign: 'baseline', fontWeight: 500 })

/**
 * The chip: the first source's host name, with a secondary Button's look.
 * It's a native link to that source, which opens a new tab, or a button
 * when the URL isn't http or https. Hover and keyboard focus open the card.
 * A tap opens it first, and a second tap follows the link.
 */
export function InlineCitationCardTrigger(handle: Handle<InlineCitationCardTriggerProps>) {
  // The pointer that pressed the chip last, so a click knows whether it was a tap.
  let pointer = ''

  return () => {
    let card = useCard(handle, 'InlineCitationCardTrigger')
    let { sources, delay = 10, closeDelay = 100, mix, ...props } = handle.props
    let first = sources[0]
    let href = first === undefined ? undefined : citationHref(first)

    let behavior = [
      hoverCardTrigger({ delay, closeDelay }),
      on<HTMLElement, 'pointerdown'>('pointerdown', (event) => {
        pointer = event.pointerType
      }),
      on<HTMLElement, 'keydown'>('keydown', () => {
        pointer = ''
      }),
      on<HTMLElement, 'click'>('click', (event) => {
        if (event.defaultPrevented) return
        let current = useCard(handle, 'InlineCitationCardTrigger')
        let tap = pointer === 'touch' || pointer === 'pen'
        if (!current.open && (tap || !href)) {
          event.preventDefault()
          current.setOpen(true)
        } else if (current.open && tap && !href) {
          current.setOpen(false)
        }
      }),
    ]
    let label = citationLabel(sources)

    if (!href) {
      return (
        <button
          data-slot="inline-citation-card-trigger"
          {...props}
          type="button"
          aria-expanded={card.open ? 'true' : 'false'}
          mix={[buttonVariants({ variant: 'secondary', size: 'xs' }), triggerStyles, mix, behavior]}
        >
          {label}
        </button>
      )
    }

    return (
      <a
        data-slot="inline-citation-card-trigger"
        {...props}
        href={href}
        target="_blank"
        rel="noreferrer"
        mix={[buttonVariants({ variant: 'secondary', size: 'xs' }), triggerStyles, mix, behavior]}
      >
        {label}
        <span mix={hiddenStyles}> (opens in a new tab)</span>
      </a>
    )
  }
}

export interface InlineCitationCardBodyProps extends Props<'span'>, HoverCardContentOptions {}

// The look of a Hover Card's content, on a span. A span keeps the paragraph
// it sits in whole, since a div would end a <p> in the server's HTML.
const bodyStyles = css(
  mergeStyles(
    {
      boxSizing: 'border-box',
      width: '18rem',
      maxWidth: 'var(--available-width, 100%)',
      maxHeight: 'var(--available-height, 100%)',
      overflow: 'auto',
      padding: space(3),
      border: '1px solid color-mix(in oklab, var(--foreground) 10%, transparent)',
      '@media (forced-colors: active)': { borderColor: 'CanvasText' },
      borderRadius: 'var(--radius-lg)',
      backgroundColor: 'var(--popover)',
      color: 'var(--popover-foreground)',
      boxShadow: 'var(--shadow-md)',
      fontSize: 'var(--text-sm)',
      lineHeight: 'var(--text-sm--line-height)',
      fontStyle: 'normal',
      fontWeight: 400,
      textAlign: 'start',
      textIndent: 0,
      whiteSpace: 'normal',
      overflowWrap: 'break-word',
      // Only while open: a display outside :popover-open would show a closed card.
      '&:popover-open': { display: 'flex', flexDirection: 'column', gap: space(3) },
      '@starting-style': { opacity: 0 },
    },
    transition('opacity'),
  ),
)

/** The card, right after the chip. Put an InlineCitationSource in it for each source. */
export function InlineCitationCardBody(handle: Handle<InlineCitationCardBodyProps>) {
  return () => {
    let card = useCard(handle, 'InlineCitationCardBody')
    let {
      side,
      sideOffset,
      align,
      alignOffset,
      collisionPadding,
      collisionBoundary,
      collisionAvoidance,
      anchor,
      mix,
      ...props
    } = handle.props

    return (
      <span
        data-slot="inline-citation-card-body"
        {...props}
        mix={[
          bodyStyles,
          mix,
          hoverCardContent({
            side,
            sideOffset,
            align,
            alignOffset,
            collisionPadding,
            collisionBoundary,
            collisionAvoidance,
            anchor,
          }),
          on(hoverCardOpenChangeType, (event) => {
            if (!event.defaultPrevented) card.setOpen(event.open)
          }),
        ]}
      />
    )
  }
}

const sourceStyles = css({ display: 'flex', flexDirection: 'column', gap: space(1), minWidth: 0 })
const sourceTitleStyles = css({ fontWeight: 500 })
const mutedStyles = css({ color: 'var(--muted-foreground)' })
const linkStyles = css({
  alignSelf: 'flex-start',
  maxWidth: '100%',
  color: 'var(--muted-foreground)',
  fontSize: 'var(--text-xs)',
  lineHeight: 'var(--text-xs--line-height)',
  textDecoration: 'underline',
  textUnderlineOffset: '4px',
  overflowWrap: 'anywhere',
  '&:hover': { color: 'var(--foreground)' },
})

export interface InlineCitationSourceProps extends Props<'span'> {
  url: string
  /** The page's title. Defaults to the URL's host name. */
  title?: string
  description?: string
}

/**
 * One source in the card: its title, its description and a link to it that
 * opens a new tab. A URL that isn't http or https shows as text, not a link.
 */
export function InlineCitationSource(handle: Handle<InlineCitationSourceProps>) {
  return () => {
    let { url, title, description, children, mix, ...props } = handle.props
    let href = citationHref(url)
    let host = citationHost(url)

    return (
      <span data-slot="inline-citation-source" {...props} mix={[sourceStyles, mix]}>
        <span mix={sourceTitleStyles}>{title?.trim() || host}</span>
        {description ? <span mix={mutedStyles}>{description}</span> : null}
        {href ? (
          <a href={href} target="_blank" rel="noreferrer" mix={linkStyles}>
            {host}
            <span mix={hiddenStyles}> (opens in a new tab)</span>
          </a>
        ) : (
          <span mix={[mutedStyles, linkStyles]}>{host}</span>
        )}
        {children}
      </span>
    )
  }
}

const quoteStyles = css({
  display: 'block',
  paddingInlineStart: space(3),
  borderInlineStart: '2px solid var(--border)',
  color: 'var(--muted-foreground)',
  fontStyle: 'italic',
})

/** Words quoted from the source, set off by a line at their start edge. */
export function InlineCitationQuote(handle: Handle<Props<'q'>>) {
  return () => {
    let { mix, ...props } = handle.props

    return <q data-slot="inline-citation-quote" {...props} mix={[quoteStyles, mix]} />
  }
}

export interface CitationProps {
  /** The sources the sentence relies on: the chip names the first, and the card lists them all. */
  sources: readonly CitationSource[]
  delay?: number
  closeDelay?: number
}

/** A citation from plain data: the chip and a card that lists each source. Without sources, it renders nothing. */
export function Citation(handle: Handle<CitationProps>) {
  return () => {
    let { sources, delay, closeDelay } = handle.props
    if (sources.length === 0) return null

    return (
      <InlineCitationCard>
        <InlineCitationCardTrigger
          sources={sources.map((source) => source.url)}
          delay={delay}
          closeDelay={closeDelay}
        />
        <InlineCitationCardBody>
          {sources.map((source, index) => (
            <InlineCitationSource
              key={`${index}:${source.url}`}
              url={source.url}
              title={source.title}
              description={source.description}
            >
              {source.quote ? <InlineCitationQuote>{source.quote}</InlineCitationQuote> : null}
            </InlineCitationSource>
          ))}
        </InlineCitationCardBody>
      </InlineCitationCard>
    )
  }
}

const textStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: space(3),
  width: '100%',
  maxWidth: '24rem',
  fontSize: 'var(--text-sm)',
  lineHeight: 1.625,
  '& p': { margin: 0 },
})

const sources = {
  streaming: {
    url: 'https://docs.example.com/guides/streaming',
    title: 'Streaming responses',
    description: 'How the server sends a page to the browser in parts.',
  },
  fallback: {
    url: 'https://docs.example.com/reference/frame',
    title: 'Frame',
    description: 'Shows a fallback until the content inside it has loaded.',
    quote: 'The finished HTML replaces the fallback in the same response.',
  },
  serverOnly: {
    url: 'https://www.example.org/articles/server-rendering',
    title: 'Rendering on the server',
    description: 'Components that render ahead of time and send no code.',
  },
  chunked: {
    url: 'https://developer.example.net/http/transfer-encoding',
    title: 'Transfer-Encoding',
    description: 'Send a response as a series of chunks.',
  },
} satisfies Record<string, CitationSource>

/**
 * A reply with a citation after each claim. Hover a chip, give it keyboard
 * focus or tap it to see its source. The last one cites two sources.
 */
export const InlineCitationExample = clientEntry(import.meta.url, function InlineCitationExample() {
  return () => (
    <div mix={textStyles}>
      <p>
        <InlineCitation>
          <InlineCitationText>
            The server streams a page in parts, so it shows up before every request finishes.
          </InlineCitationText>{' '}
          <Citation sources={[sources.streaming]} />
        </InlineCitation>
      </p>
      <p>
        Wrap a slow part of the page in a frame and the server sends its fallback first. When the data arrives, the
        finished HTML streams into the same response. <Citation sources={[sources.fallback]} /> Parts that render only
        on the server help here, because their code never reaches the browser.{' '}
        <Citation sources={[sources.serverOnly, sources.chunked]} />
      </p>
    </div>
  )
})
