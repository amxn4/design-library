'use client'

import { useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { ArrowRightIcon, MapPinIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

export interface AboutUsStat {
  label: string
  value: string
}

export interface AboutUsProfile {
  name: string
  location: string
  /** Profile picture, also shown on the back of the flip card. */
  avatarSrc: string
  /** Small badge image overlapping the bottom of the avatar. */
  verifiedIconSrc?: string
  /** Background image of the back of the flip card. */
  cardBackgroundSrc?: string
  verifiedText: string
  bio: string
  stats: AboutUsStat[]
  availabilityLabel: string
  callToActionTitle: string
  callToActionDescription: string
}

export interface AboutUsPricing {
  title: string
  descriptions: string[]
  note: string
  price: string
  period: string
  features: string[]
  ctaLabel: string
  ctaHref: string
}

export interface AboutUsPage29Props {
  profile: AboutUsProfile
  pricing: AboutUsPricing
  eyebrow?: string
  heading?: string
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                               Local primitives                             */
/* -------------------------------------------------------------------------- */

const Card = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn(
      'bg-card text-card-foreground ring-foreground/10 flex flex-col gap-4 overflow-hidden rounded-xl py-4 text-sm ring-1',
      className
    )}
    {...props}
  />
)

const CardContent = ({ className, ...props }: ComponentProps<'div'>) => (
  <div className={cn('px-4', className)} {...props} />
)

const Badge = ({ className, ...props }: ComponentProps<'span'>) => (
  <span
    className={cn(
      'inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap',
      className
    )}
    {...props}
  />
)

const Separator = ({ className, ...props }: ComponentProps<'div'>) => (
  <div role='separator' aria-orientation='horizontal' className={cn('bg-border h-px w-full shrink-0', className)} {...props} />
)

interface AvatarProps {
  src: string
  alt: string
  fallback: string
  className?: string
  imageClassName?: string
}

const Avatar = ({ src, alt, fallback, className, imageClassName }: AvatarProps) => {
  const [failed, setFailed] = useState(false)

  return (
    <span
      className={cn(
        'after:border-border relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:mix-blend-darken dark:after:mix-blend-lighten',
        className
      )}
    >
      {failed ? (
        <span className='bg-muted text-muted-foreground flex size-full items-center justify-center rounded-full text-sm'>
          {fallback}
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className={cn('aspect-square size-full rounded-full object-cover', imageClassName)}
        />
      )}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/*                                Profile card                                */
/* -------------------------------------------------------------------------- */

const ProfileCard = ({ profile, className }: { profile: AboutUsProfile; className?: string }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isFlipped, setIsFlipped] = useState(false)
  const reduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start']
  })

  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 20, mass: 0.5 })
  const rotate = useTransform(progress, [0, 0.5, 1], [-4, 0, 4])
  const initial = profile.name.charAt(0)

  return (
    <div
      ref={containerRef}
      className={cn('bg-background flex flex-col justify-between rounded-2xl border p-6', className)}
    >
      <motion.div
        style={{ rotate: reduceMotion ? 0 : rotate }}
        className='origin-bottom perspective-[1500px] sm:-ml-4 sm:w-88 md:-ml-9 md:w-68 lg:-ml-9 lg:w-88'
      >
        <div
          role='button'
          tabIndex={0}
          aria-pressed={isFlipped}
          aria-label={`${profile.name} profile card, press to flip`}
          onClick={() => setIsFlipped(previous => !previous)}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              setIsFlipped(previous => !previous)
            }
          }}
          className={cn(
            'focus-visible:ring-ring/50 focus-visible:border-ring relative cursor-pointer rounded-xl transition-transform duration-700 outline-none transform-3d focus-visible:ring-[3px]',
            isFlipped && 'transform-[rotateY(180deg)]'
          )}
        >
          <Card className='ring-foreground/20 shadow-lg backface-hidden ring-0 dark:ring-1'>
            <CardContent className='space-y-4'>
              <div className='flex items-start gap-4'>
                <div className='flex grow flex-col items-center gap-4'>
                  <div className='relative'>
                    <Avatar className='size-30' src={profile.avatarSrc} alt={profile.name} fallback={initial} />
                    {profile.verifiedIconSrc && (
                      <span className='absolute -bottom-3 left-[50%] flex size-7.5 -translate-x-1/2 items-center justify-center'>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={profile.verifiedIconSrc} alt='Verified' loading='lazy' className='size-full' />
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className='text-xl font-semibold lg:text-[36px]'>{profile.name}</h3>
                    <p className='text-muted-foreground flex items-center justify-center gap-1 text-base font-medium'>
                      <MapPinIcon className='fill-muted-foreground text-card size-5' aria-hidden='true' />
                      {profile.location}
                    </p>
                  </div>
                </div>

                <dl className='divide-border divide-y text-center'>
                  {profile.stats.map(stat => (
                    <div key={stat.label} className='py-1.5 first:pt-0 last:pb-0'>
                      <dd className='text-foreground text-xl font-semibold lg:text-[26px]'>{stat.value}</dd>
                      <dt className='text-base'>{stat.label}</dt>
                    </div>
                  ))}
                </dl>
              </div>
            </CardContent>
          </Card>

          {/* The back of the card always uses the dark theme tokens so that text stays readable on the image. */}
          <Card
            style={profile.cardBackgroundSrc ? { backgroundImage: `url('${profile.cardBackgroundSrc}')` } : undefined}
            className='dark bg-background text-foreground ring-foreground/20 absolute inset-0 transform-[rotateY(180deg)] overflow-hidden rounded-[24px] bg-cover bg-center shadow-lg backface-hidden ring-0 dark:ring-1'
          >
            <CardContent className='relative flex h-full flex-col justify-between gap-6'>
              <div>
                <p className='text-muted-foreground text-xs'>{profile.name}</p>
                <h3 className='text-base font-medium'>{profile.verifiedText}</h3>
              </div>

              <div className='flex items-end justify-between gap-3'>
                <p className='text-base'>{profile.bio}</p>
                <Avatar
                  className='h-24.5 w-20.5 shrink-0 rounded-[12px]'
                  imageClassName='rounded-[12px]'
                  src={profile.avatarSrc}
                  alt={profile.name}
                  fallback={initial}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>

      <div className='mt-6 space-y-3'>
        <Badge className='border-border bg-card text-primary h-6.5 gap-1 rounded-full shadow-sm'>
          <span className='relative inline-flex size-1.5' aria-hidden='true'>
            <span className='bg-primary/40 absolute -inset-0.5 animate-[ping_1.8s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full opacity-75' />
            <span className='bg-primary relative inline-flex size-1.5 rounded-full' />
          </span>
          {profile.availabilityLabel}
        </Badge>

        <p className='mb-2 text-xl font-medium sm:text-2xl lg:text-[30px]'>{profile.callToActionTitle}</p>

        <p className='text-muted-foreground text-base'>{profile.callToActionDescription}</p>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                Pricing card                                */
/* -------------------------------------------------------------------------- */

const PricingCard = ({ pricing, className }: { pricing: AboutUsPricing; className?: string }) => (
  <Card className={cn('bg-background rounded-2xl border py-6', className)}>
    <CardContent className='space-y-6 px-6'>
      <div className='space-y-2.5'>
        <p className='text-foreground text-2xl font-medium lg:text-[30px]'>{pricing.title}</p>
        {pricing.descriptions.map(description => (
          <p key={description} className='text-muted-foreground text-base'>
            {description}
          </p>
        ))}
      </div>

      <Separator />

      <Badge className='text-foreground bg-muted h-6.5 rounded-full font-normal'>{pricing.note}</Badge>

      <p className='text-foreground mb-5.5 text-4xl font-semibold sm:text-5xl'>
        {pricing.price}{' '}
        <span className='text-muted-foreground -ml-3 text-xl font-medium lg:text-[30px]'>{pricing.period}</span>
      </p>

      <ul className='mb-5.5 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2'>
        {pricing.features.map(feature => (
          <li key={feature} className='text-foreground flex items-center gap-2 text-base font-medium'>
            <span className='bg-foreground size-1.5 shrink-0 rounded-full' aria-hidden='true' />
            {feature}
          </li>
        ))}
      </ul>

      <a
        href={pricing.ctaHref}
        className='border-border bg-card text-foreground hover:bg-card dark:border-input dark:bg-input/30 dark:hover:bg-input/50 focus-visible:border-ring focus-visible:ring-ring/50 group inline-flex h-11 shrink-0 items-center justify-center gap-2.5 rounded-full border pr-4 pl-4 text-base font-medium whitespace-nowrap shadow-sm transition-[padding] duration-300 outline-none select-none hover:pl-2 focus-visible:ring-3'
      >
        <span className='bg-primary relative flex size-2.5 items-center justify-center overflow-hidden rounded-full transition-all duration-300 group-hover:size-6.5'>
          <ArrowRightIcon
            aria-hidden='true'
            className='text-primary-foreground absolute size-4.5 -translate-x-3 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100'
          />
        </span>
        {pricing.ctaLabel}
      </a>
    </CardContent>
  </Card>
)

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

const AboutUsPage29 = ({
  profile,
  pricing,
  eyebrow = '// How it works',
  heading = 'No agencies - just me, fully in on your product',
  className
}: AboutUsPage29Props) => {
  return (
    <section className={cn('py-8 sm:py-16 lg:py-24', className)}>
      <div className='mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:space-y-16 lg:px-8'>
        <div className='space-y-2'>
          <p className='text-primary text-lg font-medium italic sm:text-xl'>{eyebrow}</p>
          <h2 className='text-2xl font-semibold sm:text-3xl lg:text-4xl'>{heading}</h2>
        </div>

        <div className='grid grid-cols-1 gap-6 md:grid-cols-[240px_1fr] lg:grid-cols-[334px_1fr]'>
          <ProfileCard profile={profile} />
          <PricingCard pricing={pricing} />
        </div>
      </div>
    </section>
  )
}

export default AboutUsPage29
