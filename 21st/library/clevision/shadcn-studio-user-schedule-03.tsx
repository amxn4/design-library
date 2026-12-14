'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { ArrowLeftIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

export interface ScheduleService {
  id: string
  title: string
  price: string
  duration: string
  description: string
}

export interface ScheduleSocialLink {
  label: string
  href: string
  /** Icon element, for example an inline `<svg>`. It is sized to 18px by the component. */
  icon: ReactNode
}

export interface ScheduleProfile {
  name: string
  role: string
  imageSrc: string
  imageAlt?: string
  backgroundSrc: string
  availabilityLabel: string
  socials: ScheduleSocialLink[]
}

export interface ScheduleBooking {
  service: ScheduleService
  date: Date
  time: string
  name: string
  email: string
  notes: string
}

export interface UserSchedule03Props {
  profile: ScheduleProfile
  services: ScheduleService[]
  morningSlots: string[]
  afternoonSlots: string[]
  /** Titles of the three steps. */
  stepTitles?: readonly [string, string, string]
  /** Decides which dates can be booked. Defaults to every future day except Sundays. */
  isDateBookable?: (date: Date) => boolean
  /** Called once the details form has been submitted. */
  onBook?: (booking: ScheduleBooking) => void
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const TOTAL_STEPS = 3

const focusRing = 'focus-visible:border-ring focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px]'

const outlineButton = 'border-border bg-background dark:border-input dark:bg-input/30 border'

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

const addDays = (date: Date, amount: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)

const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1)

