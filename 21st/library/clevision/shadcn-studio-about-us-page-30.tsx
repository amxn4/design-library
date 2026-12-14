'use client'

import { useEffect, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'

import { AnimatePresence, motion, useInView } from 'motion/react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

/* -------------------------------------------------------------------------- */
/*  Local UI primitives (kept in this file so the block is fully standalone)  */
/* -------------------------------------------------------------------------- */

const Card = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    data-slot='card'
    className={cn(
      'bg-card text-card-foreground ring-foreground/10 flex flex-col gap-4 overflow-hidden rounded-xl py-4 text-sm ring-1',
      className
    )}
    {...props}
  />
)

const CardContent = ({ className, ...props }: ComponentProps<'div'>) => (
  <div data-slot='card-content' className={cn('px-4', className)} {...props} />
)

const Badge = ({ className, ...props }: ComponentProps<'span'>) => (
  <span
    data-slot='badge'
    className={cn(
      'bg-secondary text-secondary-foreground inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap',
      className
    )}
    {...props}
  />
)

export interface CarouselImage {
  src: string
  alt: string
}

export interface MusicPlayerData {
  coverSrc: string
  coverAlt: string
  eyeSrc: string
  artist: string
  title: string
  /** Track length in seconds. */
  durationSeconds: number
  /** Playback position (in seconds) the timer starts from. */
  initialSeconds: number
}

export interface TripFolderData {
  title: string
  badge: string
  /** Three photos that slide out of the folder. */
  photos: [string, string, string]
  photoAlt: string
  folderFrontSrc: string
}

export interface SurpriseNoteData {
  /** Messages shown one after another as the note dodges the pointer. */
  notes: string[]
  noteSrc: string
  message: string
}

export interface AboutUsPage30Props {
  /** Small italic label shown above the heading. */
  eyebrow?: string
  /** Section heading. */
  heading?: string
  /** Images shown in the profile carousel. */
  carouselImages?: CarouselImage[]
  music?: MusicPlayerData
  trip?: TripFolderData
  surprise?: SurpriseNoteData
  className?: string
}

const DEFAULT_CAROUSEL_IMAGES: CarouselImage[] = [
  {
    src: 'https://cdn.21st.dev/assets/mirror/54/54c9e1bc3e690091752ccc69e3ea1fc79013b2545d8a9e75f29fb7dfd9bf1d34.png',
    alt: 'Behind the scenes of the person featured in this section, photo 1'
  },
  {
    src: 'https://cdn.21st.dev/assets/mirror/a6/a682d9364d0d54435f1b50d454c5a73f654891ff770a1f22db8b6755136fbc49.png',
    alt: 'Behind the scenes of the person featured in this section, photo 2'
  },
  {
    src: 'https://cdn.21st.dev/assets/mirror/6f/6f1be58e568f8a68a79afbd9173b8c91d1231929b5f99a793ae9b24a1605cb07.png',
    alt: 'Behind the scenes of the person featured in this section, photo 3'
  },
  {
    src: 'https://cdn.21st.dev/assets/mirror/ec/ece3c2ac106c7d88dbea33330b775078fc7d36a1cdeff1c29c57fe43c2bcc211.png',
    alt: 'Behind the scenes of the person featured in this section, photo 4'
  }
]

const DEFAULT_MUSIC: MusicPlayerData = {
  coverSrc: 'https://cdn.21st.dev/assets/mirror/20/200c3fbf7a85fd3e14118ce21848b91b686e94a7f6ca8b66da9bb467ee9f214e.png',
  coverAlt: 'See you again cover art',
  eyeSrc: 'https://cdn.21st.dev/assets/mirror/4e/4e7a8c8be96bdd117df12e76b5470e7f7ea9c5b9d72412c9efd17cb3abf91c6e.png',
  artist: 'Tyler',
  title: 'See you again',
  durationSeconds: 181,
  initialSeconds: 70
}

const DEFAULT_TRIP: TripFolderData = {
  title: 'Spain trip',
  badge: '76 photos',
  photos: [
    'https://cdn.21st.dev/assets/mirror/be/be96f95bbdb225690c417e577d4586c10fc707e11ac2bc901b77f8d4569259ed.png',
    'https://cdn.21st.dev/assets/mirror/1e/1e4d7c5fba19193ca39999ff1346cb88843815af9bae25c75651de1534321fb6.png',
    'https://cdn.21st.dev/assets/mirror/6d/6daee6632166d68e4e3447bce2406704c16c075fae2fafaa5b2e1222f9e17ea7.png'
  ],
  photoAlt: 'Snapshot from a Spain trip photo collection',
  folderFrontSrc: 'https://cdn.21st.dev/assets/mirror/2b/2b298838afdfd2a0591db9341448b7afb9423a30f4612c5c4b773c9991cece1b.png'
}

