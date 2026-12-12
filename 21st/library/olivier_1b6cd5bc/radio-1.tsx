'use client'

import { Radio, RadioGroup } from '@/components/kino/radio'

export function Radio1() {
  return (
    <RadioGroup
      aria-label='Default view'
      defaultValue='board'
      className='w-fit max-w-full'
    >
      <label className='flex items-start gap-2.5 text-sm'>
        <Radio value='list' className='mt-0.5' />
        <span className='flex flex-col gap-0.5'>
          <span className='font-medium'>List</span>
          <span className='text-muted-foreground'>Rows grouped by status.</span>
        </span>
      </label>
      <label className='flex items-start gap-2.5 text-sm'>
        <Radio value='board' className='mt-0.5' />
        <span className='flex flex-col gap-0.5'>
          <span className='font-medium'>Board</span>
          <span className='text-muted-foreground'>Columns you drag issues across.</span>
        </span>
      </label>
      <label className='flex items-start gap-2.5 text-sm'>
        <Radio value='timeline' className='mt-0.5' />
        <span className='flex flex-col gap-0.5'>
          <span className='font-medium'>Timeline</span>
          <span className='text-muted-foreground'>Issues on their cycle’s dates.</span>
        </span>
      </label>
    </RadioGroup>
  )
}