'use client'

import {
  ActivityIcon,
  CheckIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleDotIcon,
  CodeIcon,
  FileTextIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'

import { AnimatedNumber } from '@/components/kino/animated-number'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/kino/avatar'
import { Badge } from '@/components/kino/badge'
import { Command, CommandInput, CommandItem, CommandList } from '@/components/kino/command'
import { FeaturesTour } from '@/components/kino/features-tour/features-tour'
import { Meter, MeterLabel } from '@/components/kino/meter'
import { Sparkline } from '@/components/kino/sparkline'
import { TextShimmer } from '@/components/kino/text-shimmer'
import type { ChartDatum } from '@/lib/chart-math'
import { addDays } from '@/lib/dates'
import { FeatureLink } from '@/lib/feature-parts'
import { useScene } from '@/lib/scene'
import { Swap } from '@/lib/swap'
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

/** Cycle 24's issues done, a day at a time to today. */
const BURN_UP: ChartDatum[] = [0, 2, 5, 7, 8, 12, 15, 17, 18, 21, 24, 27, 29].map(
  (done, at) => ({ date: addDays('2026-11-10', at), done }),
)

const PROGRESS_STEPS = [300]

/** Where the cycle stands: the share done counts up, and the line of issues done draws to today. */
function ProgressPicture() {
  const { ref, step, landing } = useScene<HTMLDivElement>(PROGRESS_STEPS, 0.6)
  return (
    <div ref={ref} data-landing={landing || undefined} className={sceneClassName}>
      <Window className='flex flex-col gap-3 p-3'>
        <div className='flex items-center gap-2'>
          <span className='min-w-0 flex-1 truncate font-medium'>Cycle 24</span>
          <Badge variant='success'>On track</Badge>
        </div>
        <div className='flex items-baseline gap-2'>
          <AnimatedNumber
            value={step > 0 ? 0.69 : 0}
            locale='en-GB'
            format={{ style: 'percent' }}
            className='text-3xl font-medium tracking-tight tabular-nums'
          />
          <span className='text-muted-foreground text-xs'>done, 4 days left</span>
        </div>
        {step > 0 ? (
          <Sparkline
            data={BURN_UP}
            index='date'
            config={{ done: { label: 'Done' } }}
            label='Issues done in Cycle 24, each day'
            variant='area'
            endDot
            ordered
            locale='en-GB'
            entrance='draw'
            className='h-16'
          />
        ) : (
          <div className='h-16' />
        )}
      </Window>
    </div>
  )
}

const UPDATE = [
  { label: 'Shipped', text: 'Invoices for yearly plans', variant: 'success' },
  { label: 'Slipped', text: 'EU tax rules, with legal', variant: 'warning' },
  { label: 'Next', text: 'Proration on plan changes', variant: 'secondary' },
] as const

const UPDATE_STEPS = [300, 1900, 2200, 2500]

/** Friday's update writes itself from the week's work, a line at a time. */
function UpdatePicture() {
  const { ref, step, landing } = useScene<HTMLDivElement>(UPDATE_STEPS, 0.6)
  const writing = step < 2
  return (
    <div ref={ref} data-landing={landing || undefined} className={sceneClassName}>
      <Window>
        <div className='flex items-center gap-2 border-b p-3'>
          <FileTextIcon aria-hidden className='text-muted-foreground size-4 shrink-0' />
          <span className='shrink-0 font-medium'>Friday update</span>
          <TextShimmer
            loading={step === 1}
            className='text-muted-foreground ms-auto min-w-0 text-xs'
          >
            {writing ? 'Writing from 14 issues' : 'Written from 14 issues'}
          </TextShimmer>
        </div>
        <ul className='flex flex-col gap-2.5 p-3'>
          {UPDATE.map((line, index) => (
            <li
              key={line.label}
              data-waiting={step < index + 2 || undefined}
              className={cn('flex min-w-0 items-center gap-2.5', arriveClassName)}
            >
              <Badge variant={line.variant} className='w-16'>
                {line.label}
              </Badge>
              <span className='min-w-0 flex-1 truncate'>{line.text}</span>
            </li>
          ))}
        </ul>
      </Window>
    </div>
  )
}

interface CommandEntry {
  value: string
  label: string
  icon: ReactNode
}

const COMMANDS: CommandEntry[] = [
  { value: 'KIN-231', label: 'Invoices for yearly plans', icon: <CircleDotIcon /> },
  { value: 'KIN-230', label: 'Invoice PDFs with a logo', icon: <CircleDotIcon /> },
  { value: 'new', label: 'Create issue', icon: <PlusIcon /> },
  { value: 'cycle', label: 'Go to Cycle 24', icon: <RefreshCwIcon /> },
]

const TYPED = 'invo'

const COMMAND_STEPS = [700, 860, 1020, 1180]

/** Someone types in the menu, and it narrows to what they want as they go. */
function CommandPicture() {
  const { ref, step, landing } = useScene<HTMLDivElement>(COMMAND_STEPS, 0.6)
  return (
    <div ref={ref} data-landing={landing || undefined} className={sceneClassName}>
      <Window className='overflow-hidden'>
        <Command query={TYPED.slice(0, step)}>
          <CommandInput placeholder='Search or run a command…' aria-label='Search' />
          <CommandList aria-label='Results'>
            {COMMANDS.map((item) => (
              <CommandItem key={item.value} value={item.value} label={item.label}>
                {item.icon}
                <span className='min-w-0 truncate'>{item.label}</span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </Window>
    </div>
  )
}

const MERGE_STEPS = [900, 1500]

/** A pull request merges, and the issue it fixes moves to Done on its own. */
function MergePicture() {
  const { ref, step, landing } = useScene<HTMLDivElement>(MERGE_STEPS, 0.6)
  const merged = step >= 1
  const done = step >= 2
  return (
    <div ref={ref} data-landing={landing || undefined} className={sceneClassName}>
      <Window>
        <div className='flex min-w-0 items-center gap-2.5 border-b p-3 [&_svg]:size-4 [&_svg]:shrink-0'>
          <Swap className='shrink-0'>
            {done ? (
              <CircleCheckIcon key='done' aria-hidden className='text-primary' />
            ) : (
              <CircleDotIcon key='started' aria-hidden className='text-warning-foreground' />
            )}
          </Swap>
          <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
            KIN-231
          </span>
          <span
            className={cn(
              'min-w-0 flex-1 truncate transition-colors duration-(--motion-enter-duration) ease-(--motion-enter-fade-easing)',
              done && 'text-muted-foreground',
            )}
          >
            Yearly invoices
          </span>
          <Photo person={PEOPLE.maya} />
        </div>
        <div className='flex min-w-0 items-center gap-2.5 p-3 [&_svg]:size-4 [&_svg]:shrink-0'>
          <CodeIcon aria-hidden className='text-muted-foreground' />
          <span className='min-w-0 flex-1 truncate'>
            <span className='text-muted-foreground tabular-nums'>#482</span> Bill yearly
            plans
          </span>
          <Badge variant={merged ? 'default' : 'outline'}>
            <Swap>{merged ? 'Merged' : 'Open'}</Swap>
          </Badge>
        </div>
        <div className='text-muted-foreground flex min-w-0 items-center gap-2 border-t px-3 py-2.5 text-xs'>
          <Swap className='min-w-0'>
            {done ? 'Moved to Done when #482 merged' : 'Waiting on #482'}
          </Swap>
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
      'Kino fills the next cycle from your backlog until it matches the time your team has, days off included.',
    icon: <RefreshCwIcon />,
    picture: <CyclePicture />,
    action: (
      <FeatureLink href='/features/cycles'>
        Learn more<span className='sr-only'> about cycles</span>
      </FeatureLink>
    ),
  },
  {
    value: 'progress',
    title: 'Progress anyone can read',
    description:
      'One line per cycle shows where the work is heading, so nobody has to ask.',
    icon: <ActivityIcon />,
    picture: <ProgressPicture />,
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
    picture: <UpdatePicture />,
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
    picture: <CommandPicture />,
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
    picture: <MergePicture />,
    action: (
      <FeatureLink href='/integrations/github'>
        Learn more<span className='sr-only'> about the GitHub integration</span>
      </FeatureLink>
    ),
  },
]

export function Features3() {
  return (
    <FeaturesTour
      eyebrow='Planning'
      title='Plan less. Ship more.'
      description='Kino does the busywork of a cycle for you, so the team spends its week on the work itself.'
      features={FEATURES}
    />
  )
}