const DEFAULT_SURPRISE: SurpriseNoteData = {
  notes: [
    'Grab it and get surprise',
    'Did you try it again? You silly gullible',
    'Noob :)',
    "Don't try, U can't",
    'Haha, you fall for everything!',
    'Come on, I gave up <'
  ],
  noteSrc: 'https://cdn.21st.dev/assets/mirror/7a/7a6790180dbb2d4d35cba4e0510a84fe02a8d8ad240fec89c429ce8880d6a9a5.png',
  message: 'I have a surprise for you 🙃'
}

const NOTE_POSITIONS = [
  'top-[10%] left-[12%] -rotate-8',
  'top-[4%] left-[62%] rotate-10',
  'top-[3%] left-[3%] -rotate-6',
  'top-[54%] left-[68%] rotate-12',
  'top-[45%] left-[36%] rotate-4',
  '-top-[2%] -left-[3%] -rotate-10'
]

const FOLDER_PHOTO_MOTION = [
  {
    collapsed: 'rotate-2 -translate-y-[48%]',
    hover:
      'group-hover/folder:rotate-3 group-hover/folder:-translate-y-[52%] group-hover/folder:translate-x-1 group-hover/folder:scale-90',
    expanded: '-translate-x-16 -translate-y-18 -rotate-[10deg] scale-110'
  },
  {
    collapsed: '-translate-y-[43%]',
    hover: 'group-hover/folder:-translate-y-[47%] group-hover/folder:scale-90',
    expanded: '-translate-y-18 scale-110'
  },
  {
    collapsed: '-rotate-2 -translate-y-[38%]',
    hover:
      'group-hover/folder:-rotate-3 group-hover/folder:-translate-y-[42%] group-hover/folder:-translate-x-1 group-hover/folder:scale-90',
    expanded: 'translate-x-16 -translate-y-16 rotate-[10deg] scale-110'
  }
]

const EQ_BAR_DELAYS = [0, 0.15, 0.3]

const formatTime = (totalSeconds: number) => {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

/** Makes a non-native element behave like a toggle button for keyboard users. */
const onToggleKey = (toggle: () => void) => (event: KeyboardEvent<HTMLElement>) => {
  if (event.target !== event.currentTarget) return

  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    toggle()
  }
}

