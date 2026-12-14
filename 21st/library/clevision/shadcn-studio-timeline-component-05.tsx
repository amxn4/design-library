'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { CheckIcon, ChevronDownIcon, CopyIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

export type ChangeKind = 'new' | 'updates' | 'fixes'

export type ChipTone = 'primary' | 'secondary' | 'destructive'

export interface ChangeGroup {
  kind: ChangeKind
  /** Visible label of the group badge. Defaults to "New", "Updates" or "Bug Fixes". */
  label?: string
  items: string[]
  /** Optional monospace tags rendered below the list (endpoints, flags, ...). */
  tags?: string[]
  /** Whether the group is expanded on first render. */
  defaultOpen?: boolean
}

export interface ReleaseChip {
  label: string
  tone?: ChipTone
  icon?: {
    src: string
    alt: string
    /** Optional image shown instead of `src` in dark mode. */
    darkSrc?: string
  }
}

export type ReleaseBlock =
  | { type: 'paragraph'; text: ReactNode }
  | { type: 'list'; items: ReactNode[]; title?: string }
  | { type: 'image'; src: string; alt: string; bordered?: boolean }
  | { type: 'chips'; items: ReleaseChip[] }
  | { type: 'code'; code: string }

export interface Release {
  version: string
  date: string
  title: string
  summary?: ReactNode
  blocks?: ReleaseBlock[]
  changes?: ChangeGroup[]
}

export interface TimelineComponent05Props {
  releases: Release[]
  title?: string
  description?: string
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                                   Styling                                  */
/* -------------------------------------------------------------------------- */

const kindLabels: Record<ChangeKind, string> = {
  new: 'New',
  updates: 'Updates',
  fixes: 'Bug Fixes'
}

const kindTone: Record<ChangeKind, ChipTone> = {
  new: 'primary',
  updates: 'secondary',
  fixes: 'destructive'
}

const toneClasses: Record<ChipTone, string> = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary text-secondary-foreground',
  destructive: 'bg-destructive/10 text-destructive'
}

/* -------------------------------------------------------------------------- */
/*                                  Code block                                */
/* -------------------------------------------------------------------------- */

type TokenKind = 'string' | 'keyword' | 'literal' | 'comment' | 'plain'

const tokenClasses: Record<TokenKind, string> = {
  string: 'text-primary',
  keyword: 'text-destructive',
  literal: 'text-foreground font-semibold',
  comment: 'text-muted-foreground',
  plain: ''
}

const tokenPattern = /(\/\/[^\n]*|"[^"\n]*"|'[^'\n]*'|\b(?:const|let|var|new|false|null)\b|\b(?:true|[A-Z][A-Za-z0-9]*)\b)/g

const classifyToken = (value: string): TokenKind => {
  if (value.startsWith('//')) return 'comment'
  if (value.startsWith('"') || value.startsWith("'")) return 'string'
  if (/^(const|let|var|new|false|null)$/.test(value)) return 'keyword'
  return 'literal'
}

// `split` with one capture group puts every match at an odd index.
const tokenize = (code: string): { text: string; kind: TokenKind }[] =>
  code
    .split(tokenPattern)
    .map((text, index) => ({ text, kind: index % 2 === 1 ? classifyToken(text) : ('plain' as const) }))
    .filter(token => token.text !== '')

const CopyCode = ({ code }: { code: string }) => {
  const [copied, setCopied] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    },
    []
  )

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code)
      } else {
        const textArea = document.createElement('textarea')

        textArea.value = code
        textArea.style.position = 'absolute'
        textArea.style.left = '-999999px'
        document.body.prepend(textArea)
        textArea.select()
        document.execCommand('copy')
        textArea.remove()
      }

      setCopied(true)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className='bg-muted relative rounded-[14px] p-2.5 font-mono'>
      <div className='bg-background text-foreground rounded-[10px] px-3.5 py-2.5 text-xs'>
        <pre className='overflow-x-auto' tabIndex={0} aria-label='Code example'>
          <code>
            {tokenize(code).map((token, index) => (
              <span key={index} className={tokenClasses[token.kind]}>
                {token.text}
              </span>
            ))}
          </code>
        </pre>
        <button
          type='button'
          onClick={handleCopy}
          className='bg-muted text-foreground hover:bg-muted/70 focus-visible:ring-ring/50 focus-visible:border-ring absolute end-0 bottom-0 rounded-md border border-transparent p-1.5 transition-colors outline-none focus-visible:ring-[3px]'
          aria-label={copied ? 'Copied' : 'Copy code'}
        >
          {copied ? <CheckIcon className='size-3' aria-hidden='true' /> : <CopyIcon className='size-3' aria-hidden='true' />}
        </button>
      </div>
      <span className='sr-only' role='status' aria-live='polite'>
        {copied ? 'Code copied to clipboard' : ''}
      </span>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                               Change accordion                             */
/* -------------------------------------------------------------------------- */

