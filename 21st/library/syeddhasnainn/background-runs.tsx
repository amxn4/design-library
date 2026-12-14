'use client'

import { CheckCircleIcon as CheckCircle2Icon } from '@solar-icons/react/bold/check-circle'
import { DangerCircleIcon as CircleAlertIcon } from '@solar-icons/react/linear/danger-circle'
import { ClockCircleIcon as Clock3Icon } from '@solar-icons/react/linear/clock-circle'
import { LayersMinimalisticIcon as RunsIcon } from '@solar-icons/react/linear/layers-minimalistic'
import { LoaderIcon as LoaderCircleIcon } from '@solar-icons/react/linear/loader'
import { CloseIcon as XIcon } from '@solar-icons/react/linear/close'
import { AnimatePresence, motion } from 'motion/react'
import * as React from 'react'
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

interface BackgroundRun {
  detail?: string
  id: string
  label: string
  progress?: number
  status: 'complete' | 'failed' | 'queued' | 'running'
  updatedAt?: string
}

interface BackgroundRunsProps extends React.ComponentProps<'section'> {
  items: BackgroundRun[]
  onCancel?: (id: string) => void
  onOpen?: (id: string) => void
}

const titleTone: Record<BackgroundRun['status'], string> = {
  complete: 'text-muted-foreground',
  failed: 'text-muted-foreground',
  queued: 'text-muted-foreground/70',
  running: 'text-foreground',
}

function BackgroundRuns({ className, items, onCancel, onOpen, ...props }: BackgroundRunsProps) {
  const [confirmingId, setConfirmingId] = React.useState<string | null>(null)
  const running = items.filter((item) => item.status === 'running').length
  const queued = items.filter((item) => item.status === 'queued').length
  const summary =
    [running && `${running} running`, queued && `${queued} queued`].filter(Boolean).join(' · ') ||
    'All done'

  React.useEffect(() => {
    if (!confirmingId) return
    const timer = window.setTimeout(() => setConfirmingId(null), 3000)
    return () => window.clearTimeout(timer)
  }, [confirmingId])

  function cancel(item: BackgroundRun) {
    if (item.status === 'running' && confirmingId !== item.id) {
      setConfirmingId(item.id)
      return
    }
    setConfirmingId(null)
    onCancel?.(item.id)
  }

  return (
    <section
      data-slot="background-runs"
      className={cn(
        'overflow-hidden rounded-[16px] bg-card font-sans text-sm font-[450] tracking-[-0.05px] text-muted-foreground shadow-[0_0_0_0.5px_rgb(0_0_0/0.088),0_3px_6px_-2px_rgb(0_0_0/0.02),0_1px_1px_0_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_0.5px_rgb(255_255_255/0.088),0_3px_6px_-2px_rgb(0_0_0/0.02),0_1px_1px_0_rgb(0_0_0/0.04)]',
        className,
      )}
      {...props}
    >
      <header className="flex items-center gap-2 px-4 py-3">
        <RunsIcon className="size-4 text-muted-foreground" />
        <h3 className="text-sm leading-5 font-medium text-muted-foreground">Background runs</h3>
        <span className="ml-auto rounded-full bg-foreground/6 px-2 py-0.5 text-xs leading-5 text-muted-foreground tabular-nums">
          {summary}
        </span>
      </header>
      <ul className="space-y-1 border-t border-foreground/8 p-2">
        <AnimatePresence initial={false}>
          {items.map((item) => {
            const cancellable = item.status === 'queued' || item.status === 'running'
            const confirming = confirmingId === item.id

            return (
              <motion.li
                animate={{ opacity: 1, y: 0 }}
                className="group relative rounded-[10px] p-2.5 transition-colors hover:bg-foreground/4"
                exit={{ opacity: 0, y: -4 }}
                initial={{ opacity: 0, y: 4 }}
                key={item.id}
                layout="position"
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-6 shrink-0 items-center">
                    <RunStatus status={item.status} />
                  </span>
                  <button
                    className={cn(
                      'min-w-0 flex-1 rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      cancellable && 'pointer-coarse:pr-8',
                    )}
                    onClick={() => onOpen?.(item.id)}
                    type="button"
                  >
                    <span className="flex items-baseline gap-3">
                      <span
                        className={cn(
                          'min-w-0 flex-1 truncate text-[15px] leading-6 font-medium',
                          titleTone[item.status],
                        )}
                      >
                        {item.label}
                      </span>
                      {item.updatedAt && (
                        <time
                          className={cn(
                            'shrink-0 text-xs text-muted-foreground/70 tabular-nums',
                            cancellable &&
                              'transition-opacity duration-150 ease-out group-focus-within:opacity-0 group-hover:opacity-0 pointer-coarse:opacity-100',
                            confirming && 'opacity-0',
                          )}
                        >
                          {item.updatedAt}
                        </time>
                      )}
                    </span>
                    {item.detail && (
                      <span className="mt-0.5 block truncate text-[13px] leading-5 text-muted-foreground/70">
                        {item.detail}
                      </span>
                    )}
                  </button>
                  <span className="absolute top-2.5 right-2.5 flex h-6 items-center">
                    {cancellable &&
                      (confirming ? (
                        <Button
                          aria-label={`Stop ${item.label}`}
                          className="h-6 rounded-full bg-destructive/10 px-2 text-xs text-destructive hover:bg-destructive/20 hover:text-destructive"
                          onClick={() => cancel(item)}
                          size="xs"
                          type="button"
                          variant="ghost"
                        >
                          Stop
                        </Button>
                      ) : (
                        <Button
                          aria-label={`Cancel ${item.label}`}
                          className="opacity-0 transition-[opacity,background-color] duration-150 ease-out group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
                          onClick={() => cancel(item)}
                          size="icon-xs"
                          type="button"
                          variant="ghost"
                        >
                          <XIcon />
                        </Button>
                      ))}
                  </span>
                </div>
                {item.status === 'running' && item.progress !== undefined && (
                  <div className="mt-2.5 ml-7 h-1 overflow-hidden rounded-full bg-foreground/8">
                    <div
                      className="h-full origin-left rounded-full bg-blue-500 transition-[scale] duration-300 ease-linear dark:bg-blue-400"
                      style={{ scale: `${item.progress / 100} 1` }}
                    />
                  </div>
                )}
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
    </section>
  )
}

const statusEnterClass =
  'transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-90 starting:opacity-0 motion-reduce:starting:scale-100'

function RunStatus({ status }: Pick<BackgroundRun, 'status'>) {
  if (status === 'complete')
    return (
      <CheckCircle2Icon
        aria-label="Complete"
        className={cn('size-4 text-emerald-600', statusEnterClass)}
      />
    )
  if (status === 'failed')
    return (
      <CircleAlertIcon
        aria-label="Failed"
        className={cn('size-4 text-destructive', statusEnterClass)}
      />
    )
  if (status === 'running')
    return (
      <LoaderCircleIcon
        aria-label="Running"
        className="size-4 animate-spin text-blue-500 motion-reduce:animate-none dark:text-blue-400"
      />
    )
  return <Clock3Icon aria-label="Queued" className="size-4 text-muted-foreground/70" />
}

export { BackgroundRuns }
export type { BackgroundRun, BackgroundRunsProps }
export default BackgroundRuns