/** Fades, un-blurs and slides its children up once they scroll into view. */
const Reveal = ({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) => {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, filter: 'blur(10px)', y: 50 }}
      animate={isInView ? { opacity: 1, filter: 'blur(0px)', y: 0 } : { opacity: 0, filter: 'blur(10px)', y: 50 }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

const ProfileCarousel = ({ images }: { images: CarouselImage[] }) => {
  const [index, setIndex] = useState(0)

  const goPrev = () => setIndex(prev => (prev - 1 + images.length) % images.length)
  const goNext = () => setIndex(prev => (prev + 1) % images.length)

  return (
    <div
      role='group'
      aria-roledescription='carousel'
      aria-label='Profile photos'
      className='relative row-span-2 h-130 overflow-hidden rounded-3xl'
    >
      {images.map((image, i) => (
        <img
          key={image.src}
          src={image.src}
          alt={image.alt}
          aria-hidden={i !== index}
          loading='lazy'
          className={cn(
            'absolute inset-0 size-full object-cover transition-opacity duration-500',
            i === index ? 'opacity-100' : 'opacity-0'
          )}
        />
      ))}

      {/* Controls sit on top of photos, so they always use the dark theme tokens. */}
      <div aria-hidden='true' className='dark absolute top-15 right-12 z-10 flex gap-0.5'>
        {images.map((image, i) => (
          <span
            key={image.src}
            className={cn(
              'bg-foreground block h-0.5 w-2.5 rounded-full transition-opacity duration-300',
              i === index ? 'opacity-100' : 'opacity-50'
            )}
          />
        ))}
      </div>

      <p className='sr-only' aria-live='polite'>
        Image {index + 1} of {images.length}
      </p>

      <button
        type='button'
        onClick={goPrev}
        className='group/prev dark focus-visible:ring-ring absolute inset-y-0 left-0 flex w-1/4 items-center justify-start pl-3 outline-none focus-visible:ring-2 focus-visible:ring-inset'
      >
        <span className='from-background/30 absolute inset-0 bg-linear-to-r to-transparent mask-[linear-gradient(to_right,black,transparent)] opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover/prev:opacity-100 group-focus-visible/prev:opacity-100' />
        <ChevronLeftIcon className='text-foreground relative size-5 -translate-x-2 opacity-50 transition-all duration-300 group-hover/prev:translate-x-0 group-hover/prev:opacity-100 group-focus-visible/prev:translate-x-0 group-focus-visible/prev:opacity-100' />
        <span className='sr-only'>Previous image</span>
      </button>

      <button
        type='button'
        onClick={goNext}
        className='group/next dark focus-visible:ring-ring absolute inset-y-0 right-0 flex w-1/4 items-center justify-end pr-3 outline-none focus-visible:ring-2 focus-visible:ring-inset'
      >
        <span className='from-background/30 absolute inset-0 bg-linear-to-l to-transparent mask-[linear-gradient(to_left,black,transparent)] opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover/next:opacity-100 group-focus-visible/next:opacity-100' />
        <ChevronRightIcon className='text-foreground relative size-5 translate-x-2 opacity-50 transition-all duration-300 group-hover/next:translate-x-0 group-hover/next:opacity-100 group-focus-visible/next:translate-x-0 group-focus-visible/next:opacity-100' />
        <span className='sr-only'>Next image</span>
      </button>
    </div>
  )
}

const MusicPlayerCard = ({ music }: { music: MusicPlayerData }) => {
  const [expanded, setExpanded] = useState(true)
  const [seconds, setSeconds] = useState(music.initialSeconds)

  const { durationSeconds } = music

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds(prev => (prev + 1) % (durationSeconds + 1))
    }, 1000)

    return () => clearInterval(id)
  }, [durationSeconds])

  const toggle = () => setExpanded(prev => !prev)

  return (
    <Card
      role='button'
      tabIndex={0}
      aria-expanded={expanded}
      aria-label={`${music.title} by ${music.artist}, toggle player details`}
      onClick={toggle}
      onKeyDown={onToggleKey(toggle)}
      className='ring-foreground/10 bg-muted focus-visible:ring-ring relative cursor-pointer gap-0 overflow-hidden rounded-3xl p-0 shadow-none ring-1 outline-none focus-visible:ring-2'
    >
      <div
        className={cn(
          'relative overflow-hidden transition-all duration-500',
          expanded ? 'h-32 rounded-[0_0_50%_50%/0_0_70%_70%]' : 'h-55 rounded-b-2xl md:h-full'
        )}
      >
        <img
          src={music.coverSrc}
          alt={music.coverAlt}
          loading='lazy'
          className='absolute inset-0 size-full object-cover'
        />
      </div>

      <div
        className={cn(
          'absolute top-0 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500',
          expanded ? 'opacity-100' : 'opacity-0'
        )}
      >
        <img
          src={music.eyeSrc}
          alt=''
          aria-hidden='true'
          loading='lazy'
          className='ring-background/40 size-8 rounded-full object-cover ring-2'
        />
      </div>

      <div
        className={cn(
          'grid transition-[grid-template-rows] duration-500',
          expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        )}
      >
        <div className='overflow-hidden'>
          <div
            className={cn(
              'space-y-1.5 px-4 py-4 text-center transition-all duration-3000',
              expanded ? 'opacity-100 blur-none' : 'opacity-0 blur-lg'
            )}
          >
            <span aria-hidden='true' className='text-muted-foreground mx-auto flex h-3 w-fit items-center gap-0.5'>
              {EQ_BAR_DELAYS.map(delay => (
                <motion.span
                  key={delay}
                  initial={{ scaleY: 0.3 }}
                  animate={{ scaleY: [0.3, 1, 0.3] }}
                  transition={{ duration: 0.9, ease: 'easeInOut', repeat: Infinity, delay }}
                  className='h-full w-0.5 origin-center rounded-full bg-current'
                />
              ))}
            </span>
            <p className='text-muted-foreground text-xs'>{music.artist}</p>
            <p className='text-sm font-medium'>{music.title}</p>
            <div className='bg-muted-foreground/30 mx-auto h-px w-6' />
            <p className='text-muted-foreground flex items-center justify-center gap-1 text-xs tabular-nums'>
              <span className='flex'>
                {formatTime(seconds)
                  .split('')
                  .map((char, i) => (
                    <span key={i} className='relative inline-grid overflow-hidden'>
                      <AnimatePresence mode='popLayout' initial={false}>
                        <motion.span
                          key={char}
                          initial={{ y: '100%', opacity: 0 }}
                          animate={{ y: '0%', opacity: 1 }}
                          exit={{ y: '-100%', opacity: 0 }}
                          transition={{ duration: 0.3, ease: 'easeInOut' }}
                          className='col-start-1 row-start-1'
                        >
                          {char}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  ))}
              </span>
              <span>/ {formatTime(durationSeconds)}</span>
            </p>
          </div>
        </div>
      </div>
    </Card>
  )
}

