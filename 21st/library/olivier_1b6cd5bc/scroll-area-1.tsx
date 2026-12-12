'use client'

import { useId } from 'react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/kino/avatar'
import {
  Card,
  CardAction,
  CardHeader,
  CardSection,
  CardTitle,
} from '@/components/kino/card'
import { Item, ItemContent, ItemGroup, ItemMedia } from '@/components/kino/item'
import { ScrollArea } from '@/components/kino/scroll-area'

const ACTIVITY = [
  {
    who: 'Maya Chen',
    initials: 'MC',
    photo: 'https://kinoui.com/avatars/10.webp',
    what: 'moved KN-214 to In review',
    when: '2m',
  },
  {
    who: 'Kenji Watanabe',
    initials: 'KW',
    photo: 'https://kinoui.com/avatars/27.webp',
    what: 'opened #418 Panel follows its content',
    when: '14m',
  },
  {
    who: 'Lucía Fernández',
    initials: 'LF',
    photo: 'https://kinoui.com/avatars/05.webp',
    what: 'commented on Onboarding checklist',
    when: '38m',
  },
  {
    who: 'Tomás Alvarez',
    initials: 'TA',
    photo: 'https://kinoui.com/avatars/21.webp',
    what: 'closed KN-198 Export drops the last row',
    when: '1h',
  },
  {
    who: 'Priya Raman',
    initials: 'PR',
    photo: 'https://kinoui.com/avatars/23.webp',
    what: 'added 3 files to Q4 launch',
    when: '2h',
  },
  {
    who: 'Amara Okafor',
    initials: 'AO',
    photo: 'https://kinoui.com/avatars/04.webp',
    what: 'set the due date of Billing v2 to 3 Dec',
    when: '3h',
  },
  {
    who: 'Jonas Lindqvist',
    initials: 'JL',
    photo: 'https://kinoui.com/avatars/16.webp',
    what: 'assigned KN-221 to Maya Chen',
    when: '5h',
  },
  {
    who: 'Sofia Rossi',
    initials: 'SR',
    photo: 'https://kinoui.com/avatars/35.webp',
    what: 'renamed Docs refresh to Docs, phase 2',
    when: '6h',
  },
  {
    who: 'Noah Haddad',
    initials: 'NH',
    photo: 'https://kinoui.com/avatars/22.webp',
    what: 'merged #412 Hold the pressed header',
    when: '8h',
  },
  {
    who: 'Aiko Tanaka',
    initials: 'AT',
    photo: 'https://kinoui.com/avatars/24.webp',
    what: 'invited Ben Hartley to Kino',
    when: 'Yesterday',
  },
  {
    who: 'Mateo García',
    initials: 'MG',
    photo: 'https://kinoui.com/avatars/03.webp',
    what: 'archived Summer campaign',
    when: 'Yesterday',
  },
  {
    who: 'Ingrid Solberg',
    initials: 'IS',
    photo: 'https://kinoui.com/avatars/32.webp',
    what: 'reopened KN-176 Sync stalls offline',
    when: 'Mon',
  },
]

/** A project's activity: a fixed height, scrolled down. */
export function ScrollArea1() {
  const titleId = useId()
  return (
    <Card className='w-full max-w-sm'>
      <CardHeader className='border-b'>
        <CardTitle id={titleId}>Activity</CardTitle>
        <CardAction>
          <span className='text-muted-foreground text-xs tabular-nums'>
            {ACTIVITY.length} events
          </span>
        </CardAction>
      </CardHeader>
      <CardSection>
        <ScrollArea aria-labelledby={titleId} className='h-72'>
          <ItemGroup className='py-1'>
            {ACTIVITY.map((event, index) => (
              <Item key={index} size='sm' className='items-start'>
                <ItemMedia className='-my-0.5'>
                  <Avatar size='sm' className='size-6'>
                    <AvatarImage src={event.photo} alt='' draggable={false} />
                    <AvatarFallback>{event.initials}</AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent>
                  <p>
                    <span className='font-medium'>{event.who}</span>{' '}
                    <span className='text-muted-foreground'>{event.what}</span>
                  </p>
                </ItemContent>
                <span className='text-muted-foreground shrink-0 text-xs leading-5 tabular-nums'>
                  {event.when}
                </span>
              </Item>
            ))}
          </ItemGroup>
        </ScrollArea>
      </CardSection>
    </Card>
  )
}