'use client'

import * as React from 'react'
import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'

import { cn } from '@/lib/utils'

export interface AvatarItem {
  src?: string
  fallback: string
  name?: string
}

export interface RingConfig {
  ringSize?: number
  avatarSize?: number
  avatars?: AvatarItem[]
  duration?: number
  reverse?: boolean
  dashed?: boolean
}

export interface AvatarOrbitProps extends React.HTMLAttributes<HTMLDivElement> {
  orbitData?: RingConfig[]
  background?: 'ripple' | 'none'
  trigger?: 'default' | 'orbit' | 'hover'
  children?: React.ReactElement
}

const orbitStyles = `
@keyframes avatar-orbit-spin {
  0% { transform: rotate(calc(var(--angle) * 1deg)) translateY(calc(var(--radius) * 1px)) rotate(calc(var(--angle) * -1deg)); }
  100% { transform: rotate(calc(var(--angle) * 1deg + 360deg)) translateY(calc(var(--radius) * 1px)) rotate(calc((var(--angle) * -1deg) - 360deg)); }
}
.avatar-orbit-item { animation: avatar-orbit-spin calc(var(--duration) * 1s) linear infinite; }
.avatar-orbit-item[data-reverse] { animation-direction: reverse; }
.avatar-orbit[data-trigger='default'] .avatar-orbit-item,
.avatar-orbit[data-trigger='hover']:not(:hover) .avatar-orbit-item { animation-play-state: paused; }
`

const Ring = ({ ring }: { ring: RingConfig }) => {
  const radius = (ring.ringSize ?? 100) / 2
  const avatarSize = ring.avatarSize ?? 32
  const avatars = ring.avatars ?? []

  return (
    <>
      <svg xmlns='http://www.w3.org/2000/svg' className='pointer-events-none absolute inset-0 size-full'>
        <circle
          cx='50%'
          cy='50%'
          r={radius}
          fill='none'
          strokeDasharray={ring.dashed ? '4' : undefined}
          stroke='var(--color-border)'
          strokeWidth={1}
        />
      </svg>
      {avatars.map((avatar, index) => (
        <div
          key={index}
          data-reverse={ring.reverse || undefined}
          style={
            {
              '--duration': ring.duration ?? 20,
              '--radius': radius,
              '--angle': (360 / avatars.length) * index + 45
            } as React.CSSProperties
          }
          className='avatar-orbit-item absolute flex transform-gpu items-center justify-center rounded-full'
        >
          <AvatarPrimitive.Root
            style={{ height: avatarSize, width: avatarSize }}
            className='relative flex shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-border'
          >
            <AvatarPrimitive.Image
              src={avatar.src}
              alt={avatar.name}
              className='aspect-square size-full rounded-full object-cover'
            />
            <AvatarPrimitive.Fallback className='flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground'>
              {avatar.fallback}
            </AvatarPrimitive.Fallback>
          </AvatarPrimitive.Root>
        </div>
      ))}
    </>
  )
}

export const AvatarOrbit = ({
  orbitData = [],
  background = 'none',
  trigger = 'default',
  children,
  className,
  style,
  ...props
}: AvatarOrbitProps) => {
  const outerRing = orbitData.reduce<RingConfig | undefined>(
    (max, ring) => ((ring.ringSize ?? 0) > (max?.ringSize ?? 0) ? ring : max),
    undefined
  )
  const containerSize = Math.max(124, (outerRing?.ringSize ?? 0) + (outerRing?.avatarSize ?? 32))

  return (
    <div
      data-trigger={trigger}
      style={{ height: containerSize, width: containerSize, ...style }}
      className={cn('avatar-orbit relative flex flex-col items-center justify-center', className)}
      {...props}
    >
      <style>{orbitStyles}</style>
      {background === 'ripple' && (
        <div className='absolute top-1/2 left-1/2 size-full max-h-88 max-w-88 -translate-x-1/2 -translate-y-1/2'>
          <div
            style={{ animationDuration: '2s' }}
            className='absolute top-1/2 left-1/2 -z-1 size-18 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border border-border opacity-70'
          />
          <div
            style={{ animationDuration: '2s', animationDelay: '0.3s' }}
            className='absolute top-1/2 left-1/2 -z-1 size-15 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border border-border'
          />
        </div>
      )}
      {orbitData.map((ring, index) => (
        <Ring key={index} ring={ring} />
      ))}
      {children}
    </div>
  )
}

const defaultAvatars: AvatarItem[] = [
  {
    src: 'https://cdn.21st.dev/assets/mirror/92/92d0b2edd08ec1fef2f7da8f0c5ac585e05d7da6d18ba63c2b0ea3648e70df9b.png',
    fallback: 'DR',
    name: 'Darlene Robertson'
  },
  {
    src: 'https://cdn.21st.dev/assets/mirror/f9/f93c5e7d4710df4209a6a7f10c294f3741be730e53d15586efff1be51da46d98.png',
    fallback: 'LA',
    name: 'Leslie Alexander'
  },
  {
    src: 'https://cdn.21st.dev/assets/mirror/e0/e0ddbe01925afd18cd3f861517f69e2bed9bb8af38db6b461a5ef1ee6278858d.png',
    fallback: 'OS',
    name: 'Olivia Sparks'
  },
  {
    src: 'https://cdn.21st.dev/assets/mirror/55/5575b9642f0fd16204374b0d029370f9af1dac50bf2ab699cd7dc6032461ad4d.png',
    fallback: 'EB',
    name: 'Elva Baker'
  },
  {
    src: 'https://cdn.21st.dev/assets/mirror/04/044365c3c371e52f18fd602b0a1375c367e04d0ab60b7975da88b7daca033aee.png',
    fallback: 'HR',
    name: 'Hallie Richards'
  },
  {
    src: 'https://cdn.21st.dev/assets/mirror/bb/bb79e7404eb8dd2d892a69c18bd245238292f0a6029fd145aa43f1f2095336f6.png',
    fallback: 'HL',
    name: 'Howard Lloyd'
  }
]

export type Orbit29Props = Omit<AvatarOrbitProps, 'orbitData'> & RingConfig

const Orbit29 = ({
  ringSize = 220,
  avatarSize = 42,
  avatars = defaultAvatars,
  duration = 20,
  reverse = false,
  dashed = true,
  trigger = 'orbit',
  background = 'ripple',
  ...props
}: Orbit29Props) => {
  return (
    <AvatarOrbit
      trigger={trigger}
      background={background}
      orbitData={[{ ringSize, avatarSize, avatars, duration, reverse, dashed }]}
      {...props}
    />
  )
}

export default Orbit29
