'use client'

import { Checkbox } from '@/components/kino/checkbox'

export function Checkbox1() {
  return (
    <label className='flex max-w-sm items-start gap-2.5 text-sm'>
      <Checkbox defaultChecked className='mt-0.5' />
      <span className='flex flex-col gap-0.5'>
        <span className='font-medium'>Email me when someone mentions me</span>
        <span className='text-muted-foreground'>
          In an issue, a comment or a project update.
        </span>
      </span>
    </label>
  )
}