const isSameDay = (first?: Date, second?: Date) =>
  Boolean(first && second) &&
  first!.getFullYear() === second!.getFullYear() &&
  first!.getMonth() === second!.getMonth() &&
  first!.getDate() === second!.getDate()

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`

const formatShortDate = (date: Date) =>
  date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

const defaultIsDateBookable = (date: Date) => startOfDay(date) > startOfDay(new Date()) && date.getDay() !== 0

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/* -------------------------------------------------------------------------- */
/*                               Availability calendar                        */
/* -------------------------------------------------------------------------- */

interface AvailabilityCalendarProps {
  selected: Date | undefined
  onSelect: (date: Date) => void
  isBookable: (date: Date) => boolean
}

const AvailabilityCalendar = ({ selected, onSelect, isBookable }: AvailabilityCalendarProps) => {
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(selected ?? new Date()))
  const [focused, setFocused] = useState(() => selected ?? new Date())
  const gridRef = useRef<HTMLTableElement>(null)
  const shouldFocusRef = useRef(false)

  useEffect(() => {
    if (!shouldFocusRef.current) return

    shouldFocusRef.current = false
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${dayKey(focused)}"]`)?.focus()
  }, [focused, viewMonth])

  const year = viewMonth.getFullYear()
  const month = viewMonth.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const leadingBlanks = new Date(year, month, 1).getDay()

  const cells: (Date | null)[] = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => new Date(year, month, index + 1))
  ]

  while (cells.length % 7 !== 0) cells.push(null)

  const weeks = Array.from({ length: cells.length / 7 }, (_, index) => cells.slice(index * 7, index * 7 + 7))

  // Exactly one day is reachable with the Tab key (roving tabindex).
  const tabbableDay = focused.getFullYear() === year && focused.getMonth() === month ? focused : viewMonth

  const moveFocus = (next: Date) => {
    shouldFocusRef.current = true
    setFocused(next)
    setViewMonth(startOfMonth(next))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, day: Date) => {
    const moves: Record<string, Date> = {
      ArrowLeft: addDays(day, -1),
      ArrowRight: addDays(day, 1),
      ArrowUp: addDays(day, -7),
      ArrowDown: addDays(day, 7),
      PageUp: new Date(year, month - 1, Math.min(day.getDate(), new Date(year, month, 0).getDate())),
      PageDown: new Date(year, month + 1, Math.min(day.getDate(), new Date(year, month + 2, 0).getDate())),
      Home: addDays(day, -day.getDay()),
      End: addDays(day, 6 - day.getDay())
    }

    const next = moves[event.key]

    if (next) {
      event.preventDefault()
      moveFocus(next)
    }
  }

  const monthLabel = viewMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className='bg-card w-full'>
      <div className='flex items-center pb-4'>
        <button
          type='button'
          aria-label='Previous month'
          onClick={() => setViewMonth(startOfMonth(new Date(year, month - 1, 1)))}
          className={cn('hover:bg-muted flex size-10 items-center justify-center rounded-lg select-none', outlineButton, focusRing)}
        >
          <ChevronLeftIcon className='size-4' aria-hidden='true' />
        </button>
        <p className='flex h-10 flex-1 items-center justify-center text-sm font-medium' aria-live='polite'>
          {monthLabel}
        </p>
        <button
          type='button'
          aria-label='Next month'
          onClick={() => setViewMonth(startOfMonth(new Date(year, month + 1, 1)))}
          className={cn('hover:bg-muted flex size-10 items-center justify-center rounded-lg select-none', outlineButton, focusRing)}
        >
          <ChevronRightIcon className='size-4' aria-hidden='true' />
        </button>
      </div>

      <table ref={gridRef} role='grid' aria-label={monthLabel} className='w-full border-collapse'>
        <thead>
          <tr>
            {WEEKDAYS.map(weekday => (
              <th key={weekday} scope='col' abbr={weekday} className='text-muted-foreground pb-2 text-[0.8rem] font-normal'>
                {weekday.slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, weekIndex) => (
            <tr key={weekIndex}>
              {week.map((day, dayIndex) => {
                if (!day) return <td key={dayIndex} />

                const bookable = isBookable(day)
                const isSelected = isSameDay(day, selected)

                return (
                  <td key={dayIndex} className='p-0 text-center'>
                    <button
                      type='button'
                      data-day={dayKey(day)}
                      aria-disabled={!bookable}
                      aria-pressed={isSelected}
                      aria-label={day.toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric'
                      })}
                      tabIndex={isSameDay(day, tabbableDay) ? 0 : -1}
                      onClick={() => {
                        setFocused(day)
                        if (bookable) onSelect(day)
                      }}
                      onKeyDown={event => handleKeyDown(event, day)}
                      className={cn(
                        'mx-auto flex size-10 flex-col items-center justify-center gap-1 rounded-full text-sm leading-none font-medium transition-colors select-none',
                        focusRing,
                        isSelected
                          ? 'bg-primary text-primary-foreground hover:bg-primary'
                          : bookable
                            ? 'hover:bg-primary/10'
                            : 'text-muted-foreground cursor-default opacity-50'
                      )}
                    >
                      <span aria-hidden='true'>{day.getDate()}</span>
                      <span
                        aria-hidden='true'
                        className={cn(
                          'size-1 rounded-full',
                          !bookable && 'bg-transparent',
                          bookable && !isSelected && 'bg-primary',
                          bookable && isSelected && 'bg-primary-foreground'
                        )}
                      />
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 Time step                                  */
/* -------------------------------------------------------------------------- */

interface ChooseTimeStepProps {
  selectedDate: Date | undefined
  onSelectDate: (date: Date) => void
  selectedTime: string | null
  onSelectTime: (time: string) => void
  morningSlots: string[]
  afternoonSlots: string[]
  isBookable: (date: Date) => boolean
}

const TimeSlotGroup = ({
  label,
  slots,
  selectedTime,
  onSelectTime,
  className
}: {
  label: string
  slots: string[]
  selectedTime: string | null
  onSelectTime: (time: string) => void
  className: string
}) => (
  <div className='space-y-2'>
    <p className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>{label}</p>
    <div className={className}>
      {slots.map(time => {
        const selected = selectedTime === time

        return (
          <button
            key={time}
            type='button'
            aria-pressed={selected}
            onClick={() => onSelectTime(time)}
            className={cn(
              'inline-flex h-8 items-center justify-center rounded-full px-2.5 text-sm font-medium whitespace-nowrap transition-all select-none',
              outlineButton,
              focusRing,
              selected && 'bg-primary text-primary-foreground border-primary dark:bg-primary dark:border-primary'
            )}
          >
            {time}
          </button>
        )
      })}
    </div>
  </div>
)

const ChooseTimeStep = ({
  selectedDate,
  onSelectDate,
  selectedTime,
  onSelectTime,
  morningSlots,
  afternoonSlots,
  isBookable
}: ChooseTimeStepProps) => {
  const timeSlotsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (selectedDate) {
      timeSlotsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [selectedDate])

  return (
    <div className='space-y-4'>
      <div className='relative mx-auto max-w-70'>
        <AvailabilityCalendar selected={selectedDate} onSelect={onSelectDate} isBookable={isBookable} />
      </div>

      {selectedDate && (
        <div ref={timeSlotsRef} className='space-y-4'>
          <TimeSlotGroup
            label='Morning'
            slots={morningSlots}
            selectedTime={selectedTime}
            onSelectTime={onSelectTime}
            className='grid grid-cols-3 gap-2'
          />
          <TimeSlotGroup
            label='Afternoon & Evening'
            slots={afternoonSlots}
            selectedTime={selectedTime}
            onSelectTime={onSelectTime}
            className='grid grid-cols-3 gap-2 lg:grid-cols-4'
          />
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                Details step                                */
/* -------------------------------------------------------------------------- */

interface DetailsStepProps {
  formId: string
  service: ScheduleService | undefined
  date: Date | undefined
  time: string | null
  onSubmit: (details: { name: string; email: string; notes: string }) => void
}

const fieldClasses =
  'border-input dark:bg-input/30 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full min-w-0 rounded-xl border bg-transparent px-2.5 text-base transition-colors outline-none focus-visible:ring-3 md:text-sm'

const DetailsStep = ({ formId, service, date, time, onSubmit }: DetailsStepProps) => {
  const fieldId = useId()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit({ name, email, notes })
    setName('')
    setEmail('')
    setNotes('')
  }

  const serviceValue = service ? `${service.title} · ${service.duration}` : '—'
  const dateTimeValue = date && time ? `${formatShortDate(date)} · ${time}` : '—'
  const priceValue = service?.price ?? '—'

  return (
    <div className='space-y-4'>
      <dl className='bg-muted space-y-3 rounded-xl p-4'>
        <div className='flex items-start gap-2'>
          <span className='bg-primary mt-1.5 size-2.5 shrink-0 rounded-full' aria-hidden='true' />
          <div>
            <dt className='text-muted-foreground text-[10px] tracking-wide uppercase'>Service</dt>
            <dd className='text-sm font-semibold'>{serviceValue}</dd>
          </div>
        </div>

        <div className='flex items-start gap-2'>
          <span className='bg-muted-foreground mt-1.5 size-2.5 shrink-0 rounded-full' aria-hidden='true' />
          <div>
            <dt className='text-muted-foreground text-[10px] tracking-wide uppercase'>Date & Time</dt>
            <dd className='text-sm'>{dateTimeValue}</dd>
          </div>
        </div>

        <div className='flex items-start gap-2'>
          <span className='bg-primary mt-1.5 size-2.5 shrink-0 rounded-full' aria-hidden='true' />
          <div>
            <dt className='text-muted-foreground text-[10px] tracking-wide uppercase'>Price</dt>
            <dd className='text-primary text-sm font-bold'>{priceValue}</dd>
          </div>
        </div>
      </dl>

      <form id={formId} onSubmit={handleSubmit} className='space-y-4'>
        <div className='space-y-2'>
          <label htmlFor={`${fieldId}-name`} className='flex items-center gap-2 text-sm leading-none font-medium select-none'>
            Full Name *
          </label>
          <input
            id={`${fieldId}-name`}
            placeholder='Your name'
            autoComplete='name'
            className={cn(fieldClasses, 'h-11 py-1')}
            required
            value={name}
            onChange={event => setName(event.target.value)}
          />
        </div>

        <div className='space-y-2'>
          <label htmlFor={`${fieldId}-email`} className='flex items-center gap-2 text-sm leading-none font-medium select-none'>
            Email Address *
          </label>
          <input
            id={`${fieldId}-email`}
            type='email'
            placeholder='you@example.com'
            autoComplete='email'
            className={cn(fieldClasses, 'h-11 py-1')}
            required
            value={email}
            onChange={event => setEmail(event.target.value)}
          />
        </div>

        <div className='space-y-2'>
          <label htmlFor={`${fieldId}-notes`} className='flex items-center gap-2 text-sm leading-none font-medium select-none'>
            Notes (optional)
          </label>
          <textarea
            id={`${fieldId}-notes`}
            placeholder='Any special requests...'
            className={cn(fieldClasses, 'min-h-20 resize-none py-2')}
            value={notes}
            onChange={event => setNotes(event.target.value)}
          />
        </div>
      </form>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                Profile panel                               */
/* -------------------------------------------------------------------------- */

const ProfilePanel = ({ profile }: { profile: ScheduleProfile }) => {
  // Pointer position inside the panel, normalised to 0..1 (0.5 = centred).
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.5 })
  const [hovered, setHovered] = useState(false)

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()

    setPointer({
      x: (event.clientX - bounds.left) / bounds.width,
      y: (event.clientY - bounds.top) / bounds.height
    })
  }

  const handleMouseLeave = () => {
    setPointer({ x: 0.5, y: 0.5 })
    setHovered(false)
  }

  // Parallax: the portrait drifts between +20px and -20px opposite to the pointer.
  const translateX = 20 - pointer.x * 40
  const translateY = 20 - pointer.y * 40

  return (
    <div className='flex h-full flex-col justify-end overflow-hidden'>
      <div className='relative h-full w-full overflow-hidden rounded-3xl'>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={profile.backgroundSrc} alt='' aria-hidden='true' className='h-full object-cover' />

        <div
          className='absolute bottom-0 transform-[translate(var(--tx),var(--ty))_scale(var(--scale))] transition-transform duration-300 ease-out max-lg:left-1/2 max-lg:-translate-x-1/2 motion-reduce:transform-none motion-reduce:transition-none'
          style={
            {
              '--tx': `${translateX}px`,
              '--ty': `${translateY}px`,
              '--scale': hovered ? 1.1 : 1
            } as CSSProperties
          }
          onMouseEnter={() => setHovered(true)}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={profile.imageSrc}
            alt={profile.imageAlt ?? `${profile.name}, ${profile.role}`}
            className='max-w-120 object-cover'
          />
        </div>

        <div className='absolute inset-x-0 bottom-0 flex justify-center'>
          <span className='bg-card text-primary inline-flex h-7.5 w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-[12px] rounded-b-none px-3 py-1 text-sm font-medium whitespace-nowrap uppercase shadow-sm'>
            <span className='relative inline-flex size-1.5' aria-hidden='true'>
              <span className='bg-primary/40 absolute -inset-0.5 animate-[ping_1.8s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full opacity-75' />
              <span className='bg-primary relative inline-flex size-1.5 rounded-full' />
            </span>
            {profile.availabilityLabel}
          </span>
        </div>
      </div>

      <div className='flex flex-col items-center justify-between gap-1.5 px-5 py-4'>
        <p className='flex items-center gap-2 font-medium'>
          {profile.name}
          <span className='bg-muted-foreground inline-block size-2 rounded-full' aria-hidden='true' />
          <span className='text-muted-foreground font-normal'>{profile.role}</span>
        </p>

        <div className='flex items-center gap-1'>
          {profile.socials.map(({ label, href, icon }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              className={cn(
                'text-muted-foreground/70 hover:text-muted-foreground inline-flex size-7 items-center justify-center rounded-lg transition-all select-none',
                focusRing
              )}
            >
              <span aria-hidden='true' className='flex size-4.5 items-center justify-center [&>svg]:size-full'>
                {icon}
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                             Booking card (steps)                           */
/* -------------------------------------------------------------------------- */

interface ServiceStepCardProps
  extends Pick<UserSchedule03Props, 'services' | 'morningSlots' | 'afternoonSlots' | 'onBook'> {
  stepTitles: readonly [string, string, string]
  isDateBookable: (date: Date) => boolean
}

const ServiceStepCard = ({
  services,
  morningSlots,
  afternoonSlots,
  stepTitles,
  isDateBookable,
  onBook
}: ServiceStepCardProps) => {
  const formId = useId()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(1)
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [bookingName, setBookingName] = useState<string | null>(null)

  const selectedService = services.find(service => service.id === selectedServiceId)

  // Every step starts at the top of the scroll area.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [step])

  const canAdvance = step === 1 ? Boolean(selectedServiceId) : step === 2 ? Boolean(selectedDate && selectedTime) : true

  const handleReset = () => {
    setStep(1)
    setSelectedServiceId(null)
    setSelectedDate(undefined)
    setSelectedTime(null)
    setBookingName(null)
  }

  const handleSubmitDetails = (details: { name: string; email: string; notes: string }) => {
    if (selectedService && selectedDate && selectedTime) {
      onBook?.({ service: selectedService, date: selectedDate, time: selectedTime, ...details })
    }

    setBookingName(details.name)
  }

  if (bookingName) {
    return (
      <div
        role='status'
        className='bg-card ring-border relative flex min-h-125 flex-col items-center justify-center space-y-4 rounded-3xl p-6 text-center shadow-sm ring-1'
      >
        <span className='bg-primary text-primary-foreground mb-7 flex size-18 shrink-0 items-center justify-center rounded-full'>
          <CheckIcon className='size-8' strokeWidth={3} aria-hidden='true' />
        </span>

        <div className='mb-8 space-y-3'>
          <h3 className='text-2xl font-medium'>Booking Confirmed</h3>
          <p className='text-foreground text-[15px]'>
            Thank you, {bookingName}. Your {selectedService?.title} is scheduled for{' '}
            {selectedDate && formatShortDate(selectedDate)} at {selectedTime}. We&apos;ve sent a confirmation to your
            email.
          </p>
        </div>

        <button
          type='button'
          onClick={handleReset}
          className={cn(
            'bg-card hover:bg-background inline-flex h-12.75 w-39.75 items-center justify-center rounded-3xl text-[15px] font-medium whitespace-nowrap transition-all select-none',
            outlineButton,
            focusRing
          )}
        >
          Book Another
        </button>
      </div>
    )
  }

  return (
    <div className='bg-card relative overflow-hidden rounded-3xl shadow-sm'>
      <div className='from-primary to-primary/70 relative bg-linear-to-br px-6 pt-6 pb-12'>
        <div className='relative z-10 flex items-start justify-between'>
          <div>
            <p className='text-primary-foreground text-xl font-semibold'>{stepTitles[step - 1]}</p>
            <p className='text-primary-foreground/80 text-sm'>
              Step {step} of {TOTAL_STEPS}
            </p>
          </div>

          <div className='flex items-center gap-1.5' aria-hidden='true'>
            {Array.from({ length: TOTAL_STEPS }, (_, index) => index + 1).map(dotStep => (
              <span
                key={dotStep}
                className={cn(
                  'bg-primary-foreground h-1.5 rounded-full transition-all',
                  dotStep === step ? 'w-6 opacity-100' : 'w-1.5 opacity-40'
                )}
              />
            ))}
          </div>
        </div>
      </div>

      <div className='bg-card relative z-10 -mt-6 space-y-4 rounded-t-3xl p-6'>
        <button
          type='button'
          onClick={() => setStep(current => current - 1)}
          className={cn(
            'hover:bg-card hover:text-foreground -ml-2.5 inline-flex h-7 items-center justify-center gap-1.5 rounded-lg border border-transparent px-2.5 text-[0.8rem] font-medium whitespace-nowrap transition-all select-none',
            focusRing,
            step === 1 && 'invisible'
          )}
        >
          <ArrowLeftIcon className='size-4' aria-hidden='true' />
          Back
        </button>

        <div
          ref={scrollRef}
          role='region'
          aria-label={stepTitles[step - 1]}
          tabIndex={0}
          className={cn('h-83 overflow-y-auto rounded-lg', focusRing)}
        >
          <div className='pr-3'>
            {step === 1 && (
              <div className='space-y-3'>
                {services.map(service => {
                  const selected = selectedServiceId === service.id

                  return (
                    <button
                      key={service.id}
                      type='button'
                      aria-pressed={selected}
                      onClick={() => setSelectedServiceId(service.id)}
                      className={cn(
                        'bg-card flex h-auto w-full items-start justify-start gap-3 rounded-xl p-4 text-left text-sm font-medium transition-all select-none',
                        outlineButton,
                        focusRing,
                        selected ? 'border-primary bg-primary/5 dark:bg-primary/5' : 'border-border'
                      )}
                    >
                      <span
                        className={cn('mt-2 size-2.5 shrink-0 rounded-full', selected ? 'bg-primary' : 'bg-muted-foreground')}
                        aria-hidden='true'
                      />
                      <span className='flex-1 space-y-1'>
                        <span className='flex items-center justify-between gap-2'>
                          <span className='text-base font-semibold'>{service.title}</span>
                          <span className={cn('text-card-foreground font-semibold', selected && 'text-primary')}>
                            {service.price}
                          </span>
                        </span>
                        <span className='text-muted-foreground block text-xs'>{service.duration}</span>
                        <span className='text-muted-foreground block text-sm'>{service.description}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            {step === 2 && (
              <ChooseTimeStep
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                selectedTime={selectedTime}
                onSelectTime={setSelectedTime}
                morningSlots={morningSlots}
                afternoonSlots={afternoonSlots}
                isBookable={isDateBookable}
              />
            )}

            {step === 3 && (
              <DetailsStep
                formId={formId}
                service={selectedService}
                date={selectedDate}
                time={selectedTime}
                onSubmit={handleSubmitDetails}
              />
            )}
          </div>
        </div>

        <div className='flex min-h-21 flex-col justify-center space-y-2'>
          {step < 3 ? (
            <div className='flex justify-center'>
              <button
                type='button'
                aria-label='Next step'
                disabled={!canAdvance}
                onClick={() => setStep(current => Math.min(TOTAL_STEPS, current + 1))}
                className={cn(
                  'inline-flex size-14 items-center justify-center rounded-full transition-all select-none',
                  focusRing,
                  canAdvance
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                    : 'bg-muted text-muted-foreground cursor-not-allowed'
                )}
              >
                <ChevronRightIcon className='size-6' aria-hidden='true' />
              </button>
            </div>
          ) : (
            <>
              <button
                type='submit'
                form={formId}
                className={cn(
                  'bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-14 w-full items-center justify-center rounded-3xl text-base font-medium whitespace-nowrap transition-all select-none',
                  focusRing
                )}
              >
                Book Appointment
              </button>
              <p className='text-muted-foreground text-center text-xs'>Your information is secure and private.</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

const UserSchedule03 = ({
  profile,
  services,
  morningSlots,
  afternoonSlots,
  stepTitles = ['Select Service', 'Choose Time', 'Your Details'],
  isDateBookable = defaultIsDateBookable,
  onBook,
  className
}: UserSchedule03Props) => {
  return (
    <div className={cn('mx-auto grid w-full max-w-245 gap-8 sm:grid-cols-2', className)}>
      <ProfilePanel profile={profile} />
      <ServiceStepCard
        services={services}
        morningSlots={morningSlots}
        afternoonSlots={afternoonSlots}
        stepTitles={stepTitles}
        isDateBookable={isDateBookable}
        onBook={onBook}
      />
    </div>
  )
}

export default UserSchedule03
