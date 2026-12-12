'use client'

import { UserPlusIcon } from 'lucide-react'
import { Fragment } from 'react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/kino/avatar'
import { Button } from '@/components/kino/button'
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardSection,
  CardTitle,
} from '@/components/kino/card'
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from '@/components/kino/item'

const members = [
  { name: 'Amara Okafor', initials: 'AO', role: 'Lead', email: 'amara@kinoui.com' },
  { name: 'Kenji Watanabe', initials: 'KW', role: 'Engineer', email: 'kenji@kinoui.com' },
  { name: 'Lucía Fernández', initials: 'LF', role: 'Designer', email: 'lucia@kinoui.com' },
  { name: 'Tobias Lindqvist', initials: 'TL', role: 'Product', email: 'tobias@kinoui.com' },
]

export function Card2() {
  return (
    <Card className='w-full max-w-sm'>
      <CardHeader className='border-b'>
        <CardTitle>Kino team</CardTitle>
        <CardDescription>4 of 10 seats taken</CardDescription>
        <CardAction>
          <Button size='sm' variant='outline'>
            <UserPlusIcon aria-hidden />
            Invite
          </Button>
        </CardAction>
      </CardHeader>
      <CardSection>
        <ItemGroup>
          {members.map((member, index) => (
            <Fragment key={member.email}>
              {index > 0 ? <ItemSeparator /> : null}
              <Item size='sm'>
                <ItemMedia>
                  <Avatar size='sm'>
                    <AvatarImage src={`https://kinoui.com/avatars/${member.initials}.webp`} alt='' />
                    <AvatarFallback>{member.initials}</AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{member.name}</ItemTitle>
                  <ItemDescription>{member.email}</ItemDescription>
                </ItemContent>
                <span className='text-muted-foreground shrink-0 text-xs'>{member.role}</span>
              </Item>
            </Fragment>
          ))}
        </ItemGroup>
      </CardSection>
    </Card>
  )
}