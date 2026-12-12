'use client'

import {
  CircleCheckIcon,
  CircleDashedIcon,
  CircleDotIcon,
  ClockIcon,
  FolderIcon,
  InboxIcon,
  LayersIcon,
  ListIcon,
  PlusIcon,
  RefreshCwIcon,
} from 'lucide-react'
import { type ReactNode, useId } from 'react'

import { Avatar, AvatarFallback, AvatarImage, AvatarStack } from '@/components/kino/avatar'
import { Badge } from '@/components/kino/badge'
import { buttonVariants } from '@/components/kino/button'
import { Hero } from '@/components/kino/hero/hero'
import { Meter, MeterLabel, MeterValue } from '@/components/kino/meter'
import { Sparkline } from '@/components/kino/sparkline'
import type { ChartDatum } from '@/lib/chart-math'
import { addDays } from '@/lib/dates'
import { HeroAnnouncement, HeroShot } from '@/lib/hero-parts'
import { cn } from '@/lib/utils'

const PEOPLE = {
  maya: { name: 'Maya Chen', photo: 'https://kinoui.com/avatars/10.webp' },
  tomas: { name: 'Tomás Alvarez', photo: 'https://kinoui.com/avatars/21.webp' },
  priya: { name: 'Priya Raman', photo: 'https://kinoui.com/avatars/23.webp' },
  jonas: { name: 'Jonas Lindqvist', photo: 'https://kinoui.com/avatars/16.webp' },
  amara: { name: 'Amara Okafor', photo: 'https://kinoui.com/avatars/04.webp' },
  kenji: { name: 'Kenji Watanabe', photo: 'https://kinoui.com/avatars/27.webp' },
  lucia: { name: 'Lucía Fernández', photo: 'https://kinoui.com/avatars/05.webp' },
  tobias: { name: 'Tobias Lindqvist', photo: 'https://kinoui.com/avatars/30.webp' },
}

type Person = (typeof PEOPLE)[keyof typeof PEOPLE]

const TEAM = [PEOPLE.amara, PEOPLE.kenji, PEOPLE.lucia, PEOPLE.tobias]

type Status = 'started' | 'review' | 'todo' | 'done'

const GROUPS: { status: Status; label: string; count: number; icon: ReactNode }[] = [
  {
    status: 'started',
    label: 'In progress',
    count: 3,
    icon: <CircleDotIcon aria-hidden className='text-warning-foreground' />,
  },
  {
    status: 'review',
    label: 'In review',
    count: 2,
    icon: <ClockIcon aria-hidden className='text-success-foreground' />,
  },
  {
    status: 'todo',
    label: 'Todo',
    count: 8,
    icon: <CircleDashedIcon aria-hidden className='text-muted-foreground' />,
  },
  {
    status: 'done',
    label: 'Done',
    count: 29,
    icon: <CircleCheckIcon aria-hidden className='text-primary' />,
  },
]

const ISSUES: { key: string; title: string; status: Status; labels: string[]; who: Person }[] = [
  { key: 'KIN-231', title: 'Invoices for yearly plans', status: 'started', labels: ['Payments'], who: PEOPLE.maya },
  { key: 'KIN-226', title: 'Proration on plan changes', status: 'started', labels: ['Payments'], who: PEOPLE.jonas },
  { key: 'KIN-233', title: 'Usage-based API pricing', status: 'started', labels: ['Pricing'], who: PEOPLE.tomas },
  { key: 'KIN-228', title: 'Tax rules for the EU', status: 'review', labels: ['Tax'], who: PEOPLE.priya },
  { key: 'KIN-230', title: 'Invoice PDFs with a logo', status: 'review', labels: ['Invoices'], who: PEOPLE.lucia },
  { key: 'KIN-224', title: 'Retry failed card payments', status: 'todo', labels: ['Payments', 'Bug'], who: PEOPLE.tomas },
  { key: 'KIN-222', title: 'Credit notes on invoices', status: 'todo', labels: ['Invoices'], who: PEOPLE.maya },
  { key: 'KIN-235', title: 'Emails after a failed charge', status: 'todo', labels: ['Emails'], who: PEOPLE.priya },
  { key: 'KIN-219', title: 'Receipt emails in 12 languages', status: 'done', labels: ['Emails'], who: PEOPLE.jonas },
  { key: 'KIN-217', title: 'Checkout on one page', status: 'done', labels: ['Checkout'], who: PEOPLE.lucia },
]

/** Cycle 24, a day at a time to today: the issues done that day. */
const DONE_EACH_DAY: ChartDatum[] = [1, 2, 3, 4, 3, 2, 5, 4, 2, 3].map((done, at) => ({
  date: addDays('2026-11-10', at),
  done,
}))

const WORKLOAD = [
  { who: PEOPLE.maya, done: 9, of: 12 },
  { who: PEOPLE.priya, done: 8, of: 11 },
  { who: PEOPLE.tomas, done: 6, of: 10 },
  { who: PEOPLE.jonas, done: 6, of: 9 },
]

