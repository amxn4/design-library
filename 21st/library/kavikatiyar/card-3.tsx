'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/kino/avatar'
import { Badge } from '@/components/kino/badge'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardLink,
  CardTitle,
} from '@/components/kino/card'

const projects = [
  {
    slug: 'autumn-launch',
    name: 'Autumn launch',
    summary: 'Pricing page, onboarding emails and the launch post.',
    status: 'On track',
    lead: { name: 'Amara Okafor', initials: 'AO' },
    updated: 'Updated 2 hours ago',
  },
  {
    slug: 'mobile-offline-mode',
    name: 'Mobile offline mode',
    summary: 'Edits made without a connection sync when it comes back.',
    status: 'At risk',
    lead: { name: 'Kenji Watanabe', initials: 'KW' },
    updated: 'Updated yesterday',
  },
]

export function Card3() {
  return (
    <ul className='flex w-full max-w-sm flex-col gap-3'>
      {projects.map((project) => (
        <li key={project.slug}>
          <Card>
            <CardHeader>
              <CardTitle>
                <CardLink href={`/projects/${project.slug}`}>{project.name}</CardLink>
              </CardTitle>
              <CardDescription>{project.summary}</CardDescription>
              <CardAction>
                <Badge variant={project.status === 'At risk' ? 'destructive' : 'outline'}>
                  {project.status}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent className='text-muted-foreground flex items-center gap-2 text-xs'>
              <Avatar size='xs'>
                <AvatarImage src={`https://kinoui.com/avatars/${project.lead.initials}.webp`} alt='' />
                <AvatarFallback>{project.lead.initials}</AvatarFallback>
              </Avatar>
              <span className='min-w-0 truncate'>{project.lead.name}</span>
              <span className='shrink-0'>{project.updated}</span>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  )
}