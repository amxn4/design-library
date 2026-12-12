'use client'

import { Button } from '@/components/kino/button'
import { toast, Toaster } from '@/components/kino/toast'

export function Toast1() {
  return (
    <>
      <Button
        variant='outline'
        onClick={() =>
          toast({
            title: 'Issue archived',
            description: 'LGL-355 Design and build Toast',
            type: 'success',
            action: {
              label: 'Undo',
              onAction: () => toast({ title: 'Issue restored', type: 'info' }),
            },
          })
        }
      >
        Archive issue
      </Button>
      <Toaster />
    </>
  )
}