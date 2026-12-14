'use client'

import { useId, useState, type ComponentProps, type SVGProps } from 'react'

import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'

const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ')

export type Testimonial = {
  quote: string
  name: string
  role: string
  avatar: string
}

export type TestimonialsComponentProps = {
  /** Testimonials to cycle through. Renders nothing when empty. */
  testimonials: Testimonial[]
  /** Small accent line shown above the heading. */
  eyebrow?: string
  /** Section heading. */
  heading?: string
  className?: string
}

const TILE_SIZE = 100
const TILE_GAP = 8
const BLOCK_HEIGHT = TILE_SIZE * 3 + TILE_GAP * 2
const SHADOW_ROOM = 60
const VIEWPORT_HEIGHT = BLOCK_HEIGHT + SHADOW_ROOM
const SIDE_ROOM = 40
const VIEWPORT_WIDTH = TILE_SIZE + SIDE_ROOM * 2
const SIDE_COLUMN_TILES = 5
const COLUMN_STEP = TILE_SIZE + TILE_GAP
const ROW_OFFSET = COLUMN_STEP / 2

const TILE_CLASS = 'bg-card size-25 rounded-md border border-border/70 shadow-xs'

const AVATAR_SHADOW_CLASS =
  'shadow-[0_1px_1px_color-mix(in_oklab,var(--color-foreground)_8%,transparent),0_4px_8px_-2px_color-mix(in_oklab,var(--color-foreground)_8%,transparent),0_16px_32px_-8px_color-mix(in_oklab,var(--color-foreground)_14%,transparent)]'

const NAV_BUTTON_CLASS =
  'group/button inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-background bg-clip-padding text-sm font-medium whitespace-nowrap text-primary transition-all outline-none select-none hover:border-primary/30 hover:bg-primary/10 hover:text-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 dark:border-input dark:bg-input/30 dark:hover:border-primary/30 dark:hover:bg-primary/10 [&_svg]:pointer-events-none [&_svg]:shrink-0'

const NavButton = ({ className, ...props }: ComponentProps<'button'>) => (
  <button type='button' className={cn(NAV_BUTTON_CLASS, className)} {...props} />
)

const slideVariants = {
  enter: (direction: number) => ({ y: direction > 0 ? 32 : -32, opacity: 0 }),
  center: { y: 0, opacity: 1 },
  exit: (direction: number) => ({ y: direction > 0 ? -32 : 32, opacity: 0 })
}

const sideColumnVariants = {
  initial: { y: ROW_OFFSET + COLUMN_STEP },
  animate: { y: ROW_OFFSET },
  exit: { y: ROW_OFFSET - COLUMN_STEP }
}

const QuoteMark = (props: SVGProps<SVGSVGElement>) => (
  <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' aria-hidden='true' {...props}>
    <path
      fill='currentColor'
      d='M7.17 6C4.87 6 3 7.87 3 10.17V18h7.17v-7.83H6.17c0-.92.75-1.67 1.67-1.67h1V6H7.17ZM17.17 6c-2.3 0-4.17 1.87-4.17 4.17V18h7.17v-7.83h-4c0-.92.75-1.67 1.67-1.67h1V6h-1.67Z'
    />
  </svg>
)

