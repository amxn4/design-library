'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/kino/avatar'
import { Button } from '@/components/kino/button'

const sizes = ['xs', 'sm', 'default', 'lg'] as const

export function Avatar2() {
  return (
    <div className='flex flex-col gap-2'>
      {sizes.map((size) => (
        <div key={size} className='flex items-center gap-2'>
          <Avatar size={size}>
            <AvatarImage src='https://kinoui.com/avatars/10.webp' alt='' />
            <AvatarFallback>MC</AvatarFallback>
          </Avatar>
          <Button variant='outline' size={size}>
            Message
          </Button>
        </div>
      ))}
    </div>
  )
}