const TripFolderCard = ({ trip }: { trip: TripFolderData }) => {
  const [expanded, setExpanded] = useState(false)

  const toggle = () => setExpanded(prev => !prev)

  return (
    <Card
      role='button'
      tabIndex={0}
      aria-expanded={expanded}
      aria-label={`${trip.title}, ${trip.badge}. Toggle photo folder`}
      onClick={toggle}
      onKeyDown={onToggleKey(toggle)}
      className='ring-foreground/10 bg-muted focus-visible:ring-ring cursor-pointer justify-end gap-5 overflow-visible rounded-3xl shadow-none ring-1 outline-none focus-visible:ring-2'
    >
      <CardContent>
        <div className='group/folder relative flex aspect-video items-end justify-center'>
          <div className='border-foreground/10 bg-muted absolute bottom-0 left-1/2 z-0 h-36 w-40 -translate-x-1/2 rounded-xl border' />

          {trip.photos.map((src, i) => (
            <div
              key={src}
              style={{ zIndex: i + 1 }}
              className={cn(
                'absolute aspect-290/230 h-auto w-36 overflow-hidden transition-all duration-500',
                expanded
                  ? FOLDER_PHOTO_MOTION[i].expanded
                  : cn(FOLDER_PHOTO_MOTION[i].collapsed, FOLDER_PHOTO_MOTION[i].hover)
              )}
            >
              <img src={src} alt={trip.photoAlt} loading='lazy' className='size-full object-cover' />
            </div>
          ))}

          <div
            className={cn(
              'relative z-10 origin-bottom transition-transform duration-500',
              'transform-[perspective(2000px)_rotateX(-25deg)]',
              !expanded && 'hover:transform-[perspective(3000px)_rotateX(-35deg)]',
              expanded && 'transform-[perspective(4000px)_rotateX(-45deg)]'
            )}
          >
            <img src={trip.folderFrontSrc} alt='' aria-hidden='true' loading='lazy' className='w-40' />
          </div>
        </div>
      </CardContent>

      <CardContent>
        <div className='flex items-center justify-center gap-3'>
          <p className='text-foreground text-xl font-medium text-nowrap xl:text-2xl'>{trip.title}</p>
          <Badge
            className='text-foreground bg-background dark:text-primary/70 h-6.5 rounded-sm font-light'
          >
            {trip.badge}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}

const SurpriseNote = ({ surprise }: { surprise: SurpriseNoteData }) => {
  const [step, setStep] = useState(0)
  const text = surprise.notes[step % surprise.notes.length]
  const position = NOTE_POSITIONS[step % NOTE_POSITIONS.length]

  return (
    <div className='relative h-full'>
      <div className='bg-background absolute top-8 right-[16%] left-[16%] h-2 rounded-full' />

      <div
        onMouseEnter={() => setStep(prev => (prev + 1) % surprise.notes.length)}
        className={cn('absolute z-10 w-32 cursor-pointer transition-all duration-500', position)}
      >
        <img src={surprise.noteSrc} alt='' aria-hidden='true' loading='lazy' className='w-full' />
        {/* The paper is light in both themes, so the ink must stay dark. */}
        <p className='text-foreground dark:text-background absolute inset-0 flex items-center justify-center px-4 text-center text-sm font-medium italic'>
          {text}
        </p>
      </div>

      <p className='text-card-foreground absolute bottom-0 left-[10%] text-2xl font-medium sm:text-nowrap md:left-1/2 md:-translate-x-1/2'>
        {surprise.message}
      </p>
    </div>
  )
}

const AboutUsPage30 = ({
  eyebrow = '// About me',
  heading = 'The person behind the pixels',
  carouselImages = DEFAULT_CAROUSEL_IMAGES,
  music = DEFAULT_MUSIC,
  trip = DEFAULT_TRIP,
  surprise = DEFAULT_SURPRISE,
  className
}: AboutUsPage30Props) => {
  return (
    <section className={cn('bg-background py-8 sm:py-16 lg:py-24', className)}>
      <div className='mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:space-y-16 lg:px-8'>
        <div className='space-y-2'>
          <Reveal>
            <p className='text-primary text-lg font-medium italic sm:text-xl'>{eyebrow}</p>
          </Reveal>
          <Reveal delay={0.2}>
            <h2 className='text-2xl font-semibold sm:text-3xl lg:text-4xl'>{heading}</h2>
          </Reveal>
        </div>

        <Reveal delay={0.4} className='grid grid-cols-1 gap-6 md:grid-cols-[380px_1fr]'>
          <ProfileCarousel images={carouselImages} />

          <div className='grid gap-4 md:h-130 lg:grid-cols-2 lg:grid-rows-2'>
            <MusicPlayerCard music={music} />

            <TripFolderCard trip={trip} />

            <Card className='ring-foreground/10 bg-muted overflow-visible rounded-3xl shadow-none ring-1 max-lg:hidden max-md:h-70 max-md:min-h-50 sm:col-span-2'>
              <CardContent className='h-full max-md:px-4'>
                <SurpriseNote surprise={surprise} />
              </CardContent>
            </Card>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default AboutUsPage30
