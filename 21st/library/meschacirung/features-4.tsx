'use client'

import {
  ActivityIcon,
  CheckIcon,
  CircleDashedIcon,
  CodeIcon,
  FileTextIcon,
  RefreshCwIcon,
  SearchIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'

import { AnimatedNumber } from '@/components/kino/animated-number'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/kino/avatar'
import { Badge } from '@/components/kino/badge'
import { buttonVariants } from '@/components/kino/button'
import { FeaturesLead } from '@/components/kino/features-lead/features-lead'
import { Meter, MeterLabel } from '@/components/kino/meter'
import { FeatureLink } from '@/lib/feature-parts'
import { useScene } from '@/lib/scene'
import { cn } from '@/lib/utils'

const PEOPLE = {
  maya: { name: 'Maya Chen', photo: 'https://kinoui.com/avatars/10.webp' },
  tomas: { name: 'Tomás Alvarez', photo: 'https://kinoui.com/avatars/21.webp' },
  jonas: { name: 'Jonas Lindqvist', photo: 'https://kinoui.com/avatars/16.webp' },
}

type Person = (typeof PEOPLE)[keyof typeof PEOPLE]

function Photo({ person }: { person: Person }) {
  return (
    <Avatar size='xs'>
      <AvatarImage src={person.photo} alt='' />
      <AvatarFallback>
        {person.name
          .split(' ')
          .map((word) => word[0])
          .join('')}
      </AvatarFallback>
    </Avatar>
  )
}

/** A window in the product: the page's surface on a border and a soft shadow. */
function Window({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        'bg-background dark:bg-card w-full max-w-sm min-w-0 rounded-(--surface-radius) border text-sm shadow-[0_16px_40px_-20px_--alpha(var(--color-black)/30%)] dark:shadow-[0_16px_40px_-16px_--alpha(var(--color-black)/70%)]',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** A picture's box. Under reduced motion it jumps to its end, and nothing in it moves meanwhile. */
const sceneClassName =
  'flex w-full min-w-0 items-center justify-center data-landing:**:animate-none! data-landing:**:transition-none!'

/** What arrives in a picture: it rises into place and fades in, once its step comes. */
const arriveClassName =
  'transition-[opacity,translate] duration-(--motion-enter-duration) ease-[var(--motion-enter-fade-easing),var(--motion-enter-easing)] data-[waiting]:opacity-0 motion-safe:data-[waiting]:translate-y-(--feature-rise,0.5rem) motion-reduce:transition-[opacity]'

const PLANNED = [
  { key: 'KIN-224', title: 'Retry failed card payments', points: 13, who: PEOPLE.tomas },
  { key: 'KIN-222', title: 'Credit notes on invoices', points: 13, who: PEOPLE.maya },
  { key: 'KIN-235', title: 'Emails after a failed charge', points: 8, who: PEOPLE.jonas },
]

const CAPACITY = 40

const CYCLE_STEPS = [500, 900, 1300, 1900]

/** The next cycle fills from the backlog, an issue at a time, until it matches the team's time. */
function CyclePicture() {
  const { ref, step, landing } = useScene<HTMLDivElement>(CYCLE_STEPS, 0.6)
  const points = PLANNED.slice(0, step).reduce((sum, issue) => sum + issue.points, 0)
  return (
    <div ref={ref} data-landing={landing || undefined} className={sceneClassName}>
      <Window>
        <div className='border-b p-3'>
          <Meter value={points} max={CAPACITY} aria-label='Points planned in Cycle 25'>
            <MeterLabel className='flex items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0'>
              <RefreshCwIcon aria-hidden className='text-muted-foreground' />
              Cycle 25
            </MeterLabel>
            <bdi className='text-muted-foreground ms-auto shrink-0 text-xs tabular-nums'>
              <AnimatedNumber value={points} locale='en-GB' /> of {CAPACITY} points
            </bdi>
          </Meter>
        </div>
        <ul className='flex flex-col p-1.5'>
          {PLANNED.map((issue, index) => (
            <li
              key={issue.key}
              data-waiting={index >= step || undefined}
              className={cn(
                'flex h-8 min-w-0 items-center gap-2.5 rounded-(--control-radius) px-1.5 [&_svg]:size-4 [&_svg]:shrink-0',
                arriveClassName,
              )}
            >
              <CircleDashedIcon aria-hidden className='text-muted-foreground' />
              <span className='min-w-0 flex-1 truncate'>{issue.title}</span>
              <Photo person={issue.who} />
              <Badge variant='secondary' className='min-w-7'>
                {issue.points}
              </Badge>
            </li>
          ))}
        </ul>
        <div
          data-waiting={step <= PLANNED.length || undefined}
          className={cn(
            'text-muted-foreground flex items-center gap-2 border-t px-3 py-2.5 text-xs [&_svg]:size-3.5 [&_svg]:shrink-0',
            arriveClassName,
          )}
        >
          <CheckIcon aria-hidden className='text-success-foreground' />
          <bdi className='min-w-0 truncate'>6 points kept free for Priya’s day off</bdi>
        </div>
      </Window>
    </div>
  )
}

const FEATURES = [
  {
    value: 'cycles',
    title: 'Cycles that size themselves',
    description:
      'Kino fills the next cycle from your backlog until it matches the time your team has, days off included. It keeps room for the bugs that always turn up, and tells you what didn’t fit before the cycle starts.',
    icon: <RefreshCwIcon />,
    picture: <CyclePicture />,
    action: (
      <>
        <a href='/cycles/new' className={buttonVariants()}>
          Plan a cycle
        </a>
        <a href='/features/cycles' className={buttonVariants({ variant: 'outline' })}>
          Learn more<span className='sr-only'> about cycles</span>
        </a>
      </>
    ),
  },
  {
    value: 'progress',
    title: 'Progress anyone can read',
    description:
      'One line per cycle shows where the work is heading, so nobody has to ask.',
    icon: <ActivityIcon />,
    action: (
      <FeatureLink href='/features/progress'>
        Learn more<span className='sr-only'> about progress</span>
      </FeatureLink>
    ),
  },
  {
    value: 'updates',
    title: 'Updates that write themselves',
    description: 'Every Friday Kino sums up what shipped, what slipped and why.',
    icon: <FileTextIcon />,
    action: (
      <FeatureLink href='/features/updates'>
        Learn more<span className='sr-only'> about weekly updates</span>
      </FeatureLink>
    ),
  },
  {
    value: 'command',
    title: 'Everything one shortcut away',
    description: 'Press ⌘K to open any issue, run any action or jump to any view.',
    icon: <SearchIcon />,
    action: (
      <FeatureLink href='/features/command-menu'>
        Learn more<span className='sr-only'> about the command menu</span>
      </FeatureLink>
    ),
  },
  {
    value: 'github',
    title: 'Pull requests close the loop',
    description: 'Merge a pull request and the issue it fixes moves to Done on its own.',
    icon: <CodeIcon />,
    action: (
      <FeatureLink href='/integrations/github'>
        Learn more<span className='sr-only'> about the GitHub integration</span>
      </FeatureLink>
    ),
  },
]

export function Features4() {
  return (
    <FeaturesLead
      eyebrow='Planning'
      title='Plan less. Ship more.'
      description='Kino does the busywork of a cycle for you, so the team spends its week on the work itself.'
      features={FEATURES}
      actions={
        <a href='/features' className={buttonVariants({ variant: 'outline' })}>
          See every feature
        </a>
      }
    />
  )
}