const ChangeAccordionItem = ({ group, defaultOpen = false }: { group: ChangeGroup; defaultOpen?: boolean }) => {
  const [open, setOpen] = useState(defaultOpen)
  const baseId = useId()
  const triggerId = `${baseId}-trigger`
  const panelId = `${baseId}-panel`
  const tone = kindTone[group.kind]

  return (
    <div className='not-last:border-b'>
      <h4 className='flex'>
        <button
          id={triggerId}
          type='button'
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(previous => !previous)}
          className='focus-visible:border-ring focus-visible:ring-ring/50 relative flex flex-1 items-start justify-between rounded-lg border border-transparent py-2.5 text-left text-sm font-medium transition-all outline-none focus-visible:ring-[3px]'
        >
          <span className={cn('inline-flex h-6 items-center rounded-sm px-2 text-xs font-medium whitespace-nowrap', toneClasses[tone])}>
            {group.label ?? kindLabels[group.kind]}
          </span>
          <ChevronDownIcon
            aria-hidden='true'
            className={cn('text-muted-foreground pointer-events-none size-6 shrink-0 transition-transform duration-200', open && 'rotate-180')}
          />
        </button>
      </h4>
      <div
        id={panelId}
        role='region'
        aria-labelledby={triggerId}
        inert={!open}
        className={cn('grid text-sm transition-[grid-template-rows] duration-200 ease-out', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
      >
        <div className='overflow-hidden'>
          <div className='text-muted-foreground pb-2.5'>
            <ul className='text-muted-foreground list-inside list-disc space-y-3 text-sm'>
              {group.items.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {group.tags && group.tags.length > 0 && (
              <div className='mt-4 flex flex-wrap items-center gap-4'>
                {group.tags.map(tag => (
                  <div
                    key={tag}
                    className='bg-primary/10 text-destructive rounded-sm px-3 py-1 font-mono text-xs leading-4.5 font-medium'
                  >
                    {tag}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                               Release content                              */
/* -------------------------------------------------------------------------- */

const ReleaseBlockView = ({ block }: { block: ReleaseBlock }) => {
  switch (block.type) {
    case 'paragraph':
      return <p className='text-muted-foreground text-sm'>{block.text}</p>

    case 'list': {
      const list = (
        <ul className='text-muted-foreground ml-2 list-inside list-disc space-y-3 text-sm'>
          {block.items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      )

      return block.title ? (
        <div className='space-y-3'>
          <p className='font-medium'>{block.title}</p>
          {list}
        </div>
      ) : (
        list
      )
    }

    case 'image':
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={block.src} alt={block.alt} className={cn('rounded-[10px]', block.bordered && 'border')} />
      )

    case 'chips':
      return (
        <div className='flex flex-wrap items-center gap-4'>
          {block.items.map(chip => (
            <div
              key={chip.label}
              className={cn('flex items-center gap-1.5 rounded-[6px] px-3 py-1', toneClasses[chip.tone ?? 'secondary'])}
            >
              {chip.icon && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={chip.icon.src} alt={chip.icon.alt} className={cn('h-4.5', chip.icon.darkSrc && 'dark:hidden')} />
                  {chip.icon.darkSrc && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={chip.icon.darkSrc} alt={chip.icon.alt} className='hidden h-4.5 dark:block' />
                  )}
                </>
              )}
              <span className='text-xs font-medium'>{chip.label}</span>
            </div>
          ))}
        </div>
      )

    case 'code':
      return <CopyCode code={block.code} />
  }
}

const ReleaseContent = ({ release }: { release: Release }) => (
  <div className='space-y-4'>
    <div className='space-y-3'>
      <h3 className='text-xl font-semibold'>{release.title}</h3>
      {release.summary && <p className='text-muted-foreground text-sm'>{release.summary}</p>}
    </div>
    {release.blocks?.map((block, index) => (
      <ReleaseBlockView key={index} block={block} />
    ))}
    {release.changes && release.changes.length > 0 && (
      <div className='-mt-4 mb-0 flex w-full flex-col'>
        {release.changes.map(group => (
          <ChangeAccordionItem key={group.kind + (group.label ?? '')} group={group} defaultOpen={group.defaultOpen} />
        ))}
      </div>
    )}
  </div>
)

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

const TimelineComponent05 = ({
  releases,
  title = 'Changelog Origin Update',
  description = 'Discover what’s been added, changed, fixed, improved, and updated in this release.',
  className
}: TimelineComponent05Props) => {
  return (
    <section className={cn('flex flex-col items-start', className)} aria-label={title}>
      <div className='mb-8 w-full space-y-4 text-center md:mb-10 lg:mb-18'>
        <h2 className='text-2xl font-semibold tracking-tight md:text-3xl lg:text-4xl'>{title}</h2>
        <p className='text-muted-foreground text-xl'>{description}</p>
      </div>
      <ol className='w-full'>
        {releases.map((release, index) => (
          <li key={release.version} id={String(index + 1)} className='relative flex scroll-mt-18 justify-end gap-2'>
            <div className='sticky top-24 flex w-36 flex-col items-end gap-2 self-start pb-4 max-md:hidden'>
              <span className='bg-primary text-primary-foreground inline-flex h-6 items-center justify-end rounded-sm px-2 text-sm font-medium whitespace-nowrap'>
                {release.version}
              </span>
              <div className='text-muted-foreground text-right text-sm font-medium'>{release.date}</div>
            </div>
            <div className='flex flex-col items-center' aria-hidden='true'>
              <div className='sticky top-24 mb-11 flex size-6 items-center justify-center max-sm:top-5'>
                <span className='bg-primary/20 flex size-4.5 shrink-0 items-center justify-center rounded-full'>
                  <span className='bg-primary size-3 rounded-full' />
                </span>
              </div>
              <span className='border-border -mt-13.5 w-px flex-1 border' />
            </div>
            <div className='flex min-w-0 flex-1 flex-col gap-4 pb-11 pl-3 md:pl-6 lg:pl-9'>
              <div className='flex flex-col gap-2 md:hidden'>
                <span className='bg-primary text-primary-foreground inline-flex h-5 w-fit items-center rounded-sm px-2 text-xs font-medium whitespace-nowrap'>
                  {release.version}
                </span>
                <div className='font-medium'>{release.date}</div>
              </div>
              <ReleaseContent release={release} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default TimelineComponent05
