'use client'

import { CheckCircleIcon as CheckIcon } from '@solar-icons/react/linear/check-circle'
import { AltArrowRightIcon as ChevronRightIcon } from '@solar-icons/react/linear/alt-arrow-right'
import { FilePenIcon } from '@solar-icons/react/linear/file-pen'
import { StarsMinimalisticIcon as SparklesIcon } from '@solar-icons/react/linear/stars-minimalistic'
import { ProgrammingIcon as TerminalIcon } from '@solar-icons/react/linear/programming'
import { ToolboxIcon as WrenchIcon } from '@solar-icons/react/linear/toolbox'
import { LoaderIcon } from '@solar-icons/react/linear/loader'
import { AnimatePresence, LazyMotion, domAnimation, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import * as React from 'react'
import { useState } from 'react'
import { CopyIcon } from '@solar-icons/react/linear/copy'
import { Highlight, type PrismTheme } from 'prism-react-renderer'
import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/80',
        outline:
          'border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',
        ghost:
          'hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50',
        destructive:
          'bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default:
          'h-8 gap-1.5 px-2.5 pb-0.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 pb-0.5 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 pb-0.5 text-[0.8rem] in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: 'h-9 gap-1.5 px-2.5 pb-0.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        icon: 'size-8',
        'icon-xs':
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
        'icon-sm':
          'size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-md',
        'icon-lg': 'size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

const codeTheme: PrismTheme = {
  plain: {
    backgroundColor: 'transparent',
    color: 'var(--foreground)',
  },
  styles: [
    {
      types: ['comment', 'prolog', 'doctype', 'cdata'],
      style: { color: 'var(--syntax-comment, oklch(56% 0 0))', fontStyle: 'italic' },
    },
    {
      types: ['keyword', 'atrule'],
      style: { color: 'var(--syntax-keyword, oklch(55% 0.12 255))' },
    },
    {
      types: ['string', 'char', 'attr-value', 'inserted'],
      style: { color: 'var(--syntax-string, oklch(52% 0.07 150))' },
    },
    {
      types: ['function', 'class-name'],
      style: { color: 'var(--syntax-function, oklch(45% 0.05 255))' },
    },
    {
      types: ['number', 'boolean', 'constant'],
      style: { color: 'var(--syntax-number, oklch(55% 0.08 75))' },
    },
    {
      types: ['tag', 'property', 'attr-name', 'selector', 'symbol', 'deleted'],
      style: { color: 'var(--syntax-property, oklch(50% 0.03 255))' },
    },
    {
      types: ['punctuation', 'operator'],
      style: { color: 'var(--syntax-punctuation, oklch(55% 0 0))' },
    },
  ],
}

interface ToolGroupOutputProps extends React.ComponentProps<'figure'> {
  code: string
  language?: string
}

function ToolGroupOutput({ className, code, language = 'json', ...props }: ToolGroupOutputProps) {
  const [copied, setCopied] = useState(false)
  const syntaxLanguage = language === 'shell' ? 'bash' : language

  async function copyOutput() {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  return (
    <figure
      className={cn(
        'relative z-10 overflow-hidden rounded-[16px] bg-card shadow-[0_0_0_0.5px_rgb(0_0_0/0.088),0_3px_6px_-2px_rgb(0_0_0/0.02),0_1px_1px_0_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_0.5px_rgb(255_255_255/0.088),0_3px_6px_-2px_rgb(0_0_0/0.02),0_1px_1px_0_rgb(0_0_0/0.04)]',
        className,
      )}
      {...props}
    >
      <figcaption className="flex h-10 items-center px-4 text-xs leading-5 font-[450] text-muted-foreground uppercase">
        {language}
        <Button
          aria-label={copied ? 'Copied output' : 'Copy output'}
          className="ml-auto"
          onClick={copyOutput}
          size="icon-sm"
          title={copied ? 'Copied' : 'Copy'}
          type="button"
          variant="ghost"
        >
          <span className="grid *:col-start-1 *:row-start-1 *:transition-[opacity,scale] *:duration-150 *:ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:*:transition-opacity">
            <CopyIcon
              className={cn('size-4 [&_*]:[stroke-width:1.5]', copied && 'scale-75 opacity-0')}
            />
            <CheckIcon
              className={cn('size-4 [&_*]:[stroke-width:1.5]', !copied && 'scale-75 opacity-0')}
            />
          </span>
        </Button>
      </figcaption>
      <Highlight code={code.trim()} language={syntaxLanguage} theme={codeTheme}>
        {({ getLineProps, getTokenProps, style, tokens }) => (
          <pre className="overflow-x-auto px-4 pt-1 pb-4 font-mono text-xs leading-6" style={style}>
            <code>
              {tokens.map((line, lineIndex) => (
                <span {...getLineProps({ line })} className="block min-w-max" key={lineIndex}>
                  {line.map((token, tokenIndex) => (
                    <span {...getTokenProps({ token })} key={tokenIndex} />
                  ))}
                </span>
              ))}
            </code>
          </pre>
        )}
      </Highlight>
    </figure>
  )
}

type ToolGroupItemKind = 'command' | 'file' | 'tool'

interface ToolGroupItem {
  id: string
  kind?: ToolGroupItemKind
  name: string
  output?: string
  outputLanguage?: string
  status: 'complete' | 'running'
}

interface ToolGroupProps extends React.ComponentProps<'section'> {
  defaultExpandedIds?: string[]
  duration?: string
  items: ToolGroupItem[]
  onOpenChange?: (open: boolean) => void
  open?: boolean
  title?: string
}

const ease = [0.23, 1, 0.32, 1] as const
const spring = { type: 'spring', stiffness: 500, damping: 30 } as const
const shimmer =
  'bg-gradient-to-r from-muted-foreground via-foreground to-muted-foreground bg-[length:200%_100%] bg-clip-text text-transparent animate-[pastaui-shimmer_1.6s_linear_infinite] motion-reduce:animate-none motion-reduce:bg-none motion-reduce:text-muted-foreground'

function DoneCheck() {
  return (
    <svg aria-hidden="true" className="size-4 text-emerald-500" viewBox="0 0 16 16">
      <circle cx="8" cy="8" fill="currentColor" r="7.5" />
      <m.path
        animate={{ pathLength: 1 }}
        d="M5 8.25 7 10.25 11 6"
        fill="none"
        initial={{ pathLength: 0 }}
        stroke="white"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        transition={{ delay: 0.1, duration: 0.3, ease }}
      />
    </svg>
  )
}

function ToolGroup({
  className,
  defaultExpandedIds = [],
  duration,
  items,
  onOpenChange,
  open = false,
  title = 'Tool calls',
  ...props
}: ToolGroupProps) {
  const shouldReduceMotion = useReducedMotion()
  const running = items.some((item) => item.status === 'running')
  const [expanded, setExpanded] = React.useState(() => new Set(defaultExpandedIds))
  const seen = React.useRef(new Set<string>())

  React.useEffect(() => {
    const fresh = items.filter((item) => item.output && !seen.current.has(item.id))
    if (!fresh.length) return
    fresh.forEach((item) => seen.current.add(item.id))
    setExpanded(new Set([fresh.at(-1)!.id]))
  }, [items])

  function toggleItem(id: string) {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <section
      data-slot="tool-group"
      className={cn(
        'bg-transparent font-sans text-sm font-[450] tracking-[-0.05px] text-muted-foreground',
        className,
      )}
      {...props}
    >
      <style
        href="pastaui-shimmer"
        precedence="default"
      >{`@keyframes pastaui-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}`}</style>
      <LazyMotion features={domAnimation} strict>
        <header className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-1">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-5 shrink-0 -translate-y-px items-center justify-center text-muted-foreground">
              <SparklesIcon
                className={cn(
                  'size-5 [&_*]:[stroke-width:1.5]',
                  running && 'animate-pulse motion-reduce:animate-none',
                )}
              />
            </span>
            <AnimatePresence initial={false} mode="popLayout">
              <m.h3
                animate={{ opacity: 1, y: 0 }}
                className="truncate text-[15px] font-medium tracking-[-0.05px] leading-5"
                exit={{ opacity: 0, y: -6 }}
                initial={{ opacity: 0, y: 6 }}
                key={title}
                transition={{ duration: 0.2, ease }}
              >
                {title}
              </m.h3>
            </AnimatePresence>
          </div>
          <Button
            aria-label={open ? 'Collapse tool calls' : 'Expand tool calls'}
            aria-expanded={open}
            className="aria-expanded:bg-transparent"
            onClick={() => onOpenChange?.(!open)}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <ChevronRightIcon
              className={cn(
                'size-4 transition-[rotate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [&_*]:[stroke-width:1.5]',
                open && 'rotate-90',
              )}
            />
          </Button>
          {duration && (
            <span className="min-w-14 text-right text-xs leading-5 text-muted-foreground tabular-nums">
              {duration}
            </span>
          )}
        </header>
        <AnimatePresence initial={false}>
          {open && (
            <m.div
              animate={shouldReduceMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
              className="overflow-hidden"
              exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              initial={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              key="tool-group-disclosure"
              transition={shouldReduceMotion ? { duration: 0.12 } : { duration: 0.2, ease }}
            >
              <ol className="px-1 pt-4">
                <AnimatePresence initial={false}>
                  {items.map((item, index) => {
                    const ItemIcon =
                      item.kind === 'command'
                        ? TerminalIcon
                        : item.kind === 'file'
                          ? FilePenIcon
                          : WrenchIcon

                    return (
                      <m.li
                        animate={{ opacity: 1, y: 0 }}
                        className="relative grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 pb-4 last:pb-0"
                        exit={{ opacity: 0 }}
                        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                        key={item.id}
                        transition={{ duration: 0.3, ease }}
                      >
                        {(index < items.length - 1 || !running) && (
                          <m.span
                            animate={{ scaleY: 1 }}
                            aria-hidden="true"
                            className="absolute top-6 bottom-0 left-2.5 w-px origin-top -translate-x-1/2 bg-border"
                            initial={{ scaleY: 0 }}
                            transition={{ duration: 0.35, ease }}
                          />
                        )}
                        <span className="relative flex size-5 items-center justify-center text-muted-foreground">
                          <AnimatePresence initial={false} mode="popLayout">
                            <m.span
                              animate={{ opacity: 1, scale: 1 }}
                              className="flex"
                              exit={{ opacity: 0, scale: 0.6 }}
                              initial={{ opacity: 0, scale: 0.6 }}
                              key={item.status}
                              transition={spring}
                            >
                              {item.status === 'running' ? (
                                <LoaderIcon className="size-4 animate-spin motion-reduce:animate-none" />
                              ) : (
                                <ItemIcon className="size-4 [&_*]:[stroke-width:1.5]" />
                              )}
                            </m.span>
                          </AnimatePresence>
                          <span className="sr-only">{item.status}</span>
                        </span>
                        {item.output ? (
                          <button
                            aria-expanded={expanded.has(item.id)}
                            className="group/row -mx-1 flex min-w-0 items-center gap-1.5 rounded-md px-1 text-left text-sm outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
                            onClick={() => toggleItem(item.id)}
                            type="button"
                          >
                            <span className="min-w-0 truncate">{item.name}</span>
                            <ChevronRightIcon
                              className={cn(
                                'size-3.5 shrink-0 opacity-60 transition-[rotate,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/row:opacity-100 motion-reduce:transition-none [&_*]:[stroke-width:1.5]',
                                expanded.has(item.id) && 'rotate-90',
                              )}
                            />
                          </button>
                        ) : (
                          <p
                            className={cn(
                              'min-w-0 truncate text-sm transition-colors duration-300',
                              item.status === 'running' && shimmer,
                            )}
                          >
                            {item.name}
                          </p>
                        )}
                        <AnimatePresence initial={false}>
                          {item.output && expanded.has(item.id) && (
                            <m.div
                              animate={{ height: 'auto', opacity: 1 }}
                              className="col-span-2 overflow-hidden"
                              exit={{ height: 0, opacity: 0 }}
                              initial={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease }}
                            >
                              <ToolGroupOutput
                                className="mx-px mt-3 mb-px"
                                code={item.output}
                                language={item.outputLanguage}
                              />
                            </m.div>
                          )}
                        </AnimatePresence>
                      </m.li>
                    )
                  })}
                  {!running && items.length > 0 && (
                    <m.li
                      animate={{ opacity: 1, y: 0 }}
                      className="grid grid-cols-[1.25rem_minmax(0,1fr)] items-center gap-3 pt-1"
                      exit={{ opacity: 0 }}
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      key="done"
                      transition={{ duration: 0.3, ease }}
                    >
                      <m.span
                        animate={{ scale: 1 }}
                        className="flex size-5 items-center justify-center"
                        initial={{ scale: 0.5 }}
                        transition={spring}
                      >
                        <DoneCheck />
                      </m.span>
                      <span className="text-sm">Done</span>
                    </m.li>
                  )}
                </AnimatePresence>
              </ol>
            </m.div>
          )}
        </AnimatePresence>
      </LazyMotion>
    </section>
  )
}

export { ToolGroup }
export type { ToolGroupItemKind, ToolGroupItem, ToolGroupProps }
export default ToolGroup