const NAV = [
  { label: 'Inbox', icon: <InboxIcon aria-hidden />, count: '3' },
  { label: 'My issues', icon: <ListIcon aria-hidden /> },
  { label: 'Cycles', icon: <RefreshCwIcon aria-hidden />, current: true },
  { label: 'Views', icon: <LayersIcon aria-hidden /> },
]

const PROJECTS = ['Billing revamp', 'Mobile app', 'Onboarding', 'Public API']

const navRowClassName =
  'flex h-8 min-w-0 items-center gap-2.5 rounded-(--control-radius) px-2 text-sm [&_svg]:size-4 [&_svg]:shrink-0'

const tintedClassName = 'bg-foreground/7 font-medium dark:bg-foreground/10'

function Photo({ person, size = 'xs' }: { person: Person; size?: 'xs' | 'sm' }) {
  return (
    <Avatar size={size}>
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

/** Kino's logo, its name hidden but read out where `nameClassName` says. */
function KinoLogo({ nameClassName }: { nameClassName?: string }) {
  const id = useId()
  return (
    <span className='inline-flex shrink-0 items-baseline gap-[0.33em] text-xl leading-none font-semibold tracking-[-0.025em] lowercase'>
      <svg viewBox='0 0 84.6 90' aria-hidden className='h-[0.73em] w-auto shrink-0'>
        <mask id={id}>
          <g fill='none' strokeWidth='18' strokeLinecap='round' strokeLinejoin='round'>
            <path
              d='M75.6 9 L39.6 45 L75.6 81'
              className='stroke-[#727272] dark:stroke-[#4d4d4d]'
            />
            <path
              d='M60.3 9 L24.3 45 L60.3 81'
              className='stroke-[#bcbcbc] dark:stroke-[#959595]'
            />
            <path d='M45 9 L9 45 L45 81' stroke='white' />
          </g>
        </mask>
        <rect width='84.6' height='90' fill='currentColor' mask={`url(#${id})`} />
      </svg>
      <span className={nameClassName}>Kino</span>
    </span>
  )
}

/** Kino's cycle view: the sidebar, the cycle's issues by status, and its progress beside them. */
function CycleShot() {
  return (
    <HeroShot label='Kino’s cycle view: the issues of Cycle 24 in Billing revamp, grouped by status, with 3 in progress, 2 in review and 8 to do. Beside them, the cycle is 69% done with 4 days left, and each person’s share of the work.'>
      <div className='@container/shot'>
        <div className='flex @3xl/shot:aspect-[16/10]'>
          <aside className='bg-sidebar hidden w-48 shrink-0 flex-col gap-5 border-e p-3 @3xl/shot:flex'>
            <div className='flex h-8 items-center px-2'>
              <KinoLogo />
            </div>
            <ul className='flex flex-col gap-0.5'>
              {NAV.map((item) => (
                <li
                  key={item.label}
                  className={cn(navRowClassName, item.current ? tintedClassName : 'text-muted-foreground')}
                >
                  {item.icon}
                  <span className='min-w-0 flex-1 truncate'>{item.label}</span>
                  {item.count ? (
                    <span className='text-muted-foreground text-xs tabular-nums'>{item.count}</span>
                  ) : null}
                </li>
              ))}
            </ul>
            <div className='flex flex-col gap-0.5'>
              <span className='text-muted-foreground px-2 pb-1 text-xs font-medium'>Projects</span>
              <ul className='flex flex-col gap-0.5'>
                {PROJECTS.map((project) => (
                  <li key={project} className={cn(navRowClassName, 'text-muted-foreground')}>
                    <FolderIcon aria-hidden />
                    <span className='min-w-0 flex-1 truncate'>{project}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
          <div className='flex min-w-0 flex-1 flex-col'>
            <div className='flex h-12 shrink-0 items-center gap-3 border-b px-4'>
              <span className='@3xl/shot:hidden'>
                <KinoLogo nameClassName='sr-only' />
              </span>
              <span className='text-muted-foreground hidden truncate text-sm @md/shot:inline'>
                Billing revamp
              </span>
              <span aria-hidden className='text-muted-foreground hidden text-sm @md/shot:inline'>
                /
              </span>
              <span className='truncate text-sm font-medium'>Cycle 24</span>
              <Badge variant='success' className='hidden @md/shot:inline-flex'>
                On track
              </Badge>
              <div className='ms-auto flex items-center gap-3'>
                <AvatarStack size='sm' className='hidden @lg/shot:inline-flex'>
                  {TEAM.map((person) => (
                    <Photo key={person.name} person={person} size='sm' />
                  ))}
                </AvatarStack>
                <span className={buttonVariants({ size: 'sm' })}>
                  <PlusIcon data-icon='inline-start' aria-hidden />
                  New issue
                </span>
              </div>
            </div>
            <div className='flex min-h-0 flex-1'>
              <div className='flex min-w-0 flex-1 flex-col overflow-hidden'>
                <div className='flex h-11 shrink-0 items-center gap-1 border-b px-3 text-sm'>
                  {['All issues', 'Active', 'Backlog'].map((view, index) => (
                    <span
                      key={view}
                      className={cn(
                        'flex h-7 items-center rounded-(--control-radius) px-2.5',
                        index === 0 ? tintedClassName : 'text-muted-foreground',
                      )}
                    >
                      {view}
                    </span>
                  ))}
                  <bdi className='text-muted-foreground ms-auto hidden text-xs @xl/shot:inline'>
                    10 to 23 Nov, 4 days left
                  </bdi>
                </div>
                {GROUPS.map((group) => (
                  <div key={group.status} className={cn(group.status === 'done' && 'hidden @3xl/shot:block')}>
                    <div className='bg-muted/60 flex h-9 items-center gap-2 border-b px-4 text-sm [&_svg]:size-4 [&_svg]:shrink-0 dark:bg-white/[0.03]'>
                      {group.icon}
                      <span className='font-medium'>{group.label}</span>
                      <span className='text-muted-foreground tabular-nums'>{group.count}</span>
                    </div>
                    <ul>
                      {ISSUES.filter((issue) => issue.status === group.status).map((issue) => (
                        <li
                          key={issue.key}
                          className={cn(
                            'flex h-10 min-w-0 items-center gap-3 border-b px-4 text-sm [&_svg]:size-4 [&_svg]:shrink-0',
                            issue.key === 'KIN-231' && 'bg-muted/50',
                          )}
                        >
                          <span className='text-muted-foreground hidden w-16 shrink-0 text-xs tabular-nums @md/shot:inline'>
                            {issue.key}
                          </span>
                          {group.icon}
                          <span
                            className={cn(
                              'min-w-0 flex-1 truncate',
                              issue.status === 'done' && 'text-muted-foreground',
                            )}
                          >
                            {issue.title}
                          </span>
                          <span className='hidden shrink-0 items-center gap-1.5 @2xl/shot:flex'>
                            {issue.labels.map((label) => (
                              <Badge key={label} variant='outline' className='text-muted-foreground'>
                                {label}
                              </Badge>
                            ))}
                          </span>
                          <Photo person={issue.who} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className='hidden w-72 shrink-0 flex-col gap-6 border-s p-5 @4xl/shot:flex'>
                <div className='flex flex-col gap-4'>
                  <Meter value={69}>
                    <MeterLabel>Progress</MeterLabel>
                    <MeterValue />
                  </Meter>
                  <dl className='grid grid-cols-3 gap-2 text-sm'>
                    {[
                      ['Scope', '42'],
                      ['Done', '29'],
                      ['Left', '13'],
                    ].map(([label, value]) => (
                      <div key={label} className='flex flex-col gap-0.5'>
                        <dt className='text-muted-foreground text-xs'>{label}</dt>
                        <dd className='font-medium tabular-nums'>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div className='flex flex-col gap-2'>
                  <div className='flex items-baseline justify-between gap-2'>
                    <span className='text-muted-foreground text-xs font-medium'>Done each day</span>
                    <bdi className='text-muted-foreground text-xs tabular-nums'>+3 today</bdi>
                  </div>
                  <Sparkline
                    data={DONE_EACH_DAY}
                    index='date'
                    config={{ done: { label: 'Done' } }}
                    label='Issues done in Cycle 24, each day'
                    variant='bar'
                    ordered
                    locale='en-GB'
                    entrance='draw'
                    className='h-14'
                  />
                </div>
                <div className='flex flex-col gap-3'>
                  <span className='text-muted-foreground text-xs font-medium'>Workload</span>
                  <ul className='flex flex-col gap-3'>
                    {WORKLOAD.map((row) => (
                      <li key={row.who.name} className='flex min-w-0 items-center gap-2.5 text-sm'>
                        <Photo person={row.who} />
                        <span className='min-w-0 flex-1 truncate'>{row.who.name}</span>
                        <span className='bg-muted h-1.5 w-12 shrink-0 overflow-hidden rounded-full'>
                          <span
                            className='bg-primary block h-full rounded-full'
                            style={{ width: (row.done / row.of) * 100 + '%' }}
                          />
                        </span>
                        <span className='text-muted-foreground w-10 shrink-0 text-end text-xs tabular-nums'>
                          {row.done}/{row.of}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </HeroShot>
  )
}

export function Hero1() {
  return (
    <Hero
      announcement={
        <HeroAnnouncement href='/changelog' badge='New'>
          Cycles now plan themselves
        </HeroAnnouncement>
      }
      title={
        <>
          Plan the cycle. <span className='text-muted-foreground'>Ship it on time.</span>
        </>
      }
      description='Kino turns your team’s issues into a plan you can trust: cycles that size themselves, progress anyone can read, and updates nobody has to write.'
      actions={
        <>
          <a href='/signup' className={buttonVariants({ size: 'lg' })}>
            Start for free
          </a>
          <a href='/demo' className={buttonVariants({ size: 'lg', variant: 'outline' })}>
            Book a demo
          </a>
        </>
      }
      shot={<CycleShot />}
    />
  )
}
