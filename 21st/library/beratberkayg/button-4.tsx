'use client'

import { ArrowRightIcon, DownloadIcon, PlusIcon } from 'lucide-react'

import { Button } from '@/components/kino/button'

export function Button4() {
  return (
    <>
      <Button variant='outline'>
        <DownloadIcon data-icon='inline-start' />
        Export
      </Button>
      <Button>
        Continue
        <ArrowRightIcon data-icon='inline-end' />
      </Button>
      <Button variant='secondary'>
        <PlusIcon data-icon='inline-start' />
        Add member
      </Button>
    </>
  )
}