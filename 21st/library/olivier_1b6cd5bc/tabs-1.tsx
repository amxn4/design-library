'use client'

import { Tabs, TabsPanel, TabsList, TabsTab } from '@/components/kino/tabs'

const SECTIONS = [
  ['overview', 'Overview', '12 open issues, 3 of them due this week.'],
  ['activity', 'Activity', '6 updates today. Maya closed CHK-1284 an hour ago.'],
  ['settings', 'Settings', 'Checkout, in the Kino workspace.'],
] as const

function Project({ variant }: { variant?: 'default' | 'line' }) {
  return (
    <Tabs defaultValue='overview' className='w-full max-w-md'>
      <TabsList variant={variant} aria-label='Project sections'>
        {SECTIONS.map(([value, label]) => (
          <TabsTab key={value} value={value}>
            {label}
          </TabsTab>
        ))}
      </TabsList>
      {SECTIONS.map(([value, , text]) => (
        <TabsPanel key={value} value={value}>
          <p className='text-muted-foreground'>{text}</p>
        </TabsPanel>
      ))}
    </Tabs>
  )
}

export function Tabs1() {
  return <Project />
}