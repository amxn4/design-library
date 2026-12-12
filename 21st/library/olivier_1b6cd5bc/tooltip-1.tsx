'use client'

import { LinkIcon } from 'lucide-react'

import { Button } from '@/components/kino/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/kino/tooltip'

export function Tooltip1() {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button variant='outline' size='icon' />}
        aria-label='Copy link'
      >
        <LinkIcon />
      </TooltipTrigger>
      <TooltipContent>Copy link</TooltipContent>
    </Tooltip>
  )
}