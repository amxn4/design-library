'use client'

import { Switch } from '@/components/kino/switch'

export function Switch1() {
  return (
    <label className='flex w-full max-w-md items-start gap-4 text-sm'>
      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <span id='switch-digest-label' className='font-medium'>
          Weekly digest
        </span>
        <span id='switch-digest-description' className='text-muted-foreground'>
          A summary of your cycles every Monday at 9:00.
        </span>
      </span>
      <Switch
        defaultChecked
        aria-labelledby='switch-digest-label'
        aria-describedby='switch-digest-description'
        className='mt-0.5'
      />
    </label>
  )
}