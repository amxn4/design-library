'use client'

import { CalendarIcon, CircleDotIcon, SignalHighIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/kino/avatar'
import { Badge } from '@/components/kino/badge'
import { Card, CardContent } from '@/components/kino/card'
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from '@/components/kino/collapsible'

const pulls = [
  { id: 412, title: 'Hold the pressed header on screen', state: 'Merged', who: 'Kenji Watanabe', initials: 'KW' },
  { id: 418, title: 'Panel follows content that grows', state: 'Open', who: 'Lucía Fernández', initials: 'LF' },
  { id: 421, title: 'Find in page opens the section', state: 'Draft', who: 'Amara Okafor', initials: 'AO' },
]

const activity = [
  { who: 'Amara Okafor', what: 'moved this to In review', when: '2h' },
  { who: 'Kenji Watanabe', what: 'linked #412', when: '5h' },
  { who: 'Lucía Fernández', what: 'changed the due date to Nov 21', when: '1d' },
  { who: 'Tobias Lindqvist', what: 'created the issue', when: '3d' },
]

function PullRows() {
  return (
    <ul className='flex flex-col gap-2'>
      {pulls.map((pull) => (
        <li key={pull.id} className='flex min-w-0 items-center gap-2'>
          <Avatar size='sm' className='size-5'>
            <AvatarImage src={`https://kinoui.com/avatars/${pull.initials}.webp`} alt='' />
            <AvatarFallback>{pull.initials}</AvatarFallback>
          </Avatar>
          <a href={`#pr-${pull.id}`} className='min-w-0 flex-1 truncate hover:underline'>
            {pull.title}
          </a>
          <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
            #{pull.id}, {pull.state}
          </span>
        </li>
      ))}
    </ul>
  )
}

function ActivityRows({ count = activity.length }: { count?: number }) {
  return (
    <ol className='flex flex-col gap-2'>
      {activity.slice(0, count).map((event) => (
        <li key={event.what} className='flex min-w-0 items-baseline gap-2'>
          <span className='min-w-0 flex-1'>
            <span className='font-medium'>{event.who}</span>{' '}
            <span className='text-muted-foreground'>{event.what}</span>
          </span>
          <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
            {event.when}
          </span>
        </li>
      ))}
    </ol>
  )
}

function Property({ icon, name, children }: { icon: ReactNode; name: string; children: ReactNode }) {
  return (
    <div className='flex min-w-0 items-center gap-3 py-1 [&_svg]:size-4'>
      <span className='text-muted-foreground flex w-24 shrink-0 items-center gap-2'>
        {icon}
        {name}
      </span>
      <span className='flex min-w-0 items-center gap-2 truncate'>{children}</span>
    </div>
  )
}

function PropertyRows() {
  return (
    <>
      <Property icon={<CircleDotIcon />} name='Status'>
        In review
      </Property>
      <Property
        icon={
          <Avatar size='sm' className='size-4'>
            <AvatarImage src='https://kinoui.com/avatars/27.webp' alt='' />
            <AvatarFallback>KW</AvatarFallback>
          </Avatar>
        }
        name='Assignee'
      >
        Kenji Watanabe
      </Property>
      <Property icon={<SignalHighIcon />} name='Priority'>
        High
      </Property>
      <Property icon={<CalendarIcon />} name='Due'>
        <span className='tabular-nums'>Nov 21</span>
      </Property>
    </>
  )
}

const sections = [
  { name: 'Properties', Rows: PropertyRows },
  { name: 'Pull requests', count: pulls.length, Rows: PullRows },
  { name: 'Activity', Rows: ActivityRows },
] as const

function SectionTrigger({ section }: { section: (typeof sections)[number] }) {
  return (
    <CollapsibleTrigger>
      <span className='min-w-0 flex-1'>{section.name}</span>
      {'count' in section ? <Badge variant='secondary'>{section.count}</Badge> : null}
    </CollapsibleTrigger>
  )
}

export function Collapsible1() {
  return (
    <Card className='w-full max-w-sm'>
      <CardContent className='flex flex-col gap-1'>
        {sections.map((section) => (
          <Collapsible key={section.name}>
            <SectionTrigger section={section} />
            <CollapsiblePanel>
              <section.Rows />
            </CollapsiblePanel>
          </Collapsible>
        ))}
      </CardContent>
    </Card>
  )
}