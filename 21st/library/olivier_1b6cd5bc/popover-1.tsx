'use client'

import { CalendarIcon } from 'lucide-react'

import { Button } from '@/components/kino/button'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/kino/popover'

export function Popover1() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant='outline' />}>
        <CalendarIcon data-icon='inline-start' aria-hidden />
        Due Fri 14 Nov
      </PopoverTrigger>
      <PopoverContent align='start'>
        <PopoverHeader>
          <PopoverTitle>Due date</PopoverTitle>
          <PopoverDescription>
            Friday 14 November, the last day of cycle 42.
          </PopoverDescription>
        </PopoverHeader>
        <div className='flex gap-2'>
          <PopoverClose render={<Button variant='outline' size='sm' />}>
            Clear date
          </PopoverClose>
          <PopoverClose render={<Button size='sm' />}>Keep it</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  )
}