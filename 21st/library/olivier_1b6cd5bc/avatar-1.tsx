'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/kino/avatar'

export function Avatar1() {
  return (
    <ul className='flex flex-col gap-3 text-sm'>
      <li className='flex items-center gap-3'>
        <Avatar>
          <AvatarImage src='https://kinoui.com/avatars/10.webp' alt='' />
          <AvatarFallback>MC</AvatarFallback>
        </Avatar>
        <div className='flex flex-col'>
          <span className='font-medium'>Maya Chen</span>
          <span className='text-muted-foreground text-xs'>Product designer</span>
        </div>
      </li>
      <li className='flex items-center gap-3'>
        <Avatar>
          <AvatarFallback>TA</AvatarFallback>
        </Avatar>
        <div className='flex flex-col'>
          <span className='font-medium'>Tomás Alvarez</span>
          <span className='text-muted-foreground text-xs'>Invited, no photo yet</span>
        </div>
      </li>
    </ul>
  )
}