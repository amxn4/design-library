'use client'

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'

import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion'
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'motion/react'
import { MinusIcon, PlusIcon } from 'lucide-react'

export type ServiceItem = {
  title: string
  image: string
  duration: string
  tools: string[]
  description: string
}

export type FAQComponentProps = {
  /** Accordion entries. Each one shows a hover preview image. */
  services: ServiceItem[]
  /** Small accent line shown above the heading. */
  eyebrow?: string
  /** Section heading. */
  heading?: string
  /** Index of the item that starts open. Pass `null` to start with all items closed. */
  defaultOpenIndex?: number | null
  className?: string
}

const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ')

type RevealProps = {
  children: ReactNode
  delay?: number
  className?: string
}

/** Fade + blur + slide-down entrance that plays once when the element scrolls into view. */
const Reveal = ({ children, delay = 0, className }: RevealProps) => {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '0px' })

  return (
    <motion.div
      ref={ref}
      initial='hidden'
      animate={isInView ? 'visible' : 'hidden'}
      variants={{
        hidden: { opacity: 0, filter: 'blur(10px)', y: -50 },
        visible: { opacity: 1, filter: 'blur(0px)', y: 0 }
      }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

const FAQ = ({
  services,
  eyebrow = '// Services I provide',
  heading = 'I can help you with these things',
  defaultOpenIndex = 0,
  className
}: FAQComponentProps) => {
  const headingId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [displayedIndex, setDisplayedIndex] = useState<number | null>(null)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const springX = useSpring(mouseX, { stiffness: 300, damping: 30, mass: 0.5 })
  const springY = useSpring(mouseY, { stiffness: 300, damping: 30, mass: 0.5 })

  const offsetX = useTransform(springX, value => `calc(${value}px - 50%)`)
  const offsetY = useTransform(springY, value => `calc(${value}px - 50%)`)

  const rawTilt = useMotionValue(-8)
  const tilt = useSpring(rawTilt, { stiffness: 300, damping: 20 })

  useEffect(() => {
    rawTilt.set(hoveredIndex !== null && hoveredIndex % 2 === 1 ? 8 : -8)
  }, [hoveredIndex, rawTilt])

  const handleServiceMouseEnter = (index: number) => {
    setHoveredIndex(index)
    setDisplayedIndex(index)
  }

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()

    mouseX.set(event.clientX - bounds.left)
    mouseY.set(event.clientY - bounds.top)
  }

  const handleContainerMouseEnter = () => {
    if (!containerRef.current) return

    containerRef.current.style.setProperty('cursor', 'none', 'important')
    containerRef.current
      .querySelectorAll('button')
      .forEach(button => button.style.setProperty('cursor', 'none', 'important'))
  }

  const handleContainerMouseLeave = () => {
    if (containerRef.current) {
      containerRef.current.style.removeProperty('cursor')
      containerRef.current.querySelectorAll('button').forEach(button => button.style.removeProperty('cursor'))
    }

    setHoveredIndex(null)
  }

  const previewImage = displayedIndex !== null ? services[displayedIndex]?.image : undefined

  return (
    <section
      aria-labelledby={headingId}
      className={cn('bg-background text-foreground py-8 sm:py-16 lg:py-24', className)}
    >
      <div className='mx-auto max-w-5xl space-y-8 px-4 sm:px-6 lg:space-y-16 lg:px-8'>
        <div className='space-y-2'>
          <Reveal>
            <p className='text-primary text-lg font-medium italic sm:text-xl'>{eyebrow}</p>
          </Reveal>
          <Reveal delay={0.2}>
            <h2 id={headingId} className='text-2xl font-semibold sm:text-3xl lg:text-4xl'>
              {heading}
            </h2>
          </Reveal>
        </div>

        <Reveal delay={0.4} className='relative mx-auto'>
          <div
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleContainerMouseEnter}
            onMouseLeave={handleContainerMouseLeave}
          >
            <AccordionPrimitive.Root
              data-slot='accordion'
              className='flex w-full flex-col'
              defaultValue={defaultOpenIndex === null ? [] : [`item-${defaultOpenIndex}`]}
            >
              {services.map((service, index) => (
                <AccordionPrimitive.Item
                  key={service.title}
                  data-slot='accordion-item'
                  value={`item-${index}`}
                  className='not-last:border-b'
                  onMouseEnter={() => handleServiceMouseEnter(index)}
                >
                  <AccordionPrimitive.Header className='flex'>
                    <AccordionPrimitive.Trigger
                      data-slot='accordion-trigger'
                      className='group/trigger focus-visible:border-ring focus-visible:ring-ring/50 flex flex-1 items-center justify-between gap-4 py-4 text-left text-lg font-medium outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 sm:text-xl lg:text-[26px]'
                    >
                      <span>
                        {index + 1}. {service.title}
                      </span>
                      <span
                        aria-hidden='true'
                        className='text-primary ring-muted-foreground/40 relative flex size-6 shrink-0 items-center justify-center rounded-full ring-1'
                      >
                        <PlusIcon className='pointer-events-none absolute size-4 rotate-0 opacity-100 transition-all duration-300 group-aria-expanded/trigger:rotate-90 group-aria-expanded/trigger:opacity-0' />
                        <MinusIcon className='pointer-events-none absolute size-4 -rotate-90 opacity-0 transition-all duration-300 group-aria-expanded/trigger:rotate-0 group-aria-expanded/trigger:opacity-100' />
                      </span>
                    </AccordionPrimitive.Trigger>
                  </AccordionPrimitive.Header>
                  <AccordionPrimitive.Panel
                    data-slot='accordion-content'
                    className='h-(--accordion-panel-height) overflow-hidden transition-[height] duration-300 ease-out data-ending-style:h-0 data-starting-style:h-0'
                  >
                    <div className='mt-2 space-y-4 pb-4'>
                      <p className='text-sm font-medium tracking-wide uppercase'>{service.duration}</p>
                      <ul className='text-muted-foreground mb-1 flex flex-wrap items-center gap-3 text-sm font-medium tracking-wide uppercase'>
                        {service.tools.map((tool, toolIndex) => (
                          <li key={tool} className='flex items-center gap-2'>
                            {tool}
                            {toolIndex < service.tools.length - 1 && (
                              <span aria-hidden='true' className='text-primary'>
                                ✦
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                      <p className='text-muted-foreground text-base'>{service.description}</p>
                    </div>
                  </AccordionPrimitive.Panel>
                </AccordionPrimitive.Item>
              ))}
            </AccordionPrimitive.Root>

            <motion.div
              aria-hidden='true'
              style={{ x: offsetX, y: offsetY, rotate: tilt, opacity: hoveredIndex === null ? 0 : 1 }}
              className='bg-card dark:bg-primary/30 pointer-events-none absolute top-0 left-0 z-10 block w-44 rounded-lg border-0 p-1.5 shadow-xl ring-0 transition-opacity duration-200'
            >
              {previewImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewImage} alt='' loading='lazy' className='h-auto w-full rounded-lg object-cover' />
              )}
            </motion.div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default FAQ
