'use client'

import { CheckIcon, CopyIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/kino/button'

type Status = 'idle' | 'busy' | 'done'

/** A pretend request: busy for `duration`, then done for `rest`. */
function useRequest({ duration = 1400, rest = 2000 } = {}) {
  const [status, setStatus] = useState<Status>('idle')
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const clear = () => {
    for (const timer of timers.current) clearTimeout(timer)
    timers.current = []
  }
  useEffect(() => clear, [])
  const run = () => {
    clear()
    setStatus('busy')
    timers.current.push(
      setTimeout(() => {
        setStatus('done')
        timers.current.push(setTimeout(() => setStatus('idle'), rest))
      }, duration),
    )
  }
  return [status, run] as const
}

function useFlash(rest = 1800) {
  const [on, setOn] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const flash = () => {
    clearTimeout(timer.current)
    setOn(true)
    timer.current = setTimeout(() => setOn(false), rest)
  }
  return [on, flash] as const
}

function SaveButton() {
  const [status, save] = useRequest()
  return (
    <>
      <Button loading={status === 'busy'} onClick={save}>
        {status === 'done' ? (
          <>
            <CheckIcon data-icon='inline-start' />
            Saved
          </>
        ) : (
          'Save changes'
        )}
      </Button>
      <span role='status' className='sr-only'>
        {status === 'done' ? 'Saved your changes' : ''}
      </span>
    </>
  )
}

function FollowButton() {
  const [following, setFollowing] = useState(false)
  return (
    <Button
      variant={following ? 'outline' : 'default'}
      onClick={() => setFollowing(!following)}
    >
      {following ? 'Following' : 'Follow'}
    </Button>
  )
}

function MarkAsReadButton() {
  const [read, setRead] = useState(false)
  return (
    <Button variant='secondary' onClick={() => setRead(!read)}>
      {read ? 'Mark as unread' : 'Mark as read'}
    </Button>
  )
}

function CopyLinkButton() {
  const [copied, copy] = useFlash()
  return (
    <Button variant='outline' onClick={copy}>
      {copied ? (
        <>
          <CheckIcon data-icon='inline-start' />
          Copied
        </>
      ) : (
        <>
          <CopyIcon data-icon='inline-start' />
          Copy link
        </>
      )}
    </Button>
  )
}

export function Button1() {
  return (
    <>
      <SaveButton />
      <FollowButton />
      <MarkAsReadButton />
      <CopyLinkButton />
    </>
  )
}