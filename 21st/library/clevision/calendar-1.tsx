'use client'

import { useState } from 'react'

import { Calendar } from '@/components/kino/calendar'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/kino/card'

import { formatDate } from '@/lib/dates'

export function Calendar1() {
  const [day, setDay] = useState<string | null>('2026-11-19')
  return (
    <Card className='w-fit [:is(&,&>[data-slot=card-content])>:not([data-calendar],:has([data-calendar]))]:contain-inline-size'>
      <CardHeader>
        <CardTitle>Book the site visit</CardTitle>
        <CardDescription>
          Kestrel Bakery, 14 Rua das Flores. Weekdays only.
        </CardDescription>
      </CardHeader>
      <CardContent className='flex flex-col gap-(--surface-gap)'>
        <Calendar
          locale='en-GB'
          value={day}
          onValueChange={setDay}
          unavailable={[{ weekday: [0, 6] }, '2026-12-25', '2026-12-28']}
          aria-label='Visit day'
        />
        <p className='text-muted-foreground text-sm' role='status'>
          {day ? (
            <>
              Visit on{' '}
              <span className='text-foreground font-medium'>
                {formatDate(day, 'en-GB', { dateStyle: 'full' })}
              </span>
            </>
          ) : (
            'Pick a weekday for the visit.'
          )}
        </p>
      </CardContent>
    </Card>
  )
}