const MiddleColumnBlock = ({ avatar }: { avatar: string }) => (
  <div className='mx-auto w-fit space-y-2'>
    <div className={TILE_CLASS} />
    <div className={cn('relative size-25 rounded-md', AVATAR_SHADOW_CLASS)}>
      {/* Decorative: the testimonial author is named in the text next to it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={avatar} alt='' loading='lazy' className='absolute inset-0 h-full w-full rounded-md object-cover' />
    </div>
    <div className={TILE_CLASS} />
  </div>
)

const SideColumn = ({ columnKey, column }: { columnKey: string; column: 1 | 3 }) => (
  <AnimatePresence initial={false}>
    <motion.div
      key={columnKey}
      style={{ gridColumn: column, gridRow: 1, alignSelf: 'center' }}
      variants={sideColumnVariants}
      initial='initial'
      animate='animate'
      exit='exit'
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className='space-y-2'
      aria-hidden='true'
    >
      {Array.from({ length: SIDE_COLUMN_TILES }, (_, tileIndex) => (
        <div key={tileIndex} className={TILE_CLASS} />
      ))}
    </motion.div>
  </AnimatePresence>
)

const TestimonialsComponent = ({
  testimonials,
  eyebrow = '// Good words',
  heading = "some good words from people I've worked with",
  className
}: TestimonialsComponentProps) => {
  const headingId = useId()
  const [index, setIndex] = useState(0)
  const [previousIndex, setPreviousIndex] = useState(0)
  const [direction, setDirection] = useState(1)

  if (testimonials.length === 0) return null

  const goTo = (nextDirection: number) => {
    setPreviousIndex(index)
    setIndex(current => (current + nextDirection + testimonials.length) % testimonials.length)
    setDirection(nextDirection)
  }

  const testimonial = testimonials[index] ?? testimonials[0]
  const outgoing = testimonials[previousIndex] ?? testimonial

  return (
    <section
      aria-labelledby={headingId}
      aria-roledescription='carousel'
      className={cn('bg-background text-foreground py-8 sm:py-16 lg:py-24', className)}
    >
      <div className='mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:space-y-16 lg:px-8'>
        <div className='space-y-2'>
          <p className='text-primary text-lg font-medium italic sm:text-xl'>{eyebrow}</p>
          <h2 id={headingId} className='text-2xl font-semibold sm:text-3xl lg:text-4xl'>
            {heading}
          </h2>
        </div>

        <div className='grid grid-cols-1 items-center gap-6 sm:grid-cols-[323px_1fr] sm:gap-8'>
          <div
            aria-hidden='true'
            className='relative mx-auto h-78 w-full mask-[radial-gradient(ellipse_at_center,black_25%,transparent_80%)] sm:mx-0'
          >
            <div className='absolute inset-0 grid h-auto grid-cols-3 content-center gap-3 max-sm:mx-auto max-sm:w-fit'>
              <SideColumn columnKey={`left-${index}`} column={1} />

              <div
                className='relative'
                style={{ gridColumn: 2, gridRow: 1, alignSelf: 'center', width: TILE_SIZE, height: VIEWPORT_HEIGHT }}
              >
                <div
                  className='absolute top-0 mask-[linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]'
                  style={{
                    left: '50%',
                    transform: `translate(-50%, ${SHADOW_ROOM / 2}px)`,
                    width: VIEWPORT_WIDTH,
                    height: VIEWPORT_HEIGHT
                  }}
                >
                  <motion.div
                    key={index}
                    initial={{ y: -VIEWPORT_HEIGHT }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                  >
                    <MiddleColumnBlock avatar={testimonial.avatar} />
                    <div style={{ marginTop: SHADOW_ROOM }}>
                      <MiddleColumnBlock avatar={outgoing.avatar} />
                    </div>
                  </motion.div>
                </div>
              </div>

              <SideColumn columnKey={`right-${index}`} column={3} />
            </div>
          </div>

          <div className='overflow-hidden'>
            <div className='mb-8'>
              <QuoteMark className='fill-primary size-9 rotate-180' />
            </div>

            <div aria-live='polite' aria-atomic='true'>
              <AnimatePresence initial={false} custom={direction} mode='wait'>
                <motion.figure
                  key={index}
                  custom={direction}
                  variants={slideVariants}
                  initial='enter'
                  animate='center'
                  exit='exit'
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className='space-y-5'
                  role='group'
                  aria-roledescription='slide'
                  aria-label={`${index + 1} of ${testimonials.length}`}
                >
                  <blockquote className='text-primary max-w-xl text-xl font-medium lg:text-[26px]'>
                    {testimonial.quote}
                  </blockquote>
                  <figcaption>
                    <p className='text-base font-medium'>{testimonial.name}</p>
                    <p className='text-muted-foreground text-xs'>{testimonial.role}</p>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>

            <div className='mt-6 flex gap-3'>
              <NavButton onClick={() => goTo(-1)} aria-label='Previous testimonial'>
                <ArrowLeftIcon className='size-4' aria-hidden='true' />
              </NavButton>
              <NavButton onClick={() => goTo(1)} aria-label='Next testimonial'>
                <ArrowRightIcon className='size-4' aria-hidden='true' />
              </NavButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default TestimonialsComponent
