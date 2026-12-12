'use client'

import * as React from 'react'
import { SectionCard } from '@/components/ui/section-card'
import { DataList } from '@/components/ui/data-list'

export interface EventListProps {
  title?: string
  description?: string
  className?: string
  children?: React.ReactNode
}

export function EventList({ title, description, className, children }: EventListProps) {
  return (
    <SectionCard
      data-slot="event-list"
      title={title ?? 'Upcoming Events'}
      description={description}
      className={className}
    >
      <DataList>{children}</DataList>
    </SectionCard>
  )
}
