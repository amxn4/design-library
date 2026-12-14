'use client'

import { CheckCircleIcon as CheckIcon } from '@solar-icons/react/bold/check-circle'
import { LoaderIcon as LoaderCircleIcon } from '@solar-icons/react/linear/loader'
import { CloseIcon as XIcon } from '@solar-icons/react/linear/close'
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

interface JobStage {
  detail?: string
  duration?: string
  id: string
  label: string
  progress?: number
  status: 'complete' | 'pending' | 'running'
  weight?: number
}

interface JobProgressProps extends React.ComponentProps<'section'> {
  eta?: string
  onCancel?: () => void
  onPausedChange?: (paused: boolean) => void
  paused?: boolean
  stages: JobStage[]
  title: string
}

const labelTone: Record<JobStage['status'], string> = {
  complete: 'text-muted-foreground',
  pending: 'text-muted-foreground/60',
  running: 'text-foreground',
}

function stageFill(stage: JobStage) {
  if (stage.status === 'complete') return 1
  if (stage.status === 'running') return Math.min(Math.max(stage.progress ?? 0, 0), 1)
  return 0
}

function JobProgress({
  className,
  eta,
  onCancel,
  onPausedChange,
  paused = false,
  stages,
  title,
  ...props
}: JobProgressProps) {
  const [confirming, setConfirming] = React.useState(false)
  const finished = stages.every((stage) => stage.status === 'complete')
  const totalWeight = stages.reduce((sum, stage) => sum + (stage.weight ?? 1), 0)
  const doneWeight = stages.reduce((sum, stage) => sum + (stage.weight ?? 1) * stageFill(stage), 0)
  const progress = totalWeight ? Math.round((doneWeight / totalWeight) * 100) : 0

  return (
    <section
      data-slot="job-progress"
      className={cn(
        'rounded-[16px] bg-card p-5 font-sans text-sm font-[450] tracking-[-0.05px] text-muted-foreground shadow-[0_0_0_0.5px_rgb(0_0_0/0.088),0_3px_6px_-2px_rgb(0_0_0/0.02),0_1px_1px_0_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_0.5px_rgb(255_255_255/0.088),0_3px_6px_-2px_rgb(0_0_0/0.02),0_1px_1px_0_rgb(0_0_0/0.04)]',
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] leading-6 font-medium text-foreground">{title}</h3>
          <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground tabular-nums">
            {finished
              ? 'Finished'
              : paused
                ? `Paused at ${progress}%`
                : eta
                  ? `${progress}% complete · ${eta} remaining`
                  : `${progress}% complete`}
          </p>
        </div>
        {!finished && (onPausedChange || onCancel) && (
          <div className="flex shrink-0 items-center gap-1">
            {confirming ? (
              <>
                <Button
                  className="h-7 rounded-full px-3 text-muted-foreground"
                  onClick={() => setConfirming(false)}
                  size="sm"
                  variant="ghost"
                >
                  Keep running
                </Button>
                <Button
                  className="h-7 rounded-full bg-destructive/10 px-3 text-destructive hover:bg-destructive/20 hover:text-destructive"
                  onClick={() => {
                    setConfirming(false)
                    onCancel?.()
                  }}
                  size="sm"
                  variant="ghost"
                >
                  Stop
                </Button>
              </>
            ) : (
              <>
                {onPausedChange && (
                  <Button
                    aria-label={paused ? 'Resume job' : 'Pause job'}
                    aria-pressed={paused}
                    onClick={() => onPausedChange(!paused)}
                    size="icon-sm"
                    variant="ghost"
                  >
                    {paused ? (
                      <svg
                        aria-hidden="true"
                        className="size-3.5"
                        fill="currentColor"
                        viewBox="0 0 16 16"
                      >
                        <path d="M5 3.5v9l7.5-4.5z" />
                      </svg>
                    ) : (
                      <svg
                        aria-hidden="true"
                        className="size-3.5"
                        fill="currentColor"
                        viewBox="0 0 16 16"
                      >
                        <rect height="9" rx="1" width="2.5" x="4" y="3.5" />
                        <rect height="9" rx="1" width="2.5" x="9.5" y="3.5" />
                      </svg>
                    )}
                  </Button>
                )}
                {onCancel && (
                  <Button
                    aria-label="Cancel job"
                    onClick={() => setConfirming(true)}
                    size="icon-sm"
                    variant="ghost"
                  >
                    <XIcon />
                  </Button>
                )}
              </>
            )}
          </div>
        )}
      </div>
      <progress aria-label={`${title} progress`} className="sr-only" max={100} value={progress} />
      <div aria-hidden="true" className="mt-4 flex gap-1">
        {stages.map((stage) => (
          <span
            className="h-1.5 overflow-hidden rounded-full bg-foreground/8"
            key={stage.id}
            style={{ flexGrow: stage.weight ?? 1, flexBasis: 0 }}
          >
            <span
              className={cn(
                'block h-full origin-left rounded-full bg-blue-500 transition-[scale,opacity] duration-300 ease-linear dark:bg-blue-400',
                paused && stage.status === 'running' && 'opacity-50',
              )}
              style={{ scale: `${stageFill(stage)} 1` }}
            />
          </span>
        ))}
      </div>
      <ol className="mt-5 space-y-3">
        {stages.map((stage) => (
          <li className="flex items-start gap-3" key={stage.id}>
            <span className="flex h-5 w-4 shrink-0 items-center justify-center">
              <StageIcon paused={paused} status={stage.status} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline gap-3">
                <span className={cn('min-w-0 flex-1 text-sm leading-5', labelTone[stage.status])}>
                  {stage.label}
                </span>
                {stage.status === 'complete' && stage.duration && (
                  <span className="shrink-0 text-[13px] leading-5 text-muted-foreground/70 tabular-nums">
                    {stage.duration}
                  </span>
                )}
              </p>
              {stage.status === 'running' && stage.detail && (
                <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground/70 tabular-nums">
                  {stage.detail}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function StageIcon({ paused, status }: Pick<JobStage, 'status'> & { paused?: boolean }) {
  if (status === 'complete')
    return (
      <CheckIcon
        aria-label="Complete"
        className="size-4 text-emerald-600 transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] dark:text-emerald-500 starting:scale-90 starting:opacity-0 motion-reduce:starting:scale-100"
      />
    )
  if (status === 'running')
    return (
      <LoaderCircleIcon
        aria-label="Running"
        className={cn(
          'size-4 text-blue-500 dark:text-blue-400',
          paused ? 'opacity-50' : 'animate-spin motion-reduce:animate-none',
        )}
      />
    )
  return (
    <>
      <span
        aria-hidden="true"
        className="size-3.5 rounded-full border-[1.5px] border-muted-foreground/50"
      />
      <span className="sr-only">Pending</span>
    </>
  )
}

export { JobProgress }
export type { JobStage, JobProgressProps }
export default JobProgress
