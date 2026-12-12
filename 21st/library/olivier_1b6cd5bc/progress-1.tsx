'use client'

import { DownloadIcon } from 'lucide-react'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

import { Button } from '@/components/kino/button'
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardSection,
  CardTitle,
} from '@/components/kino/card'
import { Progress, ProgressLabel, ProgressValue } from '@/components/kino/progress'

/** A settings card: its rows run to the edges under the header's border, with an optional footer. */
export function SettingsCard({
  title,
  description,
  action,
  titleId,
  children,
  footer,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  /** At the end of the header's first row, such as a count or a button. */
  action?: ReactNode
  /** The title's id, for a part the card names. */
  titleId?: string
  children: ReactNode
  footer?: ReactNode
  className?: string
}) {
  return (
    <Card className={className}>
      <CardHeader className='border-b'>
        <CardTitle id={titleId}>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {action ? <CardAction>{action}</CardAction> : null}
      </CardHeader>
      <CardSection>{children}</CardSection>
      {footer ? <CardFooter>{footer}</CardFooter> : null}
    </Card>
  )
}

const count = new Intl.NumberFormat('en-US')

type Phase = 'idle' | 'preparing' | 'running' | 'done' | 'failed'

/**
 * A pretend task: a moment of not knowing, then uneven steps to the end, as a
 * real import or upload gives them.
 */
function useRun({
  total,
  prepare = 1400,
  tick = 160,
  pace = 1,
  failAt,
  startNow = false,
}: {
  total: number
  /** Milliseconds of not knowing how long it takes, before the first step. */
  prepare?: number
  /** Milliseconds between steps. */
  tick?: number
  /** How fast it moves: 1 is about 2.5% of the total a step. */
  pace?: number
  failAt?: number
  startNow?: boolean
}) {
  const first: Phase = startNow ? (prepare > 0 ? 'preparing' : 'running') : 'idle'
  const [phase, setPhase] = useState<Phase>(first)
  const [value, setValue] = useState(0)
  // A step that lands after a reset, before React drops the timer, is ignored.
  const phaseRef = useRef<Phase>(first)

  useEffect(() => {
    if (phase === 'preparing') {
      const timer = setTimeout(() => {
        phaseRef.current = 'running'
        setPhase('running')
      }, prepare)
      return () => clearTimeout(timer)
    }
    if (phase !== 'running') return
    // Each step is drawn here, not in a state updater, which React may call twice.
    let current = 0
    const timer = setInterval(() => {
      if (phaseRef.current !== 'running') return
      const step = Math.random() < 0.15 ? 0 : Math.random() * total * 0.05 * pace
      current = Math.min(total, Math.round((current + step) * 10) / 10)
      if (failAt !== undefined && current >= failAt) {
        current = failAt
        phaseRef.current = 'failed'
        setPhase('failed')
      } else if (current >= total) {
        phaseRef.current = 'done'
        setPhase('done')
      }
      setValue(current)
    }, tick)
    return () => clearInterval(timer)
  }, [phase, prepare, tick, pace, total, failAt])

  const start = useCallback(() => {
    phaseRef.current = prepare > 0 ? 'preparing' : 'running'
    setValue(0)
    setPhase(phaseRef.current)
  }, [prepare])
  const reset = useCallback(() => {
    phaseRef.current = 'idle'
    setValue(0)
    setPhase('idle')
  }, [])
  return { phase, value, start, reset }
}

function ImportIssues() {
  const run = useRun({ total: 1284, pace: 0.9 })
  const label = {
    idle: 'Ready to import 1,284 issues',
    preparing: 'Reading your Linear workspace…',
    running: 'Importing issues',
    done: 'Imported 1,284 issues',
    failed: 'Import stopped',
  }[run.phase]
  return (
    <SettingsCard
      title='Import from Linear'
      description='Ledger web app, 1,284 issues in 36 projects'
      footer={
        <>
          <span className='text-muted-foreground me-auto text-xs'>
            Labels, cycles and comments come too.
          </span>
          {run.phase === 'preparing' || run.phase === 'running' ? (
            <Button variant='outline' size='sm' onClick={run.reset}>
              Cancel import
            </Button>
          ) : (
            <Button size='sm' onClick={run.start}>
              <DownloadIcon />
              {run.phase === 'done' ? 'Import again' : 'Start import'}
            </Button>
          )}
        </>
      }
    >
      <div className='p-(--surface-padding)'>
        <Progress value={run.phase === 'preparing' ? null : run.value} max={1284}>
          <ProgressLabel>{label}</ProgressLabel>
          <ProgressValue>
            {({ value }) => `${count.format(Math.round(value))} of 1,284`}
          </ProgressValue>
        </Progress>
        <p role='status' className='sr-only'>
          {run.phase === 'done' || run.phase === 'failed' ? label : ''}
        </p>
      </div>
    </SettingsCard>
  )
}

export function Progress1() {
  return (
    <div className='w-full max-w-md'>
      <ImportIssues />
    </div>
  )
}