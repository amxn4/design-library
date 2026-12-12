'use client'

import { Button } from '@/components/kino/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/kino/dialog'

const TERMS = [
  [
    'What we process',
    'Names, work emails and the activity of the people you invite: the issues they open, the comments they write and the deploys they start.',
  ],
  [
    'Where it is kept',
    'In the region you chose for the workspace. Backups stay in the same region and are kept for 30 days.',
  ],
  [
    'Who can see it',
    'Members of the workspace, and our support team when an owner asks for help and only for as long as the request is open.',
  ],
  [
    'Sub-processors',
    'We use a hosting provider, an email provider and an error tracker. The list is on our site, and owners hear 30 days before it changes.',
  ],
  [
    'Your requests',
    'An owner can export or delete a member’s data from Settings, Members. We answer any other request within 30 days.',
  ],
  [
    'When you leave',
    'Deleting the workspace removes its data from our systems within 30 days, apart from invoices, which the law requires us to keep.',
  ],
  [
    'Breaches',
    'If your data is exposed we write to every owner within 72 hours with what happened, what was affected and what we have done.',
  ],
] as const

export function Dialog2() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant='outline' />}>
        Review the terms
      </DialogTrigger>
      <DialogContent className='max-w-lg'>
        <DialogHeader className='border-b'>
          <DialogTitle>Data processing terms</DialogTitle>
          <DialogDescription>Updated 3 November 2026.</DialogDescription>
        </DialogHeader>
        <DialogBody className='pt-4'>
          {TERMS.map(([title, body]) => (
            <section key={title} className='flex flex-col gap-1'>
              <h3 className='text-sm font-medium'>{title}</h3>
              <p className='text-muted-foreground text-sm'>{body}</p>
            </section>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant='outline' />}>Decide later</DialogClose>
          <DialogClose render={<Button />}>Accept the terms</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}